# Sacramento's own streetcars, 1923 (landscapes SC1 to SC13, metres 4200000 to 4269820)

Files: sacnet.js (lines, walks, speeds; written by tools/net/sac/sac_lines.py), saccity.js (cars, landmarks, bridge, boats, ? markers; template in tools/net/sac/).

## On record
- Lines and streets: a route table of 1932 and the history of the streetcar suburbs, https://en.wikipedia.org/wiki/Streetcars_in_Sacramento , http://sacramentohistory.blogspot.com/2007/09/sacramentos-streetcar-suburbs-part-4.html , .../part-5.html . The Pacific Gas and Electric Company ran the city lines, the Sacramento Northern the C Street line. Birney cars from 1918 on; car house at 28th and N.
- Sacramento Northern Birneys 60 to 65, the last four bought used from San Diego in September 1923: https://www.wplives.org/sn/birney.html
- PG&E Birney 41 of 1918, 28 seats: https://www.wrm.org/visit/car-roster/passenger-cars/streetcars/item/80-pacific-gas-and-electric-41
- Depot of 1879: https://pcad.lib.washington.edu/building/789 . Downtown buildings and years: https://www.cityofsacramento.gov/content/dam/portal/cdd/Planning/Historic-Register/009-Lettered-Streets-J.pdf . California Fruit Building: https://pcad.lib.washington.edu/building/20683/
- China Slough: https://en.wikipedia.org/wiki/China_Slough . Rail yards: https://en.wikipedia.org/wiki/Sacramento_Railyards . M Street bridge: https://en.wikipedia.org/wiki/Tower_Bridge_(California)
- Land Park, drained and planted in 1922, golf course 1923: https://www.cityofsacramento.gov/content/dam/portal/ypce/Parks/LPA_attachmentC-CLSE.pdf
- Saint Francis church, 1910: https://stfrancisparish.com/history/chapter4 . St. Joseph's Cemetery, 1865: https://www.scd.org/directory/751 . East Lawn, 1904: https://en.wikipedia.org/wiki/East_Lawn_Memorial_Park . Elmhurst: https://en.wikipedia.org/wiki/Elmhurst,_Sacramento,_California . Moreing Field: https://en.wikipedia.org/wiki/Edmonds_Field . Oak Park and Joyland: https://en.wikipedia.org/wiki/Oak_Park,_Sacramento,_California . Japantown: https://japantowns.omeka.net/collections/show/1
- Streets, houses and railroads: U.S. Geological Survey sheet of 1911; heights: 3D Elevation Program.

## Guessed
- That every line of the 1932 table already ran on the same streets in 1923; the stops, the minutes between cars, car colors and numbers of the power company, double track on J, K, P, T and part of 21st Streets.
- Which shop or house stood on which lot, the shapes of all landmarks (likenesses), which boat lay at which wharf.
- "Thirty-first and Y" (today Alhambra Boulevard and Broadway) as the traction stop's name.

## Rules
- `len` of a landscape in loop.json must be the length of its line: sac_prep, st_prep and eb_prep lost it when a railroad depot lay in the landscape, and the last stops had no trains (fixed for SC9, SK3, SK4).
- SC lines use World.street, not part.main: saccity.js keeps trees off their paving itself.
- Shops: pick/thin in ebcity.js leave the car's own street free of big blocks downtown (`/^SC/`).
- The overhead map has no old sheet west of the river yet.
