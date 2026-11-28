# Anime Rift V69 — desarrollo de cuentas y salas privadas

Esta rama amplía el **kit V68** sin modificar los dos ZIP originales que ya funcionan. El juego sigue siendo una **APK Android** y un **EXE Windows**, no una página web. La V68 permanece en `main`.

## Qué funciona en esta etapa

- Una pantalla de acceso manga/pixel-art con Kaien, grieta dimensional, tipografía en blanco y negro y controles adaptables, añadida a ambos juegos al compilar.
- **Invitado local:** apodo de hasta 20 caracteres, ID local persistente, acceso al juego sin conexión y sin registro. Las partidas de la V68 siguen usando su guardado local original.
- Interfaz adaptable a teléfonos horizontales y ventanas de PC, con desplazamiento en pantallas pequeñas.
- **Servidor prototipo** de salas de 2 jugadores: código privado de 6 caracteres, selección de índices de 118 luchadores, confirmar listo y transporte de `input`/`state` por WebSocket.
- Pruebas unitarias para el instalador de interfaz y reglas de las salas.

## Qué aún NO funciona

- **Android:** integración nativa de Google/Firebase incorporada. Requiere registrar la huella SHA-1 y descargar la configuración actualizada antes de probar una sesión; aún no ha sido validada en un teléfono.
- **Windows:** inicio con Google pendiente del cliente OAuth de escritorio y el flujo con navegador del sistema. No se muestra una sesión falsa.
- No existe sincronización de progreso entre Android y Windows. Las identidades invitadas no son cuentas y su ID no sirve como prueba de autenticación.
- Las salas todavía **no están conectadas al combate del juego**. La API WebSocket permite probar el protocolo, no una pelea en red completa.
- No hay servidor desplegado, moderación, base de datos ni cuentas online. El servidor demo no es apto para exponerse públicamente sin autenticación, TLS, límites y controles adicionales.

## Compilación V69

La preparación de la V69 usa los mismos ZIP del release privado `v68-fuentes`:

```bash
node scripts/prepare.mjs pc
node scripts/prepare.mjs cel
```

El script `scripts/v69/install.mjs` añade `v69/access.css`, `v69/config.js` y `v69/access.js` a los archivos ya optimizados. El juego original no se reescribe, salvo la inserción de las etiquetas de carga.

La Action `Compilar Anime Rift V69` genera artefactos separados de la V68 al recibir cambios en `v69-cuentas`.

**Importante:** el APK V69 usa un identificador de aplicación nuevo (`com.animerift.v69`) para poder instalarse **junto a V68** durante las pruebas, sin obligarte a desinstalar la versión que ya funciona ni borrar sus partidas locales. El progreso de ambas instalaciones todavía es independiente. Como la APK es de depuración, futuras compilaciones pueden necesitar una firma fija para actualizarse sobre sí mismas.

## Prototipo de salas

Desde `multiplayer/`:

```bash
npm install
npm test
npm start
```

Por defecto escucha solo en `127.0.0.1:8787`. Un cliente WebSocket puede enviar:

```json
{"type":"create","name":"Kaien"}
{"type":"join","code":"ABC234","name":"Jugador"}
{"type":"select","fighter":5}
{"type":"ready","value":true}
{"type":"relay","kind":"input","payload":{"dash":true}}
{"type":"relay","kind":"state","payload":{"tick":1}}
{"type":"leave"}
```

`relay:state` lo envía únicamente el anfitrión. El servidor no valida el motor de combate ni puede impedir toda trampa. El nombre de personaje por índice deberá enlazarse con la lista real del juego antes de habilitar multijugador.

## Para conectar Google de verdad

1. Crear un proyecto Firebase propio y habilitar Google como proveedor en Authentication.
2. Registrar las aplicaciones Android y Windows y configurar las credenciales de OAuth, SHA y URI apropiadas.
3. Implementar **inicio de sesión en navegador del sistema o SDK nativo**, no incrustar la página de Google en la WebView.
4. Verificar credenciales en un backend, definir reglas de acceso por usuario y conectar el guardado real del juego; después habilitar el botón.
5. Probar inicio, cierre de sesión, restauración y sincronización en ambos sistemas antes de lanzar V69.

No se deben poner secretos de OAuth ni credenciales administrativas en `config.js`, el HTML o el repositorio.

## Firebase V69 (Android)

La configuración pública `android-app/google-services.json` corresponde a `com.animerift.v69`. El botón usa el SDK nativo con Credential Manager, sin abrir Google dentro de la WebView. Se distribuye como APK de prueba.

GitHub Actions reutiliza una `debug.keystore` **solo para pruebas** mediante caché y escribe el SHA-1 en el resumen del trabajo Android. Agrega ese SHA-1 en Firebase > Configuración del proyecto > Tu aplicación Android, descarga de nuevo `google-services.json` y actualízalo en el repositorio. La caché puede caducar; antes de distribuir públicamente se necesitará una clave de firma de producción protegida. No compartas secretos de cuentas de servicio. El progreso sigue siendo local incluso al iniciar con Google.

## Cuentas y partidas sincronizadas (Android)

Consulta [README-V69-ACCOUNTS.md](README-V69-ACCOUNTS.md): acceso con usuario único y contraseña, perfil y foto de galería, respaldo automático en Firebase y configuración necesaria de Firestore. El multijugador sigue deshabilitado en el juego. En Windows las cuentas siguen pendientes y funciona el invitado local.
