const { app, BrowserWindow } = require('electron');
const path = require('path');

// Run the Express backend server internally
// This starts the server on port 3000 automatically
require('./app.js');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 680,
    height: 800,
    title: "Lwent - Douyin Downloader",
    autoHideMenuBar: true, // Hide File/Edit menu bar for a clean native app experience
    resizable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Load the locally running Express app
  mainWindow.loadURL('http://localhost:3000');

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

// When Electron has finished initialization
app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
