# Oakland (Sixteenth Street) to Port Costa, Southern Pacific, 1923
Line id `eastshore`, metres 3710000 to 3751510, landscapes P6 to P0. Sources in full: the credits of the public repository.

To join (tested on a copy of version 54, 332 landscapes): copy everything in this folder except this file into the ride folder, then `python3 vj_add.py RIDE`. It works by key and puts the five landscapes after RBG. Then tools/net/resign.py OLD NEW, check_order.js, pack.py as usual. heightP0.png here already has its tunnel mouths closed (tools/vj_flat.py); do not run flat_squares.py on it again.

On record: 1915 to 1920 survey sheets (track, shore, streets); Employee timetable No. 185 of August 19, 1923 (trains, speeds, station order and miles); 1915 geological guidebook (towns and works along the line); the pages named on each ? marker.
Guessed: house fronts, sizes of the warehouses, sidings and the cars on them, where ships lie, tank positions at Oleum, fronts of Vallejo Junction and Crockett stations, some minutes between timed stops, exact courses of ships.

Good to know
- Stop names new to the voice calls: Berkeley Depot, Stege, Richmond, San Pablo, Giant, Sobrante, Krieger, Pinole, Hercules, Rodeo, Oleum, Tormey, Selby, Vallejo Junction, Crockett, Eckley, Port Costa. "Sixteenth Street Station" is the red trains' name too, so changing there works.
- The Santa Fe crosses overhead north of Richmond at P7, as the timetable and survey have it. OR2 and OR4 show it almost level with the Southern Pacific (13.4 against 12.2 m) and could be raised to match.
- P6 shows the red trains and the Key Route, P7 the Richmond streetcars, as tracks only. Red trains near metre 900 to 2700 are moved up to 9 m sideways to leave room for our second track.
- heightP6.png takes Oakland Mole's shore from RB1 (tools/vj_seam.py).
- New boat kind FLEET.trainferry and fleet World.fleets.carquinez (P8, P9, P0). P6 joined the eastbay fleet, P7 the richmond fleet.
- The ride's planner knows no ferry yet, so Port Costa to San Francisco goes round by San Jose. The ferry work that follows in this thread is meant to solve that for Oakland Pier too.

Checked on the copy: thru.js (nothing on a track), wet.js, dirt.js (only second tracks inside the two tunnels), boats against land and each other, driving in all five and over the joins, phone and Mac pages, planner trips.
