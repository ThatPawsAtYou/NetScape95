import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Download,
  ExternalLink,
  FileClock,
  Globe2,
  Home,
  Info,
  Keyboard,
  LockKeyhole,
  Maximize2,
  Minus,
  Monitor,
  MoreHorizontal,
  Palette,
  Plus,
  RotateCw,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Star,
  Sun,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const INTERNAL = 'netscape://';
const STORE = {
  settings: 'netscape95-settings-v1',
  bookmarks: 'netscape95-bookmarks-v1',
  history: 'netscape95-history-v1',
};

const DEFAULT_SETTINGS = {
  theme: 'classic',
  searchEngine: 'duckduckgo',
  startPage: 'netscape://home',
  askDownloads: false,
  showHomeTips: true,
};

const DEFAULT_BOOKMARKS = [
  { title: 'Википедия', url: 'https://ru.wikipedia.org/', color: 'wiki', glyph: 'В' },
  { title: 'Internet Archive', url: 'https://archive.org/', color: 'archive', glyph: 'IA' },
  { title: 'GitHub', url: 'https://github.com/', color: 'github', glyph: '⌘' },
  { title: 'DuckDuckGo', url: 'https://duckduckgo.com/', color: 'duck', glyph: 'D' },
];

const SEARCH_ENGINES = {
  duckduckgo: {
    label: 'DuckDuckGo',
    url: (query) => `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
  },
  google: {
    label: 'Google',
    url: (query) => `https://www.google.com/search?q=${encodeURIComponent(query)}`,
  },
  bing: {
    label: 'Bing',
    url: (query) => `https://www.bing.com/search?q=${encodeURIComponent(query)}`,
  },
};

const INTERNAL_TITLES = {
  home: 'Новая вкладка',
  settings: 'Настройки',
  history: 'Журнал',
  bookmarks: 'Закладки',
  downloads: 'Загрузки',
  about: 'О браузере',
  blocked: 'Страница недоступна',
};

const QUICK_LINKS = [
  { title: 'Википедия', description: 'Свободная энциклопедия', url: 'https://ru.wikipedia.org/', color: 'wiki', glyph: 'В' },
  { title: 'Internet Archive', description: 'Машина времени для сети', url: 'https://archive.org/', color: 'archive', glyph: 'IA' },
  { title: 'GitHub', description: 'Проекты и исходный код', url: 'https://github.com/', color: 'github', glyph: '⌘' },
  { title: 'DuckDuckGo', description: 'Поиск без лишнего шума', url: 'https://duckduckgo.com/', color: 'duck', glyph: 'D' },
  { title: 'YouTube', description: 'Видео на все времена', url: 'https://www.youtube.com/', color: 'youtube', glyph: '▶' },
  { title: 'Радио Ретро FM', description: 'Музыка старых добрых лет', url: 'https://retrofm.ru/', color: 'retro', glyph: '♪' },
];

const THEME_OPTIONS = [
  { id: 'classic', label: 'Бирюзовый', detail: 'Классика 1995-го', color: '#58aaa6', swatch: '#d7e8e4' },
  { id: 'lavender', label: 'Лаванда', detail: 'Спокойные тона', color: '#8587a9', swatch: '#e9e7f2' },
  { id: 'copper', label: 'Медный', detail: 'Тёплый вечер', color: '#ad7961', swatch: '#f0e6df' },
  { id: 'night', label: 'Ночной', detail: 'После полуночи', color: '#3a5061', swatch: '#dfe7eb' },
];

function readStore(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function makeTab(id, url = 'netscape://home') {
  const internal = url.startsWith(INTERNAL);
  const route = internal ? getInternalRoute(url) : '';
  return {
    id,
    url,
    title: internal ? (INTERNAL_TITLES[route] || 'Новая вкладка') : getHost(url),
    internal,
    loading: !internal,
    canGoBack: false,
    canGoForward: false,
    navigationStack: [url],
    navigationIndex: 0,
  };
}

function getInternalRoute(url) {
  return url.replace(INTERNAL, '').split(/[/?#]/)[0] || 'home';
}

function getHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '') || url;
  } catch {
    return url;
  }
}

