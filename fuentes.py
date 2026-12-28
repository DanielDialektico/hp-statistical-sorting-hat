"""Adapta archivos de origen al orden de los 57 ítems del PVQ-RR."""

from collections import Counter, defaultdict
import csv
from dataclasses import dataclass
import hashlib
from pathlib import Path
import re
from shutil import copyfileobj
from tempfile import NamedTemporaryFile
from typing import Callable, TextIO
from urllib.request import Request, urlopen


POSITIONS = {
    "sdt": (1, 23, 39), "ses": (2, 35, 50), "he": (3, 36, 46),
    "coi": (4, 22, 51), "unc": (5, 37, 52), "pod": (6, 29, 41),
    "hum": (7, 38, 54), "unn": (8, 21, 45), "fac": (9, 24, 49),
    "st": (10, 28, 43), "bec": (11, 25, 47), "por": (12, 20, 44),
    "sep": (13, 26, 53), "unt": (14, 34, 57), "cor": (15, 31, 42),
    "sda": (16, 30, 56), "ac": (17, 32, 48), "tr": (18, 33, 40),
    "bed": (19, 27, 55),
}
ANGLIM_ITEMS = {
    f"{facet}{suffix}": position
    for facet, positions in POSITIONS.items()
    for suffix, position in enumerate(positions, 1)
}
MIFSUD_FACETS = {
    "sdt": "SDT", "ses": "SECS", "he": "HED", "coi": "CONI", "unc": "UNC",
    "pod": "PWD", "hum": "HUM", "unn": "UNN", "fac": "FACE", "st": "STIM",
    "bec": "BENC", "por": "PWR", "sep": "SECP", "unt": "UNT", "cor": "CONR",
    "sda": "SDA", "ac": "ACH", "tr": "TRA", "bed": "BEND",
}
MIFSUD_ITEMS = {
    f"{MIFSUD_FACETS[facet]}{suffix}": position
    for facet, positions in POSITIONS.items()
    for suffix, position in enumerate(positions, 1)
}
VALID = set("123456")


@dataclass(frozen=True)
class Cohort:
    label: str
    url: str
    filename: str
    read: Callable[[TextIO], tuple[list[tuple[int, ...]], Counter]]


def require_columns(reader, columns):
    missing = set(columns).difference(reader.fieldnames or ())
    if missing:
        raise ValueError(f"El archivo carece de columnas requeridas ({', '.join(sorted(missing)[:6])}).")


def adult(age):
    try:
        return 18 <= float(age) <= 100
    except (TypeError, ValueError):
        return False


def answers_from_columns(row, columns):
    values = [(row.get(column) or "").strip() for column in columns]
    return tuple(map(int, values)) if all(value in VALID for value in values) else None


def read_jakob(stream):
    reader = csv.DictReader(stream, delimiter=";")
    variants = [(f"PVQ_M_{i:02}", f"PVQ_F_{i:02}") for i in range(1, 58)]
    require_columns(reader, ["age", *(name for pair in variants for name in pair)])
    audit = Counter(filas=0, adultos_elegibles=0, incompletos=0, celdas_reconstruidas=0)
    packets = []
    for row in reader:
        audit["filas"] += 1
        age = (row["age"] or "").strip()
        if not (adult(age) or age == "1987"):
            continue
        audit["adultos_elegibles"] += 1
        answers = []
        for position, (male, female) in enumerate(variants, 1):
            valid = {(row[version] or "").strip() for version in (male, female)} & VALID
            if len(valid) != 1:
                break
            answer = valid.pop()
            if f"PVQ_{position:02}" in row and (row[f"PVQ_{position:02}"] or "").strip() not in VALID:
                audit["celdas_reconstruidas"] += 1
            answers.append(int(answer))
        if len(answers) == 57:
            packets.append(tuple(answers))
        else:
            audit["incompletos"] += 1
    return packets, audit


