# Anime Rift V69 — cuentas Android y Windows

Esta rama amplía el **kit V68** sin modificar los dos ZIP originales que ya funcionan. El juego sigue siendo una **APK Android** y un **EXE Windows**, no una página web. La V68 permanece en `main`.

## Qué funciona en esta etapa

- Pantalla de acceso manga/pixel-art con Kaien, tanto en APK como en EXE.
- Invitado local para jugar sin internet y sin registro.
- Cuentas con **usuario único y contraseña** en Android y Windows, mediante Firebase Authentication.
- Perfil personalizable: nombre de usuario, apodo y foto de galería comprimida en privado. El registro con contraseña se hace dentro de **Perfil → Cuenta**, no en la portada.
- **Guardado en la nube compartido entre APK y EXE**: estadísticas, personajes, historia, colección y ajustes usando Cloud Firestore. Se mantiene una copia local.
- Posibilidad de subir una partida o restaurarla manualmente. Ante conflictos no se sobreescribe progreso de forma silenciosa.
- Google nativo en Android. Quienes vincularon contraseña a una cuenta Google pueden usar dicha contraseña en PC.
- El servidor prototipo de salas está aislado y **no está habilitado en el juego**.

## Limitaciones pendientes

- **Google Windows** usa OAuth Desktop con el navegador del sistema, PKCE y retorno local. Necesita registrar el cliente OAuth de escritorio y colocar su ID público en `windows/google-desktop-client.json` antes de compilar; no se distribuye un ID inventado.
- Firebase Authentication (Correo/Contraseña) y Firestore con sus reglas necesitan estar activados en el proyecto. Ver [README-V69-ACCOUNTS.md](README-V69-ACCOUNTS.md).
- La sincronización real entre dos dispositivos requiere una prueba manual tras configurar Firebase. Las pruebas automáticas validan los datos y la compilación.
- El multijugador y las salas no están conectados con el combate.

## Compilación V69

La preparación de la V69 usa los mismos ZIP del release privado `v68-fuentes`:

```bash
node scripts/prepare.mjs pc
node scripts/prepare.mjs cel
```

El instalador añade acceso, estilo, perfil y el puente de guardado a ambos juegos sin modificar el motor V68. Android carga el adaptador Firebase nativo; Windows compila un adaptador con el SDK web de Firebase y configuración pública del mismo proyecto.

La Action `Compilar Anime Rift V69` genera artefactos separados de la V68 al recibir cambios en `v69-cuentas`.

**Importante:** el APK V69 usa un identificador de aplicación nuevo (`com.animerift.v69`) para poder instalarse **junto a V68** durante las pruebas, sin obligarte a desinstalar la versión que ya funciona ni borrar sus partidas locales. El progreso de ambas instalaciones todavía es independiente. La firma de depuración se reutiliza por caché y su SHA-1 se comprueba contra Firebase al compilar. Las siguientes compilaciones de prueba se pueden instalar sobre V69 conservando sus datos, siempre que la firma se mantenga.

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

## Firebase y cuentas

Consulta [README-V69-ACCOUNTS.md](README-V69-ACCOUNTS.md) para preparar Firebase y probar el acceso con usuario, el perfil, las fotos y la nube.

- Android usa Google nativo o usuario/contraseña.
- Windows usa usuario/contraseña y tiene preparado el inicio con Google externo (requiere configurar el ID OAuth de escritorio).
- Ambos guardan en las mismas colecciones privadas y permiten retomar una partida con el mismo UID.
- El EXE incluye solo configuración pública de Firebase, sin secretos de servicio ni contraseñas.
- La V68 estable en main sigue intacta.
