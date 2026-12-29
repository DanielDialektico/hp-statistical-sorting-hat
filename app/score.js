function empiricalRank(ranking, distribution) {
  const value = Math.round(ranking * reference.score_scale)
  function lowerBound(mark) {
    let left = 0
    let right = distribution.length
    while (left < right) {
      const middle = Math.floor((left + right) / 2)
      if (distribution[middle] < mark) left = middle + 1
      else right = middle
    }
    return left
  }
  return 50 * (lowerBound(value) + lowerBound(value + 1)) / distribution.length
}

function clusterScores(profile, parameters) {
  const houses = reference.house_order
  const literary = reference.models.Literario
  const features = houses.map(house => {
    const [mean, spread] = literary.norms[house]
    return (weightedMean(profile, literary.weights[house]) - mean) / spread
  })
  const similarities = parameters.centers.map((center, group) => {
    const delta = features.map((value, index) => value - center[index])
    if (parameters.kind === 'kmeans') return -Math.hypot(...delta)

    // El factor de Cholesky de la precisión transforma la distancia al centro.
    const factor = parameters.precision_factors[group]
    const whitened = features.map((_, column) =>
      delta.reduce((total, value, row) => total + value * factor[row][column], 0))
    const logDeterminant = factor.reduce((total, row, index) => total + Math.log(row[index]), 0)
    const squaredDistance = whitened.reduce((total, value) => total + value ** 2, 0)
    return Math.log(parameters.mix_weights[group]) + logDeterminant - squaredDistance / 2
  })

  let ranks = similarities
  if (parameters.kind === 'gmm') {
    const largest = Math.max(...similarities)
    const weights = similarities.map(value => Math.exp(value - largest))
    const total = weights.reduce((sum, weight) => sum + weight, 0)
    ranks = weights.map(weight => weight / total)
  }
  return ranks.map((rank, index) => ({
    house: houses[index], rank,
    level: empiricalRank(rank, parameters.reference[index])
  }))
}

function weightedMean(profile, weights) {
  let sum = 0
  let totalWeight = 0
  for (const [value, weight] of Object.entries(weights)) {
    sum += profile[value] * weight
    totalWeight += weight
  }
  return sum / totalWeight
}

function score(answers, name) {
  if (answers.length !== 57 || !Array.from(answers).every(x => Number.isInteger(x) && x>=1 && x<=6))
    throw Error('Faltan respuestas válidas')
  const sum = xs => xs.reduce((a,b)=>a+b,0)
  const base = sum(answers)/57
  const profile = Object.fromEntries(Object.entries(reference.items).map(([v,indices]) =>
    [v, sum(indices.map(i=>answers[i-1]))/3-base]))
  if (new Set(Object.values(profile)).size === 1) return []

  const parameters = reference.models[name]
  if (parameters.kind) return clusterScores(profile, parameters).sort((a, b) => b.rank - a.rank)

  const {weights,norms,freq} = parameters
  const rows = Object.entries(weights).map(([house,w])=>{
    const keys = Object.keys(w)
    const raw = name==='Mínimo' ? Math.min(...keys.map(k=>profile[k])) : weightedMean(profile, w)
    const [mean,sd] = norms[house]
    const z = (raw-mean)/sd
    // Los puntos discretos de la tabla están redondeados a diez decimales.
    let rank = 0
    for (const [mark,count] of Object.entries(freq[house])) {
      if (Math.abs(z-Number(mark))<1e-9) rank+=count/2
      else if (z>Number(mark)) rank+=count
    }
    const key = keys.sort((a,b)=>profile[b]-profile[a])[name==='Mínimo'?keys.length-1:0]
    return {house,rank:z,level:100*rank/reference.n,key}
  }).sort((a,b)=>b.rank-a.rank)
  return rows
}

const GAUSSIAN_TIE_MARGIN = 0.05

function gaussianFinalists(rows) {
  if (rows.length < 2) return []
  const finalists = rows.filter(row => rows[0].rank - row.rank <= GAUSSIAN_TIE_MARGIN + Number.EPSILON)
  return finalists.length > 1 ? finalists : []
}

function resolveVerdict(rows, finalists, preference) {
  const chosen = finalists.find(row => row.house === preference?.house)
  if (chosen && preference.action === 'prefer') return [chosen]

  const eligible = chosen && preference.action === 'exclude'
    ? finalists.filter(row => row !== chosen)
    : rows
  return eligible.filter(row => eligible[0].rank - row.rank < 1e-12)
}
