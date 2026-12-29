# Ferries of 1923 (for the ride)
Built and tested on version 50 with the last two red lines joined; the join script also ran against plain version 50. No new landscapes, no new metres, no new stops.
## Join
`python3 join_fer.py LIVE TARGET` (two different folders) puts `ferries.js` behind almarks.js in index.html and one ? marker (The Creek Route) in marks.js. Copy ferries.js as well. If almarks.js or rb.js come later in the page, ferries.js must stay behind them.
## What it does
- New boats: Creek Route to the foot of Broadway; Richmond to San Rafael automobile ferry (OR2, OR3); steamers to Vallejo (new kind FLEET.steamer); Santa Fe boat; Petaluma riverboat.
- New courses for the fleets alameda, oakland, eastbay, keyroute, lastred: several boats crossed or lay on dry land.
- Every ferry has its own slip at the Ferry Building; there-and-back boats keep 26 m to the right (seaStep wrapper); starting fractions (PHASE) were searched so that boats don't run through each other in the first four hours.
- PHASE goes by the position of a way in its fleet: if ways are added to bay, eastbay, keyroute, lastred or richmond, add them at the end and run tools/check.js, then tools/phase.js.
## On record and guessed
On record: the routes and companies. Guessed: positions at a given minute, some lengths, colors, shapes, moored boats, and whether the Creek Route boat still ran in 1923 (automobiles moved to Oakland Pier in 1921).
## Checks
tools/check.js (reads the fleets of a ride), land.py (hulls over ground above -0.4 m: clean for all fleets here), phase.js (two short near passes of 9 to 12 s left in the San Francisco fleet, with 5 m added round each hull), meet.js (all fleets). Paths at the top of each file are for a local copy.
Still to fix by the simulator thread: Stockton fleet (stcity.js) near 59775..59875,94920; tug lying 61100,94960; in WI the ways and moored boats 61068..61468,95010..95240.
Sources: https://en.wikipedia.org/wiki/Ferries_of_San_Francisco_Bay , https://en.wikipedia.org/wiki/Richmond%E2%80%93San_Rafael_Ferry_Company , https://cable-car-guy.com/ferry/html/sp_bridging.html
