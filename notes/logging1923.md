# Tree density and logging, 1923
**Density.** The B channel of plants*.png is percent canopy cover (state maps ds3116 and ds3021, field ABS_COVER, laser survey based). Since this change flora.js plants to it:
trees per square metre = -ln(1-cover)/crown area, so crowns seen from above cover the mapped share. Redwood, fir, bay, maple and tanoak forest never goes under 90%. Farm, town and marsh types keep their own numbers.
Off the edge of a map each type uses its mean cover on that map. Limits: today's cover, not 1923's; one value per mapped stand; where neither state map reaches (East Bay, San Benito, Monterey) the files hold flat guesses (grass 20, oak 62, brush 45).
**Logging.** LOGGED in flora.js: [east, north, reach, last year cut, share bare]. Centres read from descriptions (about 1 km); reach, share and outlines are guesses.
- Laurel, Hihn mill, 1900 to 1914: https://www.santacruztrains.com/2018/03/freight-stops-hihn-mill-at-laurel.html
- San Vicente Lumber, camps 1 to 6, 1909 to the end of the 1922 season; camp 6 above Big Creek was the last: https://www.santacruztrains.com/2024/04/railroads-san-vicente-lumber.html
- Molino Timber, Hinckley Gulch, to 1917-18: https://www.santacruztrains.com/2022/03/companies-molino-timber-company.html
- Bridge Creek and Hoffman's camp, Big Tree Gulch, to mid 1921: https://www.santacruztrains.com/2022/10/railroads-bridge-creek-railroads.html
- Santa Cruz Lumber Company, Waterman Gap, founded 1923 (first cutting date not found): https://www.santacruztrains.com/2016/01/santa-cruz-lumber-company.html
Only Laurel lies beside a track in the ride; the others are on distant hills.
**Federal maps** (tools/net/veg_fed.py, data in /work/project/trees/federal.npz): Forest Service tree canopy cover, latest year served in 2026 (USFS_EDW_NLCD_TCC_CONUS, imagery.geoplatform.gov) and LANDFIRE 2025 vegetation type and height (lfps.usgs.gov), all 30 m.
They fill plants*.png where the flat guesses stood and give the distant hills a kind and a density (blue channel of wide.png, 240 m). Federal cover reads low beside the state's laser survey (oak 37 against 67), so it is scaled per type. Woods planted since, and built-up land, are left out.
Not used: NASA WERK (too large; its cover layer was not opened), Oregon State GNN (site reached, no data taken), Wieslander (coverage of these routes not confirmed).
