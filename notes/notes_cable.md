# California Street cable car, for the ride

One landscape, **K1**, index 26 (`?part=27`), line `california`, metres from 900000. Market Street to Presidio Avenue, 4.5 km, 14 stops.

## How to add it
`python3 join_cab.py LIVE_FOLDER NEW_FOLDER` reads the live ride (tested against version 15) and writes the changed files into NEW_FOLDER. Put the files of this folder in NEW_FOLDER too, and keep join_cab.py, loop_cable.json and marks_cable.txt together. It stops with an error if a line it wants to change is not found exactly once.
- New file cable.js, loaded after sprite.js. Everything in it that overrides the ride's own code acts only where `part.cable` is set. No new material plugin.
- Changed: loop.json, parts.js, index.html, pace.js, plan.js, riders.js, main.js, peninsula.js, hotels.js, ontime.js, marks.js.
- main.js: makes the cable car, perch and room, and softens the headlight for cable cars only.
- peninsula.js: a side wall of the row houses was 2 m short and showed a black slit. This also mends P5.
- Planner: a 29 minute walk between San Francisco station and Market Street and California.

## Tested (software drawing only, sound not heard)
Autopilot end to end one way and part of the way back: stops within 1.2 m, never over 9.5 mph, oncoming cars met, no overlap with other vehicles. No building on the rails at any stop. Phone size: heap 256 MB, graphics 179 MB. Real page at desktop and phone size, and with a Mac Chrome browser name. Switching between the San Francisco line, the cable car and the Campbell trolley. Planner trips, hotel night at the Fairmont, 8 history markers, map position.

## On record
- Company, route, engine house at California and Hyde, double-ended cars with closed middle and open ends: https://cable-car-guy.com/html/ccsfcsc.html , https://www.cablecarmuseum.org/co-california-st.html , https://www.cable-car-guy.com/html/cccalhydebarn.html
- Maroon cars, 30 ft 3 in long, 34 seats: https://www.streetcar.org/cablecars/42-no-42-ofarrell-jones-hyde-streets-1910s-livery/
- Gauge 3 ft 6 in; cable speed 9.5 mph is today's: https://en.wikipedia.org/wiki/San_Francisco_cable_car_system
- Fairmont, open since 1907: https://en.wikipedia.org/wiki/Fairmont_San_Francisco
- Flood Mansion, the only Nob Hill mansion to survive 1906: https://en.wikipedia.org/wiki/James_C._Flood_Mansion
- Grace: only the crypt and a small church stood in 1923: https://en.wikipedia.org/wiki/Grace_Cathedral,_San_Francisco
- Bank of California, 1908: https://en.wikipedia.org/wiki/Bank_of_California_Building_(San_Francisco)
- Old St. Mary's: https://en.wikipedia.org/wiki/Old_St._Mary%27s_Cathedral ; Sing Fat 1907 and Sing Chong 1908: https://noehill.com/architects/ross.aspx

## Guesses
A car every ten minutes from 6 am to midnight; cable speed in 1923; which corners were stops; which ordinary building stood on which lot; shapes of the landmarks and the look of the engine house; lamp spacing; street traffic. Street centres are today's.
