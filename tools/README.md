# Building tools

These scripts made the landscapes. They are published as they were used, so read them as a worked example, not a finished product: many expect files from an earlier step.

- `build_site.py`: puts changed scripts from `src/` into `site/`. This is the one you need for changes to the ride itself.
- `*.py` here: the first landscapes, Los Gatos to Santa Cruz and the loop.
- `net/`: later lines, packing (`pack.py`, `callpack.py`) and tests (`real.js`, `stress.js`).
- `map/`: the overhead paper map. It needs four font files in `map/fonts/`: Old Standard TT as `roman.ttf`, `italic.ttf`, `bold.ttf`, and Jost as `block.ttf`.
- `areas/`: the scripts of each town or line.

The Python scripts use numpy, scipy, shapely, pyproj, rasterio, Pillow and PyMuPDF. The tests use Playwright.

Paths: scripts look for their working files under `/work` (the project's shared files under `/work/project`) and downloads under `/tmp/w`. Those folders are not in this repository. The maps, heights and tree data can be fetched again from the sources in [CREDITS.md](../CREDITS.md).
