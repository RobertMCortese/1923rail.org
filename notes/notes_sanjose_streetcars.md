# San Jose's city streetcars, 1923 (version 26)
Ten lines beside the Alum Rock Park one, landscapes J1 to J9, JA, JB. Files: sjcars.js (cars, landmarks, markers, bridges), sjlots.js (written by tools/net/sjc_add.py), mainstreet.js (pavement, sidewalks, shops).

| Line | Metres from | Landscape | Sign |
|---|---|---|---|
| Santa Clara, The Alameda, Santa Clara Street, 17th Street | 1720000 | J1, J2 | SANTA CLARA |
| Tenth Street | 1731000 | J3 | TENTH STREET |
| Linda Vista, from 30th Street | 1735000 | J4 | LINDA VISTA |
| Hanchett Park | 1740000 | J5 | HANCHETT PARK |
| Delmas and Julian | 1742000 | J6 | JULIAN - DELMAS |
| Cottage Grove (First Street) | 1748000 | J7 | COTTAGE GROVE |
| First and Willow, to Lincoln and Minnesota | 1753000 | J8 | FIRST & WILLOW |
| Seventh and Reed | 1759000 | J9 | SEVENTH & REED |
| Naglee Park and Bascom (Peninsular Railway) | 1763000 | JA | NAGLEE PARK - BASCOM |
| Bird Avenue and Willow Glen (Peninsular Railway) | 1770000 | JB | BIRD AVE. - WILLOW GLEN |

## On record
- Which street each line used: Thomas Bros. map of San Jose, 1926, https://archive.org/details/thomasbros_sanjose_1926 ; Railroad Commission decision 27719 of 1935, https://files.cpuc.ca.gov/LegacyCPUCDecisionsAndResolutions/Decisions/Decisions_D25901_to_D40599/D27719_19350204_A19727.pdf ; route numbers of 1921 and the two carbarns, https://en.wikipedia.org/wiki/San_Jose_Railroads
- Linda Vista: 2.5 miles east of King Road, hourly in 1935, https://www.chicagorailfan.com/bcsjcrte.html
- The Santa Clara depot car ended on January 27, 1923, so it is not in the ride.
- The Alameda, Hanchett Park, Fredericksburg Brewery: https://historysanjose.org/history-of-the-shasta-hanchett-park-neighborhood/
- St. Joseph's, Palm Haven, Luna Park, post office, Herrold's radio station: the Wikipedia pages linked from the markers.

## Guessed
How often the cars ran (every 20 minutes, Bird Avenue and Naglee Park every 30), stop corners, how long Santa Clara Street and First Street had two tracks, bridge types and lengths, how full the streets were of shops and houses, looks and exact spots of the buildings, which streets were paved with stone, 1926 routes taken as those of 1923.

## Corrected
What the Alum Rock line called First Street in version 25 was Market Street. First stands at 1700320, Tenth at 1701325, Seventeenth at 1701985, Twenty-fourth at 1702680.

## Tools, in this order
sjc_line.py (corners to track), sjc_prof.py (heights), sjc_prep.sh (landscape files), sjc_town.py (streets and houses), sar_steam.py (other tracks), sjc_add.py (loop.json, sjlots.js), sjc_front.py (houses on the car's own street; run it after sjc_add.py).
