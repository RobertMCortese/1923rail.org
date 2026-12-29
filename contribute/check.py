#!/usr/bin/env python3
"""Checks an area folder before it is submitted. Needs Python 3.9 or newer and nothing else.

    python3 contribute/check.py areas/ca-south-san-francisco
    python3 contribute/check.py --all
    python3 contribute/check.py --citations areas/ca-south-san-francisco

The last one lists every entry with its sources, so that a reviewer can open them one by one.

Errors must be fixed. Warnings are things to look at: fix them, or explain them in notes.md.
It only reads files. It runs nothing from the folder and never goes online, so it can't tell
whether a source is real or says what you claim. A person still reviews every submission."""
import json, math, os, re, sys
from urllib.parse import urlsplit

YEAR = 1923
FILES = {"area.json", "sources.json", "lines.geojson", "stops.geojson", "structures.geojson",
         "landmarks.geojson", "services.json", "notes.md"}
NEEDED = {"area.json", "sources.json", "lines.geojson", "stops.geojson", "landmarks.geojson", "notes.md"}
MAX_FILE, MAX_ALL = 4_000_000, 10_000_000
KINDS = {"steam", "interurban", "streetcar", "cable", "ferry", "other"}
POWER = {"steam", "wire", "third rail", "cable", "battery", "gasoline", "horse", "none", "other"}
PLACED = {"timetable", "map", "address", "place name", "estimate"}
STRUCTURES = {"bridge", "trestle", "tunnel", "crossing", "junction", "yard", "engine house", "car barn",
              "power house", "water tank", "turntable", "wharf"}
# licenses under which shapes and tables may be copied into this repository
OPEN = {"public-domain", "cc0", "cc-by"}
LICENSES = OPEN | {"cc-by-sa", "odbl", "nc-or-nd", "copyright", "unknown"}
# pages that lead to a whole collection, not to the map or document itself
PORTALS = {"ngmdb.usgs.gov/topoview", "ngmdb.usgs.gov/topoview/viewer", "ngmdb.usgs.gov/maps/topoview",
           "apps.nationalmap.gov/downloader", "loc.gov/collections/sanborn-maps", "archive.org/details/texts",
           "openhistoricalmap.org/copyright"}
# answers that don't tell a reviewer where to look
VAGUE = {"website", "web site", "web page", "webpage", "page", "the page", "article", "the article", "map", "the map", "link",
         "see link", "see url", "see page", "url", "online", "source", "various", "unknown", "none", "null", "text", "somewhere"}
HEADINGS = ["On record", "Guesses", "Not running in 1923", "Gaps", "How the lines were traced"]
SLUG = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*\Z")
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[a-z]{2,}", re.I)
# control characters, and invisible ones that can hide text from a reader
HIDDEN = re.compile("[\x00-\x08\x0b-\x1f\x7f-\x9f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\U000e0000-\U000e007f]")
# smallest curve, in metres, that is believable for each kind of track
CURVE = {"steam": 70, "interurban": 14, "streetcar": 8, "cable": 4}


class Report:
    def __init__(self):
        self.errors, self.warnings = [], []

    def error(self, where, text):
        self.errors.append(f"{where}: {text}")

    def warn(self, where, text):
        self.warnings.append(f"{where}: {text}")


def metres(a, b):
    k = math.cos(math.radians((a[1] + b[1]) / 2))
    return math.hypot((b[0] - a[0]) * k, b[1] - a[1]) * 111_195


def flat(p, o):
    return (p[0] - o[0]) * math.cos(math.radians(o[1])) * 111_195, (p[1] - o[1]) * 111_195


def to_line(p, line):
    """Metres from a point to the nearest place on a line."""
    best = float("inf")
    for a, b in zip(line, line[1:]):
        (ax, ay), (bx, by) = flat(a, p), flat(b, p)
        dx, dy = bx - ax, by - ay
        n = dx * dx + dy * dy
        t = max(0, min(1, -(ax * dx + ay * dy) / n)) if n else 0
        best = min(best, math.hypot(ax + t * dx, ay + t * dy))
    return best


def number(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)


def whole(v):
    return isinstance(v, int) and not isinstance(v, bool)


def strings(v, at=""):
    if isinstance(v, str):
        yield at, v
    elif isinstance(v, dict):
        for k, x in v.items():
            yield at, k
            yield from strings(x, f"{at}.{k}" if at else k)
    elif isinstance(v, list):
        for i, x in enumerate(v):
            yield from strings(x, f"{at}[{i}]")


