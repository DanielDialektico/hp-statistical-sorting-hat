"""Calcula afinidades con cuatro casas a partir del PVQ-RR de Schwartz."""

import argparse
from collections import Counter
import json
import math
from pathlib import Path
from statistics import fmean, pstdev

from fuentes import COHORTS, POSITIONS, load_cohort


CLOSE_MARGIN = 0.20
VALUE_ITEMS = {
    "Búsqueda de desafíos": POSITIONS["st"],
    "Autonomía para actuar": POSITIONS["sda"],
    "Justicia e igualdad": POSITIONS["unc"],
    "Autonomía de pensamiento": POSITIONS["sdt"],
    "Tolerancia": POSITIONS["unt"],
    "Cuidado de los cercanos": POSITIONS["bec"],
    "Ser digno de confianza": POSITIONS["bed"],
    "Logro": POSITIONS["ac"],
    "Control de recursos": POSITIONS["por"],
    "Cuidado de la imagen pública": POSITIONS["fac"],
}

HOUSE_WEIGHTS = {
    "Gryffindor": {"Búsqueda de desafíos": 2, "Autonomía para actuar": 1, "Justicia e igualdad": 1},
    "Ravenclaw": {"Autonomía de pensamiento": 3, "Tolerancia": 1},
    "Hufflepuff": {"Cuidado de los cercanos": 1, "Ser digno de confianza": 1, "Justicia e igualdad": 1},
    "Slytherin": {"Logro": 2, "Control de recursos": 1, "Cuidado de la imagen pública": 1},
}


def value_profile(answers):
    """Calcula prioridades relativas al promedio de las 57 respuestas."""
    if len(answers) != 57 or any(type(answer) is not int or not 1 <= answer <= 6 for answer in answers):
        raise ValueError("Se necesitan 57 respuestas enteras de 1 a 6.")
    baseline = fmean(answers)
    return {
        value: fmean(answers[item - 1] for item in items) - baseline
        for value, items in VALUE_ITEMS.items()
    }


def raw_affinities(profile, weights):
    return {
        house: sum(profile[value] * weight for value, weight in house_weights.items()) / sum(house_weights.values())
        for house, house_weights in weights.items()
    }


def calibrate(profiles, weights, case_weights=None):
    raw = [raw_affinities(profile, weights) for profile in profiles]
    if len(raw) < 2:
        raise ValueError("La muestra de referencia debe contener al menos dos perfiles válidos.")
    norms = {}
    for house in weights:
        scores = [affinity[house] for affinity in raw]
        mean = fmean(scores, weights=case_weights)
        spread = pstdev(scores, mu=mean) if case_weights is None else math.sqrt(
            fmean(((score - mean) ** 2 for score in scores), weights=case_weights)
        )
        if spread == 0:
            raise ValueError(f"La afinidad {house} tiene varianza cero en la referencia.")
        norms[house] = (mean, spread)
    return norms


def rank_houses(profile, weights, norms):
    raw = raw_affinities(profile, weights)
    scores = {house: (score - norms[house][0]) / norms[house][1] for house, score in raw.items()}
    return sorted(scores.items(), key=lambda entry: entry[1], reverse=True)


def assess(profile, weights, norms):
    if len(set(profile.values())) == 1:
        return {"casa": None, "motivo": "Las respuestas no distinguen entre los valores usados."}
    ranked = rank_houses(profile, weights, norms)
    first, second = ranked[:2]
    margin = first[1] - second[1]
    return {
        "casa": None if math.isclose(margin, 0, abs_tol=1e-12) else first[0],
        "afinidades": dict(ranked),
        "margen": margin,
        "candidatas": [house for house, score in ranked if first[1] - score < CLOSE_MARGIN],
    }


def assignments(profiles, weights, norms):
    return [assess(profile, weights, norms) for profile in profiles]


def affinity_frequencies(scored):
    frequencies = {house: Counter() for house in HOUSE_WEIGHTS}
    for result in scored:
        for house, score in result["afinidades"].items():
            frequencies[house][round(score, 10)] += 1
    return {
        house: {str(score): count for score, count in sorted(counts.items())}
        for house, counts in frequencies.items()
    }


def affinity_percentiles(scores, frequencies):
    levels = {}
    for house, score in scores.items():
        rounded = round(score, 10)
        counts = frequencies[house]
        below = sum(count for mark, count in counts.items() if float(mark) < rounded)
        tied = sum(count for mark, count in counts.items() if float(mark) == rounded)
        levels[house] = round(100 * (below + tied / 2) / sum(counts.values()), 1)
    return levels


def assignment_summary(scored):
    counts = Counter(result["casa"] for result in scored)
    close = Counter(tuple(sorted(result["candidatas"][:2])) for result in scored if result["margen"] < CLOSE_MARGIN)
    return {
        "perfiles": len(scored),
        "casas": {house: counts[house] for house in HOUSE_WEIGHTS},
        "empates_exactos": counts[None],
        "casos_cercanos": sum(close.values()),
        "pares_cercanos": [{"casas": pair, "casos": count} for pair, count in close.most_common()],
    }


def reference_data(keys, directory):
    cohorts = {}
    audits = {}
    signatures = Counter()
    for key in keys:
        packets, audit = load_cohort(key, directory)
        profiles = []
        valid_packets = set()
        for answers in packets:
            profile = value_profile(answers)
            if len(set(profile.values())) != 1:
                profiles.append(profile)
                valid_packets.add(answers)
        if not profiles:
            raise ValueError(f"{key}: la cohorte carece de prioridades diferenciadas.")
        cohorts[key] = profiles
        audits[key] = {**audit, "sin_prioridades": len(packets) - len(profiles)}
        signatures.update(valid_packets)
    overlap = sum(sources > 1 for sources in signatures.values())
    return cohorts, audits, overlap


