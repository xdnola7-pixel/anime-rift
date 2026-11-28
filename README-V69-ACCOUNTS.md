# Anime Rift V69 — cuentas y guardado en la nube (Android)

La versión de Android integra Firebase Authentication y Cloud Firestore mediante
SDK nativo. Windows conserva el modo invitado por ahora; **no se ha habilitado
el multijugador**.

## Lo que hay en esta compilación

- Acceso Google ya existente, además de usuario único + contraseña de 8–72 caracteres.
- Enlace opcional de contraseña a la misma cuenta Google, desde el perfil.
- Perfil privado por UID: usuario único, apodo y fotografía de galería, reducida a
  JPEG de 128 px y guardada como texto comprimido en Firestore.
- Guardado privado por UID: estadísticas, maestrías, historia, colección,
  ajustes, controles y música. El juego mantiene una copia local.
- Sincronización después de cambios, y acciones de subir/restaurar desde Perfil.
- Si el celular contiene progreso y Firebase tiene otro guardado, el usuario
  **elige** qué versión usar. Antes de restaurar se deja una copia local.
- Al abrir la APK se puede reanudar la sesión nativa de Firebase.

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
4. Abrir la APK nueva con conexión, iniciar sesión y entrar a **Perfil**.
   Comprobar que aparezca «Guardado en la nube ✓» después de jugar.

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

La APK necesita verificación manual en un celular real: registro usuario/
contraseña, sesión Google, reglas Firestore, fotografía de galería, cerrar/reabrir
y recuperar progreso en otro dispositivo. La compilación y las pruebas no
equivalen a haber comprobado estos casos en teléfonos.
