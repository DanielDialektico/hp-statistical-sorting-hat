const {app,BrowserWindow}=require('electron')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
app.whenReady().then(async()=>{
  const win=new BrowserWindow({show:false,webPreferences:{backgroundThrottling:false},width:1100,height:800})
  win.removeMenu()
  await win.loadFile(path.resolve(process.argv[2] || 'app/index.html'))
  const js=s=>win.webContents.executeJavaScript(s)
  const capture=async name=>{
    await js('document.fonts.ready.then(()=>true)')
    await new Promise(resolve=>setTimeout(resolve,650))
    await win.webContents.capturePage();await new Promise(resolve=>setTimeout(resolve,250));fs.mkdirSync('dist',{recursive:true})
    fs.writeFileSync('dist/'+name+'.png',(await win.webContents.capturePage()).toPNG())
  }
  assert.ok(await js("document.querySelector('header img').naturalWidth > 0"))
  await capture('home')
  await js("$('hat').click()")
  assert.equal(await js('questions.length'),57)
  await js("$('choices').children[0].click();$('back').click()")
  await capture('quiz')
  const input=require('../ejemplos/dos-casas.json')
  await js(JSON.stringify(input)+".forEach(n=>$('choices').children[n-1].click())")
  assert.equal(await js('main.querySelector("h2").textContent'),'Ravenclaw')
  assert.deepEqual(await js("Array.from(main.querySelectorAll('.row b'),x=>x.textContent)"),['63,3','58,4','49,8','15,0'])
  await capture('result')
  for(const expected of ['Equilibrado','Mínimo','K-medias','Mezcla gaussiana','Literario']){
    assert.equal(await js("$('hat').click();model"),expected)
    assert.equal(await js("main.querySelectorAll('.row').length"),4)
  }
  const learned = await js(`['K-medias','Mezcla gaussiana'].map(name => score(answers,name).map(row => ({
    house: row.house, rank: Number(row.rank.toFixed(8))
  })))`)
  // Distancias negativas y probabilidades verificadas con scikit-learn.
  assert.deepEqual(learned, [
    [{house:'Hufflepuff',rank:-1.143362},{house:'Ravenclaw',rank:-1.15390648},
     {house:'Gryffindor',rank:-1.80524303},{house:'Slytherin',rank:-2.41300592}],
    [{house:'Hufflepuff',rank:.48154769},{house:'Gryffindor',rank:.30847522},
     {house:'Ravenclaw',rank:.17566254},{house:'Slytherin',rank:.03431455}]
  ])
  await js("document.querySelector('[data-help=\"K-medias\"]').click()")
  await capture('model-help')
  await js("$('model-guide').close()")
  await js("$('edit').click();pick(5);$('reset').click();$('start').click();questions.forEach(()=>pick(3))")
  assert.equal(await js('main.querySelector("h2").textContent'),'Sin casa definida')
  console.log('UI OK')
  app.exit(0)
}).catch(error=>{console.error(error);app.exit(1)})



