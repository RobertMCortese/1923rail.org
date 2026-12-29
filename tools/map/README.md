# The overhead map (corner map and trip planner)
One paper map in squares. Old USGS survey sheets (1899 to 1919) where the ride has them, drawn ground everywhere else, all in the same paper and inks.

`ready/` holds what goes in the ride's folder:
- `map64_<i>_<j>.jpg`: 12 overview squares, 65.536 km wide, 64 m a pixel.
- `map16_<i>_<j>.jpg`: 42 close-up squares, 16.384 km wide, 16 m a pixel. Square i, j starts i squares east and j north of the ride's origin.
- `mapfull.jpg`, `map1919.jpg`: same names, places and sizes as before, recolored to match.
- `map.js`, `plan.js`: version 18's files with only the map drawing changed (`tools/patch_mapjs.py old_map new_map old_plan new_plan` makes the same change to a newer version).
- `maploop.jpg` and `mappen.jpg` are no longer used and can be deleted.
Squares are fetched only when they are in view, and at most 26 are kept.

## Adding a new line
1. Inside x -49 to 49 km, z -33 to 82 km on the ride's grid (lon -122.55 to -121.45, lat 36.81 to 37.84): nothing to do. The close-up map is already there, and the stations are drawn by the ride.
2. Farther out, but inside the overview (lon -123.1 to -120.9, lat 36.67 to 37.99): widen `NEAR` in `tools/build.py` and the same four numbers in `put(16384,16,[-3,-2,2,4])` in map.js, then build the new squares.
3. Farther still: widen the box in `heights.py` (with `DW`, `DN` in `drawn.py`) and `prep.py`, add water-map areas to `HU` in `fetch.py`, widen `EDGE` in `build.py` and `put(65536,64,[-2,-1,1,1])` in map.js.
4. If the corner map needs a new view for the line, add it to `SHEETS` in map.js and choose it in `area()`.

Set up once (`pip install pymupdf pyproj scipy shapely rasterio pyshp matplotlib`), then in `tools/`:

    python3 fetch.py; python3 heights.py; python3 prep.py -123.2 36.60 -120.80 38.08
    python3 letters.py                 # chooses and places the names -> plan.json
    python3 build.py tiles             # all squares, about 5 minutes; or: build.py tiles 0,3 1,3
    python3 pics2.py                   # mapfull.jpg and map1919.jpg
    python3 build.py look X0 Z1 W H 8 out.png    # look at any spot first

## Putting in a real old sheet instead of drawn ground
`python3 fetch.py find W S E N` lists the scans. Add the file and its box to `sheets.json`, run `fetch.py`, then `register.py KEY` (how far the print is off the track: put it in `off`), `calibrate.py KEY` (paper and inks), `letters.py`, `build.py`. Prefer real sheets round San Pablo Bay, Suisun and the Delta, because the drawn shoreline there is today's.

## What the drawn ground is made from
- Heights: USGS 1 arc-second, 50 foot contours and shading. Later reservoirs are swapped for a plain valley (a guess at the valley floor), and the gravel pits listed as `level` in area.json are filled.
- Creeks, county lines, section lines and land grant borders: today's USGS data. They meet the old sheets' own lines well.
- Names: read off the real Mt Hamilton 1897, Pleasanton 1906 and Concord 1915 sheets (`labels_from_sheets.py`), then 1923 stations, then the USGS name list.
- Roads: today's roads of the names listed in area.json, chosen by comparing with those sheets. Town streets are today's streets within a set distance of the old centre. So roads are approximate.
- Railways: bayarea/lines.geojson.
Lettering: Old Standard and Jost (open licence, in tools/fonts).

## Added later
- `tools/rail_more.geojson`: track outside the nine-county file (now Santa Cruz to Davenport, from the federal rail file). Add other lines there if they cross drawn ground. Roads for drawn ground go in `area.json` (`roads`, or `oldhighways` with an x range).
- `ready/map.diff` and `ready/plan.diff`: the only changes to version 19's map.js and plan.js. `tools/patch_mapjs.py` makes the same changes to a newer copy.
- A line's own view in the corner map is a box in SHEETS plus a range in `area()` in map.js. It needs no picture of its own.
- Files copied to the project folder get a small origin tag added, so they never match byte for byte. Compare pixels.

## Southeast part (added for Hollister, Salinas and Monterey)
- Close-up squares now come in two boxes, also in `NEAR` in build.py: [-3,-2,2,4] and [0,-4,3,-1] (x 0 to 65.5 km, z -65.5 to 0 km). The overview gained map64_0_-2 and map64_1_-2. This replaces the ranges in steps 1 to 3 above: heights now reach lat 36.30.
- `tools/patch_boxes.py old_map.js new_map.js` makes map.js draw from a list of boxes. `ready/map.js` and `ready/map.diff` are only that change, made to the ride's map.js of version 21.
- New real sheets: Hollister 1923, Gilroy Hot Springs 1921, Gonzales 1921, Monterey 1913, Salinas 1912. Everything close up from Gilroy to Monterey is a real sheet.
- `register.py` can slide along a straight track: Hollister first came out 150 m off that way. Check that roads meet at the sheet edges. Monterey and Gilroy Hot Springs were lined up on the hills instead (within about 30 m).

## East part (Livermore, Tracy, Stockton; 2026-12-29)
- Real sheets added: Pleasanton 1906, Tesla 1907, Carbona 1922, Byron 1916, and the 1:31,680 sheets Union Island, Lathrop, Manteca, Holt, Stockton, Burnham, Castle, Ripon (1910 to 1915). All sit about 20 m off; `off` is set in sheets.json. Flat sheets have no slopes for calibrate.py to measure, so their gain is set by hand (0.9).
- `EDGE` now reaches 122 km north, heights and `DN` to 38.30, close-up box [3,4,4,6] added in build.py and map.js (liv_add.py).
- Built squares: x 0 to 5 for z 0 to 7, and x -6 to -1 for z 4 to 7. map64_-1_0 and map64_-2_0 were left as they were.
