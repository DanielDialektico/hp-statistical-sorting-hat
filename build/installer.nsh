; La instalación es por usuario. El asistente omite la elección de instalación global.
!macro customInstallMode
  StrCpy $isForceCurrentInstall "1"
!macroend

!macro customWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Instalar Sombrero de Dialéktico"
  !define MUI_WELCOMEPAGE_TEXT "Este asistente instalará la aplicación para tu cuenta de Windows. Pulsa Siguiente para continuar."
  !insertmacro MUI_PAGE_WELCOME

  !define MUI_FINISHPAGE_TITLE "Instalación completada"
  !define MUI_FINISHPAGE_RUN_TEXT "Abrir Sombrero de Dialéktico"
!macroend
