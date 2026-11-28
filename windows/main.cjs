const { app, BrowserWindow, ipcMain, shell, dialog, safeStorage } = require('electron');
const path = require('node:path');
const {readFileSync, statSync} = require('node:fs');
const { googleDesktopLogin } = require('./google-oauth.cjs');
const {parseDesktopOAuthJson, getStoredDesktopSecret, storeDesktopSecret} = require('./google-oauth-local.cjs');
const { clientId } = require('./google-desktop-client.json');
let mainWindow = null;
let googlePending = false;
let sessionDesktopSecret = null;

async function configureDesktopOAuth() {
  const choice = await dialog.showMessageBox(mainWindow, {
    type: 'info', title: 'Conectar Google · Anime Rift',
    message: 'Google necesita el archivo OAuth de escritorio que descargaste para Anime Rift Windows.',
    detail: 'Selecciona tu JSON de Google Cloud. Solo se usará en este PC; no viene incluido en el juego ni se sube a ningún servidor nuestro.',
    buttons: ['Seleccionar archivo JSON', 'Cancelar'], defaultId: 0, cancelId: 1, noLink: true,
  });
  if (choice.response !== 0) throw new Error('Configuración de Google cancelada. Puedes entrar como invitado.');

  const picker = await dialog.showOpenDialog(mainWindow, {
    title: 'Selecciona el JSON OAuth de Anime Rift Windows',
    properties: ['openFile'], filters: [{name:'JSON de Google Cloud',extensions:['json']}],
  });
  if (picker.canceled || picker.filePaths.length !== 1) {
    throw new Error('No seleccionaste el JSON de Google. Puedes entrar como invitado.');
  }
  const chosen = picker.filePaths[0];
  if (statSync(chosen).size > 16384) throw new Error('El JSON seleccionado es demasiado grande.');
  const {clientSecret} = parseDesktopOAuthJson(readFileSync(chosen,'utf8'), clientId);
  sessionDesktopSecret = clientSecret;
  const stored = storeDesktopSecret({userDataPath:app.getPath('userData'),safeStorage,clientSecret});
  if (!stored) {
    await dialog.showMessageBox(mainWindow, {
      type: 'warning', title: 'Google configurado para esta sesión',
      message: 'Windows no permitió guardar la configuración cifrada.',
      detail: 'Google funcionará en esta sesión, pero podría pedirte el JSON al volver a abrir el juego.',
      buttons: ['Entendido'],
    });
  }
  return clientSecret;
}

ipcMain.handle('animerift:google-sign-in', async event => {
  if (!mainWindow || event.sender !== mainWindow.webContents ||
      event.senderFrame !== mainWindow.webContents.mainFrame) {
    throw new Error('Solicitud de acceso no autorizada.');
  }
  if (googlePending) throw new Error('Google ya está abriendo una sesión.');
  googlePending = true;
  try {
    const clientSecret = sessionDesktopSecret ||
      getStoredDesktopSecret({userDataPath:app.getPath('userData'),safeStorage}) ||
      await configureDesktopOAuth();
    return await googleDesktopLogin({ clientId, clientSecret, openExternal: url => shell.openExternal(url) });
  }
  finally { googlePending = false; }
});

function createWindow() {
  const window = new BrowserWindow({
    title: 'Anime Rift V70.1',
    width: 1280,
    height: 720,
    minWidth: 900,
    minHeight: 510,
    useContentSize: true,
    autoHideMenuBar: true,
    backgroundColor: '#130922',
    icon: path.join(__dirname, 'branding', 'kaien.ico'),
    // Mostrar la ventana mientras se carga el juego: el primer render puede tardar.
    show: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, 'preload.cjs'),
      backgroundThrottling: false,
    },
  });

  mainWindow = window;
  window.on('closed', () => { if (mainWindow === window) mainWindow = null; });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file:')) event.preventDefault();
  });
  window.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      event.preventDefault();
      window.setFullScreen(!window.isFullScreen());
    }
  });

  window.loadFile(path.join(__dirname, 'game', 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});


