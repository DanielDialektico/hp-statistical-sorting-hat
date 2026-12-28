import csv
from io import StringIO
import json
from pathlib import Path
import unittest

from fuentes import ANGLIM_ITEMS, MIFSUD_ITEMS, read_anglim_controls, read_jakob, read_mifsud
from sombrero import (
    HOUSE_WEIGHTS, VALUE_ITEMS, affinity_percentiles, assess, calibrate,
    read_calibration, read_norms, value_profile,
)


ROOT = Path(__file__).resolve().parents[1]


def csv_fixture(rows, delimiter=","):
    stream = StringIO()
    writer = csv.DictWriter(stream, fieldnames=list(rows[0]), delimiter=delimiter)
    writer.writeheader()
    writer.writerows(rows)
    stream.seek(0)
    return stream


class SourcesTest(unittest.TestCase):
    def test_adapters_cover_all_57_positions(self):
        for mapping in (ANGLIM_ITEMS, MIFSUD_ITEMS):
            self.assertEqual(sorted(mapping.values()), list(range(1, 58)))

    def test_jakob_uses_original_version_and_excludes_minors(self):
        base = {
            **{f"PVQ_M_{i:02}": "4" for i in range(1, 58)},
            **{f"PVQ_F_{i:02}": "" for i in range(1, 58)},
            "PVQ_21": "0",
        }
        profiles, audit = read_jakob(csv_fixture([{"age": 24, **base}, {"age": 16, **base}], ";"))
        self.assertEqual(profiles, [(4,) * 57])
        self.assertEqual(audit["celdas_reconstruidas"], 1)
        self.assertEqual(audit["adultos_elegibles"], 1)

    def test_anglim_control_uses_only_nonapplicants(self):
        base = {column: (position % 6) + 1 for column, position in ANGLIM_ITEMS.items()}
        rows = [{"id": 1, "age": 24, "context": "nonapplicant", **base},
                {"id": 2, "age": 31, "context": "applicant", **base}]
        profiles, audit = read_anglim_controls(csv_fixture(rows))
        self.assertEqual(profiles, [tuple((i % 6) + 1 for i in range(1, 58))])
        self.assertEqual(audit["otros_contextos"], 1)

    def test_mifsud_reads_items_by_name_and_rejects_duplicates(self):
        rows = [{"id": 1, "item": item, "resp": (position % 6) + 1, "cov_age": 26}
                for item, position in reversed(list(MIFSUD_ITEMS.items()))]
        self.assertEqual(read_mifsud(csv_fixture(rows))[0], [tuple((i % 6) + 1 for i in range(1, 58))])
        with self.assertRaises(ValueError):
            read_mifsud(csv_fixture([*rows, rows[0]]))


class ScoringTest(unittest.TestCase):
    def test_uniform_shift_preserves_centered_values(self):
        a = [2 + i % 4 for i in range(57)]
        before = value_profile(a)
        after = value_profile([v - 1 for v in a])
        for value in before:
            self.assertAlmostEqual(before[value], after[value], places=12)

    def test_flat_and_invalid_profiles(self):
        self.assertIsNone(assess(value_profile([4] * 57), HOUSE_WEIGHTS, {})["casa"])
        with self.assertRaises(ValueError):
            value_profile([0] * 57)

    def test_idealized_profiles_match_their_house(self):
        norms = read_norms(ROOT / "resultados" / "analisis.json")
        for house, weights in HOUSE_WEIGHTS.items():
            answers = [4] * 57
            for value in weights:
                for position in VALUE_ITEMS[value]:
                    answers[position - 1] = 6
            self.assertEqual(assess(value_profile(answers), HOUSE_WEIGHTS, norms)["casa"], house)

    def test_weighting_changes_reference(self):
        data = [{"v": 0}, {"v": 4}]
        self.assertEqual(calibrate(data, {"casa": {"v": 1}})["casa"], (2, 2))
        self.assertAlmostEqual(calibrate(data, {"casa": {"v": 1}}, [1, 3])["casa"][0], 3)

    def test_affinity_percentile_handles_ties_and_outside_range(self):
        frequencies = {"casa": {"-1.0": 1, "-0.0": 2, "1.0": 1}}
        for score, level in [(-2.0, 0.0), (0.0, 50.0), (0.5, 75.0), (2.0, 100.0)]:
            self.assertEqual(affinity_percentiles({"casa": score}, frequencies), {"casa": level})

    def test_published_percentiles_cover_the_reference_sample(self):
        result_file = ROOT / "resultados" / "analisis.json"
        count = json.loads(result_file.read_text(encoding="utf-8"))["total"]["perfiles"]
        _, frequencies = read_calibration(result_file)
        for counts in frequencies.values():
            self.assertEqual(sum(counts.values()), count)


if __name__ == "__main__":
    unittest.main()
