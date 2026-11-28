# Anime Rift V69 — cuentas y guardado en la nube (Android y Windows)

Android usa Firebase Authentication y Cloud Firestore mediante SDK nativo.
Windows usa los SDK web de Firebase desde Electron, en una ventana aislada
sin acceso a Node. Ambos comparten las mismas colecciones y la misma cuenta
con usuario y contraseña. **El multijugador no está habilitado**.

## Lo que hay en esta compilación

- Acceso Google en Android, además de usuario único + contraseña de 8–72
  caracteres en Android y Windows.
- Enlace opcional de contraseña a la misma cuenta Google, desde el perfil.
- Perfil privado por UID: usuario único, apodo y fotografía de galería, reducida a
  JPEG de 128 px y guardada como texto comprimido en Firestore.
- Guardado privado por UID: estadísticas, maestrías, historia, colección,
  ajustes, controles y música. El juego mantiene una copia local.
- Sincronización después de cambios, y acciones de subir/restaurar desde Perfil.
- Si el celular contiene progreso y Firebase tiene otro guardado, el usuario
  **elige** qué versión usar. Antes de restaurar se deja una copia local.
- Al abrir la APK o el EXE se puede reanudar la sesión de Firebase del dispositivo.
- Una partida guardada en Android puede restaurarse en Windows y viceversa
  entrando con el mismo usuario. No se mezclan dos partidas a la vez.

**Google en Windows:** se implementó el flujo OAuth Desktop con el navegador
predeterminado, retorno local y PKCE. Antes de usarlo debes registrar un
cliente OAuth de tipo **Aplicación de escritorio** en Google Cloud Console,
y poner su **ID público** en `windows/google-desktop-client.json`. Nunca
incluyas el secreto. La app de prueba trae el ID en blanco hasta configurarlo.
El botón de Google no usa una ventana incrustada del juego.

## Configuración imprescindible en Firebase Console

Proyecto: `anime-rift-c8684` · App Android: `com.animerift.v69`.

1. **Authentication → Método de acceso**: conservar Google y activar
   **Correo electrónico/Contraseña** (sin activar enlace por correo si no se necesita).
2. **Firestore Database → Crear base de datos**: elegir base `(default)`, región
   adecuada y modo producción. La base no se crea automáticamente desde la APK.
3. **Firestore Database → Reglas**: sustituir el contenido por
   [`firebase/firestore.rules`](firebase/firestore.rules) y pulsar **Publicar**.
   Si el proyecto ya tiene reglas para otras aplicaciones, combinarlas sin
   eliminar las existentes.
4. Abrir la APK o el EXE nuevo con conexión, iniciar sesión y entrar a **Perfil**.
   Comprobar que aparezca «Guardado en la nube ✓» después de jugar.

### Acceso dentro del juego

El portal inicial conserva Google e invitado, sin formularios de contraseña.
La creación de usuario y el inicio con contraseña están en **Perfil → Cuenta**.
Desde ahí también se cambia la foto y se controla la sincronización.

### Preparar Google para el EXE

1. Google Cloud Console → APIs y servicios → Credenciales → Crear credenciales.
2. Seleccionar **ID de cliente OAuth → Aplicación de escritorio**, en el
   proyecto Firebase `anime-rift-c8684`.
3. Copiar **solo el ID de cliente** (termina en `.apps.googleusercontent.com`).
4. Colocar ese ID en `windows/google-desktop-client.json` y recompilar Windows.
5. Si la pantalla OAuth está en pruebas, agregar tu cuenta a los usuarios
   de prueba y verificar que Google siga habilitado en Firebase Auth.

Windows abrirá tu navegador normal y recibirá el resultado en una dirección
local temporal (`127.0.0.1`). El ID de cliente no es una contraseña.

### Usuarios únicos

Los usuarios con contraseña se autentican con Firebase Auth usando un correo
**interno sintético** (`usuario@accounts.animerift.invalid`), para no solicitar
una dirección personal. Firebase comprueba la contraseña; nunca se guarda ni
en Firestore ni en el guardado local. El nombre es único por la cuenta de Auth
y por la reserva inmutable en `v69Handles/{usuario}`. Los usuarios Google pueden
elegir un nombre único desde Perfil.

**Limitación:** las cuentas que solo usan usuario/contraseña no tienen un correo
real al que enviar la recuperación automática. Recomendamos vincularlas a una
cuenta Google cuando el flujo de vinculación esté disponible. En esta versión
se puede vincular contraseña a una cuenta que ya tiene Google, pero no se
puede vincular Google a una cuenta creada únicamente con contraseña.

### Windows y configuración pública

El EXE empaqueta solamente `apiKey`, `projectId` y `authDomain` públicos
obtenidos del `google-services.json` ya integrado. No empaqueta credenciales
privadas, contraseñas ni acceso administrador. Si la API key del proyecto tiene
una restricción de uso exclusivamente Android, el inicio en Windows requerirá
una clave de aplicación web del mismo Firebase (sin modificar las reglas).

### Fotos y costos

El proyecto está en el plan Spark. Cloud Storage para Firebase requiere Blaze,
así que no se usa. Las fotografías se recortan/comprimen en el dispositivo
y se incluyen en el documento privado del perfil, con límite de 48 KB.

### Guardados y seguridad

- Firestore restringe perfiles y partidas al `request.auth.uid` propietario.
- El juego sincroniza solo claves conocidas, sin copiar contraseñas ni tokens.
- La restauración de nube sobre progreso local requiere confirmación, excepto
  si el dispositivo no tiene progreso significativo.
- No usar la misma cuenta simultáneamente en dos dispositivos: por ahora se
  sincroniza el guardado completo, no se fusionan dos partidas diferentes.
- Las claves de firma y la V68 estable no se modifican.

## Estado de implementación

La APK necesita verificación manual en un celular real y el EXE en Windows:
registro, sesión Google (Android), inicio con usuario (ambos), reglas Firestore,
galería, cerrar/reabrir y recuperar progreso entre teléfono y PC. Compilar y
pasar pruebas no equivale a haber verificado la nube con Firebase real.