function resolveAddress(value, engine = 'duckduckgo') {
  const text = value.trim();
  if (!text) return 'netscape://home';
  if (/^netscape:\/\//i.test(text)) return text.toLowerCase();
  if (/^https?:\/\//i.test(text)) {
    try {
      return new URL(text).href;
    } catch {
      return SEARCH_ENGINES[engine].url(text);
    }
  }
  if (/^[a-z][a-z\d+.-]*:\/\//i.test(text)) {
    // Only web protocols are navigable. Treat other schemes as search text.
    return SEARCH_ENGINES[engine].url(text);
  }
  if (/\s/.test(text) || !/^(localhost(?::\d+)?|[\p{L}\d-]+(?:\.[\p{L}\d-]+)+(?::\d+)?(?:\/[^\s]*)?)$/iu.test(text)) {
    return SEARCH_ENGINES[engine].url(text);
  }
  return `https://${text}`;
}

function StartFlag() {
  return (
    <span className="start-flag" aria-hidden="true">
      <i /><i /><i /><i />
    </span>
  );
}

function LogoMark({ small = false }) {
  return <img className={`logo-mark${small ? ' logo-mark-small' : ''}`} src={`${import.meta.env.BASE_URL}netscape-mark.svg`} alt="" />;
}

function DesktopIcon({ icon: Icon, label, accent, onClick }) {
  return (
    <button className="desktop-icon" onClick={onClick} type="button">
      <span className={`desktop-icon-picture ${accent || ''}`}><Icon size={26} strokeWidth={1.8} /></span>
      <span className="desktop-icon-label">{label}</span>
    </button>
  );
}

function WindowControl({ title, icon: Icon, onClick, danger = false, children }) {
  return (
    <button
      className={`window-control${danger ? ' window-control-close' : ''}`}
      title={title}
      aria-label={title}
      type="button"
      onClick={onClick}
    >
      {Icon ? <Icon size={12} strokeWidth={2.8} /> : children}
    </button>
  );
}

function SiteGlyph({ site }) {
  return <span className={`site-glyph site-glyph-${site.color}`}>{site.glyph}</span>;
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      className={`toggle${checked ? ' toggle-on' : ''}`}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}

function SettingRow({ title, description, children, className = '' }) {
  return (
    <div className={`setting-row ${className}`}>
      <div className="setting-copy">
        <strong>{title}</strong>
        {description && <span>{description}</span>}
      </div>
      <div className="setting-control">{children}</div>
    </div>
  );
}

function QuickLink({ site, onOpen }) {
  return (
    <button className="quick-link" onClick={() => onOpen(site.url)} type="button">
      <SiteGlyph site={site} />
      <span className="quick-link-copy">
        <strong>{site.title}</strong>
        <small>{site.description}</small>
      </span>
      <ArrowUpRight size={15} className="quick-link-arrow" />
    </button>
  );
}

function InternalHome({ bookmarks, onOpen, onSearch, onShowBookmarks, settings, time }) {
  const [query, setQuery] = useState('');
  const submitSearch = (event) => {
    event.preventDefault();
    if (query.trim()) onSearch(query);
  };

  return (
    <div className="home-page">
      <div className="home-page-inner">
        <div className="home-topline">
          <div className="home-wordmark">
            <LogoMark />
            <div><strong>NETSCAPE <span>95</span></strong><small>БРАУЗЕР ИЗ БУДУЩЕГО ПРОШЛОГО</small></div>
          </div>
          <div className="home-date"><span className="home-dot" /> СЕГОДНЯ · {time}</div>
        </div>

        <section className="home-hero">
          <div className="hero-noise" />
          <div className="hero-copy">
            <span className="hero-eyebrow"><Sparkles size={12} /> ВЕРСИЯ 1.0 · НА ХРОМИУМЕ</span>
            <h1>Весь интернет.<br /><em>Ваши</em> правила.</h1>
            <p>Немного ностальгии, никаких лишних кнопок. Добро пожаловать в сеть — с настроением 1995-го и скоростью сегодня.</p>
            <form className="hero-search" onSubmit={submitSearch}>
              <Search size={18} />
              <input
                aria-label="Поиск в интернете"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Что будем искать?"
              />
              <button type="submit">Искать <ArrowUpRight size={14} /></button>
            </form>
            <span className="hero-search-hint">Ищем через {SEARCH_ENGINES[settings.searchEngine]?.label || 'DuckDuckGo'}</span>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-orbit hero-orbit-one" />
            <div className="hero-orbit hero-orbit-two" />
            <div className="hero-globe">
              <div className="globe-highlight" />
              <div className="globe-meridian" />
              <div className="globe-latitude" />
              <div className="globe-land land-one" />
              <div className="globe-land land-two" />
              <LogoMark />
            </div>
            <div className="hero-sticker"><span>WORLD<br />WIDE<br />WEB</span><small>EST. 1995</small></div>
            <div className="hero-orbit-dot dot-a" /><div className="hero-orbit-dot dot-b" />
            <span className="hero-art-note">откройте<br />что-нибудь новое ↗</span>
          </div>
          <div className="hero-footer"><span><i /> СВЯЗЬ УСТАНОВЛЕНА</span><span>ЗЕМЛЯ · 55°09′ С. Ш.</span></div>
        </section>

        <section className="home-section">
          <div className="section-heading">
            <div><span className="eyebrow">01 / БЫСТРЫЙ СТАРТ</span><h2>Куда отправимся?</h2></div>
            <span className="section-aside">ПОЛЕЗНЫЕ МЕСТА В СЕТИ <ArrowDownToLine size={13} /></span>
          </div>
          <div className="quick-links-grid">
            {QUICK_LINKS.map((site) => <QuickLink key={site.title} site={site} onOpen={onOpen} />)}
          </div>
        </section>

        <section className={`home-lower-grid${settings.showHomeTips ? '' : ' home-lower-grid-single'}`}>
          <div className="home-panel bookmarks-panel">
            <div className="panel-heading">
              <div className="panel-title"><span className="panel-icon panel-icon-bookmark"><Bookmark size={15} /></span><div><strong>Ваши закладки</strong><small>ВСЕГДА ПОД РУКОЙ</small></div></div>
              <button className="text-action" onClick={onShowBookmarks} type="button">Все <ChevronRight size={14} /></button>
            </div>
            {bookmarks.length ? (
              <div className="bookmark-list-home">
                {bookmarks.slice(0, 4).map((item) => (
                  <button key={`${item.url}-${item.title}`} type="button" className="bookmark-row" onClick={() => onOpen(item.url)}>
                    <SiteGlyph site={{ ...item, glyph: item.glyph || item.title.slice(0, 1), color: item.color || 'default' }} />
                    <span>{item.title}</span><ArrowUpRight size={13} />
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-inline">Сохраните страницу — и она появится здесь.</div>
            )}
          </div>
          {settings.showHomeTips && <div className="home-panel note-panel">
            <span className="note-stamp"><Sun size={16} /> ЗАМЕТКА ДНЯ</span>
            <h3>Сеть большая.<br /><em>Не спешите.</em></h3>
            <p>Нажмите <kbd>Ctrl</kbd> + <kbd>L</kbd>, чтобы перейти к адресу, или <kbd>Ctrl</kbd> + <kbd>T</kbd>, чтобы открыть новую вкладку.</p>
            <div className="note-signature">ВАШ NETSCAPE 95 <span>✳</span></div>
          </div>}
        </section>
        <div className="home-footnote"><span>СДЕЛАНО С ЛЮБОВЬЮ К ИНТЕРНЕТУ</span><span>© NETSCAPE 95 <i>·</i> СЕАНС {time}</span></div>
      </div>
    </div>
  );
}

function SettingsPage({ settings, setSetting, onClear, version }) {
  const [section, setSection] = useState('general');
  const sections = [
    { id: 'general', label: 'Общие', Icon: SlidersHorizontal },
    { id: 'appearance', label: 'Оформление', Icon: Palette },
    { id: 'privacy', label: 'Приватность', Icon: ShieldCheck },
    { id: 'shortcuts', label: 'Сочетания клавиш', Icon: Keyboard },
    { id: 'about', label: 'О браузере', Icon: Info },
  ];
  const selected = sections.find((item) => item.id === section) || sections[0];
  const SectionIcon = selected.Icon;

  return (
    <div className="internal-page settings-page">
      <div className="internal-page-head">
        <div className="internal-title-group">
          <span className="internal-title-icon"><Settings size={19} /></span>
          <div><span className="eyebrow">ПАНЕЛЬ УПРАВЛЕНИЯ / NETSCAPE 95</span><h1>Настройки</h1></div>
        </div>
        <span className="preferences-badge"><span /> ВАШИ ПАРАМЕТРЫ</span>
      </div>
      <div className="preferences-window">
        <div className="preferences-window-title"><LogoMark small /><span>Свойства NetScape 95</span><span className="prefs-window-version">СВОЙСТВА СИСТЕМЫ</span></div>
        <div className="preferences-window-main">
          <nav className="preferences-nav" aria-label="Разделы настроек">
            {sections.map(({ id, label, Icon }) => (
              <button key={id} type="button" data-setting-section={id} className={section === id ? 'selected' : ''} onClick={() => setSection(id)}>
                <Icon size={16} /><span>{label}</span>{section === id && <ChevronRight size={13} />}
              </button>
            ))}
            <div className="preferences-nav-note"><span className="nav-note-dot" /> Всё сохранится<br />автоматически.</div>
          </nav>
          <section className="preferences-content">
            <div className="preferences-content-title"><span className="small-tab-icon"><SectionIcon size={15} /></span><div><h2>{selected.label}</h2><p>Настройте браузер под себя.</p></div></div>

            {section === 'general' && <div className="settings-fields">
              <SettingRow title="Поисковая система" description="Используется при вводе запроса в адресную строку.">
                <select value={settings.searchEngine} onChange={(event) => setSetting('searchEngine', event.target.value)}>
                  <option value="duckduckgo">DuckDuckGo</option><option value="google">Google</option><option value="bing">Bing</option>
                </select>
              </SettingRow>
              <SettingRow title="Стартовая страница" description="Открывается при запуске браузера и на новой вкладке.">
                <select value={settings.startPage} onChange={(event) => setSetting('startPage', event.target.value)}>
                  <option value="netscape://home">Новая вкладка NetScape</option><option value="https://duckduckgo.com/">DuckDuckGo</option><option value="https://ru.wikipedia.org/">Википедия</option>
                </select>
              </SettingRow>
              <SettingRow title="Подсказки на новой вкладке" description="Показывать полезные ссылки и заметку дня.">
                <Toggle checked={settings.showHomeTips} onChange={(value) => setSetting('showHomeTips', value)} label="Подсказки на новой вкладке" />
              </SettingRow>
              <div className="settings-footnote"><Check size={13} /> Изменения сохраняются автоматически на этом устройстве.</div>
            </div>}

            {section === 'appearance' && <div className="settings-fields appearance-fields">
              <div className="setting-intro"><strong>Цвет рабочего стола</strong><span>Выберите любимый оттенок — интерфейс останется узнаваемым.</span></div>
              <div className="theme-grid">
                {THEME_OPTIONS.map((theme) => (
                  <button type="button" className={`theme-option${settings.theme === theme.id ? ' theme-option-active' : ''}`} key={theme.id} onClick={() => setSetting('theme', theme.id)}>
                    <span className="theme-swatch" style={{ background: theme.swatch }}><i style={{ background: theme.color }} /><b /><b /></span>
                    <span className="theme-name">{theme.label}{settings.theme === theme.id && <Check size={13} />}</span>
                    <small>{theme.detail}</small>
                  </button>
                ))}
              </div>
              <div className="appearance-preview"><span className="preview-mini-icon"><LogoMark small /></span><span><strong>Всё ещё Windows 95.</strong><small>Просто в вашем любимом цвете.</small></span><span className="preview-preview-dots"><i /><i /><i /></span></div>
            </div>}

            {section === 'privacy' && <div className="settings-fields">
              <SettingRow title="Защита протоколов" description="Открываются только HTTP- и HTTPS-адреса; доступ к разрешениям сайтов по умолчанию закрыт.">
                <span className="privacy-lock"><ShieldCheck size={12} /> ВКЛЮЧЕНО</span>
              </SettingRow>
              <SettingRow title="Спрашивать перед загрузкой" description="Показывать подтверждение перед сохранением файла.">
                <Toggle checked={settings.askDownloads} onChange={(value) => setSetting('askDownloads', value)} label="Спрашивать перед загрузкой" />
              </SettingRow>
              <div className="privacy-card"><ShieldCheck size={17} /><div><strong>Приватность — в ваших руках</strong><span>История и закладки хранятся локально. Мы никуда их не отправляем.</span></div></div>
              <button className="clear-data-button" type="button" onClick={onClear}><Trash2 size={14} /> Очистить историю просмотров</button>
            </div>}

            {section === 'shortcuts' && <div className="settings-fields shortcut-fields">
              {[
                ['Новая вкладка', 'Ctrl', 'T'], ['Закрыть вкладку', 'Ctrl', 'W'], ['Адресная строка', 'Ctrl', 'L'],
                ['Перезагрузить страницу', 'Ctrl', 'R'], ['История просмотров', 'Ctrl', 'H'], ['Настройки', 'Ctrl', ','],
              ].map(([label, first, second]) => <div className="shortcut-row" key={label}><span>{label}</span><kbd>{first}</kbd><b>+</b><kbd>{second}</kbd></div>)}
              <div className="settings-footnote"><Keyboard size={13} /> На macOS вместо Ctrl используется ⌘.</div>
            </div>}

            {section === 'about' && <div className="about-settings">
              <div className="about-emblem"><LogoMark /></div>
              <span className="eyebrow">СОЗДАН С ЛЮБОВЬЮ К ИНТЕРНЕТУ</span>
              <h3>NetScape <em>95</em></h3>
              <p>Знакомый дух старого интернета, современный движок Chromium внутри. Сделано для тех, кто любит, когда в сети есть немного характера.</p>
              <div className="about-version"><span>Версия приложения</span><strong>{version}</strong><span>Движок</span><strong>Chromium · Electron</strong><span>Язык интерфейса</span><strong>Русский</strong></div>
              <div className="about-credit"><span className="home-dot" /> Вы используете самую свежую версию.</div>
            </div>}
          </section>
        </div>
        <div className="preferences-window-footer"><span><i /> Параметры применяются автоматически</span><span>NETSCAPE 95 · 1995—∞</span></div>
      </div>
    </div>
  );
}

function HistoryPage({ entries, onOpen, onClear }) {
  const [filter, setFilter] = useState('');
  const filtered = useMemo(() => entries.filter((entry) => `${entry.title} ${entry.url}`.toLowerCase().includes(filter.toLowerCase())), [entries, filter]);
  const formatDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Недавно';
    const today = new Date().toDateString() === date.toDateString();
    return today ? `Сегодня, ${date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}` : date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  };
  return (
    <div className="internal-page list-page">
      <div className="internal-page-head">
        <div className="internal-title-group"><span className="internal-title-icon"><Clock3 size={19} /></span><div><span className="eyebrow">ВАША ЛИЧНАЯ ЛЕНТА ВРЕМЕНИ</span><h1>Журнал просмотров</h1></div></div>
        <button className="outline-action" type="button" onClick={onClear} disabled={!entries.length}><Trash2 size={14} /> Очистить журнал</button>
      </div>
      <div className="list-toolbar"><label className="list-search"><Search size={15} /><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Найти страницу в истории…" /></label><span>{filtered.length} {filtered.length === 1 ? 'страница' : 'страниц'}</span></div>
      {filtered.length ? <div className="history-list">{filtered.map((entry) => <button key={entry.id || `${entry.url}-${entry.visitedAt}`} type="button" className="history-entry" onClick={() => onOpen(entry.url)}>
        <span className="history-favicon"><Globe2 size={16} /></span><span className="history-entry-copy"><strong>{entry.title || getHost(entry.url)}</strong><small>{entry.url}</small></span><span className="history-time">{formatDate(entry.visitedAt)}</span><ArrowUpRight size={14} className="history-open" />
      </button>)}</div> : <div className="empty-state"><span className="empty-state-icon"><FileClock size={24} /></span><h3>{filter ? 'Ничего не найдено' : 'Здесь пока тихо'}</h3><p>{filter ? 'Попробуйте другое название или адрес.' : 'Открытые страницы появятся здесь. Ваш журнал остаётся только на этом устройстве.'}</p></div>}
    </div>
  );
}

function BookmarksPage({ bookmarks, onOpen, onRemove, onAddCurrent, currentUrl }) {
  return (
    <div className="internal-page list-page">
      <div className="internal-page-head">
        <div className="internal-title-group"><span className="internal-title-icon"><Bookmark size={19} /></span><div><span className="eyebrow">КОЛЛЕКЦИЯ ИЗБРАННОГО</span><h1>Закладки</h1></div></div>
        <button className="outline-action" type="button" onClick={onAddCurrent} disabled={!currentUrl || currentUrl.startsWith(INTERNAL)}><Plus size={14} /> Добавить эту страницу</button>
      </div>
      <p className="page-description">Места, куда хочется возвращаться. Они останутся под рукой даже после перезапуска.</p>
      {bookmarks.length ? <div className="bookmark-cards">{bookmarks.map((item) => <div className="bookmark-card" key={`${item.url}-${item.title}`}>
        <button className="bookmark-card-main" type="button" onClick={() => onOpen(item.url)}><SiteGlyph site={{ ...item, glyph: item.glyph || item.title.slice(0, 1), color: item.color || 'default' }} /><span><strong>{item.title}</strong><small>{item.url}</small></span><ArrowUpRight size={15} /></button>
        <button className="bookmark-remove" type="button" title={`Удалить закладку ${item.title}`} aria-label={`Удалить закладку ${item.title}`} onClick={() => onRemove(item.url)}><X size={14} /></button>
      </div>)}</div> : <div className="empty-state"><span className="empty-state-icon"><Bookmark size={24} /></span><h3>Пока нет закладок</h3><p>Нажмите звёздочку рядом с адресной строкой, чтобы сохранить первую страницу.</p></div>}
    </div>
  );
}

function DownloadsPage({ downloads }) {
  return (
    <div className="internal-page list-page">
      <div className="internal-page-head"><div className="internal-title-group"><span className="internal-title-icon"><Download size={19} /></span><div><span className="eyebrow">ФАЙЛЫ, КОТОРЫЕ ВЫ СОХРАНИЛИ</span><h1>Загрузки</h1></div></div><span className="preferences-badge"><span /> ХРАНИТСЯ НА УСТРОЙСТВЕ</span></div>
      {downloads.length ? <div className="history-list">{downloads.map((item, index) => <div key={`${item.filename}-${index}`} className="history-entry download-entry"><span className="history-favicon download-favicon"><Download size={16} /></span><span className="history-entry-copy"><strong>{item.filename}</strong><small>{item.state === 'completed' ? item.savePath || 'Загрузка завершена' : 'Загрузка не завершена'}</small></span><span className={`download-state${item.state === 'completed' ? ' done' : ''}`}>{item.state === 'completed' ? 'ГОТОВО' : 'ОШИБКА'}</span></div>)}</div> : <div className="empty-state"><span className="empty-state-icon"><ArrowDownToLine size={24} /></span><h3>Загрузок пока нет</h3><p>Файлы, скачанные из браузера, появятся в этом списке.</p></div>}
    </div>
  );
}

function AboutPage({ version, onOpenSettings }) {
  return (
    <div className="internal-page about-page">
      <div className="about-hero-card">
        <div className="about-hero-copy"><span className="hero-eyebrow"><Sparkles size={12} /> ПРИВЕТ ИЗ ПРОШЛОГО</span><h1>Сеть стала<br /><em>ближе.</em></h1><p>NetScape 95 соединяет ностальгию по первым окнам браузера с быстрым и безопасным движком Chromium.</p><button type="button" onClick={onOpenSettings}>Настроить браузер <ChevronRight size={15} /></button></div>
        <div className="about-hero-logo"><LogoMark /><span>EST.<br />1995</span></div>
      </div>
      <div className="about-facts"><div><span>01 / ДВИЖОК</span><strong>Chromium</strong><small>Современная основа.</small></div><div><span>02 / ВЕРСИЯ</span><strong>{version}</strong><small>Создан для этого экрана.</small></div><div><span>03 / НАСТРОЕНИЕ</span><strong>Windows 95</strong><small>Хороший вкус не стареет.</small></div></div>
      <div className="about-foot"><BookOpen size={16} /><span>Простой браузер. Большой интернет.</span><i>✳</i></div>
    </div>
  );
}

function ExternalSurface({ tab, active, electron, registerSurface, onMeta, onLoad }) {
  const ref = useRef(null);
  useEffect(() => {
    registerSurface(tab.id, ref.current);
    return () => registerSurface(tab.id, null);
  }, [registerSurface, tab.id]);

  useEffect(() => {
    if (!electron || !active || !ref.current || typeof ResizeObserver === 'undefined') return undefined;
    const view = ref.current;
    const container = view.parentElement;
    if (!container) return undefined;

    const syncViewSize = () => {
      const { width, height } = container.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;
      // Electron webview guests can retain their initial intrinsic height after
      // docking/resizing. Write the real viewport bounds so the whole page paints.
      view.style.width = `${Math.ceil(width)}px`;
      view.style.height = `${Math.ceil(height)}px`;
    };
    const observer = new ResizeObserver(syncViewSize);
    observer.observe(container);
    syncViewSize();
    return () => observer.disconnect();
  }, [active, electron]);

  useEffect(() => {
    if (!electron || !ref.current) return undefined;
    const view = ref.current;
    const send = (event) => onMeta(tab.id, { url: event.url });
    const start = () => onMeta(tab.id, { loading: true });
    const stop = () => onMeta(tab.id, { loading: false });
    const title = (event) => onMeta(tab.id, { title: event.title });
    const fail = (event) => {
      if (event.errorCode !== -3) onMeta(tab.id, { loading: false });
    };
    view.addEventListener('did-start-loading', start);
    view.addEventListener('did-stop-loading', stop);
    view.addEventListener('did-navigate', send);
    view.addEventListener('did-navigate-in-page', send);
    view.addEventListener('page-title-updated', title);
    view.addEventListener('did-fail-load', fail);
    return () => {
      view.removeEventListener('did-start-loading', start);
      view.removeEventListener('did-stop-loading', stop);
      view.removeEventListener('did-navigate', send);
      view.removeEventListener('did-navigate-in-page', send);
      view.removeEventListener('page-title-updated', title);
      view.removeEventListener('did-fail-load', fail);
    };
  }, [electron, onMeta, tab.id]);

  return (
    <div className={`web-surface${active ? ' web-surface-active' : ''}`} style={{ display: active ? 'block' : 'none' }}>
      {electron ? (
        <webview
          ref={ref}
          src={tab.url}
          partition="persist:netscape95"
          className="webview-content"
          allowpopups="false"
          webpreferences="contextIsolation=yes,sandbox=yes,nodeIntegration=no"
        />
      ) : (
        <>
          <iframe
            ref={ref}
            key={`${tab.id}-${tab.url}`}
            className="iframe-content"
            src={tab.url}
            title={tab.title || getHost(tab.url)}
            onLoad={() => onLoad(tab.id)}
            sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-downloads"
          />
          <div className="preview-note"><Info size={14} /><span>Веб-демо. Некоторые сайты запрещают встраивание. Полная версия открывает страницы на движке Chromium.</span><button type="button" onClick={() => window.open(tab.url, '_blank', 'noopener,noreferrer')} aria-label="Открыть сайт в новой вкладке браузера"><ExternalLink size={14} /></button></div>
        </>
      )}
    </div>
  );
}

const MENU_ITEMS = [
  { label: 'Файл', items: [
    { label: 'Новая вкладка', shortcut: 'Ctrl+T', action: 'newTab' },
    { label: 'Открыть адрес…', shortcut: 'Ctrl+L', action: 'focusAddress' },
    { divider: true },
    { label: 'Загрузки', shortcut: 'Ctrl+J', action: 'downloads', icon: Download },
    { label: 'Выход', action: 'close', icon: X },
  ] },
  { label: 'Правка', items: [
    { label: 'Закладки', shortcut: 'Ctrl+D', action: 'bookmarks', icon: Bookmark },
    { label: 'Журнал просмотров', shortcut: 'Ctrl+H', action: 'history', icon: Clock3 },
    { divider: true },
    { label: 'Настройки', shortcut: 'Ctrl+,', action: 'settings', icon: Settings },
  ] },
  { label: 'Вид', items: [
    { label: 'Новая вкладка', shortcut: 'Ctrl+T', action: 'newTab' },
    { label: 'Домашняя страница', shortcut: 'Alt+Home', action: 'home', icon: Home },
    { label: 'Перезагрузить', shortcut: 'Ctrl+R', action: 'reload', icon: RotateCw },
    { divider: true },
    { label: 'Во весь экран', action: 'maximize', icon: Maximize2 },
  ] },
  { label: 'Справка', items: [
    { label: 'О NetScape 95', action: 'about', icon: Info },
    { label: 'Сочетания клавиш', action: 'shortcuts', icon: Keyboard },
  ] },
];

function App() {
  const electron = Boolean(window.netScape?.isElectron);
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...readStore(STORE.settings, {}) }));
  const [bookmarks, setBookmarks] = useState(() => readStore(STORE.bookmarks, DEFAULT_BOOKMARKS));
  const [history, setHistory] = useState(() => readStore(STORE.history, []));
  const [downloads, setDownloads] = useState([]);
  const [appVersion, setAppVersion] = useState('1.0.0');
  const [tabs, setTabs] = useState(() => [makeTab(1, 'netscape://home')]);
  const [activeId, setActiveId] = useState(1);
  const [addressValue, setAddressValue] = useState('');
  const [addressFocused, setAddressFocused] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [startOpen, setStartOpen] = useState(false);
  const [windowVisible, setWindowVisible] = useState(true);
  const [windowClosed, setWindowClosed] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [notice, setNotice] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [clock, setClock] = useState(() => new Date());
  const tabSequence = useRef(2);
  const addressRef = useRef(null);
  const surfaceRefs = useRef(new Map());
  const noticeTimer = useRef(null);

  const activeTab = tabs.find((tab) => tab.id === activeId) || tabs[0];
  const activeRoute = activeTab?.internal ? getInternalRoute(activeTab.url) : null;
  const isBookmarked = activeTab && !activeTab.internal && bookmarks.some((item) => item.url === activeTab.url);

  useEffect(() => { window.localStorage.setItem(STORE.settings, JSON.stringify(settings)); }, [settings]);
  useEffect(() => { window.localStorage.setItem(STORE.bookmarks, JSON.stringify(bookmarks)); }, [bookmarks]);
  useEffect(() => { window.localStorage.setItem(STORE.history, JSON.stringify(history)); }, [history]);
  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    setAddressValue(activeTab && !activeTab.internal ? activeTab.url : '');
  }, [activeId, activeTab?.url, activeTab?.internal]);
  useEffect(() => {
    if (!electron || !window.netScape?.getVersion) return undefined;
    let alive = true;
    window.netScape.getVersion().then((value) => { if (alive && value) setAppVersion(value); }).catch(() => {});
    return () => { alive = false; };
  }, [electron]);
  useEffect(() => {
    if (!electron || !window.netScape?.updateSettings) return;
    window.netScape.updateSettings({ askDownloads: Boolean(settings.askDownloads) });
  }, [electron, settings.askDownloads]);
  useEffect(() => {
    if (!electron || !window.netScape?.onDownload) return undefined;
    return window.netScape.onDownload((download) => {
      setDownloads((items) => [download, ...items]);
      flashNotice(download.state === 'completed' ? `Загрузка завершена: ${download.filename}` : `Не удалось загрузить ${download.filename}`);
    });
  }, [electron]);
  useEffect(() => {
    if (!electron || !window.netScape?.isMaximized) return undefined;
    let alive = true;
    window.netScape.isMaximized().then((value) => { if (alive) setMaximized(value); });
    return () => { alive = false; };
  }, [electron]);
  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);

  const formatClock = useCallback((date = clock) => date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', hour12: false }), [clock]);

  const flashNotice = useCallback((message) => {
    setNotice(message);
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 3300);
  }, []);

  const setSetting = useCallback((key, value) => {
    setSettings((previous) => ({ ...previous, [key]: value }));
    if (key === 'theme') {
      const theme = THEME_OPTIONS.find((item) => item.id === value);
      if (theme) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.color);
    }
  }, []);

  const recordVisit = useCallback((url, title) => {
    if (!/^https?:/i.test(url)) return;
    const visitedAt = new Date().toISOString();
    setHistory((previous) => {
      const same = previous.find((item) => item.url === url);
      const nextEntry = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title: title || same?.title || getHost(url), url, visitedAt };
      return [nextEntry, ...previous.filter((item) => item.url !== url)].slice(0, 120);
    });
  }, []);

  const navigateTo = useCallback((id, value) => {
    const destination = resolveAddress(value, settings.searchEngine);
    const isInternal = destination.startsWith(INTERNAL);
    setTabs((previous) => previous.map((tab) => {
      if (tab.id !== id) return tab;
      const stack = tab.navigationStack || [tab.url];
      const currentIndex = Math.max(0, tab.navigationIndex || 0);
      const nextStack = stack[currentIndex] === destination ? stack : [...stack.slice(0, currentIndex + 1), destination];
      return {
        ...tab,
        url: destination,
        internal: isInternal,
        title: isInternal ? (INTERNAL_TITLES[getInternalRoute(destination)] || 'Новая вкладка') : getHost(destination),
        loading: !isInternal,
        canGoBack: nextStack.length > 1,
        canGoForward: false,
        navigationStack: nextStack,
        navigationIndex: nextStack.length - 1,
      };
    }));
    setOpenMenu(null);
    setStartOpen(false);
    if (!isInternal) recordVisit(destination, getHost(destination));
  }, [recordVisit, settings.searchEngine]);

  const openRoute = useCallback((route) => {
    if (!activeId) return;
    navigateTo(activeId, `${INTERNAL}${route}`);
  }, [activeId, navigateTo]);

  const addTab = useCallback((url = 'netscape://home') => {
    const id = tabSequence.current++;
    const page = url === 'netscape://home' && settings.startPage !== 'netscape://home' ? settings.startPage : url;
    setTabs((previous) => [...previous, makeTab(id, page)]);
    setActiveId(id);
    setAddressFocused(false);
    setOpenMenu(null);
    setStartOpen(false);
    setWindowVisible(true);
    setWindowClosed(false);
    if (/^https?:/i.test(page)) recordVisit(page, getHost(page));
  }, [recordVisit, settings.startPage]);

  const closeTab = useCallback((id) => {
    if (tabs.length === 1) {
      setTabs([makeTab(tabs[0].id, 'netscape://home')]);
      return;
    }
    const closedIndex = tabs.findIndex((tab) => tab.id === id);
    const next = tabs.filter((tab) => tab.id !== id);
    setTabs(next);
    if (activeId === id) setActiveId(next[Math.max(0, closedIndex - 1)]?.id || next[0].id);
  }, [activeId, tabs]);

  const openBookmarkUrl = useCallback((url) => {
    if (!activeId) return;
    navigateTo(activeId, url);
  }, [activeId, navigateTo]);

  const onWebMeta = useCallback((id, details) => {
    if (details.url && /^https?:/i.test(details.url)) {
      const title = details.title;
      setTabs((previous) => previous.map((tab) => {
        if (tab.id !== id) return tab;
        let navigationStack = tab.navigationStack || [tab.url];
        let navigationIndex = tab.navigationIndex || 0;
        if (details.url !== tab.url) {
          if (navigationIndex > 0 && navigationStack[navigationIndex - 1] === details.url) navigationIndex -= 1;
          else if (navigationIndex < navigationStack.length - 1 && navigationStack[navigationIndex + 1] === details.url) navigationIndex += 1;
          else {
            navigationStack = [...navigationStack.slice(0, navigationIndex + 1), details.url];
            navigationIndex = navigationStack.length - 1;
          }
        }
        return {
          ...tab,
          url: details.url,
          title: title || tab.title || getHost(details.url),
          internal: false,
          navigationStack,
          navigationIndex,
          canGoBack: navigationIndex > 0,
          canGoForward: navigationIndex < navigationStack.length - 1,
          ...(details.loading === undefined ? {} : { loading: details.loading }),
        };
      }));
      recordVisit(details.url, title || getHost(details.url));
    } else if (details.title || details.loading !== undefined) {
      setTabs((previous) => previous.map((tab) => tab.id === id ? { ...tab, ...(details.title ? { title: details.title } : {}), ...(details.loading === undefined ? {} : { loading: details.loading }) } : tab));
    }
  }, [recordVisit]);

  const registerSurface = useCallback((id, surface) => {
    if (surface) surfaceRefs.current.set(id, surface);
    else surfaceRefs.current.delete(id);
  }, []);

  const submitAddress = (event) => {
    event.preventDefault();
    if (activeTab) navigateTo(activeTab.id, addressValue);
    addressRef.current?.blur();
    setAddressFocused(false);
  };

  const goBack = () => {
    if (!activeTab || activeTab.navigationIndex <= 0) return;
    const surface = surfaceRefs.current.get(activeTab.id);
    if (electron && surface?.canGoBack?.()) surface.goBack();
    else {
      const index = activeTab.navigationIndex - 1;
      const url = activeTab.navigationStack[index];
      setTabs((previous) => previous.map((tab) => tab.id === activeTab.id ? { ...tab, url, internal: url.startsWith(INTERNAL), title: url.startsWith(INTERNAL) ? (INTERNAL_TITLES[getInternalRoute(url)] || 'Новая вкладка') : getHost(url), navigationIndex: index, canGoBack: index > 0, canGoForward: true, loading: !url.startsWith(INTERNAL) } : tab));
    }
  };

  const goForward = () => {
    if (!activeTab || activeTab.navigationIndex >= activeTab.navigationStack.length - 1) return;
    const surface = surfaceRefs.current.get(activeTab.id);
    if (electron && surface?.canGoForward?.()) surface.goForward();
    else {
      const index = activeTab.navigationIndex + 1;
      const url = activeTab.navigationStack[index];
      setTabs((previous) => previous.map((tab) => tab.id === activeTab.id ? { ...tab, url, internal: url.startsWith(INTERNAL), title: url.startsWith(INTERNAL) ? (INTERNAL_TITLES[getInternalRoute(url)] || 'Новая вкладка') : getHost(url), navigationIndex: index, canGoBack: index > 0, canGoForward: index < tab.navigationStack.length - 1, loading: !url.startsWith(INTERNAL) } : tab));
    }
  };

  const reload = () => {
    if (!activeTab) return;
    if (activeTab.internal) {
      setTabs((previous) => previous.map((tab) => tab.id === activeId ? { ...tab, loading: false } : tab));
      return;
    }
    const surface = surfaceRefs.current.get(activeTab.id);
    if (surface?.reload) surface.reload();
    else if (surface?.contentWindow) {
      try { surface.contentWindow.location.reload(); } catch { flashNotice('Не удалось перезагрузить страницу в демо-режиме.'); }
    } else {
      setTabs((previous) => previous.map((tab) => tab.id === activeId ? { ...tab, loading: true } : tab));
    }
  };

  const toggleBookmark = () => {
    if (!activeTab || activeTab.internal) {
      flashNotice('Откройте страницу, чтобы добавить её в закладки.');
      return;
    }
    if (isBookmarked) {
      setBookmarks((previous) => previous.filter((item) => item.url !== activeTab.url));
      flashNotice('Страница удалена из закладок.');
    } else {
      const newBookmark = { title: activeTab.title || getHost(activeTab.url), url: activeTab.url, color: 'default', glyph: (activeTab.title || getHost(activeTab.url)).slice(0, 1).toUpperCase() };
      setBookmarks((previous) => [newBookmark, ...previous]);
      flashNotice('Страница сохранена в закладках.');
    }
  };

  const addCurrentBookmark = () => {
    if (!activeTab || activeTab.internal) return;
    setBookmarks((previous) => previous.some((item) => item.url === activeTab.url) ? previous : [{ title: activeTab.title || getHost(activeTab.url), url: activeTab.url, color: 'default', glyph: (activeTab.title || getHost(activeTab.url)).slice(0, 1).toUpperCase() }, ...previous]);
    flashNotice('Добавлено в закладки.');
  };

  const clearHistory = () => {
    setHistory([]);
    setConfirmClear(false);
    flashNotice('Журнал просмотров очищен.');
  };

  const runMenuAction = (action) => {
    setOpenMenu(null);
    switch (action) {
      case 'newTab': addTab(); break;
      case 'focusAddress': addressRef.current?.focus(); addressRef.current?.select(); break;
      case 'bookmarks': openRoute('bookmarks'); break;
      case 'history': openRoute('history'); break;
      case 'downloads': openRoute('downloads'); break;
      case 'settings': openRoute('settings'); break;
      case 'home': navigateTo(activeId, settings.startPage || 'netscape://home'); break;
      case 'reload': reload(); break;
      case 'maximize': toggleMaximize(); break;
      case 'about': openRoute('about'); break;
      case 'shortcuts': openRoute('settings'); window.setTimeout(() => document.querySelector('[data-setting-section="shortcuts"]')?.click(), 0); break;
      case 'close': closeApplication(); break;
      default: break;
    }
  };

  const toggleMaximize = () => {
    if (electron && window.netScape?.toggleMaximize) {
      window.netScape.toggleMaximize().then((value) => setMaximized(Boolean(value)));
    } else setMaximized((value) => !value);
  };

  const closeApplication = () => {
    if (electron && window.netScape?.close) window.netScape.close();
    else { setWindowVisible(false); setWindowClosed(true); setStartOpen(false); }
  };

  useEffect(() => {
    const handleShortcut = (event) => {
      const key = event.key.toLowerCase();
      const mod = event.ctrlKey || event.metaKey;
      if (mod && key === 't') { event.preventDefault(); addTab(); }
      else if (mod && key === 'w') { event.preventDefault(); closeTab(activeId); }
      else if (mod && key === 'l') { event.preventDefault(); addressRef.current?.focus(); addressRef.current?.select(); }
      else if (mod && key === 'r') { event.preventDefault(); reload(); }
      else if (mod && key === 'h') { event.preventDefault(); openRoute('history'); }
      else if (mod && key === 'j') { event.preventDefault(); openRoute('downloads'); }
      else if (mod && key === 'd') { event.preventDefault(); toggleBookmark(); }
      else if (mod && key === ',') { event.preventDefault(); openRoute('settings'); }
      else if (event.altKey && key === 'arrowleft') { event.preventDefault(); goBack(); }
      else if (event.altKey && key === 'arrowright') { event.preventDefault(); goForward(); }
      else if (event.altKey && key === 'home') { event.preventDefault(); navigateTo(activeId, settings.startPage); }
      else if (key === 'escape') { setOpenMenu(null); setStartOpen(false); }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  });

  const time = formatClock();
  const displayTitle = activeTab?.title || 'Новая вкладка';
  const externalTabs = tabs.filter((tab) => !tab.internal);

  return (
    <div className={`desktop theme-${settings.theme || 'classic'}`} data-theme={settings.theme || 'classic'} onClick={() => { if (openMenu) setOpenMenu(null); if (startOpen) setStartOpen(false); }}>
      <div className="wallpaper-grain" />
      <div className="desktop-icons">
        <DesktopIcon icon={Monitor} label="Мой компьютер" accent="desktop-computer" onClick={() => openRoute('about')} />
        <DesktopIcon icon={Globe2} label="Сеть" accent="desktop-network" onClick={() => openRoute('home')} />
        <DesktopIcon icon={Trash2} label="Корзина" accent="desktop-bin" onClick={() => flashNotice('Корзина пуста. Так и задумано.')} />
        <DesktopIcon icon={Settings} label="Настройки" accent="desktop-settings" onClick={() => openRoute('settings')} />
        <DesktopIcon icon={Clock3} label="Журнал" accent="desktop-history" onClick={() => openRoute('history')} />
      </div>

      {windowVisible && !windowClosed ? (
        <main className={`browser-window${maximized ? ' browser-window-maximized' : ''}${addressFocused ? ' browser-window-addressing' : ''}`} onClick={(event) => { event.stopPropagation(); if (openMenu) setOpenMenu(null); if (startOpen) setStartOpen(false); }}>
          <header className="title-bar" onDoubleClick={toggleMaximize}>
            <div className="titlebar-brand"><LogoMark small /><span>NetScape 95 <i>—</i> {displayTitle}</span><span className="titlebar-status">WORLD WIDE WEB</span></div>
            <div className="window-controls" onMouseDown={(event) => event.stopPropagation()}>
              <WindowControl title="Свернуть" icon={Minus} onClick={() => electron ? window.netScape?.minimize() : setWindowVisible(false)} />
              <WindowControl title={maximized ? 'Восстановить' : 'Развернуть'} onClick={toggleMaximize}>{maximized ? <Square size={10} strokeWidth={2.6} /> : <span className="maximize-glyph" />}</WindowControl>
              <WindowControl title="Закрыть" icon={X} danger onClick={closeApplication} />
            </div>
          </header>

          <div className="menu-row">
            <div className="menu-items">
              {MENU_ITEMS.map((menu) => (
                <div className="menu-wrap" key={menu.label} onClick={(event) => event.stopPropagation()}>
                  <button className={`menu-item${openMenu === menu.label ? ' menu-item-open' : ''}`} type="button" onClick={() => setOpenMenu((value) => value === menu.label ? null : menu.label)}>{menu.label}</button>
                  {openMenu === menu.label && <div className="menu-dropdown">{menu.items.map((item, index) => item.divider
                    ? <div className="menu-separator" key={`separator-${index}`} />
                    : <button key={item.label} type="button" className="menu-option" onClick={() => runMenuAction(item.action)}>{item.icon ? <item.icon size={14} /> : <span className="menu-option-spacer" />}<span>{item.label}</span>{item.shortcut && <small>{item.shortcut}</small>}</button>)}</div>}
                </div>
              ))}
            </div>
            <div className="menu-row-right"><span className="secure-label"><ShieldCheck size={13} /> CHROMIUM INSIDE</span><button type="button" className="menu-more" title="Ещё" onClick={() => setOpenMenu(openMenu === 'more' ? null : 'more')}><MoreHorizontal size={17} /></button>
              {openMenu === 'more' && <div className="menu-dropdown more-dropdown"><button className="menu-option" type="button" onClick={() => { setOpenMenu(null); openRoute('settings'); }}><Settings size={14} /><span>Настройки</span></button><button className="menu-option" type="button" onClick={() => { setOpenMenu(null); openRoute('about'); }}><Info size={14} /><span>О браузере</span></button></div>}
            </div>
          </div>

          <div className="tab-strip" role="tablist" aria-label="Вкладки браузера">
            <div className="tabs-scroll">
              {tabs.map((tab) => (
                <button key={tab.id} role="tab" aria-selected={tab.id === activeId} className={`browser-tab${tab.id === activeId ? ' browser-tab-active' : ''}`} type="button" onClick={() => { setActiveId(tab.id); setWindowVisible(true); setWindowClosed(false); }}>
                  {tab.loading && !tab.internal ? <span className="tab-loader" /> : tab.internal ? <LogoMark small /> : <Globe2 size={12} />}
                  <span className="tab-title">{tab.title || getHost(tab.url)}</span>
                  <span className="tab-close" role="button" aria-label="Закрыть вкладку" onClick={(event) => { event.stopPropagation(); closeTab(tab.id); }}><X size={12} /></span>
                </button>
              ))}
            </div>
            <button className="new-tab-button" type="button" title="Новая вкладка (Ctrl+T)" onClick={() => addTab()}><Plus size={15} /></button>
            <span className="tab-strip-spacer" />
          </div>

          <div className="navigation-toolbar">
            <div className="nav-buttons">
              <button type="button" title="Назад" className="toolbar-button" onClick={goBack} disabled={!activeTab || activeTab.navigationIndex <= 0}><ArrowLeft size={16} /></button>
              <button type="button" title="Вперёд" className="toolbar-button" onClick={goForward} disabled={!activeTab || activeTab.navigationIndex >= activeTab.navigationStack.length - 1}><ArrowRight size={16} /></button>
              <button type="button" title={activeTab?.loading ? 'Остановить' : 'Обновить'} className="toolbar-button reload-button" onClick={reload}><RotateCw size={15} className={activeTab?.loading ? 'spinning' : ''} /></button>
              <button type="button" title="Домашняя страница" className="toolbar-button home-toolbar-button" onClick={() => navigateTo(activeId, settings.startPage)}><Home size={16} /></button>
            </div>
            <form className={`address-form${addressFocused ? ' address-form-focused' : ''}`} onSubmit={submitAddress}>
              <span className={`address-security${activeTab?.url?.startsWith('https:') ? ' address-secure' : ''}`}>
                {activeTab?.url?.startsWith('https:') ? <LockKeyhole size={14} /> : <Globe2 size={15} />}
              </span>
              <input
                ref={addressRef}
                value={addressValue}
                onChange={(event) => setAddressValue(event.target.value)}
                onFocus={(event) => { setAddressFocused(true); event.target.select(); }}
                onBlur={() => setAddressFocused(false)}
                aria-label="Адрес сайта или поисковый запрос"
                placeholder="Введите адрес или поисковый запрос"
                spellCheck="false"
              />
              {addressValue && <button type="button" className="address-clear" aria-label="Очистить адрес" onClick={() => { setAddressValue(''); addressRef.current?.focus(); }}><X size={13} /></button>}
              <span className="address-host-label">{activeTab && !activeTab.internal ? getHost(activeTab.url).toUpperCase() : 'В СЕТИ'}</span>
              <button type="submit" className="address-go" title="Перейти"><ArrowUpRight size={16} /></button>
            </form>
            <button type="button" className={`toolbar-button toolbar-bookmark${isBookmarked ? ' toolbar-bookmarked' : ''}`} title={isBookmarked ? 'Убрать из закладок' : 'Добавить в закладки (Ctrl+D)'} onClick={toggleBookmark}><Star size={16} fill={isBookmarked ? 'currentColor' : 'none'} /></button>
            <button type="button" className="toolbar-button toolbar-settings" title="Настройки" onClick={() => openRoute('settings')}><Settings size={16} /></button>
          </div>

          <div className="bookmarks-toolbar">
            <span className="bookmarks-label"><Star size={12} /> ИЗБРАННОЕ</span>
            {bookmarks.slice(0, 5).map((item) => <button key={`${item.url}-${item.title}`} type="button" className="bookmark-toolbar-item" onClick={() => openBookmarkUrl(item.url)}><SiteGlyph site={{ ...item, glyph: item.glyph || item.title.slice(0, 1), color: item.color || 'default' }} /><span>{item.title}</span></button>)}
            <span className="bookmarks-divider" />
            <button type="button" className="bookmark-toolbar-manage" onClick={() => openRoute('bookmarks')}><MoreHorizontal size={15} /><span>Все закладки</span></button>
            {bookmarks.length === 0 && <span className="bookmarks-empty">Добавьте любимые страницы кнопкой ★</span>}
            <button type="button" className="bookmarks-overflow" title="Открыть закладки" onClick={() => openRoute('bookmarks')}><ChevronDown size={13} /></button>
          </div>

          <main className="browser-viewport">
            {tabs.map((tab) => tab.internal ? (
              <div className={`internal-surface${activeId === tab.id ? ' internal-surface-active' : ''}`} key={tab.id} style={{ display: activeId === tab.id ? 'block' : 'none' }}>
                {getInternalRoute(tab.url) === 'home' && <InternalHome bookmarks={bookmarks} onOpen={openBookmarkUrl} onSearch={(query) => navigateTo(tab.id, query)} onShowBookmarks={() => navigateTo(tab.id, 'netscape://bookmarks')} settings={settings} time={time} />}
                {getInternalRoute(tab.url) === 'settings' && <SettingsPage settings={settings} setSetting={setSetting} onClear={() => setConfirmClear(true)} version={appVersion} />}
                {getInternalRoute(tab.url) === 'history' && <HistoryPage entries={history} onOpen={openBookmarkUrl} onClear={() => setConfirmClear(true)} />}
                {getInternalRoute(tab.url) === 'bookmarks' && <BookmarksPage bookmarks={bookmarks} onOpen={openBookmarkUrl} onRemove={(url) => setBookmarks((previous) => previous.filter((item) => item.url !== url))} onAddCurrent={addCurrentBookmark} currentUrl={activeId === tab.id ? tab.url : ''} />}
                {getInternalRoute(tab.url) === 'downloads' && <DownloadsPage downloads={downloads} />}
                {getInternalRoute(tab.url) === 'about' && <AboutPage version={appVersion} onOpenSettings={() => navigateTo(tab.id, 'netscape://settings')} />}
                {getInternalRoute(tab.url) === 'blocked' && <div className="empty-state blocked-state"><span className="empty-state-icon"><ShieldCheck size={24} /></span><h3>Небезопасный адрес</h3><p>Для вашей защиты поддерживаются только сайты HTTP и HTTPS.</p></div>}
                {!Object.hasOwn(INTERNAL_TITLES, getInternalRoute(tab.url)) && <InternalHome bookmarks={bookmarks} onOpen={openBookmarkUrl} onSearch={(query) => navigateTo(tab.id, query)} onShowBookmarks={() => navigateTo(tab.id, 'netscape://bookmarks')} settings={settings} time={time} />}
              </div>
            ) : <ExternalSurface key={tab.id} tab={tab} active={activeId === tab.id} electron={electron} registerSurface={registerSurface} onMeta={onWebMeta} onLoad={() => onWebMeta(tab.id, { loading: false })} />)}
          </main>

          <footer className="status-bar">
            <span className="status-main"><span className={`status-lamp${activeTab?.loading ? ' status-lamp-loading' : ''}`} />{activeTab?.loading ? 'Загрузка страницы…' : activeTab?.internal ? 'Готово — добро пожаловать в NetScape 95' : 'Готово'}</span>
            <span className="status-center"><Wifi size={12} /> ИНТЕРНЕТ ЕСТЬ</span>
            <span className="status-right"><span>NETSCAPE 95</span><span className="status-blocks"><i /><i /><i /><i /></span><span>100%</span></span>
          </footer>
          <span className="window-resize-grip" aria-hidden="true"><i /><i /><i /></span>
        </main>
      ) : (
        <div className="closed-window-note"><LogoMark /><span>{windowClosed ? 'NetScape 95 закрыт' : 'Окно свернуто'}</span><button type="button" onClick={() => { setWindowVisible(true); setWindowClosed(false); setStartOpen(false); }}>Восстановить <ChevronRight size={13} /></button></div>
      )}

      {startOpen && <div className="start-menu" onClick={(event) => event.stopPropagation()}>
        <div className="start-menu-ribbon"><strong>NETSCAPE <span>95</span></strong><small>ИНТЕРНЕТ В КАРМАНЕ</small></div>
        <div className="start-menu-items">
          <button type="button" onClick={() => { setStartOpen(false); setWindowVisible(true); setWindowClosed(false); openRoute('home'); }}><span className="start-menu-icon start-menu-blue"><Globe2 size={17} /></span><span><strong>Интернет</strong><small>Открыть NetScape 95</small></span><ChevronRight size={13} /></button>
          <button type="button" onClick={() => { setStartOpen(false); setWindowVisible(true); setWindowClosed(false); openRoute('bookmarks'); }}><span className="start-menu-icon start-menu-yellow"><Bookmark size={16} /></span><span><strong>Закладки</strong><small>Сохранённые страницы</small></span><ChevronRight size={13} /></button>
          <button type="button" onClick={() => { setStartOpen(false); setWindowVisible(true); setWindowClosed(false); openRoute('history'); }}><span className="start-menu-icon start-menu-green"><Clock3 size={16} /></span><span><strong>Журнал</strong><small>Недавно просмотренное</small></span><ChevronRight size={13} /></button>
          <div className="start-menu-separator" />
          <button type="button" onClick={() => { setStartOpen(false); setWindowVisible(true); setWindowClosed(false); openRoute('settings'); }}><span className="start-menu-icon start-menu-gray"><Settings size={16} /></span><span><strong>Настройки</strong><small>Свойства NetScape 95</small></span><ChevronRight size={13} /></button>
          <button type="button" onClick={closeApplication}><span className="start-menu-icon start-menu-red"><X size={16} /></span><span><strong>Завершение работы…</strong><small>До новых встреч</small></span><ChevronRight size={13} /></button>
        </div>
        <div className="start-menu-footer"><span>БУДУЩЕЕ БЫЛО ЗДЕСЬ.</span><span>✳</span></div>
      </div>}

      <footer className="taskbar" onClick={(event) => event.stopPropagation()}>
        <button className={`start-button${startOpen ? ' start-button-active' : ''}`} type="button" onClick={() => { setStartOpen((value) => !value); if (!windowVisible || windowClosed) { setWindowVisible(true); setWindowClosed(false); } }}>
          <StartFlag /><span>Пуск</span>
        </button>
        <span className="taskbar-divider" />
        <button className={`taskbar-app-button${windowVisible && !windowClosed ? ' taskbar-app-active' : ''}`} type="button" onClick={() => { setWindowVisible(true); setWindowClosed(false); setStartOpen(false); }}>
          <LogoMark small /><span>NetScape 95{activeTab && activeTab.title !== 'Новая вкладка' ? ` — ${activeTab.title}` : ''}</span>
        </button>
        <span className="taskbar-spacer" />
        <div className="system-tray"><span className="tray-connection" title="Подключено к сети"><Wifi size={14} /></span><span className="tray-divider" /><span className="tray-time" title={clock.toLocaleDateString('ru-RU')}>{time}</span><span className="tray-calendar">{clock.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })}</span></div>
      </footer>

      {notice && <div className="toast-message"><span><Check size={14} /></span>{notice}</div>}
      {confirmClear && <div className="dialog-scrim" onClick={() => setConfirmClear(false)}><section className="classic-dialog" role="dialog" aria-modal="true" aria-labelledby="clear-title" onClick={(event) => event.stopPropagation()}>
        <header className="dialog-titlebar"><LogoMark small /><span>Подтверждение</span><button type="button" onClick={() => setConfirmClear(false)} aria-label="Закрыть"><X size={13} /></button></header>
        <div className="dialog-content"><span className="dialog-warning"><Trash2 size={19} /></span><div><strong id="clear-title">Очистить журнал просмотров?</strong><p>История будет удалена с этого устройства. Закладки останутся нетронутыми.</p></div></div>
        <div className="dialog-actions"><button className="classic-button" type="button" onClick={() => setConfirmClear(false)}>Отмена</button><button className="classic-button classic-button-primary" type="button" onClick={clearHistory}>Очистить журнал</button></div>
      </section></div>}
    </div>
  );
}

export default App;
