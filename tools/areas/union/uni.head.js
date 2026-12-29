// San Francisco's E Union car in 1923: from the north end of the Ferry Building by Jackson Street, Columbus Avenue and Union Street over Russian Hill, by Larkin, Vallejo and
// Franklin Streets to Union Street again, through Cow Hollow, and by Baker and Greenwich Streets to the gate of the Presidio. E1 is the bay to Van Ness Avenue, E2 Russian Hill to the end.
// On record: the route, the small cars bought from 1922 on for the steep hill, the landmarks named here and their years (notes_union.md); streets and how thickly they were built from the
// survey of 1915. Guesses: the exact stops, the look of the cars, two tracks on every street, which lot held which plain building.
'use strict';
{const W0=World.prototype,{PARKS,LAWNS,LOTS,inP,S0}=World.cab,Y=w=>/^E[12]$/.test(w.part.key),dark=hex('#28343a'),W=hex('#efece2'),gy=hex('#b8b3a8'),slate=hex('#545a5c'),tile=hex('#a5553c'),gran=hex('#bdb8ac'),trim=hex('#cfc8b8'),copper=hex('#6f9a86'),gold=hex('#d2a63c'),brick=hex('#8d4a38'),lead=hex('#6f7c80');
const GRID='@GRID@',built=(X,Z)=>{const i=(X+40700)/90|0,j=(Z-74800)/90|0;return i<0||j<0||i>=62||j>=36?.85:Math.min(1,GRID[j*62+i]/9*1.15)};
