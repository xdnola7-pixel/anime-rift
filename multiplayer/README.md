# Anime Rift V71 · Salas multijugador (beta)

Esta rama prepara un **servidor real de salas** y el lobby en EXE/Android.
Los combates del juego V68/V70 aún **no están sincronizados**; el protocolo
`relay` queda reservado para integrar el motor de pelea sin reemplazar sus
animaciones ni las habilidades únicas de los personajes.

## Implementado

- Hasta **5 participantes** en una sala; públicas (lista, búsqueda) y privadas (código).
- Sesión obligatoria de Firebase Authentication, verificada **en el servidor**.
- Selección de uno de 118 luchadores, mapas Neo Tokio / Templo Sakura / El Vacío.
- Estado de listo, carga sincronizada, frases motivadoras, salida y reemplazo de anfitrión.
- Solo el anfitrión puede enviar estados de combate; otros envían entradas al anfitrión.
- Sin chat público, sin correos visibles, sin tokens en URLs ni secretos dentro del EXE.
- Límite de conexiones, carga, tamaño y frecuencia de mensajes.

## Pruebas

```sh
cd multiplayer
npm ci
npm test
node --test ../scripts/v71/v71.test.mjs
```

El servidor en modo real usa **Firebase Admin** y valida tokens emitidos por
el proyecto `anime-rift-c8684`. Debe ejecutarse con credenciales de servidor
mediante Google Application Default Credentials (por ejemplo, identidad de
servicio gestionada por el proveedor de hosting). No publiques esas claves.

## Publicar en Internet (pendiente de elegir alojamiento)

1. Publicar `multiplayer/Dockerfile` en un servicio con HTTPS/WSS y conexiones
   WebSocket persistentes. Configurar `FIREBASE_PROJECT_ID=anime-rift-c8684`.
2. Conceder a ese servicio una identidad de Google Cloud adecuada para que
   Firebase Admin pueda validar las sesiones.
3. Configurar `RIFT_SERVER_URL=wss://tu-servidor.example.com` al compilar
   **tanto** el EXE como el APK. Es una dirección pública, nunca una clave.
4. Probar dos dispositivos diferentes. Una sala se elimina cuando el último
   jugador se desconecta; esta beta usa memoria del proceso.

Para pruebas locales se admite `ws://localhost:8787` únicamente desde
la misma PC. Ese valor no sirve para que otros jugadores entren por Internet.

## Próximo paso antes de anunciar el modo online como jugable

Integrar el motor de combate para 2–5 luchadores con simulación autoritativa,
movimientos, golpes, habilidades y estados sincronizados; luego desplegar
el servidor y validar los APK/EXE firmados. **No usar aún en partidas clasificadas
ni entregar recompensas**, porque un anfitrión modificado podría falsificar
los estados de combate en el protocolo beta.
