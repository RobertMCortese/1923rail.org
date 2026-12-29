// San Francisco's J Church car in 1923: Church Street from Market Street, its own way beside Dolores Park and round the hill by 21st and Chattanooga Streets, and Church
// Street again from 22nd to 30th Street. The cars came from the Ferry along Market Street; that part is the K line's, so this landscape begins at the corner of Church.
// On record: the route and its opening on August 11, 1917, the track beside the park (read off the federal map of 1947), the footbridges over it, the places named here and
// their years (notes_jchurch.md), streets and houses from the survey of 1915. Guesses: which lot held which building, the look of the footbridges, the plain fronts.
'use strict';
{const W0=World.prototype,{PARKS,LAWNS,LOTS,inP,S0}=World.cab,Y=w=>w.part.key==='X2',C=-1.55,WAY=[704,1452],dark=hex('#28343a'),W=hex('#efece2'),gy=hex('#b8b3a8'),slate=hex('#545a5c'),tile=hex('#a5553c'),gran=hex('#bdb8ac'),conc=hex('#b3ab9b'),trim=hex('#cfc8b8'),wood=hex('#8f7d63'),lead=hex('#6f7c80');
const GRID='@GRID@',built=(X,Z)=>{const i=(X+39600)/90|0,j=(Z-69000)/90|0;return i<0||j<0||i>=30||j>=54?.6:Math.min(1,GRID[j*30+i]/9*1.5)};
