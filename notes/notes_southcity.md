# South San Francisco's own streetcar line, 1923
Landscape Y1, metres from 1800000, about 5.0 km from Leipsic Junction (change from No. 40 at Baden) down Grand Avenue to the packing houses on the bay.

Add it: copy southcity.js and the line, town, height, plants and far files of Y1 into the ride, then `python3 join_ssf.py LIVE_FOLDER TARGET_FOLDER` with loop_ssf.json, marks.json and marks_ssf.txt beside the script. It writes loop.json, parts.js, index.html, pace.js, plan.js, marks.js, map.js, cable.js, peninsula.js and trolley.js. Made and tested on version 24. Y1 stands after everything with smaller metres.

Also in this hand-over, for No. 40: Colma's steam track no longer dips into the ground, no second set of ties under the double track in a street, San Mateo's Baldwin Avenue and B Street paved with sidewalks and shops, and two factory buildings beside the South San Francisco station moved to their real places.

## Stops (metres from 1800000)
Leipsic Junction 62, Grand and Chestnut 633, Grand and Orange 1283, Grand and Spruce 1923, Grand and Linden 2468, Steel works road 3665, Paint works 4410, Packing houses 5020. All are new names for the conductor.

## On record
- Line from 1904, Leipsic Junction down Grand Avenue to the waterfront; City Hall 1920: https://www.ssfca.gov/files/assets/public/v/2/library/documents/services/tiki-toki-text-timeline-2026.pdf ; https://sfmemory.org/Display/sfm002-10137 ; https://www.hmdb.org/m.asp?m=206508
- Factories: https://ssfhistory.org/city-history (Western Meat 1892, Fuller 1898, Pacific Coast Steel 1909, Shaw-Batcher 1913); shipyard: https://pcad.lib.washington.edu/building/25769
- Sign Hill letters, whitewash, finished November 22, 1923: https://npgallery.nps.gov/NRHP/GetAsset/NRHP/96000761_text . They appear in the ride from that day.
- Route, shore, streets, houses from the 1915 USGS survey map.

## Guessed
Type, colour and number of cars, every 30 minutes; stop names other than Leipsic Junction; which building on the survey belonged to which factory, and how they looked; places of church and school; paving on Grand Avenue and in San Mateo; the level crossing with the railroad; where boats lie.

## Birds
- Marsh (Steel works road to Packing houses): song sparrow, Ridgway's rail, black rail, black-necked stilt, salt-marsh yellowthroat: https://www.usgs.gov/publications/avian-communities-tidal-salt-marshes-san-francisco-bay-a-review-functional-groups ; willet, marbled godwit, long-billed curlew, killdeer, western gull, herons and egrets.
- Grass hills: western meadowlark, killdeer, California quail. Town: house finch, house sparrow, white-crowned sparrow, Brewer's blackbird, rock dove, Anna's and Allen's hummingbird: https://www.nps.gov/prsf/learn/nature/presidio-birds.htm
- No European starling: not yet in California in 1923.
- Free recordings (public domain): https://www.nps.gov/subjects/sound/gallery.htm has osprey, Canada geese, red-breasted nuthatch, yellow-rumped warbler. No free recording of rails, stilt, willet or song sparrow could be fetched; still missing.

## Checked
Autopilot both ways (no conflicts, 14.6 mph at most, about 19 minutes), all stops, no building on rails, phone memory, trip planner, real page as Mac Chrome and as phone. San Mateo and Colma stretches driven again after the repairs.
## For town.js
Tracks are only cut 4.5 m wide there; the ground grid is 6 m, so rails can be buried on slopes. 8.5 m cures it (last part of southcity.js does it for Y1 and No. 40 only).
