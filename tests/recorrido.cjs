const {app,BrowserWindow}=require('electron')
const assert=require('node:assert/strict')
const path=require('node:path')
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
app.whenReady().then(async()=>{
  const win=new BrowserWindow({show:false,webPreferences:{backgroundThrottling:false},width:800,height:630})
  win.removeMenu()
  const page=win.webContents
  const js=s=>page.executeJavaScript(s)
  const errors=[]
  page.on('console-message',details=>{if(details.level==='error')errors.push(details.message)})
  await win.loadFile(path.resolve(process.argv[2] || 'app/index.html'))
  async function click(selector,clickCount=1){
    const point=await js(`(()=>{
      const b=document.querySelector('${selector}')
      b.scrollIntoView({block:'nearest'})
      const r=b.getBoundingClientRect(),x=Math.round(r.x+r.width/2),y=Math.round(r.y+r.height/2)
      if(!b.contains(document.elementFromPoint(x,y)))throw Error('Obstruido: ${selector}')
      return {x,y}
    })()`)
    for(const type of ['mouseDown','mouseUp']) page.sendInputEvent({type,...point,button:'left',clickCount})
    await wait(25)
  }
  async function key(keyCode){
    for(const type of ['keyDown','keyUp']) page.sendInputEvent({type,keyCode})
    await wait(20)
  }
  const faceMoves = async () => {
    const animated = await js(`Array.from(document.querySelectorAll('.eye, .mouth'))
      .filter(feature => feature.getAnimations().some(animation => animation.playState === 'running'))
      .length`)
    assert.equal(animated, 3, 'Debe animar la boca y ambos ojos')
  }
  const guide=async()=>{
    await click('#wizard')
    assert.equal(await js("document.querySelector('dialog').open"),true)
    await click('dialog button')
    assert.equal(await js("document.querySelector('dialog').open"),false)
  }
  await js("document.fonts.ready.then(()=>true)")
  assert.ok(await js("Array.from(document.images).every(i=>i.naturalWidth>0)"))
  await guide()
  await click('#start')
  await faceMoves()
  assert.ok(await js(`(() => {
    const secondWord = document.querySelector('#text span:nth-of-type(2)').getAnimations()[0]
    const mouth = document.querySelector('.mouth').getAnimations()[0]
    const delay = secondWord.effect.getTiming().delay
    return mouth.effect.getKeyframes().some(frame =>
      Math.abs(frame.offset * mouth.effect.getTiming().duration - delay) < 0.01
    )
  })()`), 'La segunda palabra y su movimiento de boca deben comenzar juntos')
  await guide()
  await click('#hat')
  assert.ok(await js("document.querySelector('output').textContent"))
  await click('#choices button')
  await click('#choices button',2)
  assert.match(await js("document.querySelector('#counter').textContent"),/03/)
  await faceMoves()
  await click('#back')
  await click('#back')
  await click('#back')
  await click('#hat')
  const input=require('../ejemplos/dos-casas.json')
  for(const [i,n] of input.entries()){
    assert.ok(await js("document.querySelector('#counter').textContent.includes('"+String(i+1).padStart(2,'0')+" /')"),'Pregunta '+(i+1))
    if(i%2===0)await key(String(n))
    else await click('#choices button:nth-child('+n+')')
  }
  assert.equal(await js("document.querySelector('h2').textContent"),'Ravenclaw')
  await faceMoves()
  await guide()
  const modes = ['Equilibrado', 'Mínimo', 'K-medias', 'Mezcla gaussiana', 'Literario']
  for(const name of modes){
    const selected = await js("document.querySelector('[data-model][aria-pressed=true]').dataset.model")
    const verdict = await js("document.querySelector('#verdict').textContent")
    const help = '[data-help="' + name + '"]'
    await click(help)
    assert.ok(await js("document.querySelector('#model-guide').open"))
    assert.equal(await js("document.querySelector('#model-guide-title').textContent"),'Modelo ' + name)
    assert.equal(await js("document.querySelector('#model-weights').querySelectorAll('dt').length"),4)
    await click('#model-guide summary')
    assert.ok(await js("document.querySelector('#model-guide details').open"))
    await key('Escape')
    assert.ok(await js("!document.querySelector('#model-guide').open"))
    assert.equal(await js("document.activeElement.dataset.help"),name)
    assert.equal(await js("document.querySelector('[data-model][aria-pressed=true]').dataset.model"),selected)
    assert.equal(await js("document.querySelector('#verdict').textContent"),verdict)

    await click('[data-model="' + name + '"]')
    assert.equal(await js("document.querySelector('[data-model][aria-pressed=true]').dataset.model"),name)
    assert.equal(await js("main.querySelectorAll('.row').length"),4)
    assert.equal(await js("!!$('tie-preference')"),false)
  }
  await click('#edit')
  await click('#back')
  await key('1')
  await click('#reset')
  await click('#start')
  assert.equal(await js("document.querySelectorAll('[aria-pressed=true]').length"),0)
  page.debugger.attach('1.3')
  await page.debugger.sendCommand('Emulation.setEmulatedMedia', {
    features: [{name: 'prefers-reduced-motion', value: 'reduce'}]
  })
  assert.ok(await js("matchMedia('(prefers-reduced-motion: reduce)').matches"))
  await key('5')
  assert.equal(await js("document.querySelector('.mouth').getAnimations().length"),0)
  assert.equal(await js("document.querySelectorAll('#text span').length"),0)
  await js(`$('back').click(); $('back').click(); $('start').click();
    ${JSON.stringify(require('../ejemplos/desempate.json'))}.forEach(value => pick(value))`)
  assert.equal(await js("!!$('tie-preference')"),false)
  await click('[data-model="Mezcla gaussiana"]')
  assert.equal(await js("$('verdict').textContent"),'El Sombrero duda')
  assert.deepEqual(await js("Array.from($('preferred-house').options, option => option.value)"),[
    '', 'prefer:Slytherin', 'prefer:Gryffindor', 'exclude:Slytherin', 'exclude:Gryffindor'
  ])
  const metrics = await js("main.querySelector('.legend').parentElement.querySelectorAll('.row').length")
  assert.equal(metrics,4)
  const probabilities = await js("Array.from(main.querySelectorAll('.row em'), row=>row.textContent)")
  await js("$('preferred-house').value='exclude:Slytherin'")
  await click('#tie-preference button[type=submit]')
  assert.equal(await js("$('verdict').textContent"),'Gryffindor')
  assert.match(await js("main.querySelector('.preference-note').textContent"),/descartar Slytherin/)
  assert.deepEqual(await js("Array.from(main.querySelectorAll('.row em'), row=>row.textContent)"),probabilities)
  await click('#edit-preference')
  await click('#skip-preference')
  assert.equal(await js("$('verdict').textContent"),'Slytherin')
  await click('#edit-preference')
  await js("$('preferred-house').value='prefer:Gryffindor'")
  await click('#tie-preference button[type=submit]')
  assert.equal(await js("$('verdict').textContent"),'Gryffindor')
  await click('[data-model="Literario"]')
  assert.equal(await js("!!$('edit-preference')"),false)
  await click('[data-model="Mezcla gaussiana"]')
  assert.equal(await js("$('verdict').textContent"),'Gryffindor')

  await click('#edit')
  await key('1')
  assert.equal(await js('preference'),null)

  const boundary = await js(`(() => {
    const rows = [
      {house:'Gryffindor',rank:.29},{house:'Ravenclaw',rank:.24},
      {house:'Hufflepuff',rank:.24},{house:'Slytherin',rank:.23}
    ]
    const finalists = gaussianFinalists(rows)
    const reject = resolveVerdict(rows, finalists, {action:'exclude',house:'Gryffindor'})
    const outside = resolveVerdict(rows, finalists, {action:'prefer',house:'Slytherin'})
    return [finalists.map(row=>row.house),reject.map(row=>row.house),outside.map(row=>row.house)]
  })()`)
  assert.deepEqual(boundary,[
    ['Gryffindor','Ravenclaw','Hufflepuff'],['Ravenclaw','Hufflepuff'],['Gryffindor']
  ])
  page.debugger.detach()
  assert.deepEqual(errors,[])
  console.log('OK: ratón, teclado, guía, 57 respuestas, cinco modalidades, ayudas, desempate, revisión, reinicio')
  app.exit(0)
}).catch(e=>{console.error(e);app.exit(1)})
