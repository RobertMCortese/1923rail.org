# Hayward to Oakland streetcar (Key System), landscapes I2, I3, I4, metres 3000000 to 3022870
Tested on version 37. `python3 join_hwd.py LIVE TARGET` only reads LIVE and writes loop.json, parts.js, index.html, marks.js, pace.js, cityblocks.js, plan.js, map.js and cards.js in TARGET. Copy hwd.js and the height, plants, far, line and town files of I2, I3, I4 there too, then resign.py and check_order.js (191 191 in order).
- The Market Street lines now find their first landscape by key (MSRLINES[0].parts[0].key), so their start number never needs changing again.
- cards.js: the sheet of far-away house pictures ran over its lower edge in every landscape with 14 kinds of houses, San Jose's streetcars too ("Too many card pictures"). Yard things now get smaller squares there.
- The streetcar stop is named "Elmhurst, East 14th Street" so the planner does not mix it up with the railroad's Elmhurst.

Tests: driving both ways in all three landscapes (every stop met, no conflict, traffic moving), stop links, hand-over 3008600 and 3016150, phone memory 481 to 667 MB, planner, Mac Chrome and phone pages.

New stop names for the voice thread: Hayward, end of the line; Hayward, B Street; San Lorenzo Junction; Ashland; San Leandro, 150th Avenue; San Leandro Plaza; San Leandro, Durant Avenue; Elmhurst, East 14th Street; East 14th and 73rd Avenue; East 14th and Seminary Avenue; East 14th and High Street; East 14th and Fruitvale Avenue; East 14th and 23rd Avenue; East 14th and 14th Avenue; East 14th and Fifth Avenue; Lake Merritt, 12th Street dam; Twelfth and Broadway.

## On record
Opened May 7, 1892; hourly, half-hourly at busy hours; seven cents; mail car until 1923; Hayward cars ended March 10, 1935; car 665 at Elmhurst on July 30, 1923 (photo, looked at only). Streets and houses from the 1915 and later survey sheets, creeks and shores from the 1915 sheets.
## Guessed
Exact car colours of 1923 (orange), exact stop places between the named streets, times between stops, most shop fronts and which lot held which, the culvert at San Lorenzo Creek, bridge rail at San Leandro Creek, the look of factories, plants (no survey for Alameda County), the lake's channel drawn 60 m wide. The San Lorenzo branch (until 1927) is not built.
## Sources
https://sfmemory.org/Display/sfm011-00193 ; https://en.wikipedia.org/wiki/Oakland,_San_Leandro,_and_Haywards_Electric_Railway ; https://www.haywardareahistory.org/history-of-the-electric-railway ; https://en.wikipedia.org/wiki/Elmhurst,_Oakland ; https://localwiki.org/oakland/Durant_Motors ; https://pcad.lib.washington.edu/building/20877 ; https://localwiki.org/oakland/California_Cotton_Mills ; https://localwiki.org/oakland/Oakland_Bank_of_Savings_Building ; https://localwiki.org/oakland/Lake_Merritt_Wild_Duck_Refuge ; https://goldengatebirdalliance.org/?p=22637 ; https://people.well.com/~mareev/publications/essays/Key_System.html ; https://www.hmdb.org/m.asp?m=26437 . More in ../PLAN.md.
