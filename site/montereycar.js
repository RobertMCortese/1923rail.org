// Monterey and Pacific Grove Railway, 1923, its last summer: one track, one-man cars every 15 minutes from Oak Grove through Monterey and along Lighthouse Avenue to the depot in Pacific Grove.
// On record: Oak Grove, Alvarado Street, Lighthouse Avenue, Seventeenth Street, the depot, the 15 minutes, one-man cars and the last night, December 4, 1923 (notes_montereycar.md).
// Guesses: the way from the foot of Alvarado Street to Lighthouse Avenue, the stops between those places, the cars' looks (drawn like Santa Cruz's small one-man cars), the shop fronts.
'use strict';
World.signs.O4=['PACIFIC GROVE','OAK GROVE'];
CORES.O4=CORES.O3;
SITES.O4=[...SITES.O3.filter(q=>q[1]==='@'&&q[0]!=='chautauqua'||q[4]?.n==='CHAUTAUQUA HALL'),['front','Oak Grove',-10,-24,{n:'GROCERIES',w:10,c:'#c9b48c'}],['front','Reeside Avenue',40,-26,{n:'NEW MONTEREY MARKET',w:11,c:'#bfae8a'}],['stone','Forest and Lighthouse',40,-30,{n:'WORK BLOCK',c:'#c9b795'}]];
{const W='https://en.wikipedia.org/wiki/Streetcars_in_Monterey',PG='https://pacificgroveheritage.org/i-have-heard-stories-that-pacific-grove-once-had-a-streetcar-route-is-that-true/',H='Pacific Grove Heritage Society',
at=(n,ds,lat,o)=>({grid:0,at:[n,ds,lat],l:'montereycar',h:11,...o});
MARKS.push(
at('Oak Grove',10,18,{n:'The car to Pacific Grove',u:W,s:'Wikipedia',t:'Horses pulled the first cars from here on April 30, 1891. The wire went up in 1903. In 1911 the narrow track was changed to the same width as the railroad’s.'}),
at('El Estero',0,-24,{n:'El Estero',w:'El_Estero_(Monterey)',u:'https://en.wikipedia.org/wiki/Monterey,_California',s:'Wikipedia',t:'This lake curves round the old Catholic cemetery. Ducks, coots and night herons live along its edge.'}),
at('Alvarado Street',-30,17,{n:'Alvarado Street',u:'https://en.wikipedia.org/wiki/Monterey,_California',s:'Wikipedia',t:'The main street of old Monterey, the capital of California under Spain and Mexico. Adobe houses from those days still stand among the shops.'}),
at('Presidio Gate',0,-17,{n:'Up the hill to the Presidio',u:W,s:'Wikipedia',t:'A branch once climbed Franklin Street to the Army post. Soldiers filled the cars in the World War. The branch was given up shortly before 1923.'}),
at('Hoffman and Lighthouse',0,16,{n:'A losing race with the bus',u:W,s:'Wikipedia',t:'Buses began to run beside the cars in 1922. One man now does the work of motorman and conductor to save money, but it is not enough.'}),
at('Forest and Lighthouse',-30,17,{n:'Lighthouse Avenue',u:PG,s:H,t:'Pacific Grove wanted the rails out of its main street and went to court about it. A photograph shows one track in the middle of the street, with the wire above.'}),
at('Pacific Grove depot',-20,14,{n:'The last car',u:PG,s:H,t:'The last streetcar ran near midnight on December 4, 1923, only months from now. Walk down to the depot for the trains to Del Monte and San Francisco.'}))}
