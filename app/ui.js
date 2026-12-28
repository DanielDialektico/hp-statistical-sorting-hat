const main = document.querySelector('main')
const $ = id=>document.getElementById(id)
$('info').onclick = ()=>document.querySelector('dialog').showModal()
const labels = ['Nada','Muy poco','Poco','Bastante','Mucho','Muchísimo']
const hints = ['Piensa en lo que harías si nadie te viera.', 'Aquí no hay respuestas correctas.', 'Puedes usar las teclas del 1 al 6.', 'La primera intuición también cuenta.']
const colors = {Gryffindor:'#ff7462', Ravenclaw:'#75cefb', Hufflepuff:'#ffcd59', Slytherin:'#75dfaa'}
let answers, index, model='Literario', hint=0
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
  if (event.matches) animateHat(0)
})

function animateHat(duration) {
  document.querySelectorAll('#hat .eye, #hat .mouth').forEach(feature => {
    feature.getAnimations().forEach(animation => animation.cancel())
    if (reducedMotion.matches || !duration) return
    const poses = feature.classList.contains('eye')
      ? ['scaleY(1)', 'scaleY(.28)', 'scaleY(1.22)', 'translateY(1px)', 'scaleY(1)']
      : ['scaleY(.32)', 'scaleY(1)', 'scaleY(.46)', 'scaleY(.85)', 'scaleY(.32)']
    feature.animate(poses.map(transform => ({transform})), {
      duration: duration / 3, iterations: 3, easing: 'steps(2, end)'
    })
  })
}
function magic(){
  $('hat').onclick=()=>{
    const out = main.querySelector('output')
    animateHat(1000)
    out.textContent=hints[hint++%hints.length]
    out.getAnimations().forEach(a=>a.cancel())
    if (reducedMotion.matches) {
      out.animate([{opacity:1},{opacity:1}],3200)
    } else {
      out.animate([{opacity:1},{opacity:1,offset:.85},{opacity:0}],3200)
    }
  }
}
function home(){
  answers=[]; index=0; model='Literario'; hint=0
  main.className='home'
  main.innerHTML=wizard()+scene()+'<section><small>✦ &nbsp; CUATRO CASAS &nbsp; ✦</small><h1>El Sombrero Seleccionador</h1><p>¿Qué casa refleja mejor tus valores?</p><button class="gold" id="start">Comenzar &nbsp; →</button><footer>57 preguntas &nbsp; · &nbsp; 3 modelos &nbsp; · &nbsp; Sin conexión</footer></section>'
  $('hat').onclick=$('start').onclick=quiz
}
function quiz(){
  main.className='playing'
  main.innerHTML=wizard()+scene()+'<section><div class="line"><small id="counter"></small><button id="back">← Anterior</button></div><progress max="57"></progress><p>¿Cuánto te importa…?</p><h2 aria-live="polite" id="text"></h2><div id="choices">'+labels.map((l,i)=>'<button value="'+(i+1)+'"><b>'+(i+1)+'</b>'+l+'</button>').join('')+'</div><footer>Elige una opción o pulsa una tecla del 1 al 6.</footer></section>'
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
  animateHat(920)
  for(const b of $('choices').children) b.setAttribute('aria-pressed', +b.value===answers[index])
}
function pick(n){
  answers[index++]=n
  if(index===57 || answers.length===57) results()
  else draw()
}
document.addEventListener('keydown',e=>{
  if(!e.repeat && !e.ctrlKey && !e.altKey && !document.querySelector('dialog').open && $('choices') && /^[1-6]$/.test(e.key)) pick(+e.key)
})
function fmt(x,d=1){return x.toFixed(d).replace('.',',')}
function results(){
  main.className='playing result'
  const rows=score(answers,model)
  const top=rows[0]
  const close=rows.slice(1).filter(r=>top.z-r.z<reference.margin)
  const tie=close.some(r=>top.z-r.z<1e-12)
  const titles={'Literario':'Destaca los valores centrales de cada casa.',Equilibrado:'Cada valor de la casa pesa lo mismo.',Mínimo:'Cuenta el valor más bajo de cada casa.'}
  let body='<h2>Sin casa definida</h2><p>Las diez prioridades tienen la misma puntuación. Puedes revisar tus respuestas.</p>'
  if(top){
    body='<h2 style="color:'+colors[top.house]+'">'+(tie?'Empate · '+rows.filter(r=>top.z-r.z<1e-12).map(r=>r.house).join(' y '):top.house)+'</h2>'+
      (tie?'':'<div>'+(model==='Mínimo'?'Valor limitante':'Valor más alto de la casa')+' · '+top.key+'</div>')+
      (close.length?'<div class="near">A menos de 0,20 z · '+[top,...close].map(r=>r.house).join(', ')+'</div>':'')+
      '<div class="line legend"><span>CASA &nbsp; / &nbsp; PUNTUACIÓN Z</span><span>PERCENTIL</span></div>'+
      rows.map(r=>'<div class="row" style="--c:'+colors[r.house]+'"><div class="line"><span>'+r.house+' <em>'+fmt(r.z,2)+'</em></span><b>'+fmt(r.level)+'</b></div><div class="bar"><i style="width:'+r.level+'%"></i></div></div>').join('')+
      '<footer>Gana la z más alta. Los percentiles comparan cada casa con 18.501 perfiles. Son orientativos y no expresan probabilidades.</footer>'
  }
  main.innerHTML=wizard()+scene()+'<section><small>COMPARA LOS MODELOS</small><nav>'+Object.keys(reference.models).map(m=>'<button aria-pressed="'+(m===model)+'">'+m+'</button>').join('')+'</nav><footer>'+titles[model]+'</footer>'+body+'<div class="actions"><button id="edit">← Revisar</button><button id="reset" class="gold">Nueva partida</button></div></section>'
  animateHat(1500)
  for(const b of main.querySelectorAll('nav button')) b.onclick=()=>{model=b.textContent;results();main.querySelector('nav [aria-pressed=true]').focus()}
  $('hat').onclick=()=>{const names=Object.keys(reference.models);model=names[(names.indexOf(model)+1)%names.length];results()}
  $('edit').onclick=()=>{index=56;quiz()}
  $('reset').onclick=()=>{model='Literario';home()}
}
home()
