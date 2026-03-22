const { app, BrowserWindow } = require('electron')
const path = require('path')

function createWindow() {
  const win = new BrowserWindow({
    width: 1024,
    height: 600,
    resizable: false,
    title: 'Bobik Mario',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  win.setMenuBarVisibility(false)
  win.loadFile(path.join(__dirname, '../dist/index.html'))
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  app.quit()
})
