# The lines through Fremont, for the ride

Three landscapes. **F1** Santa Clara, Agnew, Alviso, Drawbridge. **F2** Drawbridge to Newark, Arden, Hall, Alvarado. **N1** Newark, Mattos, Centerville, Niles. Bay line metres start at 700000, Niles line at 800000. Order in the ride: after W1 (indexes 23, 24, 25).

## How to add them
`python3 join_fre.py LIVE_FOLDER NEW_FOLDER` reads the live ride and writes loop.json, parts.js, index.html, trains.js, plan.js and marks.js into NEW_FOLDER. Put the files of this folder in NEW_FOLDER first; keep join_fre.py, parts_fremont.js, trains_fremont.txt and marks_fremont.txt together. Tested against the live ride as of version 13.
- fremont.js loads after hotels.js. Nothing in it is a new material.
- plan.js gets three small changes: the two lines; a bay train's stretch between San Jose, College Park and Santa Clara runs on the main line; train 504 waited for 503 at Newark (both 5:20 in the timetable).
- Trains 501 and 502 now run through between Santa Cruz and Alvarado, as they did in 1923.

## Tested
All three load; no building on the rails; F1 to F2 and back; jump from the main line in the real page; phone size heap 688, 424 and 278 MB; seven planner trips. Software drawing only, sound not heard.

## On record
- Track: federal rail data, checked on survey maps of 1899, 1906 and 1915. Trains: Southern Pacific Western Division timetable 185.
- Drawbridge: about 90 buildings on stilts, no roads, Sprung's Hotel at the south end, cabins at the north, two hand-turned swing bridges, Mud Slough's a steel girder of 1904. https://en.wikipedia.org/wiki/Drawbridge,_California , https://kqed.org/news/11549263/the-island-ghost-town-in-the-middle-of-san-francisco-bay , SPCRR newsletter Jul/Aug 2020 pp. 2 to 7.
- Agnews: rebuilt after 1906, tiled two-storey buildings, clock tower. https://en.wikipedia.org/wiki/Agnews_Developmental_Center
- Alviso: Bayside Canning Co. at Hope and Elizabeth. https://en.wikipedia.org/wiki/Thomas_Foon_Chew
- Newark: Carter Brothers works, stove foundry. https://www.hmdb.org/m.asp?m=94310 , https://newarkca.gov/visitors/about-newark/newark-history . The arcade depot burned in 1902 and the horse-drawn Centerville branch ended in 1909, so neither is here (SPCRR newsletters).
- Ardenwood: Patterson house and eucalyptus. https://en.wikipedia.org/wiki/Ardenwood_Historic_Farm
- Alvarado: Alameda Sugar Company, built 1887. https://pcad.lib.washington.edu/building/5792
- Niles: Essanay studio 1913 to 1933 https://www.hmdb.org/m.asp?m=64009 ; tower of 1912 https://wx4.org/to/foam/sp/niles/tower.html ; Hotel Wesley 1910.

## Guesses
- Which cabin stood where at Drawbridge, their colours, and the exact spot of the hotel. The ride has fewer cabins than the ninety buildings on record wherever they would not fit.
- Looks and sizes of every building above, bridge lengths, hotel, church, school, shop and warehouse spots and names not listed above, salt works, crops, the extent of the eucalyptus grove, grazed hills behind Niles.
- Arden is an open shelter; it was built about 1896 and may not have stood in 1923.
- 502's time at Santa Clara (10:25) is an estimate. No train back from Niles was found.
- The Bay trains also ran on to Oakland (Elmhurst); the track beyond Alvarado is not built.
- No page was found that says which side Southern Pacific ran on.
