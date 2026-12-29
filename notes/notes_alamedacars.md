# Alameda's own streetcars, 1923 (metres 3640000 to 3685000)
Five new landscapes AL1 to AL5, and OA07, I4, RB5 and RB6 again. Lines:
- alcar1, 1 Santa Clara Avenue: AL1, AL2 (Webster Street bridge), OA07 up Broadway. 3640000
- alcar2, San Jose Avenue: AL3. 3655000
- alcar9, 9 East Alameda: AL4 (Park Street bridge), I4 by East 14th to Broadway. 3662000
- dinky, Southern Pacific crosstown car: RB5, RB6, AL5 (own right of way, Harrison Street drawbridge). 3670455, first stop 3671060
## Joining (made and tested on version 46)
1. Copy line, town, height, plants, far of AL1 to AL5, rb.js, alnet.js, almarks.js and townKY2.json into the ride folder.
2. python3 join_al.py LIVE TARGET (two different folders). It changes loop.json, parts.js, pace.js, plan.js, map.js, marks.js, ebcity.js, cable.js and index.html, by key.
3. check_order.js of this folder replaces tools/net/check_order.js (it also reads alnet.js). Then resign.py.
almarks.js must load after ebcity.js; the join script sees to it.
## Repairs to the Key System pier, in rb.js and townKY2.json
Banks of the causeway are an even slope now (KY1, KY2), no trees on the causeway, no street through the Emeryville yard and so no crossing signs there.
## On record
- Streets of the lines: 1932 route list (tundria.com), California Railroad Commission decisions D19255, D26059, D16083, survey map of 1915.
- Webster Street bridge: swing bridge of 1871, 1,000 feet with a 200 foot draw (localwiki.org/oakland). The steel one of 980 feet came after the steamer Lancaster hit the span in January 1926.
- Harrison Street: the railroad's drawbridge on the 1915 survey. Park Street: wrought iron swing span of 1893 with timber approaches (Wikipedia, Park Street Bridge).
- The Dinky: 20 cars by Pullman, doors in the middle, lettered SOUTHERN PACIFIC, No. 806 pictured at 14th and Franklin; August 1913 to December 1923 (Wikipedia, East Bay Electric Lines; Alameda Museum).
- Houses, church and park with ? markers: Alameda Architectural Preservation Society, city historical monuments.
## Guesses
Where the cars stopped, how often they ran, numbers and signs of the Key cars, how all three bridges looked and their exact lengths, how the Dinky took its current, fronts of most buildings, boats.
## Tests on a local copy
Order in order; no empty meshes in AL5; 0 creeks under land (AL1 to AL5, OA07, KY2); driven both halves, 0.0 s conflict; hand-overs AL1 to AL2 to OA07, AL4 to I4, RB5 to RB6 to AL5; phone memory 181 to 192 MB for pictures, heap 205 to 440 MB; Mac Chrome page and phone page; trip planner.
New station names for the conductor's calls: see stops_new_al.json.
