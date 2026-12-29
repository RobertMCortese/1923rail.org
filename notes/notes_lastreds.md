# The Southern Pacific's last two red lines (made on version 50)
Landscapes: RB1, RB8 (repeats), RBF = Eighteenth Street line, 3690000 to 3696629, id redeighteenth. RB4 (repeat), RBG = Alameda Pier by the Harrison Street bridge, 3700000 to 3706678, id redharrison.
## Join
1. Copy line, town, height, plants, far of RBF and RBG, and rb.js and almarks.js, into the target. rb.js replaces the one of version 50, almarks.js too.
2. `python3 join_er.py LIVE TARGET` (two different folders). Changes loop.json, parts.js, marks.js, plan.js, pace.js, mainstreet.js. Works by key, puts the landscapes behind AL5.
3. check_order.js, resign.py as always. veg_fed.py: 0% of the plants were new to it here.
rb.js drops the RB(this) guard on the signs of city halls, lodges and post offices: Alameda's streetcar landscapes give their own sign (sg) and need it. It also lowers the ground over the second track at Alameda Pier (dirt.js found 0.32 m over the rails at 216 to 386 of RB4).
New part option in mainstreet.js: main.open:[a,b], a piece without paving or walks between two streets.
Six new stop names for the voice: stops_new_er.json.
## On record
- Eighteenth Street line March 1912 to March 1933; Sixteenth Street Station's upper platforms; 18th, slanting strip from Market to 20th (survey of 1915), 20th, Franklin to 14th. Three-car trains (Railroad Commission decision 16083, 1926).
- Alameda Pier to 14th and Franklin by the Harrison Street bridge June 29, 1911 to December 26, 1923 (Wikipedia, East Bay Electric Lines).
- Hotel Arcade, San Pablo and 20th (PCAD 21371); First Baptist Church, Telegraph and 22nd (LocalWiki); open blocks north of 18th Street (survey).
## Guesses
The ramp from the platforms down into Eighteenth Street, stops between the known ones, looks of the buildings, which shop held what, pavement widths, timetable.
## Tested on version 50, local copy
Both lines in both directions over their whole length: 0.0 s conflict, every stop met. Changes RB8 to RBF and RB4 to RBG. Ground above rails 0 on all five, buried water 0, phone memory 170 to 184 MB pictures. Planner finds Oakland Pier to Twentieth and San Pablo, Alameda Pier to Webster and Seventh, 14th and Franklin to Berkeley.
Not tested: the sliced copy for the Claude page.
