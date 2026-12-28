"""Exporta solo las distribuciones agregadas de los tres modelos."""
import json
import sys
from pathlib import Path
from statistics import fmean, pstdev
from sombrero import (COHORTS, VALUE_ITEMS, HOUSE_WEIGHTS, CLOSE_MARGIN,
                      reference_data, raw_affinities, affinity_frequencies)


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
    data = dict(n=len(profiles), items=VALUE_ITEMS, margin=CLOSE_MARGIN, models=models)
    Path('app/reference.js').write_text('const reference = ' + json.dumps(data, ensure_ascii=False) + ';\n',
                                         encoding='utf-8')


if __name__ == '__main__':
    export(Path(sys.argv[1] if len(sys.argv)>1 else 'datos'))
