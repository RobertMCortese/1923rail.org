"""Tests for check.py: python3 contribute/test_check.py"""
import json, os, shutil, sys, tempfile, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import check

GOOD = os.path.join(os.path.dirname(HERE), "areas", "ca-south-san-francisco")


class CheckTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.dir = os.path.join(self.tmp, "ca-south-san-francisco")
        shutil.copytree(GOOD, self.dir)
        self.addCleanup(shutil.rmtree, self.tmp)

    def edit(self, name, change):
        path = os.path.join(self.dir, name)
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        change(data)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f)

    def errors(self):
        return "\n".join(check.Area(self.dir).check().errors)

    def expect(self, text):
        self.assertIn(text, self.errors())

    def props(self, name, i=0, **new):
        self.edit(name, lambda d: d["features"][i]["properties"].update(new))

    def put(self, name, text):
        with open(os.path.join(self.dir, name), "w", encoding="utf-8") as f:
            f.write(text)

    def test_example_is_good(self):
        r = check.Area(self.dir).check()
        self.assertEqual((r.errors, r.warnings), ([], []))

    def test_code_file(self):
        self.put("ride.js", "alert(1)")
        self.expect("doesn't belong here")

    def test_link_out_of_the_folder(self):
        os.remove(os.path.join(self.dir, "notes.md"))
        os.symlink("/etc/passwd", os.path.join(self.dir, "notes.md"))
        self.expect("doesn't belong here")

    def test_html(self):
        self.props("landmarks.geojson", text="Nice <img src=x onerror=alert(1)>")
        self.expect("HTML")

    def test_hidden_text(self):
        self.props("landmarks.geojson", text="Nice\u200b mill")
        self.expect("invisible")

    def test_email(self):
        self.edit("area.json", lambda d: d.update(credit=["someone@example.org"]))
        self.expect("email")

    def test_opened_too_late(self):
        self.props("lines.geojson", from_year=1925)
        self.expect("after 1923")

    def test_closed_too_early(self):
        self.props("lines.geojson", to_year=1913)
        self.expect("before 1923")

    def test_swapped_coordinates(self):
        self.edit("stops.geojson", lambda d: d["features"][0]["geometry"]["coordinates"].reverse())
        self.expect("swapped")

    def test_stop_off_the_line(self):
        def move(d):
            d["features"][0]["geometry"]["coordinates"][1] += .005
        self.edit("stops.geojson", move)
        self.expect("from line 'grand-avenue'")

    def test_building_on_the_track(self):
        with open(os.path.join(self.dir, "lines.geojson"), encoding="utf-8") as f:
            rail = json.load(f)["features"][0]["geometry"]["coordinates"][5]
        self.edit("landmarks.geojson", lambda d: d["features"][1]["geometry"].update(coordinates=rail))
        self.expect("stands on the track")
        self.props("landmarks.geojson", 1, over_track="The station stands over the underground tracks")
        self.assertEqual(self.errors(), "")

    def test_wide_building_reaching_the_track(self):
        self.props("landmarks.geojson", 1, width_m=400, depth_m=400)
        self.expect("stands on the track")

    def test_traced_from_closed_map(self):
        self.edit("sources.json", lambda d: d[0].update(license="odbl"))
        self.expect("can't be copied under 'odbl'")

    def test_traced_from_facts_only(self):
        self.props("lines.geojson", traced_from=[{"id": "ssf-history", "at": "the map on the page"}])
        self.expect('needs "use": "data"')

    def test_unread_source(self):
        self.edit("sources.json", lambda d: [s.update(read=False) for s in d])
        self.expect("confidence 2 needs")

    def test_guess_must_say_so(self):
        self.props("lines.geojson", confidence=1)
        self.expect("'guessed' is missing")
        self.expect("'why' is missing")

    def test_reason_must_say_something(self):
        self.props("lines.geojson", confidence=1, guessed="The course", why="I think so")
        self.expect("'why' must give the reason")

    def test_fact_without_source(self):
        for name in ("lines.geojson", "stops.geojson", "landmarks.geojson"):
            self.props(name, sources=[])
        self.assertEqual(self.errors().count("confidence 2 needs"), 3)

    def test_citation_must_say_where(self):
        for bad in ("ssf-history", {"id": "ssf-history"}, {"id": "ssf-history", "at": ""}, {"id": "ssf-history", "at": "See link."},
                    {"id": "ssf-history", "at": 5}):
            with self.subTest(bad=bad):
                self.props("landmarks.geojson", sources=[bad])
                self.expect("where in")

    def test_link_must_be_direct(self):
        for url in ("https://ssfhistory.org/", "https://ngmdb.usgs.gov/topoview/", "https://www.google.com/search?q=trolley",
                    "https://example.org/search?q=x"):
            with self.subTest(url=url):
                self.edit("sources.json", lambda d: d[0].update(url=url))
                self.expect("'url' is ")

    def test_source_needs_publisher_and_date(self):
        self.edit("sources.json", lambda d: (d[0].pop("publisher"), d[1].update(date="old")))
        self.expect("'publisher' is missing")
        self.expect("'date' must hold the year")

    def test_paper_source_says_where_it_is(self):
        self.edit("sources.json", lambda d: d[0].update(url=None))
        self.expect("'where' is missing")
        self.edit("sources.json", lambda d: d[0].update(where="City library, map drawer 3"))
        self.assertEqual(self.errors(), "")

    def test_unknown_source(self):
        self.props("lines.geojson", sources=[{"id": "nowhere", "at": "page 12"}])
        self.expect("not in sources.json")

    def test_empty_heading(self):
        self.put("notes.md", "## On record\n\n## Guesses\n- x\n")
        self.expect("'On record' is empty")

    def test_broken_input_never_crashes(self):
        for name in check.FILES - {"notes.md"}:
            for junk in ("", "[", "null", "3", '"x"', "[1,null]", '{"type":"FeatureCollection","features":[1,{}]}',
                         '{"a":NaN}', "[" * 100_000, '{"bbox":[1,"a",{},[]],"credit":[1]}',
                         '{"type":"FeatureCollection","features":[{"properties":{"id":[],"name":{},"line":[],"sources":[{}],'
                         '"traced_from":[[]],"kind":[]},"geometry":{"type":"LineString","coordinates":[[1,2],"x"]}},'
                         '{"properties":{"name":[],"line":{}},"geometry":{"type":"Point","coordinates":{}}}]}',
                         '{"type":"FeatureCollection","features":[{"properties":{"name":[],"line":{},"sources":{},"built":"x",'
                         '"width_m":"a","over_track":[]},"geometry":{"type":"Point","coordinates":[-122.41,37.655]}}]}'):
                with self.subTest(name=name, junk=junk[:40]):
                    shutil.rmtree(self.dir)
                    shutil.copytree(GOOD, self.dir)
                    self.put(name, junk)
                    self.assertTrue(self.errors())


if __name__ == "__main__":
    unittest.main()
