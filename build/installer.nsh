; Custom NetScape 95 welcome/finish copy for the NSIS assisted installer.
; The illustrated left panel, header strip, application icon, and colors are
; configured in package.json. NSIS keeps familiar install/upgrade mechanics.
!define MUI_WELCOMEPAGE_TITLE "Добро пожаловать в NetScape 95"
!define MUI_WELCOMEPAGE_TEXT "Старый интернет. Новый взгляд.$\r$\n$\r$\nУстановщик разместит браузер на вашем компьютере, добавит ярлык в меню «Пуск» и (по желанию) на рабочий стол.$\r$\n$\r$\nChromium внутри. Настроение 1995-го снаружи."
!define MUI_FINISHPAGE_TITLE "Готово — пора в интернет!"
!define MUI_FINISHPAGE_TEXT "NetScape 95 установлен и готов к первому запуску.$\r$\n$\r$\nНажмите «Готово», чтобы открыть браузер."
!define MUI_UNWELCOMEPAGE_TITLE "Удаление NetScape 95"
!define MUI_UNWELCOMEPAGE_TEXT "Мастер удалит приложение NetScape 95 с этого компьютера. Ваши настройки и закладки останутся в профиле пользователя."
!define MUI_BGCOLOR "F2F1EA"
!define MUI_TEXTCOLOR "344348"

!macro customHeader
  BrandingText "NetScape 95  |  THE WEB, REWIND."
!macroend