def report(cohorts, audits, overlap, norms):
    profiles = [profile for study in cohorts.values() for profile in study]
    main = assignments(profiles, HOUSE_WEIGHTS, norms)
    flat_weights = {house: dict.fromkeys(weights, 1) for house, weights in HOUSE_WEIGHTS.items()}
    flat_norms = calibrate(profiles, flat_weights)
    flat = assignments(profiles, flat_weights, flat_norms)
    study_weights = [1 / len(study) for study in cohorts.values() for _ in study]
    equal_norms = calibrate(profiles, HOUSE_WEIGHTS, study_weights)
    equal = assignments(profiles, HOUSE_WEIGHTS, equal_norms)

    means = {value: fmean(profile[value] for profile in profiles) for value in VALUE_ITEMS}
    characteristic_values = {}
    for house, weights in HOUSE_WEIGHTS.items():
        group = [profile for profile, result in zip(profiles, main) if result["casa"] == house]
        if group:
            characteristic_values[house] = {
                value: fmean(profile[value] for profile in group) - means[value] for value in weights
            }

    by_cohort = {}
    start = 0
    for key, study in cohorts.items():
        end = start + len(study)
        by_cohort[key] = {**audits[key], **assignment_summary(main[start:end])}
        start = end
    return {
        "total": assignment_summary(main),
        "por_fuente": by_cohort,
        "patrones_identicos_entre_fuentes": overlap,
        "misma_casa_con_pesos_de_valores_iguales": sum(a["casa"] == b["casa"] for a, b in zip(main, flat)),
        "misma_casa_con_peso_igual_por_fuente": sum(a["casa"] == b["casa"] for a, b in zip(main, equal)),
        "con_peso_igual_por_fuente": assignment_summary(equal),
        "diferencias_de_valores": characteristic_values,
        "calibracion": norms,
        "frecuencias_afinidad": affinity_frequencies(main),
        "pesos": HOUSE_WEIGHTS,
        "umbral_cercania": CLOSE_MARGIN,
    }


def read_calibration(path):
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    norms = data.get("calibracion") if isinstance(data, dict) else None
    if not isinstance(norms, dict) or set(norms) != set(HOUSE_WEIGHTS):
        raise ValueError("El JSON debe contener la calibración de las cuatro casas.")
    for pair in norms.values():
        if not isinstance(pair, list) or len(pair) != 2 or any(
            type(value) not in (int, float) or not math.isfinite(value) for value in pair
        ) or pair[1] <= 0:
            raise ValueError("Cada casa necesita una media finita y una desviación estándar positiva.")
    frequencies = data.get("frecuencias_afinidad")
    if frequencies is not None:
        if not isinstance(frequencies, dict) or set(frequencies) != set(HOUSE_WEIGHTS):
            raise ValueError("La distribución de afinidades debe incluir las cuatro casas.")
        for counts in frequencies.values():
            if not isinstance(counts, dict) or not counts or any(
                not math.isfinite(float(score)) or type(count) is not int or count <= 0
                for score, count in counts.items()
            ):
                raise ValueError("Las afinidades de referencia deben tener puntuaciones finitas y recuentos positivos.")
    return norms, frequencies


def read_norms(path):
    return read_calibration(path)[0]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fuentes", nargs="+", choices=COHORTS, default=list(COHORTS), help="Cohortes de referencia.")
    parser.add_argument("--datos", type=Path, default=Path("datos"), help="Carpeta local de archivos de origen.")
    parser.add_argument("--perfil", type=Path, help="Archivo JSON con las 57 respuestas en el orden del PVQ-RR.")
    parser.add_argument("--calibracion", type=Path, help="Archivo de resultados con la calibración ya calculada.")
    parser.add_argument("--salida", type=Path, help="Guarda el resultado JSON en este archivo.")
    args = parser.parse_args()
    if args.calibracion is not None and args.perfil is None:
        parser.error("--calibracion requiere --perfil.")
    if len(args.fuentes) != len(set(args.fuentes)):
        parser.error("Cada fuente puede seleccionarse una vez.")
    try:
        frequencies = None
        if args.calibracion:
            norms, frequencies = read_calibration(args.calibracion)
        else:
            cohorts, audits, overlap = reference_data(args.fuentes, args.datos)
            profiles = [profile for study in cohorts.values() for profile in study]
            norms = calibrate(profiles, HOUSE_WEIGHTS)
            if args.perfil:
                frequencies = affinity_frequencies(assignments(profiles, HOUSE_WEIGHTS, norms))

        if args.perfil:
            answers = json.loads(args.perfil.read_text(encoding="utf-8-sig"))
            if not isinstance(answers, list):
                raise ValueError("El perfil debe ser una lista JSON de respuestas.")
            profile = value_profile(answers)
            output = assess(profile, HOUSE_WEIGHTS, norms)
            if frequencies is not None and "afinidades" in output:
                output["percentiles_afinidad"] = affinity_percentiles(output["afinidades"], frequencies)
            if output.get("candidatas"):
                output["prioridades_por_casa_candidata"] = {
                    house: {value: profile[value] for value in HOUSE_WEIGHTS[house]}
                    for house in output["candidatas"]
                }
        else:
            output = report(cohorts, audits, overlap, norms)
        payload = json.dumps(output, ensure_ascii=False, indent=2) + "\n"
        if args.salida:
            args.salida.write_text(payload, encoding="utf-8")
        else:
            print(payload, end="")
    except (OSError, ValueError) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()
