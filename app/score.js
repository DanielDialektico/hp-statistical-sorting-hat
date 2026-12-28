function score(answers, name) {
  if (answers.length !== 57 || !Array.from(answers).every(x => Number.isInteger(x) && x>=1 && x<=6))
    throw Error('Faltan respuestas válidas')
  const sum = xs => xs.reduce((a,b)=>a+b,0)
  const base = sum(answers)/57
  const profile = Object.fromEntries(Object.entries(reference.items).map(([v,indices]) =>
    [v, sum(indices.map(i=>answers[i-1]))/3-base]))
  if (new Set(Object.values(profile)).size === 1) return []
  const {weights,norms,freq} = reference.models[name]
  const rows = Object.entries(weights).map(([house,w])=>{
    const keys = Object.keys(w)
    const raw = name==='Mínimo' ? Math.min(...keys.map(k=>profile[k])) :
      sum(keys.map(k=>profile[k]*w[k]))/sum(Object.values(w))
    const [mean,sd] = norms[house]
    const z = (raw-mean)/sd
    // Los puntos discretos de la tabla están redondeados a diez decimales.
    let rank = 0
    for (const [mark,count] of Object.entries(freq[house])) {
      if (Math.abs(z-Number(mark))<1e-9) rank+=count/2
      else if (z>Number(mark)) rank+=count
    }
    const key = keys.sort((a,b)=>profile[b]-profile[a])[name==='Mínimo'?keys.length-1:0]
    return {house,z,level:100*rank/reference.n,key}
  }).sort((a,b)=>b.z-a.z)
  return rows
}
