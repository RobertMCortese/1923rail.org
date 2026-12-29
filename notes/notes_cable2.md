# Hyde Street and Powell-Mason cable lines, San Francisco landmarks and bay ships

Landscapes **K2** (index 28, `?part=29`, line `hyde`, metres from 1100000, 3.4 km, 12 stops) and **K3** (index 29, `?part=30`, line `powell`, metres from 1110000, 2.6 km, 9 stops). They need K1 and version 17 or later.

## How to add them
`python3 join_cab2.py LIVE_FOLDER NEW_FOLDER` reads the live ride (tested against the files after version 17 that hold boats.js) and writes the changed files into NEW_FOLDER. NEW_FOLDER needs everything else of the ride and the files of this folder. It stops if a line it wants to change is not found exactly once. Keep join_cab2.py, loop_cable2.json and marks_cable2.txt together.
- New: city.js, ships.js (after cable.js in index.html). Replaced: cable.js (already holds the Birney change of version 17). If cable.js changes again, merge it.
- Changed by the script: loop.json, parts.js, index.html, pace.js, plan.js, hotels.js, marks.js, map.js.
- **Replace far{P1..P5,F1,F2,N1,K1}.png too.** The live ones are flat because of a wrong variable in my preparation scripts, so those lines have no far hills.
- No new material plugin.

## Ships
World.fleets.bay in ships.js names the landscapes (P5, K1, K2, K3), the ships under way with their courses, and the moored ones. Another port: add an entry with its own keys. Kinds: ferry, liner, freighter, schooner, scow, tug, monterey, felucca, riverboat.

## Tested (software drawing only, sound not heard)
Autopilot 25 minutes from each end of both lines: top speed 9.5 mph, oncoming cars met, no overlaps after one parked car was moved out of a bend. All 21 stops land right, no building on the rails. Phone size: heap 376 and 190 MB in two runs for K2, 349 MB for K3; graphics 176 and 147 MB. Real page on desktop size (K2), phone size and with a Mac Chrome name (K3). Switching between Hyde, California, Powell, Santa Cruz and the San Francisco line. Planner trips, hotel night at the St. Francis, 14 markers. K1 ridden again, P5 stops the same as in the live ride.

## On record
- O'Farrell, Jones and Hyde: opened 9 February 1891, route, engine house: https://cable-car-guy.com/html/ccsfcsc.html
- Powell-Mason, 1888: https://www.sfmta.com/blog/130-years-and-counting-powellmason-cable-car-line , https://cablecarmuseum.org/co-ferries-cliffhouse.html
- Green cars with red window trim, 27 ft 6 in: https://www.streetcar.org/cablecars/12-no-12-msry-later-white-front/ , https://streetcar.org/evolution-of-the-powell-cable-cars
- Hyde Street Pier, first automobile ferry 28 May 1922: https://www.nps.gov/safr/learn/historyculture/hyde-street-pier.htm
- Crooked Lombard Street, 1922: https://en.wikipedia.org/wiki/Lombard_Street_(San_Francisco) , https://foundsf.org/Lombard_St_1922
- Saints Peter and Paul, finished 1924: https://en.wikipedia.org/wiki/Saints_Peter_and_Paul_Church,_San_Francisco
- St. Francis: https://en.wikipedia.org/wiki/Westin_St._Francis ; Union Square: https://en.wikipedia.org/wiki/Union_Square,_San_Francisco ; Flood Building: https://en.wikipedia.org/wiki/Flood_Building ; 1 Powell Street: https://noehill.com/SF/LANDMARKS/poi_bank_of_italy_hallidie_plaza.asp
- Francisco Reservoir: https://foundsf.org/Francisco_Reservoir ; Ghirardelli: https://en.wikipedia.org/wiki/Ghirardelli_Square ; cannery: https://foundsf.org/Cannery
- Ferries and their lengths: https://en.wikipedia.org/wiki/Ferries_of_San_Francisco_Bay
- Fishing boats: https://www.fishermanswharf.org/plan-your-visit/wharf-history/wharfs-fishing-fleet/
- Piers: https://www.nps.gov/places/central-embarcadero-piers-historic-district.htm

## Guesses and simplifications
A car every ten minutes; which corners were stops; outlines and colors of landmarks; how far the church had come and its scaffolds; reservoir shape; number and size of piers; every ship's place, course and colors; the 407 ft coastal liner is from memory, not checked. Powell-Mason cars come back by Jackson Street, not by Washington Street as in reality. Tracks of other lines that crossed these streets are not drawn. Ships have no smoke or wake yet.
