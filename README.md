# 1923 rail

A free 3D train ride in the browser, on real railroads as they were in 1923: the 104 mile steam loop from Los Gatos over the Santa Cruz Mountains to Santa Cruz, along the coast to Watsonville, through Pajaro canyon to Gilroy and back by San Jose. There are also trains to San Francisco, Boulder Creek, Davenport, Hollister, Monterey, Hayward, Oakland and Stockton, the streetcars, trolleys and cable cars of the towns along the way, and the ferries of San Francisco Bay.

**Ride it: https://1923rail.org** (a desktop computer is best, phones work too)

By Robert Cortese. It was made by asking Claude, Anthropic's AI, to build it, one request at a time.

## Help out

**Map your own area.** You can add the 1923 railroads and streetcars of the place where you live, with the help of your own Claude Code and without writing code: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Run it yourself

There is nothing to install or build. Serve the `site` folder with any web server and open the address it shows:

    cd site
    python3 -m http.server

## What is where

| Folder | What it holds |
| --- | --- |
| `site/` | The ride as it is served, ready to run. Each `pack/*.json` holds one stretch of land. |
| `src/` | The scripts and the page. Change these, then run `python3 tools/build_site.py` to update `site/` (needs Python and Node.js). |
| `tools/` | The scripts that turn maps and heights into landscapes. See [tools/README.md](tools/README.md). |
| `data/` | The 1923 rail lines and stations of the nine Bay Area counties, as GeoJSON. |
| `notes/` | What is on record for each line, with links, and what is a guess. |
| `contribute/`, `areas/` | How to map your own area, and the areas people have sent in. |
| `third_party/` | License texts of other people's work used here. |

## Licenses

- Code: [GNU AGPL, version 3](LICENSE). If you run a changed version as a website, you must offer its visitors your source code.
- Landscapes, maps, text and other content: [CC BY 4.0](LICENSE-CONTENT.md). Credit "Robert Cortese / 1923rail.org".
- The recorded voices and one bird recording are exceptions, listed in [LICENSE-CONTENT.md](LICENSE-CONTENT.md).
- Everything that came from somewhere else, with its license: [CREDITS.md](CREDITS.md).
