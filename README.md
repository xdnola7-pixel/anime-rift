# ANIME RIFT V68 — KIT DE COMPILACIÓN (ANDROID + WINDOWS)

Este kit prepara **la misma V68 Jukebox Dimensional**: la versión de escritorio y la versión móvil, con sus 26 canciones (12 integradas y 14 archivos en `audio/v68/`). No publica ninguna página web ni necesita servidor para jugar.

**Estado:** proyectos y automatizaciones preparados. Un `.apk` o `.exe` real solo aparecerá después de ejecutar la compilación con las herramientas de Android/Windows. No basta con cambiarle la extensión a un HTML.

## 1. Copia los dos ZIP de V68

Pon estos archivos **sin descomprimir** dentro de la carpeta `sources/` (si ya vienen en la descarga, puedes saltarte este paso):

- `Anime_Rift_V68_PC_Jukebox_PRUEBA.zip`
- `Anime_Rift_V68_CEL_Jukebox_PRUEBA.zip`

El icono blanco y negro de Kaien con la hoz violeta **ya viene incluido** en `branding/`.

## 2. Crear el EXE en Windows 10/11

Instala primero [Node.js 22 o superior](https://nodejs.org/).

Después haz doble clic en **`CREAR_EXE.bat`**. El archivo final estará en:

`windows/dist/Anime_Rift_V68_Windows.exe`

Es un `.exe` **portable**, sin necesidad de instalador, con los recursos del juego dentro. La compilación debe hacerse en Windows; requiere conexión para descargar Electron la primera vez.

Comandos equivalentes:

```powershell
node scripts/prepare.mjs pc
npm install --prefix windows --no-audit --no-fund
npm --prefix windows run dist
```

## 3. Crear el APK en Windows

Necesitas [Node.js 22 o superior](https://nodejs.org/) y [Android Studio](https://developer.android.com/studio) con su **Android SDK** instalado. Abre `SDK Manager` una vez para completar los componentes. El compilador descarga Gradle y las dependencias si faltan.

Después haz doble clic en **`CREAR_APK.bat`**. El archivo final estará en:

`android-app/android/app/build/outputs/apk/debug/app-debug.apk`

Este es un **APK de depuración para instalar y probar** en tu teléfono; no es una versión firmada para una tienda. La app abre en horizontal y usa el icono de Kaien. El juego viene dentro del APK y funciona sin conexión después de instalarlo.

Comandos equivalentes (PowerShell, desde la raíz del kit):

```powershell
node scripts/prepare.mjs cel
cd android-app
npm install --no-audit --no-fund
npx cap add android      # solo la primera vez
npx cap sync android
node ../scripts/brand-android.mjs
cd android
./gradlew.bat assembleDebug
```

Si ya existe `android-app/android`, no ejecutes otra vez `npx cap add android`.

## 4. Alternativa: compilar los dos desde GitHub Actions

Esta opción evita instalar Android Studio en tu PC. **No crea una web**: GitHub simplemente presta sus máquinas para construir los archivos.

1. Crea un repositorio **privado** en GitHub y sube el contenido de este kit (sin `sources/*.zip`, ni `windows/game/`, ni `android-app/www/`).
2. En la sección **Releases**, crea un release con etiqueta exacta `v68-fuentes` y adjunta los **dos ZIP originales de V68**. Son demasiado grandes para subirlos como archivos normales de Git.
3. En **Actions**, abre `Compilar Anime Rift V68` y pulsa **Run workflow**.
4. Cuando terminen los dos trabajos, descarga los artefactos `Anime-Rift-V68-Windows-EXE` y `Anime-Rift-V68-Android-APK`.

La primera ejecución puede tardar varios minutos. Si falla una dependencia por una actualización futura, revisa el registro del trabajo. El flujo no distribuye el juego públicamente.

## 5. Consideraciones

- **Android:** el HTML móvil y la música ocupan bastante espacio. Se debe probar rendimiento, memoria, sonido y controles en un Samsung Galaxy A17 u otro Android real; preparar el proyecto no equivale a verificar que corra bien en ese modelo.
- **Windows:** `F11` alterna pantalla completa. Windows puede avisar que el EXE no está firmado; no se ha configurado certificado de firma.
- **Partidas guardadas:** Windows (Electron) y Android (WebView) guardan datos localmente **por separado**. Los progresos del HTML suelto no se importan automáticamente. Se puede usar la exportación/importación del juego si existe para esos datos.
- **Distribución:** utiliza música, imágenes y otros recursos solo si tienes los permisos necesarios. Una prueba privada de instalación no constituye una autorización para publicar canciones comerciales.
- **Cuentas y multijugador:** este kit empaqueta la V68 offline. No incluye todavía inicio de sesión de Google, sincronización ni servidores multijugador.

## Estructura

```text
Anime_Rift_V68_Build_Kit/
  sources/                  <- pega aquí los 2 ZIP originales
  branding/                 <- icono aprobado, PNG/ICO y recursos Android
  scripts/                  <- prepara y verifica los archivos
  windows/                  <- proyecto Electron para el EXE
  android-app/              <- proyecto Capacitor para el APK
  .github/workflows/        <- compilación automatizada en GitHub
  CREAR_EXE.bat
  CREAR_APK.bat
```

**Versión:** V68 · Jukebox Dimensional · sin publicación web.
