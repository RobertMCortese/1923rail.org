// The real tracks at San Jose in 1923: the double track main line from the depot past the roundhouse and the College of the Pacific to
// Santa Clara, and the Los Gatos line that left it at College Park. A place given as '@' is east and north on the grid of the whole ride.
// The Santa Clara depot dates from 1863 and has stood west of the tracks, joined to its freight house, since 1877 (National Park Service).
// The roundhouse on Lenzen Avenue was built in 1899. Sizes and exact spots of the other buildings are estimates.
'use strict';
Object.assign(CORES,{'M1':[['@',5093,27365,420],['@',4930,27340,230]],'W1':[]});
{const sj=SITES['10'],of=n=>sj.filter(q=>q[1]===n),round=['round','@',8012,25775],college=['school','@',7120,26320,{n:'COLLEGE OF THE PACIFIC',f:2}];
Object.assign(SITES,{'CP':[round,college],
'M1':[...of('@').filter(q=>q[2]>7000),round,college,['freight','Santa Clara',74,-17,{w:48}],['church','@',5056,27040,{n:1,big:1}],['school','@',4985,26960,{n:'UNIVERSITY OF SANTA CLARA',f:2}],['packing','@',5154,27795,{n:'PACIFIC MANUFACTURING CO.',w:52}],['church','@',4800,27500]],
'W1':[...of('West San Jose'),round,college]})}
