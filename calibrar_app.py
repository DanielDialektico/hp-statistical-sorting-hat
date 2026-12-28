"""Exporta las reglas y los dos modelos entrenados, con referencias agregadas."""
import json
import sys
from itertools import permutations
from pathlib import Path

import numpy as np
from sklearn.cluster import KMeans
from sklearn.mixture import GaussianMixture
from threadpoolctl import threadpool_limits
from statistics import fmean, pstdev
from sombrero import (COHORTS, VALUE_ITEMS, HOUSE_WEIGHTS, CLOSE_MARGIN,
                      reference_data, raw_affinities, affinity_frequencies)


HOUSE_ORDER = list(HOUSE_WEIGHTS)
SEED = 42
SCORE_SCALE = 1_000_000


def align_centers(centers):
    # Cada fila es una casa y cada índice de la permutación indica su grupo.
    return max(permutations(range(len(HOUSE_ORDER))),
               key=lambda order: sum(centers[group, house] for house, group in enumerate(order)))


def fit_models(affinities):
    with threadpool_limits(limits=1):
        kmeans = KMeans(n_clusters=4, n_init=20, random_state=SEED).fit(affinities)
        gaussian = GaussianMixture(n_components=4, covariance_type="full", n_init=10,
                                   max_iter=300, random_state=SEED).fit(affinities)
    if not gaussian.converged_:
        raise RuntimeError("La mezcla gaussiana no convergió.")

    korder = align_centers(kmeans.cluster_centers_)
    gorder = align_centers(gaussian.means_)
    kd = -kmeans.transform(affinities)[:, korder]
    gp = gaussian.predict_proba(affinities)[:, gorder]
    learned = {
        "K-medias": {
            "kind": "kmeans",
            "centers": kmeans.cluster_centers_[list(korder)].tolist(),
        },
        "Mezcla gaussiana": {
            "kind": "gmm",
            "centers": gaussian.means_[list(gorder)].tolist(),
            "precision_factors": gaussian.precisions_cholesky_[list(gorder)].tolist(),
            "mix_weights": gaussian.weights_[list(gorder)].tolist(),
        }
    }
    for name, ranks in [("K-medias", kd), ("Mezcla gaussiana", gp)]:
        learned[name]["reference"] = np.floor(np.sort(ranks, axis=0).T * SCORE_SCALE + .5).astype(int).tolist()

    predictions = {"Literario": affinities.argmax(axis=1), "K-medias": kd.argmax(axis=1),
                   "Mezcla gaussiana": gp.argmax(axis=1)}
    audit = {
        name: {
            "casas": dict(zip(HOUSE_ORDER, np.bincount(labels, minlength=4).tolist())),
            "coincide_con_literario": int(np.count_nonzero(labels == predictions["Literario"])),
        }
        for name, labels in predictions.items()
    }
    audit["K-medias y mezcla gaussiana"] = int(np.count_nonzero(predictions["K-medias"] == predictions["Mezcla gaussiana"]))
    return learned, audit


def export(directory):
    cohorts, _, _ = reference_data(COHORTS, directory)
    profiles = [p for cohort in cohorts.values() for p in cohort]
    equal = {h: dict.fromkeys(w, 1) for h, w in HOUSE_WEIGHTS.items()}
    models = {}
    for name, weights in [('Literario', HOUSE_WEIGHTS), ('Equilibrado', equal), ('Mínimo', equal)]:
        raw = [{h: min(p[v] for v in w) for h, w in weights.items()}
               if name == 'Mínimo' else raw_affinities(p, weights) for p in profiles]
        norms = {}
        for house in weights:
            values = [r[house] for r in raw]
            norms[house] = fmean(values), pstdev(values)
        scored = [{'afinidades': {h: (r[h]-m)/s for h, (m, s) in norms.items()}} for r in raw]
        models[name] = dict(weights=weights, norms=norms, freq=affinity_frequencies(scored))
        if name == 'Literario':
            affinities = np.array([[r['afinidades'][house] for house in HOUSE_ORDER] for r in scored])

    learned, audit = fit_models(affinities)
    models.update(learned)
    data = dict(n=len(profiles), items=VALUE_ITEMS, margin=CLOSE_MARGIN,
                score_scale=SCORE_SCALE, house_order=HOUSE_ORDER, models=models)
    Path('app/reference.js').write_text(
        'const reference = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n',
        encoding='utf-8')
    Path('resultados/modelos-app.json').write_text(
        json.dumps(dict(perfiles=len(profiles), resultados=audit), ensure_ascii=False, indent=2) + '\n',
        encoding='utf-8')


if __name__ == '__main__':
    export(Path(sys.argv[1] if len(sys.argv)>1 else 'datos'))
