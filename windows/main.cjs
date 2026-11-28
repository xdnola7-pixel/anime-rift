const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('node:path');
const { googleDesktopLogin } = require('./google-oauth.cjs');
const { clientId, clientSecret } = require('./google-desktop-client.json');
let mainWindow = null;
let googlePending = false;

ipcMain.handle('animerift:google-sign-in', async event => {
  if (!mainWindow || event.sender !== mainWindow.webContents ||
      event.senderFrame !== mainWindow.webContents.mainFrame) {
    throw new Error('Solicitud de acceso no autorizada.');
  }
  if (googlePending) throw new Error('Google ya está abriendo una sesión.');
  googlePending = true;
  try { return await googleDesktopLogin({ clientId, clientSecret, openExternal: url => shell.openExternal(url) }); }
  finally { googlePending = false; }
});

function createWindow() {
  const window = new BrowserWindow({
    title: 'Anime Rift V69',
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
