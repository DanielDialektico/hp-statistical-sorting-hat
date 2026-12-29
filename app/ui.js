const main = document.querySelector('main')
const $ = id=>document.getElementById(id)
$('info').onclick = () => $('guide').showModal()
const labels = ['Nada','Muy poco','Poco','Bastante','Mucho','Muchísimo']
const hints = ['Piensa en lo que harías si nadie te viera.', 'Aquí no hay respuestas correctas.', 'Puedes usar las teclas del 1 al 6.', 'La primera intuición también cuenta.']
const colors = {Gryffindor:'#ff7462', Ravenclaw:'#75cefb', Hufflepuff:'#ffcd59', Slytherin:'#75dfaa'}
let answers, index, model='Literario', hint=0
let preference = null
function wizard(){
  return '<button id="wizard" title="Mmerf explica cómo funciona" aria-label="Mmerf explica cómo funciona"><img src="mmerf_mago.png" alt="Mmerf mago"></button>'
}
main.addEventListener('click',e=>{
  if(e.target.closest('#wizard')) $('info').click()
})
function scene(){
  return `<div class="scene">
    <div class="scene-art">
      <button id="hat" aria-label="Hablar con el sombrero">
        <span class="eye eye-left" aria-hidden="true"></span>
        <span class="eye eye-right" aria-hidden="true"></span>
        <span class="mouth" aria-hidden="true"></span>
        <span class="spark" aria-hidden="true">✦</span>
        <span class="spark" aria-hidden="true">✧</span>
      </button>
    </div>
    <output aria-live="polite"></output>
  </div>`
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

reducedMotion.addEventListener('change', event => {
  if (event.matches) {
    finishDialogue()
    animateHat(0, [])
  }
})

function finishDialogue() {
  document.getAnimations().filter(animation => animation.id === 'dialogue-word')
    .forEach(animation => animation.finish())
}

function showDialogue(line) {
  finishDialogue()
  if (reducedMotion.matches) {
    animateHat(0, [])
    return
  }

  const parts = line.textContent.split(/(\s+)/)
  const beats = []
  let duration = 0
  line.replaceChildren(...parts.map(part => {
    if (!part.trim()) return document.createTextNode(part)
    const word = document.createElement('span')
    word.textContent = part
    const length = parts.length === 1 ? 450 : 65 + Math.min(part.length, 10) * 9
    beats.push({start: duration, length})
    const reveal = word.animate([{opacity: 0}, {opacity: 1}], {
      delay: duration, duration: 35, fill: 'backwards'
    })
    reveal.id = 'dialogue-word'
    duration += length
    return word
  }))
  animateHat(duration, beats)
}

function animateHat(duration, beats) {
  const mouth = document.querySelector('#hat .mouth')
  const eyes = document.querySelectorAll('#hat .eye')
  for (const feature of [mouth, ...eyes]) {
    feature?.getAnimations().forEach(animation => animation.cancel())
  }
  if (!mouth || !duration || reducedMotion.matches) return

  // Cada palabra abre la boca al aparecer y la vuelve a cerrar antes de la siguiente.
  const poses = beats.flatMap(({start, length}) => [
    {offset: start / duration, transform: 'scaleY(.38)'},
    {offset: (start + length * .28) / duration, transform: 'scaleY(1)'},
    {offset: (start + length * .77) / duration, transform: 'scaleY(.32)'}
  ])
  poses.push({offset: 1, transform: 'scaleY(.32)'})
  mouth.animate(poses, {duration})
  for (const eye of eyes) {
    eye.animate([
      {offset: 0, transform: 'scaleY(1)'},
      {offset: .52, transform: 'scaleY(1)'},
      {offset: .65, transform: 'scaleY(.2)'},
      {offset: .76, transform: 'scaleY(1)'}
    ], {duration})
  }
}

function magic(){
  $('hat').onclick=()=>{
    const out = main.querySelector('output')
    out.getAnimations().forEach(a=>a.cancel())
    out.textContent=hints[hint++%hints.length]
    showDialogue(out)
    if (reducedMotion.matches) {
      out.animate([{opacity:1},{opacity:1}],3200)
    } else {
      out.animate([{opacity:1},{opacity:1,offset:.85},{opacity:0}],3200)
    }
  }
}
function home(){
  answers=[]; index=0; model='Literario'; hint=0; preference=null
  main.className='home'
  main.innerHTML=wizard()+scene()+'<section><small>✦ &nbsp; CUATRO CASAS &nbsp; ✦</small><h1>El Sombrero Seleccionador</h1><p>¿Qué casa refleja mejor tus valores?</p><button class="gold" id="start">Comenzar &nbsp; →</button><footer>57 preguntas &nbsp; · &nbsp; 5 modalidades &nbsp; · &nbsp; Sin conexión</footer></section>'
  $('hat').onclick=$('start').onclick=quiz
}
function quiz(){
  main.className='playing'
  main.innerHTML=wizard()+scene()+'<section><div class="line"><small id="counter"></small><button id="back">← Anterior</button></div><progress max="57"></progress><div class="speech"><span class="speaker">El Sombrero</span><p>¿Cuánto te importa…?</p><h2 aria-live="polite" id="text"></h2></div><div id="choices">'+labels.map((l,i)=>'<button value="'+(i+1)+'"><b>'+(i+1)+'</b>'+l+'</button>').join('')+'</div><footer>Elige una opción o pulsa una tecla del 1 al 6.</footer></section>'
  magic()
  $('back').onclick=()=>{if(index>0){index--;draw()}else home()}
  for(const b of $('choices').children) b.onclick=e=>{pick(+b.value)}
  draw()
}
function draw(){
  if(answers.length===57) main.querySelector('footer').textContent='Elige una respuesta para actualizar tus resultados.'
  $('counter').textContent='PREGUNTA '+String(index+1).padStart(2,'0')+' / 57'
  $('back').textContent=index?'← Anterior':'← Inicio'
  main.querySelector('progress').value=index+1
  $('text').textContent=questions[index]
  showDialogue($('text'))
  for(const b of $('choices').children) b.setAttribute('aria-pressed', +b.value===answers[index])
}
function pick(n){
  if (answers[index] !== n) preference = null
  answers[index++]=n
  if(index===57 || answers.length===57) results()
  else draw()
}
document.addEventListener('keydown',e=>{
  if(!e.repeat && !e.ctrlKey && !e.altKey && !document.querySelector('dialog[open]') && $('choices') && /^[1-6]$/.test(e.key)) pick(+e.key)
})
function fmt(x,d=1){return x.toFixed(d).replace('.',',')}
const modelHelp = {
  Literario: {
    summary: 'Destaca los valores centrales de cada casa.',
    rule: 'Calcula una media ponderada. Los pesos reflejan las prioridades que el proyecto identificó como centrales en la literatura.',
    example: 'Los pesos son 50 %, 25 % y 25 %. El resultado es 0,50 × 1,2 + 0,25 × 0,4 + 0,25 × (−0,2) = 0,65.'
  },
  Equilibrado: {
    summary: 'Cada valor de la casa pesa lo mismo.',
    rule: 'Calcula la media simple de las prioridades elegidas para cada casa. Todos sus valores tienen la misma influencia en el resultado.',
    example: 'Las tres prioridades pesan igual. El resultado es (1,2 + 0,4 − 0,2) ÷ 3 ≈ 0,47.'
  },
  Mínimo: {
    summary: 'Cuenta el valor más bajo de cada casa.',
    rule: 'Toma la prioridad más baja entre los valores que definen cada casa. Por eso el resultado depende del valor limitante.',
    example: 'Justicia e igualdad es la prioridad más baja. El resultado es −0,2.'
  },
  'K-medias': {
    summary: 'Elige el centro más cercano de cuatro grupos aprendidos.',
    rule: 'K-medias aprende cuatro centros a partir de los perfiles de la muestra. Mide la distancia entre tus cuatro afinidades literarias y cada centro. Gana el grupo más cercano.',
    exampleInput: 'Imagina que tus distancias a cuatro centros son 0,8, 1,3, 1,9 y 2,2.',
    example: 'Gana el grupo a distancia 0,8. Cada grupo lleva el nombre de una casa por su afinidad literaria.',
    metric: 'DISTANCIA',
    result: 'Gana la distancia más corta. El percentil indica qué tan cerca estás de cada centro frente a la muestra de referencia.'
  },
  'Mezcla gaussiana': {
    summary: 'Elige el grupo con mayor probabilidad según la mezcla.',
    rule: 'La mezcla gaussiana aprende cuatro grupos que pueden solaparse. Usa tus cuatro afinidades literarias y tiene en cuenta la dispersión, las correlaciones y el peso de cada grupo.',
    exampleInput: 'Imagina que el modelo te asigna probabilidades de grupo de 55 %, 25 %, 15 % y 5 %.',
    example: 'Gana el grupo con 55 %. Con una diferencia de 5 puntos porcentuales o menos, el Sombrero te pregunta tu preferencia entre las finalistas.',
    metric: 'PROB. DEL GRUPO',
    result: 'El veredicto parte de la mayor probabilidad. Si varias casas quedan a 5 puntos porcentuales o menos de la primera, puedes desempatar. Los percentiles comparan cada grupo con la muestra.'
  }
}

function openModelGuide(name) {
  const {rule, example, exampleInput, result} = modelHelp[name]
  const dialog = $('model-guide')
  const parameters = reference.models[name]
  $('model-guide-title').textContent = 'Modelo ' + name
  $('model-rule').textContent = rule
  $('model-example-title').textContent = parameters.kind ? 'Ejemplo de asignación' : 'Un ejemplo con Gryffindor'
  $('model-example-input').textContent = exampleInput ||
    'Imagina estas prioridades relativas a tu media: desafíos +1,2, autonomía para actuar +0,4 y justicia e igualdad −0,2.'
  $('model-example').textContent = example
  $('model-input').textContent = parameters.kind
    ? 'Los cuatro grupos se entrenaron con 18.501 perfiles. Para nombrarlos, se asignó un grupo por casa buscando la mayor afinidad literaria conjunta entre los centros y sus casas.'
    : 'Tu prioridad en cada valor es el promedio de sus tres respuestas menos tu media en las 57 preguntas.'
  $('model-interpretation').textContent = result ||
    'La puntuación estandarizada (z) más alta decide el veredicto. El percentil muestra tu posición frente a los 18.501 perfiles de referencia para esa casa.'
  const showWeights = name !== 'Mínimo'
  const percent = new Intl.NumberFormat('es', {style: 'percent', maximumFractionDigits: 1})
  const details = $('model-weights')
  details.replaceChildren()
  const summaries = parameters.kind
    ? reference.house_order.map((house, index) => [
        house, parameters.centers[index].map((z, column) => `${reference.house_order[column]} ${fmt(z, 2)} z`).join(' · ')
      ])
    : Object.entries(parameters.weights).map(([house, weights]) => {
        const total = Object.values(weights).reduce((sum, weight) => sum + weight, 0)
        return [house, Object.entries(weights).map(([value, weight]) =>
          showWeights ? `${value} (${percent.format(weight / total)})` : value
        ).join(' · ')]
      })

  $('model-values-title').textContent = parameters.kind ? 'Ver las afinidades literarias de los centros'
    : showWeights ? 'Ver valores y pesos por casa' : 'Ver valores que se comparan por casa'
  for (const [house, text] of summaries) {
    const label = document.createElement('dt')
    const description = document.createElement('dd')
    label.textContent = house
    description.textContent = text
    details.append(label, description)
  }
  dialog.querySelector('details').open = false
  dialog.showModal()
  dialog.scrollTop = 0
}

function preferencePanel(finalists) {
  if (!finalists.length) return ''
  if (preference) {
    const note = preference.action === 'prefer' ? `Preferencia personal por ${preference.house}.`
      : preference.action === 'exclude' ? `Pediste descartar ${preference.house}.`
      : 'Continuaste sin indicar una preferencia.'
    return `<div class="line preference-note">
      <span>${note}</span>
      <button id="edit-preference" type="button">Cambiar preferencia</button>
    </div>`
  }
  const options = action => finalists.map(row =>
    `<option value="${action}:${row.house}">${row.house} · ${fmt(row.rank * 100, 2)} %</option>`
  ).join('')
  return `<form id="tie-preference" aria-labelledby="preference-title">
    <h3 id="preference-title">¿Tienes alguna casa de preferencia?</h3>
    <p>Las finalistas están a 5 puntos porcentuales o menos de la primera.</p>
    <label for="preferred-house">Elige una casa o indica cuál quieres descartar.</label>
    <select id="preferred-house" required>
      <option value="" selected disabled>Selecciona una opción</option>
      <optgroup label="Prefiero esta casa">
        ${options('prefer')}
      </optgroup>
      <optgroup label="Quiero descartar esta casa">
        ${options('exclude')}
      </optgroup>
    </select>
    <div class="line">
      <button type="button" id="skip-preference">Sin preferencia</button>
      <button type="submit" class="gold">Aplicar</button>
    </div>
  </form>`
}

function bindPreferenceControls() {
  const update = value => {
    preference = value
    results()
    const focusTarget = preference ? $('verdict') : $('preferred-house')
    focusTarget?.focus()
  }
  if ($('tie-preference')) {
    $('tie-preference').onsubmit = event => {
      event.preventDefault()
      const [action, house] = $('preferred-house').value.split(':')
      update({action, house})
    }
    $('skip-preference').onclick = () => update({action: 'skip'})
  }
  if ($('edit-preference')) $('edit-preference').onclick = () => update(null)
}

function results(){
  main.className='playing result'
  const rows=score(answers,model)
  const top=rows[0]
  const kind = reference.models[model].kind
  const help = modelHelp[model]
  const close = kind ? [] : rows.slice(1).filter(row => top.rank - row.rank < reference.margin)
  const finalists = kind === 'gmm' ? gaussianFinalists(rows) : []
  const awaitingPreference = finalists.length > 0 && !preference
  const winners = resolveVerdict(rows, finalists, preference)
  const tie = winners.length > 1
  const verdict = !top ? 'Sin casa definida' : awaitingPreference ? 'El Sombrero duda'
    : tie ? 'Empate · ' + winners.map(row => row.house).join(' y ')
    : winners[0].house
  const houseColor = top && !tie && !awaitingPreference ? colors[winners[0].house] : 'inherit'
  const dialogue = `<div class="speech">
    <span class="speaker">El Sombrero · Veredicto</span>
    <h2 id="verdict" tabindex="-1" aria-live="polite" style="color:${houseColor}">${verdict}</h2>
  </div>`
  let body='<p>Las diez prioridades tienen la misma puntuación. Puedes revisar tus respuestas.</p>'
  if(top){
    const metric = kind === 'gmm' ? row => fmt(100 * row.rank) + ' %'
      : kind === 'kmeans' ? row => fmt(-row.rank, 2) : row => fmt(row.rank, 2)
    body=
      (tie||kind?'':'<div>'+(model==='Mínimo'?'Valor limitante':'Valor más alto de la casa')+' · '+top.key+'</div>')+
      (close.length?'<div class="near">A menos de 0,20 z · '+[top,...close].map(r=>r.house).join(', ')+'</div>':'')+
      '<div class="line legend"><span>CASA &nbsp; / &nbsp; '+(help.metric || 'PUNTUACIÓN Z')+'</span><span>PERCENTIL</span></div>'+
      rows.map(r=>'<div class="row" style="--c:'+colors[r.house]+'"><div class="line"><span>'+r.house+' <em>'+metric(r)+'</em></span><b>'+fmt(r.level)+'</b></div><div class="bar"><i style="width:'+r.level+'%"></i></div></div>').join('')+
      '<footer>'+(help.result || 'Gana la z más alta. Los percentiles comparan cada casa con 18.501 perfiles.')+'</footer>'
  }
  const modelButtons = names => names.map(name => `
    <div class="model-picker">
      <button data-model="${name}" aria-pressed="${name === model}">${name}</button>
      <button class="model-help" data-help="${name}" aria-label="Cómo funciona el modelo ${name}"
        aria-haspopup="dialog" aria-controls="model-guide">?</button>
    </div>`
  ).join('')
  main.innerHTML = wizard() + scene() + `<section>
    <small>COMPARA LOS MODELOS</small>
    <nav aria-label="Modelos de afinidad">
      <div class="model-group" role="group" aria-label="Reglas de valores">
        <span>Reglas de valores</span>
        <div class="model-options">${modelButtons(Object.keys(modelHelp).slice(0, 3))}</div>
      </div>
      <div class="model-group" role="group" aria-label="Modelos entrenados">
        <span>Modelos entrenados</span>
        <div class="model-options">${modelButtons(Object.keys(modelHelp).slice(3))}</div>
      </div>
    </nav>
    <footer>${modelHelp[model].summary}</footer>
    ${dialogue}${preferencePanel(finalists)}${body}
    <div class="actions"><button id="edit">← Revisar</button><button id="reset" class="gold">Nueva partida</button></div>
  </section>`
  showDialogue($('verdict'))
  bindPreferenceControls()
  for (const button of main.querySelectorAll('[data-model]')) {
    button.onclick = () => {
      model = button.dataset.model
      results()
      main.querySelector('[data-model][aria-pressed=true]').focus()
    }
  }
  for (const button of main.querySelectorAll('[data-help]')) {
    button.onclick = () => openModelGuide(button.dataset.help)
  }
  $('hat').onclick=()=>{const names=Object.keys(reference.models);model=names[(names.indexOf(model)+1)%names.length];results()}
  $('edit').onclick=()=>{index=56;quiz()}
  $('reset').onclick=()=>{model='Literario';home()}
}
home()
