const {app,BrowserWindow} = require('electron')
const path = require('node:path')
app.whenReady().then(()=>{
  const win = new BrowserWindow({width:1120,height:805,minWidth:800,minHeight:630,
    backgroundColor:'#160e22',icon:path.join(__dirname,'icon.ico'),
    webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,spellcheck:false}})
  win.removeMenu()
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',event=>event.preventDefault())
  win.loadFile(path.join(__dirname,'index.html'))
})
app.on('window-all-closed',()=>app.quit())
