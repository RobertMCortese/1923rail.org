# East Bay city streetcars (version 39): landscapes OA01 to OA42, metres 3100000 to 3318820, 28 lines
Sources: research_eastbay_cars.md (streets, companies, cars). Files: eblines.js (city look, parks), ebnet.js (made by eb_lines.py: lines, stops, walks, speeds; never edit by hand), ebcity.js (street fronts, back lots, water birds of Lake Merritt), ebmarks.js (landmarks), markers at the top of marks.js.
Tools: tools/net/eb/, in this order after new ground: eb_build, eb_houses, eb_clear, eb_lines, eb_signs, then check_order.js. RIDE=folder chooses the ride.
Tests: all landscapes load; a driven test on every line, every stop met, oncoming cars met, no conflict with autos; planner Hayward to Berkeley, Telegraph to Lake Merritt, San Jose to Broadway, Arlington to San Leandro; phone mode opens.
Guessed: stop places, how often cars ran, car numbers, most shop fronts and houses (lots follow the 1915 survey, about a third more for 1923), double track on lines that were partly single.
Not drawn: the red trains' rails where city cars cross Seventh Street; the burned Berkeley district north of the campus (fire of September 17, 1923).
Files are smaller since version 39: the ten oldest landscapes are packed like the rest (pack/1.json to pack/10.json). pack.py now uses all processor cores.
