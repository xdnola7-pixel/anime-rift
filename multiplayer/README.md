# Anime Rift V71 · Multijugador todos contra todos (beta)

La rama `v71-multijugador` ya conecta el **motor de combate real** a las salas.
Los jugadores eligen personajes, sincronizan la carga y combaten con hasta
cinco luchadores en el mismo escenario. El anfitrión ejecuta la física;
los demás envían controles y reciben posiciones, salud y animaciones.

**La implementación todavía no equivale a un servicio online publicado.**
Se necesita alojar un servidor WSS, configurar su dirección en ambos paquetes
y jugar una partida real entre PC y Android antes de llamarlo listo para todos.

## Incluido en el juego

- Salas públicas, búsqueda rápida y privadas de seis caracteres.
- De dos a cinco jugadores, sin chat público; Google o usuario conectado a Firebase.
- Selección entre 118 luchadores y tres escenarios online iniciales:
  Neo Tokio, Templo Sakura y El Vacío.
- Estado de listo, carga de sprites/mapa, frases de espera y arranque sincronizado.
- Combate real usando `makeFighter`, `attack`, `stepFighter`, `hit`,
  habilidades, plataformas y la física de Anime Rift.
- FFA: **una sola eliminación por K.O.**; el último luchador en pie gana.
- Si un invitado abandona durante el combate, queda eliminado y el resto
  sigue jugando. Si sale el anfitrión, todos regresan a la sala de espera.
- Hasta tres dashes de rescate después de un lanzamiento fuerte,
  explosiones de Rift Break y al salir del escenario.
- El anfitrión envía estados aproximadamente 14 veces por segundo;
  los invitados interpolan las posiciones y envían controles ~18 veces por segundo.
- La cuenta de Firebase se comprueba en el servidor. No hay contraseñas,
  claves de administración ni tokens guardados en la URL del juego.

No hay recompensas clasificadas online: al ser una beta con anfitrión
autoritativo, un cliente modificado podría hacer trampas.

## Pruebas automáticas

```sh
node --test scripts/v71/*.test.mjs
cd multiplayer
npm ci
npm test
```

Las pruebas cubren los controles remotos, los estados de 2–5 luchadores,
la expulsión con una sola vida, la integridad de los mensajes, las salas y
los efectos. **No sustituyen** una prueba con dos equipos reales.

## Publicar el servidor WSS

1. Publicar `multiplayer/Dockerfile` en un hosting con WSS/WebSocket
   persistente (no una función serverless que corte conexiones).
2. Configurar `FIREBASE_PROJECT_ID=anime-rift-c8684` y
   `RIFT_HOST=0.0.0.0` en el hosting. El valor `127.0.0.1` del ejemplo
   es solo para pruebas locales y no acepta conexiones externas.
3. Dar al servidor una identidad Google de servicio mediante credenciales
   de aplicación del entorno de hosting (ADC). No enviar ni subir a Git
   un JSON de cuenta de servicio.
4. Confirmar que `https://tu-dominio/health` devuelve `status: ok`.
5. Configurar la **variable de repositorio** GitHub Actions
   `RIFT_SERVER_URL=wss://tu-dominio`. Volver a compilar EXE y APK
   con `.github/workflows/compilar-v71.yml`.
6. Iniciar sesión con dos cuentas distintas en dos dispositivos,
   entrar a la misma sala, elegir luchadores, pulsar LISTO y verificar
   ataques, recuperación, K.O., ganador y salida del anfitrión.

`ws://localhost:8787` solo sirve para pruebas en la misma PC.
El servidor usa salas en memoria; reiniciarlo cierra las partidas.

## Firma de Android y acceso Google

El APK debe tener una huella **SHA-1** autorizada en Firebase para
`com.animerift.v69`. El compilador compara el certificado del APK con
`android-app/google-services.json` y **rechaza** la entrega si no coinciden.

La rama V71 crea una firma de depuración estable y la guarda en la caché
de GitHub Actions antes de validar el APK. Si la huella no coincide:

1. Consultar en el trabajo Android la línea `SHA-1:` mostrada en el resumen.
2. Agregar esa huella a la app Android de Anime Rift en Firebase
   (Configuración del proyecto → Tus apps → Android).
3. Descargar el `google-services.json` actualizado y reemplazar
   `android-app/google-services.json` con él, sin claves de servicio.
4. Compilar de nuevo; el paso de verificación debe quedar verde.

**Advertencia:** si la firma V71 es distinta de la del APK instalado,
Android no permite actualizarlo encima. Hay que respaldar partidas locales
antes de desinstalar el anterior; una partida invitada sin copia puede perderse.
Las partidas de una cuenta correctamente sincronizada deberían poder recuperarse
al volver a iniciar sesión.
