@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Preparando ANIME RIFT V68 para Windows...
node scripts\prepare.mjs pc || goto :error
call npm install --prefix windows --no-audit --no-fund || goto :error
call npm --prefix windows run dist || goto :error
echo.
echo EXE generado: windows\dist\Anime_Rift_V68_Windows.exe
pause
exit /b 0
:error
echo.
echo Ocurrio un error. Revisa que Node.js y el ZIP de PC esten disponibles.
pause
exit /b 1
