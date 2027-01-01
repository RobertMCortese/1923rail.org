# Ferries you can ride (built 2027-01-01)

Files: `ferrylines.js` (routes, docks, times), `ferryride.js` (boat, docks, passengers, markers). Everything else is small edits made by `patch.py`.

## Routes (metres 4,500,000 to 5,400,000, one every 100,000)
| id | from, to | company | boat shown | minutes | landscapes it borrows |
|---|---|---|---|---|---|
| boatoakland | Ferry Building, Oakland Pier | Southern Pacific | Santa Clara | 18 | A1, RB1 |
| boatkey | Ferry Building, Key Route Pier | Key System | San Leandro | 18 | A1, KY1 |
| boatalameda | Ferry Building, Alameda Pier | Southern Pacific | Encinal | 20 | A1, RB4 |
| boatsausalito | Ferry Building, Sausalito | Northwestern Pacific | Eureka | 35 | A1 |
| boathyde | Hyde Street, Sausalito | Golden Gate Ferry | Golden Gate | 25 | Y3 |
| boatrichmond | Ferry Building, Ferry Point | Santa Fe | San Pablo | 38 | A1, OR3 |
| boatvallejo | Clay Street, Vallejo | Monticello Steamship | Napa Valley | 100 | A1, OR3, P0 |
| boatjunction | Vallejo Junction, North Vallejo | Southern Pacific | El Capitan | 25 | P0 |
| boatrodeo | Rodeo, Morrow Cove | Rodeo-Vallejo Ferry | Issaquah | 18 | P0 |
| boatquentin | Point Orient, San Quentin | Richmond-San Rafael Ferry | City of Richmond | 35 | OR3 |

## Times
From the project's timetable document, both directions. A time marked `guess` shows as "about" in the trip planner.
Printed: main line boats to Oakland Pier and the Vallejo Junction steamer (Southern Pacific timetable 185, August 1923), Ferry Point (Santa Fe timetable 53),
Sausalito, Monticello and the Key boats for Sacramento trains (Official Guide, October 1923).
Estimated: the boats in between every 20 minutes to Oakland Pier and the Key Route Pier, Alameda every 30 minutes (from 1916), all crossing times where only the departure is printed,
and the whole Rodeo timetable (from a 1925 state decision). Hyde Street is from January 1924, San Quentin from December 1923.

## What is a likeness
The boats share one design in different lengths, with side wheels, one or two stacks, automobiles or a pointed bow (the Napa Valley) as needed. Lengths other than the Santa Clara's 273 feet are approximate.
Docks at Sausalito, Hyde Street, Ferry Point, Vallejo, Morrow Cove, Point Orient and San Quentin, the houses behind Sausalito and Vallejo, and San Quentin prison are likenesses without a plan or photo behind them.
The Hyde Street auto ferry was a diesel boat; here it has the same smokestack as the others. The Napa Valley turns round on the spot while it lies at the dock.

## How it works
- `joinParts` is wrapped: each leg is a copy of an existing landscape's entry with the ferry's course in place of rails. loop.json needs no change.
- The landscape is built with its own railroad line, then `Afloat.ferryEmbark` puts the course, docks and far shores in. Afterwards `world.line` is the course and `world.ashore.line` the railroad; `cull` and `life.update` switch back to the railroad for their own work.
- `World.slipAt` keeps cargo piers away from the bay side of the Ferry Building, `Town.grade` dredges there, and `ferrySlips` draws seven slips. This also changes the streetcar landscapes at the Ferry Building.
- Drifting boats that share a slip or a course, or that cross dry land in the height map, are left out of the ferry landscapes; the rest give way.
- A new route: add it at the END of `BOATLINES`. Check the course for land (the `h` and `land` heights must stay below 0 for 9 m on both sides).

## Checked on 2027-01-01, on a local copy in a test browser (not on a real graphics card or phone)
Nine routes from San Francisco's side to the other dock, each stopping 1.2 m from its mark and within about a minute of the crossing time in the table.
The longer San Francisco routes to Sausalito and Ferry Point were started part way out. Vallejo was sailed in four stretches, past both changes of landscape.
Return arrivals: Oakland Pier and Sausalito to the Ferry Building. Passengers leave and board. Walking aboard from the landing. A planned trip from a streetcar stop to Oakland Pier.
The published form (slices.js) hands over in mid-bay while sailing. The 14 car and a Port Costa train still run.

## Sources for the markers
Wikipedia: Ferries of San Francisco Bay, Carquinez Bridge, San Quentin Rehabilitation Center. National Park Service: Alcatraz Military Timeline.
