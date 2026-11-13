#!/usr/bin/env python3
"""Exercise missing PLATEAU heights and storeys through the scene-prep CLI."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


SCRIPTS = Path(__file__).resolve().parent


class PrepSceneTest(unittest.TestCase):
    def run_scene(self, buildings):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            (folder / "buildings.json").write_text(json.dumps(buildings))
            (folder / "roads.json").write_text("[]")
            result = subprocess.run(
                [sys.executable, "-B", str(SCRIPTS / "prep_scene.py"),
                 str(folder / "buildings.json"), str(folder / "roads.json"),
                 "--origin", "35.65951,139.70048", "--bearing", "322",
                 "-o", str(folder / "scene.json")],
                check=True, capture_output=True, text=True,
            )
            return json.loads((folder / "scene.json").read_text()), result.stderr

    def test_sentinel_fixture(self):
        buildings = json.loads((SCRIPTS / "fixtures/sentinel_buildings.json").read_text())
        scene, warning = self.run_scene(buildings)
        values = {b["gml"]: (b["h"], b["st"]) for b in scene["buildings"]}
        self.assertEqual(values, {"sentinel": (12, 0), "measured": (18.5, 5), "unknown": (0, 0)})
        self.assertIn("WARNING:", warning)
        self.assertIn("2 heights treated as missing", warning)
        self.assertIn("fallback used: 1 LOD1 z-spans, 1 zero heights", warning)
        self.assertIn("2 storeys treated as missing (fallback used: 0)", warning)

    def test_missing_boundaries_and_invalid_span(self):
        building = json.loads((SCRIPTS / "fixtures/sentinel_buildings.json").read_text())[0]
        for value in (None, -9999, -1, 0, 9999, 10000):
            with self.subTest(value=value):
                scene, warning = self.run_scene([
                    dict(building, measuredHeight=value, storeysAbove=value, lod1_zmax=29)
                ])
                self.assertEqual((scene["buildings"][0]["h"], scene["buildings"][0]["st"]), (0, 0))
                self.assertIn("1 heights treated as missing", warning)
                self.assertIn("0 LOD1 z-spans, 1 zero heights", warning)
                self.assertIn("1 storeys treated as missing", warning)


if __name__ == "__main__":
    unittest.main()