def clean(r, where, text, limit=1500):
    if len(text) > limit:
        r.error(where, f"text is {len(text)} characters long, at most {limit}")
    if HIDDEN.search(text):
        r.error(where, "contains invisible or control characters")
    if EMAIL.search(text):
        r.error(where, "contains an email address")
    if re.search(r"<\s*[a-z/!]", text, re.I) or "javascript:" in text.lower():
        r.error(where, "contains HTML or script, plain text only")
    if re.search(r"/(home|Users)/\w|[A-Z]:\\", text):
        r.error(where, "contains a path from somebody's own computer")


class Area:
    def __init__(self, folder):
        self.folder, self.r = folder, Report()
        self.sources, self.lines, self.box = {}, {}, None
        self.used, self.cites = set(), []

    def load(self, name):
        path = os.path.join(self.folder, name)
        if not os.path.isfile(path) or os.path.islink(path):
            return None

        def bad(x):
            raise ValueError(f"{x} is not allowed")
        try:
            with open(path, encoding="utf-8") as f:
                data = json.load(f, parse_constant=bad)
        except (ValueError, RecursionError) as e:
            self.r.error(name, f"can't be read as JSON: {e}")
            return None
        if data is None:
            self.r.error(name, "holds nothing")
        for at, s in strings(data):
            clean(self.r, f"{name} {at}".strip(), s)
        return data

    def want(self, where, d, key, test, text, optional=False):
        """Value of a field, or None. A field that is missing is an error; null is fine where optional."""
        if key not in d:
            self.r.error(where, f"'{key}' is missing" + (" (write null if it isn't known)" if optional else ""))
            return None
        v = d[key]
        if v is None and optional:
            return None
        if not test(v):
            self.r.error(where, f"'{key}' must be {text}")
            return None
        return v

    def text(self, where, d, key, optional=False):
        return self.want(where, d, key, lambda v: isinstance(v, str) and v.strip(), "text that isn't empty", optional)

    def one_of(self, where, d, key, values, optional=False):
        return self.want(where, d, key, lambda v: isinstance(v, str) and v in values,
                         "one of: " + ", ".join(sorted(values)), optional)

    def cited(self, where, d, key="sources"):
        """Citations of a record, [{"id": ..., "at": ...}]. Returns the ids that are in sources.json."""
        found = []
        rows = self.want(where, d, key, lambda v: isinstance(v, list),
                         "a list such as [{\"id\": \"usgs-1915\", \"at\": \"Grand Avenue, middle of the sheet\"}]") or []
        for c in rows:
            if not (isinstance(c, dict) and isinstance(c.get("id"), str)):
                self.r.error(where, f"each entry of '{key}' needs an \"id\" from sources.json and an \"at\" that says "
                                    "where in it: the page, section, map sheet or place on the map")
                continue
            i, at = c["id"], c.get("at")
            if i not in self.sources:
                self.r.error(where, f"source '{i}' is not in sources.json")
                continue
            found.append(i)
            self.used.add(i)
            if not isinstance(at, str) or len(at.strip()) < 4 or at.strip(" .").lower() in VAGUE:
                self.r.error(where, f"say in \"at\" where in '{i}' this is found: the page, section, map sheet or place on the map")
            self.cites.append((where, self.sources[i], at if isinstance(at, str) else "?", key))
        return found

    def basis(self, where, d):
        """confidence 2 needs a source that was opened and read, 1 needs what is guessed, and why."""
        c = self.want(where, d, "confidence", lambda v: whole(v) and v in (1, 2), "2 (on record) or 1 (partly guessed)")
        ids = self.cited(where, d)
        if c == 2 and not any(self.sources[i].get("read") is True for i in ids):
            self.r.error(where, "confidence 2 needs a citation of a source with \"read\": true. Without one it is a guess: "
                                "confidence 1, with 'guessed' and 'why'")
        if c == 1:
            self.text(where, d, "guessed")
            why = self.text(where, d, "why")
            if why and len(why.strip()) < 15:
                self.r.error(where, "'why' must give the reason for the guess, so that a reviewer can judge it")
            self.cites.append((where, None, f"guess: {d.get('guessed')}. Why: {d.get('why')}", "sources"))
        return c

    def years(self, where, d, start, end):
        ok = lambda v: whole(v) and 1700 <= v <= 2100
        a = self.want(where, d, start, ok, "a year", True)
        b = self.want(where, d, end, ok, "a year", True)
        if a and a > YEAR:
            self.r.error(where, f"starts in {a}, after {YEAR}. Put it in notes.md under 'Not running in {YEAR}'")
        if b and b < YEAR:
            self.r.error(where, f"ended in {b}, before {YEAR}. Put it in notes.md under 'Not running in {YEAR}'")
        if a is None:
            self.r.warn(where, f"'{start}' isn't known: say in notes.md why you think it was there in {YEAR}")

    def inside(self, where, p):
        if not (isinstance(p, list) and len(p) in (2, 3) and all(number(x) for x in p)):
            self.r.error(where, "a coordinate must be [longitude, latitude]")
            return False
        if self.box:
            w, s, e, n = self.box
            if not (w <= p[0] <= e and s <= p[1] <= n):
                swap = " Longitude comes first: these look swapped." if w <= p[1] <= e and s <= p[0] <= n else ""
                self.r.error(where, f"{p[:2]} lies outside the bbox in area.json.{swap}")
                return False
        return True

    def features(self, name, shape):
        data = self.load(name)
        if data is None:
            return
        if not (isinstance(data, dict) and data.get("type") == "FeatureCollection" and isinstance(data.get("features"), list)):
            self.r.error(name, "must be a GeoJSON FeatureCollection")
            return
        for i, f in enumerate(data["features"]):
            where = f"{name} #{i + 1}"
            if not (isinstance(f, dict) and isinstance(f.get("properties"), dict) and isinstance(f.get("geometry"), dict)):
                self.r.error(where, "needs properties and geometry")
                continue
            d, g = f["properties"], f["geometry"]
            label = d.get("id") or d.get("name")
            if isinstance(label, str):
                where += f" ({label[:60]})"
            if g.get("type") != shape:
                self.r.error(where, f"geometry must be a {shape}")
                continue
            c = g.get("coordinates")
            if shape == "Point":
                if self.inside(where, c):
                    yield where, d, c
            elif not (isinstance(c, list) and len(c) > 1):
                self.r.error(where, "needs at least two points")
            elif all([self.inside(where, p) for p in c]):
                yield where, d, c

    # ---- the files ----
    def check(self):
        r, name = self.r, os.path.basename(os.path.normpath(self.folder))
        if not os.path.isdir(self.folder):
            r.error(name, "no such folder")
            return r
        if not SLUG.match(name):
            r.error(name, "folder name must be small letters, digits and hyphens, such as ca-fresno")
        total, here = 0, set()
        for base, dirs, files in os.walk(self.folder):
            for f in files + dirs:
                path = os.path.join(base, f)
                rel = os.path.relpath(path, self.folder)
                if rel not in FILES or os.path.islink(path) or not os.path.isfile(path):
                    r.error(rel, "doesn't belong here. An area holds only: " + ", ".join(sorted(FILES)))
                    continue
                here.add(rel)
                size = os.path.getsize(path)
                total += size
                if size > MAX_FILE:
                    r.error(rel, f"is {size / 1e6:.1f} MB, at most {MAX_FILE / 1e6:.0f}")
        for f in sorted(NEEDED - here):
            r.error(f, "is missing")
        if total > MAX_ALL:
            r.error(name, f"{total / 1e6:.1f} MB in all, at most {MAX_ALL / 1e6:.0f}")
        if any("MB" in e for e in r.errors):
            return r
        self.area(name)
        self.source_list()
        self.line_list()
        self.stop_list()
        self.structure_list()
        self.landmark_list()
        self.service_list()
        self.notes()
        for i in self.sources:
            if i not in self.used:
                r.warn("sources.json", f"'{i}' is never cited")
        return r

    def area(self, name):
        d = self.load("area.json")
        if d is None:
            return
        w = "area.json"
        if not isinstance(d, dict):
            self.r.error(w, "must be an object")
            return
        if self.text(w, d, "area") not in (None, name):
            self.r.error(w, f"'area' must be the folder's name, {name}")
        for k in ("title", "region"):
            self.text(w, d, k)
        self.want(w, d, "base_year", lambda v: whole(v) and v == YEAR, str(YEAR))
        self.want(w, d, "format", lambda v: whole(v) and v == 1, "1")
        self.want(w, d, "license", lambda v: v == "CC-BY-4.0", "\"CC-BY-4.0\"")
        self.want(w, d, "credit", lambda v: isinstance(v, list) and v and all(isinstance(x, str) and x.strip() for x in v),
                  "a list of the names to credit, as they should appear in public")
        b = self.want(w, d, "bbox", lambda v: isinstance(v, list) and len(v) == 4 and all(number(x) for x in v)
                      and -180 <= v[0] < v[2] <= 180 and -90 <= v[1] < v[3] <= 90, "[west, south, east, north]")
        self.box = b
        if b and metres([b[0], b[1]], [b[2], b[3]]) > 250_000:
            self.r.warn(w, "the area is more than 250 km across: split it, so that others can help and reviews stay short")

    def source_list(self):
        d = self.load("sources.json")
        if d is None:
            return
        if not isinstance(d, list):
            self.r.error("sources.json", "must be a list")
            return
        for i, s in enumerate(d):
            w = f"sources.json #{i + 1}"
            if not isinstance(s, dict):
                self.r.error(w, "must be an object")
                continue
            k = self.want(w, s, "id", lambda v: isinstance(v, str) and SLUG.match(v), "small letters, digits and hyphens")
            if k is None:
                continue
            w += f" ({k})"
            if k in self.sources:
                self.r.error(w, "id is used twice")
            self.sources[k] = s
            self.text(w, s, "title")
            self.text(w, s, "publisher")
            t = self.text(w, s, "date")
            if t and not re.search(r"\b1[5-9]\d\d\b|\b20\d\d\b|no date", t):
                self.r.error(w, "'date' must hold the year it was published, or \"no date\" if the source gives none")
            u = self.want(w, s, "url", lambda v: isinstance(v, str) and re.match(r"https?://[^\s<>\"']+\Z", v), "a web address", True)
            if u:
                self.direct(w, u)
            if s.get("url") is None and "url" in s:
                self.text(w, s, "where")
            lic = self.one_of(w, s, "license", LICENSES)
            use = self.one_of(w, s, "use", {"facts", "data"})
            self.want(w, s, "read", lambda v: isinstance(v, bool), "true (you opened it and read it there) or false")
            if use == "data" and lic and lic not in OPEN:
                self.r.error(w, f"shapes or tables can't be copied under '{lic}'. Only " + ", ".join(sorted(OPEN))
                             + ". Use it for facts only, or find another source")
            if use == "data" and lic == "cc-by":
                self.text(w, s, "attribution")

    def direct(self, w, url):
        """The link must open the document itself, not a site's front page or a list of search results."""
        try:
            u = urlsplit(url)
            host = (u.hostname or "").removeprefix("www.")
        except ValueError:
            self.r.error(w, "'url' can't be read")
            return
        path = u.path.rstrip("/")
        if (not path and not u.query and not u.fragment) or (host + path).lower() in PORTALS:
            self.r.error(w, "'url' is the front page of a site or collection. Link the page, map sheet or document itself")
        elif path.lower().endswith("/search") or (host.startswith(("google.", "bing.", "duckduckgo."))):
            self.r.error(w, "'url' is a search. Link the page you found with it")

    def line_list(self):
        ends = []
        for w, d, c in self.features("lines.geojson", "LineString"):
            k = self.want(w, d, "id", lambda v: isinstance(v, str) and SLUG.match(v), "small letters, digits and hyphens")
            if k in self.lines:
                self.r.error(w, "id is used twice")
            for f in ("name", "company", "runs_on", "traced"):
                self.text(w, d, f)
            kind = self.one_of(w, d, "kind", KINDS)
            self.one_of(w, d, "use", {"passenger", "freight", "both"})
            self.one_of(w, d, "power", POWER, True)
            self.want(w, d, "tracks", lambda v: whole(v) and 1 <= v <= 8, "a number of tracks", True)
            self.want(w, d, "gauge_mm", lambda v: whole(v) and 300 <= v <= 2200, "a gauge in millimetres, 1435 for standard", True)
            self.years(w, d, "from_year", "to_year")
            self.basis(w, d)
            t = self.cited(w, d, "traced_from")
            if not t and d.get("traced_from") == []:
                self.r.error(w, "'traced_from' must name the maps the line was traced from")
            for i in t:
                if self.sources[i].get("use") != "data":
                    self.r.error(w, f"traced from '{i}', so that source needs \"use\": \"data\" and an open license")
            if k:
                self.lines[k] = c
                if kind != "ferry":
                    ends += [(k, c[0]), (k, c[-1])]
            self.shape(w, kind, c)
        if not self.lines and "lines.geojson" not in {e.split(":")[0] for e in self.r.errors}:
            self.r.error("lines.geojson", "holds no usable line")
        for k, p in ends:
            near = [(to_line(p, c), j) for j, c in self.lines.items() if j != k and
                    metres(p, c[0]) < 200_000]
            if near:
                m, j = min(near)
                if 2 < m < 60:
                    self.r.warn(f"lines.geojson ({k})", f"ends {m:.0f} m from '{j}': if they joined, let them share a point")

    def shape(self, w, kind, c):
        steps = [metres(a, b) for a, b in zip(c, c[1:])]
        if any(s == 0 for s in steps):
            self.r.warn(w, "has the same point twice in a row")
        if kind == "ferry":
            return
        if max(steps) > 1000:
            self.r.warn(w, f"two points lie {max(steps):.0f} m apart: is the track really straight there?")
        sharp = []
        for i in range(1, len(c) - 1):
            a, b = flat(c[i], c[i - 1]), flat(c[i + 1], c[i])
            la, lb = math.hypot(*a), math.hypot(*b)
            if la < 1 or lb < 1:
                continue
            turn = abs(math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]))
            if turn > math.radians(12):
                radius = min(la, lb) / 2 / math.tan(turn / 2) if turn < math.pi - 1e-6 else 0
                if radius < CURVE.get(kind, 9):
                    sharp.append((radius, c[i]))
        if sharp:
            m, p = min(sharp)
            self.r.warn(w, f"{len(sharp)} curve(s) too tight for this kind of track, the tightest {m:.0f} m at "
                           f"{p[0]:.5f},{p[1]:.5f}: draw the curve with more points, or find the tracing mistake")

    def near(self, w, d, p, limit):
        k = self.text(w, d, "line")
        if k is None:
            return
        if k not in self.lines:
            self.r.error(w, f"line '{k}' is not in lines.geojson")
            return
        m = to_line(p, self.lines[k])
        if m > limit:
            self.r.error(w, f"lies {m:.0f} m from line '{k}', at most {limit}")
        return k

    def stop_list(self):
        seen, lines, places = set(), set(), {}
        for w, d, p in self.features("stops.geojson", "Point"):
            n = self.text(w, d, "name")
            line = self.near(w, d, p, 120)
            self.one_of(w, d, "placed", PLACED)
            self.want(w, d, "mile", number, "a number, the milepost in the timetable", True)
            self.text(w, d, "side", True)
            self.text(w, d, "building", True)
            self.basis(w, d)
            if (line, n) in seen:
                self.r.error(w, "the same stop is listed twice on this line")
            seen.add((line, n))
            if n:
                far = [q for l, q in places.get(n, []) if metres(p, q) > 150]
                if far:
                    self.r.warn(w, f"another stop with this name lies {metres(p, far[0]):.0f} m away: "
                                   "the trip planner can't tell them apart, so add the street or the line to the name")
                places.setdefault(n, []).append((line, p))
            lines.add(line)
        for k in self.lines:
            if k not in lines:
                self.r.warn(f"lines.geojson ({k})", "has no stops")

    def structure_list(self):
        for w, d, p in self.features("structures.geojson", "Point"):
            self.one_of(w, d, "kind", STRUCTURES)
            self.text(w, d, "name")
            self.near(w, d, p, 400)
            self.want(w, d, "length_m", lambda v: number(v) and v > 0, "a length in metres", True)
            self.text(w, d, "looks", True)
            self.basis(w, d)

    def landmark_list(self):
        for w, d, p in self.features("landmarks.geojson", "Point"):
            self.text(w, d, "name")
            t = self.text(w, d, "text")
            if t and len(t) > 400:
                self.r.error(w, f"'text' is {len(t)} characters long, at most 400: riders read it from a moving train")
            self.near(w, d, p, 5000)
            self.one_of(w, d, "placed", PLACED)
            self.years(w, d, "built", "gone")
            self.text(w, d, "looks", True)
            size = lambda v: number(v) and 0 < v <= 2000
            a = self.want(w, d, "width_m", size, "a size in metres", True)
            b = self.want(w, d, "depth_m", size, "a size in metres", True)
            self.want(w, d, "floors", lambda v: number(v) and 0 < v <= 100, "a number of floors", True)
            self.off_track(w, d, p, min(a, b) / 2 if a and b else 0)
            self.basis(w, d)

    def off_track(self, w, d, p, half):
        """A building may not stand on a track, except over it, like Grand Central Terminal in New York."""
        over = self.text(w, d, "over_track", True) if "over_track" in d else None
        near = [(to_line(p, c), k) for k, c in self.lines.items()]
        if near and not over:
            m, k = min(near)
            if m < half + 2:
                self.r.error(w, f"stands on the track of '{k}' (its middle is {m:.0f} m from the rails). Move it to its real "
                                "place, or say in 'over_track' how the trains pass under or through it")

    def service_list(self):
        d = self.load("services.json")
        if d is None:
            return
        if not isinstance(d, list):
            self.r.error("services.json", "must be a list")
            return
        clock = lambda v: isinstance(v, str) and re.match(r"([01]\d|2[0-3]):[0-5]\d\Z", v)
        for i, s in enumerate(d):
            w = f"services.json #{i + 1}"
            if not isinstance(s, dict):
                self.r.error(w, "must be an object")
                continue
            if self.text(w, s, "line") not in self.lines:
                self.r.error(w, "line is not in lines.geojson")
            self.text(w, s, "name")
            self.text(w, s, "cars", True)
            e = self.want(w, s, "minutes_between", lambda v: number(v) and 0 < v <= 1440, "minutes", True)
            t = self.want(w, s, "times", lambda v: isinstance(v, list) and v and all(
                isinstance(x, list) and len(x) == 2 and isinstance(x[0], str) and clock(x[1]) for x in v),
                "a list of [stop, \"HH:MM\"]", True)
            self.want(w, s, "trip_minutes", lambda v: number(v) and v > 0, "minutes from end to end", True)
            for k in ("first", "last"):
                self.want(w, s, k, clock, "a time as \"HH:MM\"", True)
            if e is None and t is None:
                self.r.warn(w, "has neither times nor minutes_between")
            self.basis(w, s)

    def show_citations(self):
        for w, s, at, key in self.cites:
            line = f"{w} | " + (f"{'traced from' if key == 'traced_from' else 'see'} {s.get('title')}, {s.get('publisher')}, "
                                f"{s.get('date')} | {s.get('url') or s.get('where')} | {at}" if s else at)
            print("- [ ] " + HIDDEN.sub("?", line).replace("\n", " ").replace("::", ": :"))

    def notes(self):
        path = os.path.join(self.folder, "notes.md")
        if not os.path.isfile(path) or os.path.islink(path):
            return
        try:
            with open(path, encoding="utf-8") as f:
                t = f.read()
        except ValueError:
            self.r.error("notes.md", "is not UTF-8 text")
            return
        clean(self.r, "notes.md", t.replace("\r\n", "\n"), 60_000)
        for h in HEADINGS:
            m = re.search(r"^## +" + re.escape(h) + r"\s*$(.*?)(?=^## |\Z)", t, re.M | re.S | re.I)
            if not m:
                self.r.error("notes.md", f"needs the heading '## {h}'")
            elif not m[1].strip():
                self.r.error("notes.md", f"'{h}' is empty. If there is nothing, say what you looked at")


def main(args):
    citations = args[:1] == ["--citations"]
    args = args[1:] if citations else args
    if args == ["--all"]:
        root = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "areas")
        args = sorted(os.path.join(root, d) for d in os.listdir(root) if os.path.isdir(os.path.join(root, d)))
    if not args or any(a.startswith("-") for a in args):
        print(__doc__)
        return 2
    failed = False
    for folder in args:
        a = Area(folder)
        r = a.check()
        if citations:
            a.show_citations()
        print(f"{os.path.normpath(folder)}: {len(a.lines)} line(s), {len(r.errors)} error(s), {len(r.warnings)} warning(s)")
        for kind, found in (("ERROR  ", r.errors), ("warning", r.warnings)):
            for x in found:
                # one line each, and nothing a build log could take for a command
                print("  " + kind, HIDDEN.sub("?", x).replace("\n", " ").replace("::", ": :"))
        failed |= bool(r.errors)
    print("NOT READY: fix the errors above." if failed else "OK: ready to submit.")
    return int(failed)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
