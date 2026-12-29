# Market Street Railway streetcars in San Francisco, 1923
Files: msrlines.js (lines, walks, speeds), msr.js (buildings), loop.json entries at the end. A landscape with `as:1` rides one that another line owns (R1 and R2 are the No. 40 interurban's). Tools: tools/net/sf.

## 14 Mission, metres 2000000 to 2012600 (version 30)
On record
- Electric cars from 15 September 1894, number 14, last streetcar 15 January 1949: https://en.wikipedia.org/wiki/14_Mission , https://www.sfmta.com/blog/14-mission-yesterday-today-tomorrow
- Mission, Howard and Folsom cars ended on the south stub tracks by the Ferry Building: https://www.streetcar.org/coming-to-town
- Audiffred Building, 1889: https://en.wikipedia.org/wiki/Audiffred_Building . St. Patrick's: https://en.wikipedia.org/wiki/St._Patrick%27s_Catholic_Church,_San_Francisco . Aronson, Rialto, Williams buildings and Pickwick Hotel: Central SoMa context statement and Article 11 list (San Francisco Planning).
- Market Street Railway was the name from 1 April 1921.
Guesses
- A car every 7 to 8 minutes, 6 am to midnight; which corners are stops; car numbers; speeds.
- The warehouses in the middle of the blocks east of First Street, and most plain buildings. Storeys of the Williams Building.
- The small alleys (Minna, Natoma, Jessie, Stevenson, Tehama, Clementina) follow today's map, run through where later building closed them.
Street-name signs: names from today's map, renamed ones put back (Army, Howard for South Van Ness, Polk). Names without "Street" or "Avenue" where the source does not say which.

## The other lines (versions 31 to 33), metres from 2020000, 15000 each
Streets, turn-backs, some headways and hours: the city's report of 1929, notes/sources/sf_routes_1929.txt. It is six years late; that a line ran the same way in 1923 is assumed. Compared with that list on 2026-12-29: every line in it is now in the ride except those opened after 1923 (31 Balboa is of 1932, M of 1925, N of 1928) and the Municipal A, C, D (other thread). The "Parkside" line named by Wikipedia without details was not found.
Numbered lines: m1 to m42 (version 31), m41 (2510000), m18 and m29 (version 33, only landscapes of others). Without a number: m51 Washington-Jackson 2515000, m52 Sacramento-Clay, m53 Castro, m54 Pacific, m55 Fillmore hill, m56 Tenth and Montgomery, m57 Divisadero, m58 Visitacion Valley, m59 Bosworth, m60 Jones Street shuttle 2650000.
On record
- Pacific Avenue: last pairs of grip car and trailer, changed round at each end, 5-foot gauge, ended 17 November 1929: https://www.streetcar.org/incredible-film-cable-cars-on-pacific-ave-1929/ , https://cable-car-guy.com/html/ccsfssr.html
- Castro: double-ended after 1906, ended 5 April 1941: https://cable-car-guy.com/html/ccsfmsr.html , https://www.streetcar.org/historic_transit_heartland/
- Sacramento-Clay: https://www.streetcar.org/cablecars/19-no-19-s-c-sacramento-clay-streets-1930s-livery/ . Washington-Jackson: https://cablecarmuseum.org/co-ferries-cliffhouse.html
- Fillmore hill: https://en.wikipedia.org/wiki/Fillmore_Counterbalance , https://www.sfmta.com/blog/22-fillmore-sfs-forgotten-funicular
- Jones Street shuttle, 9 February 1891 to 6 February 1954, small double-ended cars, crossovers: https://cable-car-guy.com/html/ccsfcsc.html
- Visitacion Valley's own way: survey of 1915, San Mateo sheet.
Guesses
- Stops, all headways without a figure in the report, car types and colours, the west end of Bosworth Street ("Glen Park").
- A single car on the Fillmore hill where two were coupled. Both directions of the cable lines on one street where they really used two (Sacramento and Clay, Washington and Jackson, Page and Oak).
Tools: msr_routes.py (streets), msr_net.py, msr_build.py KEY, msr_lines.py, sf_signs.py. 18 and 29 are cut by hand in msr_net.py from the rails of the 40 and the 16.
