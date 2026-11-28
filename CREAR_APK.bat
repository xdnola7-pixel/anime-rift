@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Preparando ANIME RIFT V68 para Android...
node scripts\prepare.mjs cel || goto :error
cd android-app
call npm install --no-audit --no-fund || goto :error
if not exist android\gradlew.bat (
  call npx cap add android || goto :error
)
call npx cap sync android || goto :error
node ..\scripts\brand-android.mjs || goto :error
cd android
call gradlew.bat assembleDebug || goto :error
echo.
echo APK generado: android-app\android\app\build\outputs\apk\debug\app-debug.apk
pause
exit /b 0
:error
echo.
echo Ocurrio un error. Revisa Node.js, Android Studio, el Android SDK y el ZIP de celular.
pause
exit /b 1
