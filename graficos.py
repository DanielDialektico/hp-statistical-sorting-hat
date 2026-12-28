"""Regenera gráficos de los resultados agregados con Matplotlib."""

import argparse
import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter


BACKGROUND = "#130e19"
TEXT = "#fff2e0"
MUTED = "#cfbccd"
GRID = "#4d344f"
HOUSES = ("Gryffindor", "Ravenclaw", "Hufflepuff", "Slytherin")
COLORS = ("#e76253", "#79c6ee", "#f1c35a", "#93c980")


def percent(number, size):
    return f"{100 * number / size:.1f}".replace(".", ",") + " %"


def plot(data, destination):
    plt.rcParams.update({
        "font.family": "DejaVu Sans", "text.color": TEXT, "axes.labelcolor": TEXT,
        "axes.facecolor": BACKGROUND, "figure.facecolor": BACKGROUND,
        "xtick.color": MUTED, "ytick.color": TEXT, "axes.spines.top": False,
        "axes.spines.right": False, "axes.spines.left": False, "axes.spines.bottom": False,
    })
    fig = plt.figure(figsize=(11.8, 6.65), dpi=155)
    left, right = fig.subplots(1, 2, gridspec_kw={"width_ratios": [1, 1.25]})
    fig.subplots_adjust(left=0.135, right=0.95, top=0.74, bottom=0.22, wspace=0.54)
    fig.text(0.08, 0.91, "El reparto del Sombrero", fontsize=25, weight="bold")
    size = data["total"]["perfiles"]
    close = data["total"]["casos_cercanos"]
    size_label = f"{size:,}".replace(",", ".")
    fig.text(0.08, 0.845, f"{size_label} perfiles adultos · {percent(close, size)} con dos afinidades cercanas",
             fontsize=12, color=MUTED)
    fig.lines.append(plt.Line2D((0.08, 0.95), (0.795, 0.795), transform=fig.transFigure,
                                color="#782723", linewidth=1.4))

    labels = [data["total"]["casas"][house] for house in HOUSES]
    left.barh(HOUSES, [n / size for n in labels], color=COLORS, height=0.51)
    for y, amount in enumerate(labels):
        left.text(amount / size + 0.014, y, percent(amount, size), va="center", fontsize=10, weight="bold")
    left.set_xlim(0, 0.41)
    left.set_xticks([0, 0.10, 0.20, 0.30, 0.40])
    left.set_title("Todas las respuestas", loc="left", fontsize=12, weight="bold", pad=12)

    short = {"anglim": "Postulantes", "anglim-control": "Comparación", "jakob": "Jakob", "mifsud": "Prolific"}
    cohorts = list(data["por_fuente"].items())
    names = [f"{short.get(key, key)}\n{row['perfiles']:,}".replace(",", ".") for key, row in cohorts]
    previous = [0.0] * len(cohorts)
    for house, color in zip(HOUSES, COLORS):
        heights = [row["casas"][house] / row["perfiles"] for _, row in cohorts]
        right.barh(names, heights, left=previous, color=color, height=0.51, label=house)
        previous = [before + amount for before, amount in zip(previous, heights)]
    right.set_xlim(0, 1)
    right.set_xticks([0, 0.25, 0.50, 0.75, 1])
    right.set_title("Proporciones por cohorte", loc="left", fontsize=12, weight="bold", pad=12)
    for axis in (left, right):
        axis.invert_yaxis()
        axis.set_axisbelow(True)
        axis.grid(axis="x", color=GRID, linewidth=0.7)
        axis.tick_params(length=0, labelsize=9, pad=6)
        axis.xaxis.set_major_formatter(PercentFormatter(1, decimals=0))
    fig.text(0.08, 0.095, "DIALÉKTICO   /   PVQ-RR", color="#f1c35a", fontsize=10, family="monospace", weight="bold")
    fig.text(0.95, 0.095, "Afinidad calculada con la misma referencia combinada", color=MUTED,
             fontsize=9, ha="right")
    fig.savefig(destination, dpi=155, facecolor=BACKGROUND)
    plt.close(fig)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, default=Path("resultados/analisis.json"))
    parser.add_argument("--salida", type=Path, default=Path("assets/reparto-por-casa.png"))
    args = parser.parse_args()
    plot(json.loads(args.datos.read_text(encoding="utf-8")), args.salida)
