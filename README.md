<div align="center">
  <img src="assets/readme-banner.svg" alt="NetScape 95 — ретро-браузер на современном Chromium" width="100%" />

  <h1>NetScape 95</h1>
  <p><strong>Старый интернет. Новый взгляд.</strong></p>
  <p>Ретро-оболочка в духе Windows 95, современный Chromium внутри — и немного ностальгии при каждом запуске.</p>

  <p>
    <a href="https://github.com/ThatPawsAtYou/NetScape95/releases"><img src="https://img.shields.io/github/v/release/ThatPawsAtYou/NetScape95?style=flat-square&color=bf6b50&label=релиз" alt="Latest release" /></a>
    <a href="https://github.com/ThatPawsAtYou/NetScape95/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/ThatPawsAtYou/NetScape95/ci.yml?style=flat-square&label=сборка" alt="Build status" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/ThatPawsAtYou/NetScape95?style=flat-square&color=527e70" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/Chromium-Electron-436d91?style=flat-square" alt="Chromium and Electron" />
  </p>
</div>

---

## О проекте

NetScape 95 — настольный браузер с характером старого Windows: бирюзовый рабочий стол, выпуклые серые панели, синие заголовки окон и собственная стартовая страница. Внутри — Electron и движок Chromium, снаружи — аккуратная ретро-эстетика, которую приятно не закрывать.

> **Windows x64:** установщик и portable-версия доступны во вкладке [Releases](https://github.com/ThatPawsAtYou/NetScape95/releases). Установщик проведёт через выбор папки и создание ярлыков; portable `.exe` запускается без установки.

### Что уже есть

- **Вкладки и навигация** — назад, вперёд, обновить, домашняя страница и адресная строка с поиском.
- **Быстрый старт** — своя стартовая страница, поиск и подборка полезных сайтов.
- **Закладки, история и загрузки** — встроенные разделы, поиск по журналу и сохранение настроек на устройстве.
- **Настройки** — поисковая система, стартовая страница, защита, уведомления о загрузках и четыре цвета рабочего стола.
- **Сочетания клавиш** — `Ctrl+T`, `Ctrl+W`, `Ctrl+L`, `Ctrl+R`, `Ctrl+H`, `Ctrl+J` и другие.
- **Установщик Windows** — собственная иконка и иллюстрированные страницы приветствия и завершения.
- **Русский интерфейс** — без сторонних шрифтов, трекеров и обязательного подключения для запуска.

## Демонстрация

Веб-демо показывает внешний вид и локальные страницы браузера. Из-за ограничений встраивания некоторые сайты не открываются во фрейме; Windows-сборка загружает их напрямую через Chromium.

1. Запустите проект по инструкции ниже.
2. Нажмите **Пуск → Интернет**, откройте **Настройки** и попробуйте сменить цвет рабочего стола.
3. Добавьте страницу в закладки кнопкой со звёздочкой рядом с адресной строкой.

## Установка и запуск

### Windows

Откройте [Releases](https://github.com/ThatPawsAtYou/NetScape95/releases) и выберите подходящий файл:

- `NetScape95-<версия>-x64.exe` — установщик с выбором папки и созданием ярлыков.
- `NetScape95-<версия>-x64-portable.exe` — portable-версия, запускается без установки.

### Запуск демо и разработка

Требуется Node.js 22 или новее.

```bash
git clone https://github.com/ThatPawsAtYou/NetScape95.git
cd NetScape95
npm ci
npm run dev
```

Для настольной Chromium-версии на Windows:

```bash
npm run electron:dev
```

Чтобы собрать установщик локально на Windows:

```bash
npm run dist:win
```

Сборки Linux AppImage и Windows-инсталлятор настроены отдельно. Выходные файлы сохраняются в `release/` и не добавляются в Git.

## Как выпускаются релизы

1. Обновите `version` в `package.json`.
2. Создайте GitHub Release по тегу версии, например `v1.0.1`.
3. Workflow `Windows release` соберёт Windows x64 установщик и portable `.exe`, затем приложит оба файла к Release.

Для публикации используется только `GITHUB_TOKEN` workflow — секреты разработчика в репозитории не нужны.

## Технологии

| Часть | Технологии |
| --- | --- |
| Интерфейс | React, Vite, CSS |
| Настольная оболочка | Electron, Chromium |
| Установщик Windows | electron-builder, NSIS |
| Иконка и графика установщика | SVG + ресурсы Windows `.ico` / `.bmp` |

## Приватность и безопасность

Закладки, история и настройки интерфейса хранятся в локальном профиле. У внешних сайтов нет доступа к Node.js-окружению приложения; нестандартные протоколы и произвольные разрешения сайтов по умолчанию запрещены. На веб-демо внешние страницы открываются в изолированном `iframe` и могут быть ограничены самими сайтами.

## Вклад и лицензия

Идеи, баг-репорты и pull request'ы приветствуются. Проект распространяется по лицензии [MIT](LICENSE).

<div align="center">
  <sub>Сделано с любовью к интернету · <strong>THE WEB, REWIND.</strong></sub>
</div>