def read_anglim(stream, nonapplicants_only=False):
    reader = csv.DictReader(stream)
    columns = [name for name, _ in sorted(ANGLIM_ITEMS.items(), key=lambda item: item[1])]
    require_columns(reader, ["id", "age", *columns, *(["context"] if nonapplicants_only else [])])
    audit = Counter(filas=0, adultos_elegibles=0, incompletos=0, otros_contextos=0)
    packets = []
    seen = set()
    for row in reader:
        audit["filas"] += 1
        if nonapplicants_only and row["context"] != "nonapplicant":
            audit["otros_contextos"] += 1
            continue
        if not adult(row["age"]):
            continue
        audit["adultos_elegibles"] += 1
        identifier = row["id"]
        if not identifier or identifier in seen:
            raise ValueError("Identificador ausente o repetido dentro de una cohorte de Anglim.")
        seen.add(identifier)
        answers = answers_from_columns(row, columns)
        if answers is None:
            audit["incompletos"] += 1
        else:
            packets.append(answers)
    return packets, audit


def read_anglim_controls(stream):
    return read_anglim(stream, nonapplicants_only=True)


def read_mifsud(stream):
    reader = csv.DictReader(stream)
    require_columns(reader, ("id", "item", "resp", "cov_age"))
    respondents = defaultdict(dict)
    ages = defaultdict(set)
    for row in reader:
        identifier = row["id"]
        item = row["item"]
        if not identifier or item not in MIFSUD_ITEMS or item in respondents[identifier]:
            raise ValueError("En Mifsud hay un identificador ausente, un ítem desconocido o una respuesta duplicada.")
        respondents[identifier][item] = row["resp"]
        ages[identifier].add(row["cov_age"])
    audit = Counter(filas=len(respondents), adultos_elegibles=0, incompletos=0)
    columns = [name for name, _ in sorted(MIFSUD_ITEMS.items(), key=lambda item: item[1])]
    packets = []
    for identifier, row in respondents.items():
        if len(ages[identifier]) != 1 or not adult(next(iter(ages[identifier]))):
            continue
        audit["adultos_elegibles"] += 1
        answers = answers_from_columns(row, columns)
        if answers is None:
            audit["incompletos"] += 1
        else:
            packets.append(answers)
    return packets, audit


COHORTS = {
    "anglim": Cohort(
        "Anglim y Marty 2025 · postulantes",
        "https://osf.io/download/z74vt/", "anglim-2025.csv", read_anglim,
    ),
    "anglim-control": Cohort(
        "Anglim et al. 2022 · comparación",
        "https://osf.io/download/dqw2u/", "anglim-2022.csv", read_anglim_controls,
    ),
    "jakob": Cohort(
        "Jakob et al. 2019 · participantes en línea",
        "https://osf.io/download/kcxmj/", "jakob-2019.csv", read_jakob,
    ),
    "mifsud": Cohort(
        "Mifsud y Sammut 2023 · Prolific",
        "https://redivis.com/api/v1/tables/datapages.item_response_warehouse_9%3Av4_0.mifsud_2023_pvq_rr/rows?format=csv",
        "mifsud-2023.csv", read_mifsud,
    ),
}


def acquire(cohort, directory):
    path = directory / cohort.filename
    if path.is_file():
        return path

    directory.mkdir(parents=True, exist_ok=True)
    request = Request(cohort.url, headers={"User-Agent": "Dialektico-Statistical-Sorting-Hat/1.0"})
    temporary = None
    try:
        with urlopen(request, timeout=60) as response:
            if response.headers.get_content_type() == "text/html":
                raise ValueError(f"{cohort.label}: el origen devolvió HTML en lugar de datos.")
            with NamedTemporaryFile(dir=directory, prefix=cohort.filename + ".", delete=False) as output:
                temporary = Path(output.name)
                copyfileobj(response, output)
        temporary.replace(path)
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)
    return path


def load_cohort(key, directory):
    cohort = COHORTS[key]
    path = acquire(cohort, directory)
    with path.open("rb") as stream:
        digest = hashlib.file_digest(stream, "sha256").hexdigest()
    with path.open(encoding="utf-8-sig", newline="") as stream:
        packets, audit = cohort.read(stream)
    if not packets:
        raise ValueError(f"{cohort.label}: no hay perfiles completos para puntuar.")
    return packets, {**audit, "nombre": cohort.label, "url": cohort.url, "sha256": digest}
