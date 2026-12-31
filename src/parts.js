// The line is ridden in two landscapes that meet inside the Laurel tunnel.
// Each entry says which files to load and what is particular to that half: clearings, logging, stations and tunnels.
'use strict';
const PARTS=[
{ // Los Gatos to Laurel
  base:-300,swap:15600,line:'line.json',height:'height.png',plants:'plants.png',far:'far.png',size:[3266934,270629,261751],
  veg:[500,1150],farGrid:[340,440],tunnels:['the summit tunnel','the Laurel tunnel'],
  clear:{'Los Gatos':560,Eva:60,Aldercroft:90,'Call of the Wild':50},small:['Aldercroft','Eva','Call of the Wild'],pass:['Aldercroft','Eva','Call of the Wild'],tanks:['Los Gatos','Wrights'],
  // s0-s1 along the track, side (+1 west), near and far edge, use, animals
  fields:[
    {s:[2890,3360],k:1,l:[13,84],use:'pasture',beasts:[['cow',9],['calf',3]]},     // Lexington flat
    {s:[4000,4350],k:1,l:[14,78],use:'orchard'},                                   // below the farm on the 1919 map
    {s:[4440,4645],k:1,l:[14,74],use:'pasture',beasts:[['horse',6]]},               // Alma, Tevis horses
    {s:[5420,5650],k:1,l:[13,72],use:'pasture',beasts:[['sheep',17]]},
    {s:[6390,6610],k:1,l:[9,62],use:'glade',beasts:[['deer',4],['buck',1]]},
    {s:[6730,6810],k:1,l:[9,58],use:'glade',beasts:[['deer',2]]},
    {s:[7830,7910],k:1,l:[9,58],use:'glade',beasts:[['deer',3]]},
    {s:[9020,9140],k:1,l:[13,70],use:'orchard'},
    {s:[9620,9740],k:1,l:[12,60],use:'pasture',beasts:[['cow',4]]},                // Eva
    {s:[9830,9920],k:-1,l:[10,58],use:'glade',beasts:[['deer',3],['buck',1]]},
    {s:[11120,11390],k:-1,l:[42,125],use:'vines'},                                 // Wrights, north side cleared for vines
    {s:[11180,11380],k:1,l:[38,120],use:'orchard'},
    {box:[1395,1760,11690,11985],use:'vines'},{box:[1430,1550,12040,12190],use:'citrus'}], // the Novitiate's hillside
  crews:[[6000,7600],[10450,11060],[13780,14100],[14250,14560]],
  // how much of today's height a tree had about 1920, and the share felled: Lexington was cut over by about 1870, Alma by the 1880s,
  // Laurel from 1900 to 1914; the hillside over Wrights still had tall timber
  age(x,z){const n=noise(x/170+3,z/170+9),lau=clamp((2850+n*260-z)/240,0,1)*clamp((x-1200)/500,0,1);if(lau>.5)return n>.86?[.9,.1]:[.36+n*.2,.7];const wri=clamp((5600-z)/900,0,1);if(wri>.5)return[1.12,0];return z>8800?[.66,.03]:[.74+n*.14,.08]},
  // open grazed slopes: photographs show the hills round Lexington largely bare about 1880 and still patchy in 1909, with meadows among the oaks at Alma
  grazed(x,z){const a=clamp((z-7900)/500,0,1)*clamp((11300-z)/700,0,1)*clamp((3600-x)/500,0,1);if(a<=0)return 1;const n=noise(x/210+31,z/210+17)*.7+noise(x/75+3,z/75+8)*.3,e=clamp((z-8600)/900,0,1)*.13;return 1-a*.55*clamp((n-.6+e)*9,0,1)},
  // past the edge of the vegetation map: a broad guess from height and side of the ridge
  beyond(x,z,y,n){if(z>12600&&y<190)return[n>.6?5:0,10,.35];const wet=clamp((9000-z)/7000,-.5,.6)+(x<1500?.45:-.25)+(n-.5)*1.1;return wet>.3?[n>.62?3:2,28,.95]:wet>-.05?[n>.5?4:5,13,.85]:n>.52?[1,2,.6]:[n>.3?4:5,12,.8]}
},
{ // Glenwood to Santa Cruz
  base:14805.96,line:'line2.json',height:'height2.png',plants:'plants2.png',far:'far2.png',size:[5084434,636263,321164],
  veg:[883,1588],farGrid:[476,617],sea:.1,tunnels:['the Laurel tunnel','the Mountain Charlie tunnel','the Zayante tunnel','the Rincon tunnel','the Mission Hill tunnel'],
  clear:{'Santa Cruz':[2000,.1],Felton:330,Glenwood:200,'Big Trees':0,Clems:50,Meehan:50,Eccles:50,Rincon:50,Zayante:110,Virginia:35,'Tank Siding':70,Olympia:80,'Mount Hermon':70,'Golf Links':30,Eblis:0,'Park Street':0},
  small:['Clems','Virginia','Tank Siding','Meehan','Eccles','Olympia','Golf Links','Eblis','Park Street','Rincon','Big Trees','Zayante'],pass:['Clems','Virginia','Tank Siding','Meehan','Eccles','Olympia','Mount Hermon','Golf Links','Eblis','Park Street','Rincon'],tanks:['Tank Siding','Felton','Santa Cruz'],
  fields:[
    {s:[2290,2440],k:-1,l:[14,70],use:'pasture',beasts:[['horse',4]]},             // Glenwood, meadow by the station
    {s:[5400,5480],k:1,l:[10,55],use:'glade',beasts:[['deer',3]]},
    {s:[11100,11190],k:-1,l:[10,55],use:'glade',beasts:[['deer',3],['buck',1]]},
    {s:[13250,13620],k:1,l:[14,95],use:'pasture',beasts:[['cow',10],['calf',3]]},   // Felton, fields west of the line
    {s:[21480,21640],k:1,l:[14,80],use:'pasture',beasts:[['cow',7]]}],
  crews:[[7700,8600],[10300,11000]],
  // old growth was kept at the Big Trees grove; the hills round it were cut from the 1870s on and had grown back part way
  age(x,z){const n=noise(x/170+3,z/170+9),g=clamp(1.5-Math.hypot(x-1768,z-8978)/560,0,1);if(g>.45)return[1.5+n*.35,0];if(z>13500)return n>.7?[1.05,.05]:[.7+n*.2,.12];if(z>9800)return[.82+n*.25,.08];return[1.02+n*.18,.04]},
  grazed(x,z){if(z<3300)return clamp((noise(x/190+5,z/190+2)-.52)*2,.05,.26);const a=clamp((5600-z)/900,0,1);if(a<=0)return 1;const n=noise(x/240+31,z/240+17)*.7+noise(x/80+3,z/80+8)*.3;return 1-a*.6*clamp((n-.5)*8,0,1)},
  beyond(x,z,y,n){if(y<1.2)return[0,0,-1];if(z<4200+n*900)return y<60&&n<.75?[0,3,.12]:n>.6?[1,2,.6]:n>.35?[5,11,.6]:[0,5,.3];const wet=.5+(n-.5)*1.3-(x>9000?.25:0);return wet>.25?[n>.66?3:2,30,.95]:wet>-.05?[n>.4?4:10,14,.85]:[1,2,.6]}
}];
// ---- the way round: Santa Cruz to Los Gatos by the coast, the Pajaro valley, Gilroy and San Jose.
// crops: share of the farmed parcels, after county histories and the towns' own surveys; which field holds which crop is a guess
{const inland=(o)=>({loop:1,tunnels:[],clear:{},small:[],pass:[],tanks:[],fields:[],crews:[],age(x,z){const n=noise(x/170+3,z/170+9);return[.5+n*.35,.25]},grazed:()=>1,
  beyond(x,z,y,n,w){if(this.sea!=null&&y<1.2)return[0,0,-1];const gx=(w.land(x+60,z)-w.land(x-60,z))/120,gz=(w.land(x,z+60)-w.land(x,z-60))/120,sl=Math.hypot(gx,gz);if(sl<.045)return[12,4,.6];const wet=(this.wet||0)-gz/Math.max(sl,.05)*.5+(n-.5)*1.1;return wet>.62?[n>.6?2:5,18,.85]:wet>.1?[n>.45?5:9,11,.7]:[n>.62?1:0,3,.4]},...o,...{key:o.key,line:`line${o.key}.json`,town:`town${o.key}.json`,height:`height${o.key}.png`,plants:`plants${o.key}.png`,far:`far${o.key}.png`}});
PARTS.push(
 inland({key:'3',sea:.1,wet:.35,crops:{hay:.32,berries:.14,row:.16,apple:.1,pasture:.28},beast:['cow'],tanks:['Santa Cruz','Aptos'],pass:['Casino','Seabright','Walti','Twin Lakes','Del Mar','Opal','New Brighton']}),
 inland({key:'4',sea:.1,wet:.25,crops:{apple:.4,berries:.12,beets:.12,hay:.2,row:.06,pasture:.1},beast:['cow','horse'],tanks:['Watsonville Junction'],pass:['Farley','Leonard','Manresa','Cristo','Ellicott','Nuga']}),
 inland({key:'5',wet:.1,crops:{apple:.42,beets:.18,hay:.2,berries:.08,pasture:.12},beast:['cow','sheep'],tanks:['Watsonville Junction','Chittenden'],pass:['Vega']}),
 inland({key:'6',wet:-.1,crops:{hay:.42,pasture:.24,beets:.14,prune:.14,seed:.06},beast:['cow','horse','sheep'],tanks:['Chittenden','Gilroy'],pass:['Newria','Betabel','Corporal','Miller','Carnadero']}),
 inland({key:'7',wet:0,crops:{prune:.44,apricot:.1,cherry:.05,vines:.14,hay:.2,seed:.03,pasture:.04},beast:['horse','cow'],tanks:['Gilroy','Morgan Hill'],pass:['Rucker','Tennant']}),
 inland({key:'8',wet:0,crops:{hay:.36,prune:.32,vines:.1,apricot:.06,pasture:.16},beast:['cow','horse'],tanks:['Morgan Hill','Coyote'],pass:['Perrys','South Coyote']}),
 inland({key:'9',wet:-.05,street:[109300,112020],crops:{prune:.46,apricot:.16,cherry:.08,hay:.18,row:.06,pasture:.06},beast:['horse','cow'],tanks:['Coyote','San Jose'],pass:['Pomar','Sparrow','Hillsdale','Fourth Street']}),
 inland({key:'10',wet:.1,street:[109300,112020],crops:{prune:.5,apricot:.22,cherry:.1,pear:.06,hay:.08,vines:.04},beast:['horse','cow'],tanks:['Campbell','Los Gatos'],pass:['College Park','Foyle','Moulton']}));
// ---- the Peninsular Railway's electric line from San Jose through Campbell to Los Gatos. It is a line of its own: metres along it are
// counted from 200000, so that every place on every railway still has one number.
// streets: where the car runs down the middle of one
PARTS.push(
 inland({key:'C1',electric:1,wet:0,double:[25,1875],streets:[[0,5520],[9700,10190]],crops:{prune:.5,apricot:.22,cherry:.12,pear:.06,hay:.08,row:.02},beast:['horse','cow']}),
 inland({key:'C2',electric:1,wet:.1,streets:[[1400,1890],[10600,12315]],crops:{prune:.5,apricot:.24,cherry:.08,pear:.04,hay:.1,vines:.04},beast:['horse','cow']}),
 // the line to Saratoga and Los Gatos, metres from 300000: down San Carlos Street and Stevens Creek Road on two tracks, then one track beside the road
 inland({key:'S1',electric:1,wet:0,streets:[[0,5250]],double:[0,8560],crops:{prune:.46,apricot:.24,cherry:.16,pear:.06,hay:.06,row:.02},beast:['horse','cow']}),
 inland({key:'S2',electric:1,wet:.1,streets:[[9700,10240]],double:[0,560],crops:{prune:.6,apricot:.22,cherry:.08,hay:.06,vines:.04},beast:['horse','cow']}),
 inland({key:'S3',electric:1,wet:.2,streets:[[380,1000],[6100,7165]],crops:{prune:.5,apricot:.18,cherry:.06,vines:.14,hay:.12},beast:['horse','cow']}),
 // the branch up the canyon, metres from 400000
 inland({key:'G1',electric:1,wet:.4,streets:[[0,420]],crops:{prune:.6,apricot:.2,vines:.2},beast:['horse']}),
 // the real tracks at San Jose: the main line from the depot by College Park to Santa Clara (from 500000), and the Los Gatos line from College Park to West San Jose (from 600000)
 inland({key:'M1',wet:0,double:[1200,5660],crops:{prune:.36,apricot:.2,pear:.16,hay:.12,row:.12,cherry:.04},beast:['horse','cow'],tanks:['San Jose'],pass:['College Park']}),
 // on up the Peninsula to San Francisco, two tracks all the way. The Bay needs sea; the five tunnels of the Bayshore Cutoff are double (peninsula.js)
 inland({key:'P1',wet:0,double:[0,16575],crops:{prune:.34,cherry:.18,apricot:.2,pear:.12,hay:.08,row:.08},beast:['horse','cow'],tanks:['Santa Clara'],pass:['Lawrence']}),
 inland({key:'P2',sea:.1,wet:.05,double:[0,20350],crops:{apricot:.22,prune:.2,pear:.1,hay:.28,row:.08,pasture:.12},beast:['horse','cow'],tanks:['Mayfield','Menlo Park'],pass:['Castro','Atherton']}),
 inland({key:'P3',sea:.1,wet:0,double:[0,17750],crops:{hay:.44,row:.16,pasture:.32,pear:.08},beast:['cow','horse'],tanks:['San Mateo'],pass:['Beresford']}),
 inland({key:'P4',sea:.1,wet:0,double:[0,14500],crops:{hay:.34,row:.3,pasture:.36},beast:['cow','horse'],tanks:['South San Francisco'],pass:['Broadway','Lomita Park']}),
 inland({key:'P5',sea:.1,wet:-.1,double:[0,16300],crops:{hay:.3,row:.4,pasture:.3},beast:['cow','horse'],tanks:['Bayshore'],pass:['Visitacion','23rd Street'],tunnels:['Tunnel No. 5','Tunnel No. 4','Tunnel No. 3','Tunnel No. 2','Tunnel No. 1']}),
 inland({key:'W1',wet:0,crops:{prune:.46,apricot:.24,cherry:.1,pear:.08,hay:.12},beast:['horse','cow'],pass:[]}),
 // the lines through Fremont: Santa Clara by Alviso and Newark to Alvarado (metres from 700000), Newark by Centerville to Niles (from 800000). fremont.js
 inland({key:'F1',sea:.1,wet:.05,double:[0,1880],crops:{pear:.3,prune:.2,row:.22,hay:.18,apricot:.1},beast:['horse','cow'],tanks:['Santa Clara'],pass:['Drawbridge']}),
 inland({key:'F2',sea:.1,wet:.05,crops:{row:.4,hay:.34,pasture:.2,apricot:.06},beast:['cow','horse'],tanks:['Newark'],pass:['Drawbridge','Mallard','Albrae','Mowry','Hall','Arden']}),
 inland({key:'N1',cut:811900,wet:-.6,crops:{apricot:.4,row:.24,cherry:.12,prune:.1,hay:.14},beast:['horse','cow'],tanks:['Niles'],pass:['Mattos']}),
 // the same line on to Decoto, Halvern and Hayward (hay.js)
 inland({key:'I1',wet:-.5,crops:{apricot:.36,row:.26,cherry:.14,hay:.2,prune:.04},beast:['horse','cow'],tanks:['Hayward'],pass:['Halvern']}),
 // San Francisco's California Street cable line, metres from 900000 (cable.js)
 inland({key:'K1',electric:1,cable:1,sea:.1,wet:0,streets:[[0,4470]],double:[0,4470],crops:{hay:1},beast:[]}),
 // Santa Cruz: the Union Traction Company's streetcars from the beach to Capitola, metres from 1000000 (santacruz.js)
 inland({key:'U1',electric:1,birney:1,sea:.1,wet:.35,streets:[[0,5330],[6240,7165],[10430,10960]],double:[1000,1960],crops:{hay:.3,berries:.16,row:.16,apple:.1,pasture:.28},beast:['cow']}),
 // Santa Cruz's two other car lines: Ocean Cliff, metres from 1020000, and Laveaga Park, from 1030000 (cliffcar.js)
 inland({key:'U2',electric:1,birney:1,main:{a:0,b:4095,half:[[0,9.5],[400,8],[2740,6.5],[3440,8.5]],walk:2740,dirt:[[2750,4090]],rows:[[0,390,.95],[390,520,.5],[2700,2760,.3]]},sea:.1,wet:0,double:[0,395],streets:[[0,4095]],crops:{hay:.4,row:.3,berries:.1,pasture:.2},beast:['cow']}),
 inland({key:'U3',electric:1,birney:1,main:{a:0,b:3530,half:[[0,9.5],[400,8],[3180,6]],walk:2290,dirt:[[3185,3525]],rows:[[0,390,.95],[390,600,.6],[930,1010,.3],[1640,1720,.3],[2230,2290,.3]]},wet:0,double:[0,395],streets:[[0,3530]],crops:{apple:.3,hay:.3,pasture:.3,berries:.1},beast:['cow','horse']}),
 // Peninsular Railway, Meridian Corners to Palo Alto by Cupertino and Los Altos, metres from 1040000 (losaltos.js)
 inland({key:'L1',electric:1,wet:0,streets:[],crops:{prune:.5,apricot:.24,cherry:.12,pear:.04,hay:.07,row:.03},beast:['horse','cow']}),
 inland({key:'L2',electric:1,wet:.1,streets:[],crops:{apricot:.42,prune:.36,cherry:.08,hay:.1,vines:.04},beast:['horse','cow']}),
 inland({key:'L3',electric:1,wet:.1,streets:[],crops:{apricot:.3,prune:.14,hay:.36,pasture:.16,berries:.04},beast:['cow','horse']}),
 // Peninsular Railway, Palo Alto to Los Gatos cars on the Mayfield cutoff, Monta Vista to Congress Junction, metres from 1070000 (losaltos.js)
 inland({key:'L4',electric:1,wet:.1,streets:[],crops:{prune:.58,apricot:.2,cherry:.1,hay:.06,vines:.06},beast:['horse','cow']}),
 // San Francisco's Hyde Street line, metres from 1100000, and the Powell and Mason line, from 1110000 (cable.js, city.js)
 inland({key:'K2',electric:1,cable:'hyde',sea:.1,wet:0,streets:[[0,3395]],double:[0,3395],crops:{hay:1},beast:[]}),
 inland({key:'K3',electric:1,cable:'powell',sea:.1,wet:0,streets:[[0,2575]],double:[0,2575],crops:{hay:1},beast:[]}),
 // the branch from Felton up the San Lorenzo to Boulder Creek, metres from 1200000 (boulder.js). Cut over between 1875 and about 1912: second growth among big stumps
 inland({key:'B1',dig:1,wet:.95,crops:{hay:.3,pasture:.5,apple:.2},beast:['cow','horse'],tanks:['Boulder Creek'],pass:['Bonny Brae','Newell Junction','Siesta','Harris','Filbert'],
  age(x,z){const n=noise(x/170+3,z/170+9);return n>.84?[1.15,.05]:[.42+n*.3,.38]}}),
 // San Francisco's Municipal Railway, the B Geary line from the Ferry Building to Ocean Beach, metres from 1300000 (muni.js)
 inland({key:'Q1',electric:1,city:'muni',four:1035,wide:[[0,13],[1015,6.9],[2660,8.4]],sea:.1,wet:0,streets:[[0,5500]],double:[0,5500],crops:{hay:1},beast:[]}),
 inland({key:'Q2',electric:1,city:'muni',wide:[[0,8.4],[4855,7.4]],sea:.1,wet:0,streets:[[0,6945]],double:[0,6945],crops:{hay:1},beast:[]}),
 // Santa Cruz to Davenport along the coast terrace, metres from 1400000 (davenport.js)
 inland({key:'D1',dig:1,sea:.1,wet:.3,crops:{row:.4,hay:.24,pasture:.36},beast:['cow','cow','horse'],tanks:['Davenport'],pass:['Orby','Wilder','Gordola','Majors']}),
 // the No. 40 interurban of the Market Street Railway, Fifth and Market Streets to San Mateo, metres from 1500000 (sanmateo.js)
 inland({key:'R1',electric:1,car40:1,city:'msr',wide:[[0,8.2]],sea:.1,wet:0,streets:[[0, 5900]],double:[0,5900],crops:{hay:1},beast:[]}),
 inland({key:'R2',electric:1,car40:1,city:'msr',wide:[[0,8.2]],sea:.1,wet:0,streets:[[0, 7100]],double:[0,7100],crops:{hay:1},beast:[]}),
 inland({key:'R3',electric:1,car40:1,sea:.1,wet:0,streets:[[0, 4830]],double:[0,10200],crops:{row:.62,hay:.2,pasture:.18},beast:['cow','horse']}),
 inland({key:'R4',electric:1,car40:1,sea:.1,wet:0,streets:[],double:[0,8800],crops:{hay:.34,row:.3,pasture:.36},beast:['cow','horse']}),
 inland({key:'R5',electric:1,car40:1,sea:.1,wet:0,streets:[[2120, 5720]],double:[0,5720],crops:{hay:.4,row:.3,pasture:.3},beast:['cow','horse']}),
 // Gilroy to Hollister and Tres Pinos, metres from 1600000; the four daily trains were mixed ones (hollister.js)
 inland({key:'H1',dig:1,mixed:1,wet:-.2,crops:{hay:.48,pasture:.26,beets:.12,seed:.07,row:.07},beast:['cow','horse','sheep'],tanks:['Gilroy'],pass:['Carnadero','Plantel','Sawyer','Fep','Hudner']}),
 inland({key:'H2',dig:1,mixed:1,wet:-.3,crops:{hay:.42,apricot:.2,prune:.14,pasture:.18,seed:.06},beast:['horse','cow','sheep'],tanks:['Hollister','Tres Pinos'],pass:['Hudner','Duri','Agate']}),
 // Watsonville Junction by Castroville to Monterey, Pacific Grove and Asilomar, metres from 1640000 (monterey.js)
 inland({key:'O1',dig:1,wet:.15,crops:{row:.26,beets:.24,hay:.26,berries:.06,apple:.05,pasture:.13},beast:['cow','cow','horse'],tanks:['Watsonville Junction','Del Monte Junction'],pass:['Lyda','Elkhorn','Nashua']}),
 inland({key:'O2',dig:1,sea:.1,wet:-.1,crops:{row:.3,beets:.26,hay:.24,pasture:.2},beast:['cow','sheep','horse'],tanks:['Neponset'],pass:['Nashua','Neponset','Lapis','Bardin','Marina','Gigling']}),
 inland({key:'O3',dig:1,sea:.1,wet:.35,pines:1,crops:{hay:.4,row:.2,pasture:.4},beast:['cow','horse'],tanks:['Pacific Grove'],pass:['Gigling','Workfield','Prattco','Seaside','Retreat','Sard','Ord','Hoffman Avenue','Asilomar'],
  age(x,z){const n=noise(x/170+3,z/170+9);return[.78+n*.3,.03]}}),
 // Monterey and Pacific Grove streetcar, Oak Grove to the depot in Pacific Grove, metres from 1690000 (montereycar.js)
 inland({key:'O4',electric:1,birney:1,pines:1,main:{a:0,b:5310,half:[[0,8],[1240,9.2],[1640,7],[2380,9],[3640,10.5],[4985,6.8]],walk:5310,dirt:[[0,1000],[1660,2380]],rows:[[1100,1380,.4],[1380,1610,.95],[2990,3480,.5],[4720,4985,.85]]},sea:.1,wet:.2,streets:[[0,5315]],crops:{hay:.5,pasture:.5},beast:['horse','cow'],
  age(x,z){const n=noise(x/170+3,z/170+9);return[.78+n*.3,.03]}}),
 // San Jose Railroads and Peninsular Railway: First and Santa Clara Streets to Alum Rock Park, metres from 1700000 (alumrock.js)
 inland({key:'T1',electric:1,yellow:1,main:{a:0,b:2975,half:11.2,walk:2400,rows:[[0,640,.95],[640,1325,.6],[1325,2975,.18]]},wet:0,double:[0,2975],streets:[[0,3930]],crops:{prune:.4,apricot:.24,cherry:.14,pear:.08,row:.1,hay:.04},beast:['horse','cow']}),
 inland({key:'T2',electric:1,yellow:1,wet:0,streets:[[0,420]],crops:{prune:.44,apricot:.28,cherry:.14,hay:.1,row:.04},beast:['horse','cow']}),
 inland({key:'T3',electric:1,yellow:1,dig:1,wet:-.1,crops:{prune:.3,apricot:.24,hay:.3,pasture:.16},beast:['horse','cow']}),
 // the other streetcars of San Jose, metres from 1720000 to 1779999 (sjcars.js, sjlots.js): two for Santa Clara, then Tenth Street, Linda Vista, Hanchett Park, Delmas and
 // Julian, Cottage Grove, First and Willow, Seventh and Reed; and the Peninsular Railway's Naglee Park and Bird Avenue cars
 ...['J1','J2','J3','J5','J6','J7','J8','J9','JA','JB','T1','J4'].map(key=>{const m=SJMAIN[key];return key==='T1'?inland({key:'T1',as:1,cut:1783830,electric:1,yellow:1,main:{a:0,b:3930,half:11.2,walk:2400,rows:[[0,640,.95],[640,1325,.6],[1325,2975,.18]]},wet:0,double:[0,2975],streets:[[0,3930]],crops:{prune:.4,apricot:.24,cherry:.14,pear:.08,row:.1,hay:.04},beast:['horse','cow']}):inland({key,electric:1,...key==='JA'||key==='JB'?{}:{yellow:1},main:{a:0,b:m.len,half:m.half,walk:key==='J4'?0:m.len,dirt:m.dirt,rows:m.rows},wet:key==='J4'?-.1:0,...m.double?{double:m.double}:{},streets:[[0,m.len]],crops:{prune:.42,apricot:.22,cherry:.12,pear:.08,row:.1,hay:.06},beast:['horse','cow']})}),
 // South San Francisco Railroad and Power Company, Leipsic Junction to the packing houses, metres from 1800000 (southcity.js)
 inland({key:'Y1',electric:1,birney:'ssf',sea:.1,wet:0,streets:[[0,2845]],crops:{row:.6,hay:.2,pasture:.2},beast:['cow','horse']}),
 // the C line: Second Avenue, Cornwall and California Streets to 33rd Avenue, metres from 1890000 (gca.js)
 inland({key:'Q1',as:1,electric:1,city:'muni',four:1035,wide:[[0,13],[1015,6.9],[2660,8.4]],sea:.1,wet:0,streets:[[0,5500]],double:[0,5500],crops:{hay:1},beast:[]}),
 inland({key:'Q2',as:1,cut:1895965,electric:1,city:'muni',wide:[[0,8.4],[4855,7.4]],sea:.1,wet:0,streets:[[0,6945]],double:[0,6945],crops:{hay:1},beast:[]}),
 inland({key:'X6',electric:1,city:'muni',sea:.1,wide:[[0,8.4],[304,6.9],[1010,8.2]],wet:0,streets:[[0,3645]],double:[0,3645],crops:{hay:1},beast:[]}),
 // the Peninsular Railway's town cars in Palo Alto, metres from 1900000 (paloalto.js)
 inland({key:'Z1',electric:1,birney:'pal',main:{a:905,b:1655,half:8.6,walk:1655,rows:[[905,1655,.92]]},wet:0,streets:[[0,1670],[1720,2540]],crops:{hay:.5,pasture:.35,apricot:.15},beast:['cow','horse']}),
 inland({key:'Z2',electric:1,birney:'pal',main:{a:2595,b:3055,half:8.6,walk:3055,rows:[[2595,3055,.92]]},wet:0,streets:[[0,3070],[3120,3940]],crops:{hay:.5,pasture:.35,apricot:.15},beast:['cow','horse']}),
 // San Francisco's Municipal Railway, the K line, metres from 1920000 (kin.js): Market Street, the Twin Peaks Tunnel, and Ingleside. lane: where the street ends at the tunnel's mouth; cut: where one landscape hands over to the next, inside the tunnel
 inland({key:'V1',electric:1,city:'muni',four:4960,lane:5046,cut:1925240,wide:[[0,13]],sea:.1,wet:0,streets:[[0,5046]],double:[0,5300],tunnels:['the Twin Peaks Tunnel'],crops:{hay:1},beast:[]}),
 inland({key:'V2',electric:1,muni:1,wideCut:1,cut:1928480,wet:0,streets:[[0,3350]],double:[0,3350],tunnels:['the Twin Peaks Tunnel'],crops:{hay:.3,pasture:.7},beast:['cow','horse']}),
 inland({key:'V3',electric:1,muni:1,wideCut:1,wet:0,streets:[[295,1150],[1600,3720]],double:[0,3720],tunnels:['the Twin Peaks Tunnel'],crops:{row:.6,hay:.2,pasture:.2},beast:['cow','horse']}),
 // the L line, a shuttle from West Portal to the ocean, metres from 1940000 (tar.js)
 inland({key:'X1',electric:1,birney:'tar',wideCut:1,sea:.1,wet:0,streets:[[0,2470],[3560,3790]],double:[0,3790],crops:{row:.7,pasture:.3},beast:['horse','cow']}),
 // the J line, Church Street past Dolores Park to 30th Street, metres from 1950000 (jch.js)
 inland({key:'X2',electric:1,city:'muni',low:69000,way:[704,1452],steamToo:1,wide:[[0,6.9],[704,6.9],[1452,6.9]],wet:0,streets:[[0,2830]],double:[0,2830],crops:{hay:1},beast:[]}),
 // the E line from the Ferry Building over Russian Hill to the Presidio, metres from 1960000 (uni.js)
 inland({key:'E1',ferry:1,electric:1,city:'muni',birney:'uni',sea:.1,wide:[[0,12],[318,6.9],[985,8.6],[1640,6.9]],wet:0,streets:[[0,3320]],double:[0,3320],crops:{hay:1},beast:[]}),
 inland({key:'E2',electric:1,city:'muni',birney:'uni',sea:.1,wide:[[0,6.9]],wet:0,streets:[[0,3340]],double:[0,3340],crops:{hay:1},beast:[]}),
 // the F line from Market Street through the Stockton Street Tunnel to Chestnut and Scott Streets, metres from 1970000 (fst.js)
 inland({key:'Y2',sfm:1,electric:1,city:'muni',sea:.1,through:[491,769],wide:[[0,6.9],[489,6.4],[771,6.9],[1562,8.6],[2650,6.9]],wet:0,streets:[[0,3010]],double:[0,3010],tunnels:['the Stockton Street Tunnel'],crops:{hay:1},beast:[]}),
 inland({key:'Y3',electric:1,city:'muni',sea:.1,wide:[[0,8.6],[700,6.9],[1300,9.5],[1602,6.9]],wet:0,streets:[[0,3090]],double:[0,3090],crops:{hay:1},beast:[]}),
 // the H line up Potrero Avenue, along Van Ness Avenue and through Fort Mason, metres from 1975000 (hpo.js)
 inland({key:'X3',sfm:1,electric:1,city:'muni',sea:.1,wide:[[0,9.6],[2350,8.4],[3490,14]],wet:0,streets:[[0,4300]],double:[0,4300],crops:{hay:1},beast:[]}),
 inland({key:'X4',electric:1,city:'muni',sea:.1,way:[3318,4046],steamToo:1,wide:[[0,8.4],[90,14],[3318,6.9]],wet:0,streets:[[0,4045]],double:[0,4045],crops:{hay:1},beast:[]}),
 // the D line: Van Ness Avenue, Union, Steiner and Greenwich Streets to the Presidio, metres from 1985000 (gca.js)
 inland({key:'Q1',as:1,cut:1987525,electric:1,city:'muni',four:1035,wide:[[0,13],[1015,6.9],[2660,8.4]],sea:.1,wet:0,streets:[[0,5500]],double:[0,5500],crops:{hay:1},beast:[]}),
 inland({key:'X5',electric:1,city:'muni',sea:.1,wide:[[0,6.9],[342,14],[1738,6.9]],wet:0,streets:[[0,4035]],double:[0,4035],crops:{hay:1},beast:[]}),
 // the A line: Tenth Avenue to Golden Gate Park, metres from 1992000 (gca.js)
 inland({key:'Q1',as:1,electric:1,city:'muni',four:1035,wide:[[0,13],[1015,6.9],[2660,8.4]],sea:.1,wet:0,streets:[[0,5500]],double:[0,5500],crops:{hay:1},beast:[]}),
 inland({key:'Q2',as:1,cut:1998720,electric:1,city:'muni',wide:[[0,8.4],[4855,7.4]],sea:.1,wet:0,streets:[[0,6945]],double:[0,6945],crops:{hay:1},beast:[]}),
 inland({key:'X7',electric:1,city:'muni',sea:.1,wide:[[0,8.4],[304,6.9]],wet:0,streets:[[0,1125]],double:[0,1125],crops:{hay:1},beast:[]}),
 // the Market Street Railway's lines in San Francisco, metres from 2000000 (msrlines.js, msr.js)
 ...MSRLINES.flatMap(l=>l.parts.map(p=>inland({...MSRCITY,...p,net:p.key[0]==='N'}))),
 // San Jose by Milpitas, Warm Springs and Irvington to Niles, metres from 2700000 (milpitas.js)
 inland({key:'KA',wet:0,crops:{pear:.2,prune:.24,apricot:.14,row:.26,hay:.16},beast:['horse','cow'],tanks:['San Jose'],pass:['Wayne']}),
 inland({key:'KB',wet:-.2,crops:{row:.34,hay:.34,apricot:.14,pear:.08,pasture:.1},beast:['cow','horse'],tanks:[]}),
 inland({key:'KC',wet:-.4,crops:{apricot:.32,row:.2,cherry:.1,prune:.12,hay:.26},beast:['cow','horse'],tanks:['Niles'],pass:['Overacker']}),
 // Niles by Niles Canyon, Livermore, Altamont Pass and Tracy to Stockton, metres from 2800000 (altamont.js)
 inland({key:'WA',wet:-.1,crops:{apricot:.2,hay:.3,pasture:.5},beast:['cow','horse'],tanks:['Niles','Sunol'],pass:['Merienda','Brightside']}),
 inland({key:'WB',wet:-.2,crops:{hay:.36,row:.2,pasture:.3,prune:.08,pear:.06},beast:['cow','horse'],tanks:['Sunol','Pleasanton'],pass:['Bonita','Verona']}),
 inland({key:'WC',wet:-.35,crops:{hay:.4,row:.2,beets:.2,prune:.08,pasture:.12},beast:['horse','cow'],tanks:['Pleasanton','Livermore'],pass:['Radum']}),
 inland({key:'WD',wet:-.5,crops:{hay:.62,pasture:.3,apricot:.08},beast:['sheep','cow','horse'],tanks:['Livermore','Altamont'],pass:['Trevarno']}),
 inland({key:'WE',tunnels:['the Altamont tunnel'],wet:-.6,crops:{hay:.4,pasture:.6},beast:['sheep','cow'],tanks:['Altamont'],pass:[]}),
 inland({key:'WF',wet:-.6,crops:{hay:.7,pasture:.2,row:.1},beast:['sheep','horse','cow'],tanks:['Tracy'],pass:['Medal']}),
 inland({key:'WG',wet:-.4,crops:{hay:.4,row:.34,pasture:.26},beast:['cow','horse'],tanks:['Tracy'],pass:[]}),
 inland({key:'WH',wet:-.2,crops:{hay:.34,row:.36,beets:.14,pasture:.16},beast:['cow','horse'],tanks:['Lathrop'],pass:['Mossdale']}),
 inland({key:'WI',wet:-.2,crops:{row:.4,hay:.3,pasture:.18,prune:.06,apricot:.06},beast:['cow','horse'],tanks:['Lathrop','Stockton'],pass:[]}),
 // the Key System's streetcar from Hayward by San Leandro to Twelfth and Broadway in Oakland, metres from 3000000 (hwd.js)
 inland({key:'I2',cut:3008600,electric:1,birney:'key',main:{a:0,b:8700,half:[[0,8],[1250,6],[7700,7.5]],walk:1250,rows:[[0,150,.3],[150,760,.95],[760,1200,.3]]},sea:.1,wet:0,streets:[[0,8700]],crops:{cherry:.3,apricot:.3,row:.22,hay:.14,pear:.04},beast:['horse','cow']}),
 inland({key:'I3',cut:3016150,electric:1,birney:'key',main:{a:0,b:7800,half:[[0,7.5],[340,9.1]],walk:7800,rows:[[0,340,.35],[340,850,.95],[850,1850,.1],[1850,2100,.4],[2100,2800,.08],[2800,3350,.72],[3350,5100,.14],[5100,5600,.55],[5600,6400,.18],[6400,6850,.5],[6850,7800,.28]]},sea:.1,wet:0,double:[175,7800],streets:[[0,7800]],crops:{cherry:.3,row:.4,hay:.2,apricot:.1},beast:['horse','cow']}),
 inland({key:'I4',electric:1,birney:'key',main:{a:0,b:6870,half:[[0,9.1],[5400,9.4],[5860,9.1]],walk:6870,rows:[[0,450,.3],[450,950,.6],[950,1500,.3],[1500,2200,.9],[2200,2650,.3],[2650,3200,.75],[3200,3800,.32],[3800,4350,.65],[4350,4800,.3],[4800,5200,.55],[5200,5450,.25],[5450,6000,0],[6000,6280,.7],[6280,6870,.97]]},sea:.1,wet:0,double:[0,6870],streets:[[0,6870]],crops:{row:.6,hay:.4},beast:['horse']}),
 // the Southern Pacific's red electric trains from Oakland Pier by Seventh Street, Fruitvale and Melrose to San Leandro, metres from 3030000 (rb.js)
 inland({key:'RB1',cut:3036800,electric:1,birney:'red',main:{a:2320,b:6180,half:[[2320,9.6]],walk:6180,rows:[[2320,2620,.35],[2620,5550,.98],[5550,5900,.75],[5900,6180,.3]]},sea:.1,wet:0,double:[-1,6901],streets:[[2320,6180]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB2',cut:3043200,electric:1,birney:'red',sea:.1,wet:0,double:[-1,6601],crops:{row:.5,hay:.3,cherry:.2},beast:['horse','cow']}),
 inland({key:'RB3',electric:1,birney:'red',sea:.1,wet:0,double:[-1,6261],crops:{cherry:.32,row:.3,hay:.28,apricot:.1},beast:['horse','cow']}),
 // the Southern Pacific's red electric trains round Alameda from Alameda Pier by Encinal and Lincoln Avenues, metres from 3050000, and over the Fruitvale Bridge, from 3070000 (rb.js)
 inland({key:'RB4',cut:3056350,electric:1,birney:'red',main:{a:5720,b:6445,half:[[5720,9.6]],walk:6445,rows:[[5720,6200,.12],[6200,6445,.55]]},sea:.1,wet:0,double:[-1,6451],streets:[[5720,6445]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB5',cut:3062250,electric:1,birney:'red',main:{a:2,b:4740,half:[[2,9.6]],walk:4740,rows:[[2,420,.6],[1440,1570,.35],[1860,1960,.3],[2270,2400,.4],[3130,3480,.75],[3900,3980,.3],[4390,4520,.55]]},sea:.1,wet:0,double:[-1,6101],streets:[[2,4740]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB6',electric:1,birney:'red',main:{a:1440,b:5270,half:[[1440,9.6]],walk:5270,rows:[[1440,1800,.85],[2480,2620,.45],[2920,3010,.35],[4430,4560,.35],[4800,4980,.6]]},sea:.1,wet:0,double:[-1,6066],streets:[[1440,5270]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB7',electric:1,birney:'red',main:{a:2,b:250,half:[[2,9.6]],walk:250,rows:[[2,250,.85]]},sea:.1,wet:0,double:[-1,2086],streets:[[2,250]],crops:{row:.6,hay:.4},beast:['horse','cow']}),
 // the red trains of Berkeley (rb.js): Oakland Pier, Sixteenth Street Station, Stanford Avenue, then Shattuck Avenue and the Northbrae tunnel to Thousand Oaks
 inland({key:'RB1',as:1,cut:3076426,electric:1,birney:'red',main:{a:2320,b:6180,half:[[2320,9.6]],walk:6180,rows:[[2320,2620,.35],[2620,5550,.98],[5550,5900,.75],[5900,6180,.3]]},sea:.1,wet:0,double:[-1,6901],streets:[[2320,6180]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB8',cut:3082026,electric:1,birney:'red',sea:.1,wet:0,double:[-1,5801],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB9',cut:3086076,electric:1,birney:'red',main:{a:2660,b:4250,half:[[2660,9.6]],walk:4250,rows:[[2660,3100,0.6],[3100,3960,0.98],[3960,4250,0.4]]},sea:.1,wet:0,double:[-1,4251],streets:[[2660,4250]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RBA',electric:1,birney:'red',main:{a:2,b:710,half:[[2,9.6]],walk:710,rows:[[2,380,0.22],[430,690,0.5]]},sea:.1,wet:0,double:[-1,2286],streets:[[2,710]],tunnels:['the Northbrae tunnel'],crops:{row:.6,hay:.4},beast:['horse']}),
 // the Key System's city lines, metres from 3100000 (eblines.js, ebnet.js)
 ...EBLINES.flatMap(l=>l.parts.map(p=>inland({...(p.key==='I4'?{electric:1,birney:'key',main:{a:0,b:6870,half:[[0,9.1],[5400,9.4],[5860,9.1]],walk:6870,rows:[[0,450,.3],[450,950,.6],[950,1500,.3],[1500,2200,.9],[2200,2650,.3],[2650,3200,.75],[3200,3800,.32],[3800,4350,.65],[4350,4800,.3],[4800,5200,.55],[5200,5450,.25],[5450,6000,0],[6000,6280,.7],[6280,6870,.97]]},sea:.1,wet:0,double:[0,6870],streets:[[0,6870]],crops:{row:.6,hay:.4},beast:['horse']}:EBCITY),...p}))),

 // California, Ninth and Ellsworth Streets, on the same landscapes as far as Stanford Avenue
 inland({key:'RB1',as:1,cut:3501426,electric:1,birney:'red',main:{a:2320,b:6180,half:[[2320,9.6]],walk:6180,rows:[[2320,2620,.35],[2620,5550,.98],[5550,5900,.75],[5900,6180,.3]]},sea:.1,wet:0,double:[-1,6901],streets:[[2320,6180]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB8',as:1,cut:3506834,electric:1,birney:'red',sea:.1,wet:0,double:[-1,5801],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RBB',electric:1,birney:'red',main:{a:600,b:4590,half:[[600,9.6]],walk:4590,rows:[[880,980,0.35],[1470,1570,0.35],[2470,2570,0.35],[3370,3540,0.55]]},sea:.1,wet:0,double:[-1,5951],streets:[[600,4590]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB1',as:1,cut:3516426,electric:1,birney:'red',main:{a:2320,b:6180,half:[[2320,9.6]],walk:6180,rows:[[2320,2620,.35],[2620,5550,.98],[5550,5900,.75],[5900,6180,.3]]},sea:.1,wet:0,double:[-1,6901],streets:[[2320,6180]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB8',as:1,cut:3520483,electric:1,birney:'red',sea:.1,wet:0,double:[-1,5801],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RBC',cut:3524583,electric:1,birney:'red',main:{a:2260,b:4350,half:[[2260,9.6]],walk:4350,rows:[[2260,2350,0.35],[3140,3250,0.35],[3950,4160,0.6]]},sea:.1,wet:0,double:[-1,4351],streets:[[2260,4350]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RBD',electric:1,birney:'red',main:{a:2,b:1360,half:[[2,9.6]],walk:1360,rows:[[470,570,0.35]]},sea:.1,wet:0,double:[-1,4331],streets:[[2,1360]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB1',as:1,cut:3531426,electric:1,birney:'red',main:{a:2320,b:6180,half:[[2320,9.6]],walk:6180,rows:[[2320,2620,.35],[2620,5550,.98],[5550,5900,.75],[5900,6180,.3]]},sea:.1,wet:0,double:[-1,6901],streets:[[2320,6180]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB8',as:1,cut:3537026,electric:1,birney:'red',sea:.1,wet:0,double:[-1,5801],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB9',as:1,cut:3538034,electric:1,birney:'red',main:{a:2660,b:4250,half:[[2660,9.6]],walk:4250,rows:[[2660,3100,0.6],[3100,3960,0.98],[3960,4250,0.4]]},sea:.1,wet:0,double:[-1,4251],streets:[[2660,4250]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RBE',electric:1,birney:'red',main:{a:310,b:2830,half:[[310,9.6]],walk:2830,rows:[[560,660,0.3],[1340,1440,0.35],[2080,2180,0.35]]},sea:.1,wet:0,double:[-1,2831],streets:[[310,2830]],crops:{row:.6,hay:.4},beast:['horse']}),
 // the Key System trains to the ferry (rb.js): the pier, the yard at Emeryville, then six lines
 inland({key:'KY1',cut:3553400,electric:1,birney:'keytrain',sea:.1,wet:0,double:[-1,3501],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY2',cut:3557050,electric:1,birney:'keytrain',sea:.1,wet:0,double:[-1,3901],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY3',electric:1,birney:'keytrain',main:{a:200,b:4075,half:[[200,9.6],[1180,14]],shift:[[1060,0],[1240,-6.6]],walk:4075,rows:[[1255,1435,0.4],[1910,2090,0.5],[3130,3310,0.4],[3640,4071,0.95]]},sea:.1,wet:0,double:[-1,4076],streets:[[200,4075]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY1',as:1,cut:3568400,electric:1,birney:'keytrain',sea:.1,wet:0,double:[-1,3501],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY2',as:1,cut:3572000,electric:1,birney:'keytrain',sea:.1,wet:0,double:[-1,3901],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY4',electric:1,birney:'keytrain',main:{a:400,b:5400,half:[[400,14],[2330,9.6]],shift:[[2200,-5],[2420,0]],walk:5400,rows:[[1321,1421,0.3],[1971,2091,0.35],[3876,4016,0.5]]},sea:.1,wet:0,double:[-1,6201],streets:[[400,5400]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY1',as:1,cut:3583400,electric:1,birney:'keytrain',sea:.1,wet:0,double:[-1,3501],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY2',as:1,cut:3587000,electric:1,birney:'keytrain',sea:.1,wet:0,double:[-1,3901],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY5',electric:1,birney:'keytrain',main:{a:260,b:3920,half:[[260,9.6]],walk:3920,rows:[[816,916,0.35],[1481,1641,0.6],[2816,3036,0.6]]},sea:.1,wet:0,double:[-1,4081],streets:[[260,3920]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY1',as:1,cut:3598400,electric:1,birney:'keytrain',sea:.1,wet:0,double:[-1,3501],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY2',as:1,cut:3601250,electric:1,birney:'keytrain',sea:.1,wet:0,double:[-1,3901],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY6',electric:1,birney:'keytrain',main:{a:900,b:2440,half:[[900,9.6]],walk:2440,rows:[[956,1096,0.4],[1256,1496,0.6],[1996,2176,0.5]]},sea:.1,wet:0,double:[-1,2441],streets:[[900,2440]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY1',as:1,cut:3613400,electric:1,birney:'keytrain',sea:.1,wet:0,double:[-1,3501],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY2',as:1,cut:3615150,electric:1,birney:'keytrain',sea:.1,wet:0,double:[-1,3901],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY7',cut:3618900,electric:1,birney:'keytrain',main:{a:650,b:3700,half:[[650,9.6]],walk:3700,rows:[[2630,2750,0.35],[2985,3325,0.7],[3560,3690,0.8]]},sea:.1,wet:0,double:[-1,3951],streets:[[650,3700]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY8',electric:1,birney:'keytrain',main:{a:140,b:1700,half:[[140,9.6]],walk:1700,rows:[[140,300,0.6]]},sea:.1,wet:0,double:[-1,3736],streets:[[140,1700]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY1',as:1,cut:3628400,electric:1,birney:'keytrain',sea:.1,wet:0,double:[-1,3501],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY2',as:1,cut:3630150,electric:1,birney:'keytrain',sea:.1,wet:0,double:[-1,3901],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY7',as:1,cut:3631700,electric:1,birney:'keytrain',main:{a:650,b:3700,half:[[650,9.6]],walk:3700,rows:[[2630,2750,0.35],[2985,3325,0.7],[3560,3690,0.8]]},sea:.1,wet:0,double:[-1,3951],streets:[[650,3700]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'KY9',electric:1,birney:'keytrain',main:{a:2,b:2820,half:[[2,9.6]],walk:2820,rows:[[1276,1416,0.4],[1751,1911,0.45],[2350,2816,0.95]]},sea:.1,wet:0,double:[-1,2821],streets:[[2,2820]],crops:{row:.6,hay:.4},beast:['horse']}),
 // Alameda's own streetcars and the crosstown Dinky (alnet.js, almarks.js)
 ...(D=>ALLINES.flatMap(l=>l.parts.map(p=>inland({...(D[p.key]||EBCITY),...p}))))({I4:{electric:1,birney:'key',main:{a:0,b:6870,half:[[0,9.1],[5400,9.4],[5860,9.1]],walk:6870,rows:[[0,450,.3],[450,950,.6],[950,1500,.3],[1500,2200,.9],[2200,2650,.3],[2650,3200,.75],[3200,3800,.32],[3800,4350,.65],[4350,4800,.3],[4800,5200,.55],[5200,5450,.25],[5450,6000,0],[6000,6280,.7],[6280,6870,.97]]},sea:.1,wet:0,double:[0,6870],streets:[[0,6870]],crops:{row:.6,hay:.4},beast:['horse']},RB5:{electric:1,birney:'red',main:{a:2,b:4740,half:[[2,9.6]],walk:4740,rows:[[2,420,.6],[1440,1570,.35],[1860,1960,.3],[2270,2400,.4],[3130,3480,.75],[3900,3980,.3],[4390,4520,.55]]},sea:.1,wet:0,double:[-1,6101],streets:[[2,4740]],crops:{row:.6,hay:.4},beast:['horse']},RB6:{electric:1,birney:'red',main:{a:1440,b:5270,half:[[1440,9.6]],walk:5270,rows:[[1440,1800,.85],[2480,2620,.45],[2920,3010,.35],[4430,4560,.35],[4800,4980,.6]]},sea:.1,wet:0,double:[-1,6066],streets:[[1440,5270]],crops:{row:.6,hay:.4},beast:['horse']}}),
 // the last two red lines (rb.js): Eighteenth Street, and Alameda Pier by the Harrison Street bridge
 inland({key:'RB1',as:1,cut:3691426,electric:1,birney:'red',main:{a:2320,b:6180,half:[[2320,9.6]],walk:6180,rows:[[2320,2620,.35],[2620,5550,.98],[5550,5900,.75],[5900,6180,.3]]},sea:.1,wet:0,double:[-1,6901],streets:[[2320,6180]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB8',as:1,cut:3692899,electric:1,birney:'red',sea:.1,wet:0,double:[-1,5801],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RBF',electric:1,birney:'red',main:{a:615,b:3770,half:[[615,9.6],[1995,4.2],[2195,9.6]],shift:[[0,-2.2],[3770,-2.2]],open:[1995,2195],walk:3770,rows:[[820,960,.35],[1440,1570,.35],[1860,1970,.4],[2480,2750,.75],[2850,3060,.85],[3110,3390,.5],[3390,3770,.95]]},sea:.1,wet:0,double:[-1,3771],streets:[[615,1995],[2195,3770]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RB4',as:1,cut:3702728,electric:1,birney:'red',main:{a:5720,b:6445,half:[[5720,9.6]],walk:6445,rows:[[5720,6200,.12],[6200,6445,.55]]},sea:.1,wet:0,double:[-1,6451],streets:[[5720,6445]],crops:{row:.6,hay:.4},beast:['horse']}),
 inland({key:'RBG',electric:1,birney:'red',main:{a:2735,b:4075,half:[[2735,9.6]],shift:[[0,-2.2],[4075,-2.2]],walk:4075,rows:[[2735,3060,.45],[3060,4075,.95]]},sea:.1,wet:0,double:[-1,4076],streets:[[2735,4075]],crops:{row:.6,hay:.4},beast:['horse']}),
 // Oakland Sixteenth Street by Berkeley and Richmond along the bay to Port Costa, metres from 3710000 (eastshore.js)
 inland({key:'P6',cut:3718250,sea:.1,wet:0,double:[0,8900],crops:{hay:.3,row:.5,pasture:.2},beast:['horse','cow'],tanks:['Sixteenth Street Station'],pass:[]}),
 inland({key:'P7',cut:3726900,sea:.1,wet:.05,double:[0,9700],crops:{hay:.4,row:.3,pasture:.3},beast:['cow','horse'],tanks:['Richmond'],pass:[]}),
 inland({key:'P8',sea:.1,wet:.05,double:[0,10400],crops:{hay:.45,row:.2,pasture:.35},beast:['cow','horse'],tanks:['San Pablo'],pass:['Krieger']}),
 inland({key:'P9',sea:.1,wet:0,double:[0,8450],crops:{hay:.5,row:.1,pasture:.4},beast:['cow','horse'],tanks:['Pinole'],pass:['Krieger']}),
 inland({key:'P0',tunnels:['Tunnel No. 1','Tunnel No. 2'],sea:.1,wet:0,double:[0,9590],crops:{hay:.4,pasture:.6},beast:['cow','sheep'],tanks:['Port Costa'],pass:[]}),
 // Central California Traction, Stockton by Lodi Junction to Sacramento, metres from 4000000, and the branch into Lodi, from 4100000 (traction.js)
 inland({key:'CA',electric:1,birney:'cct',rail3:1,steamToo:1,wet:-0.1,main:{a:0,b:3400,half:[[0,11],[590,8.4],[1290,7.3]],walk:2000,rows:[[0,590,.95],[600,1270,.4],[1290,1960,.12]]},streets:[[0,3400]],crops:{cherry:.2,row:.24,hay:.3,vines:.12,pasture:.14},beast:['cow','horse']}),
 inland({key:'CB',electric:1,birney:'cct',rail3:1,steamToo:1,wet:-0.1,crops:{cherry:.26,vines:.36,hay:.2,row:.08,pasture:.1},beast:['horse','cow']}),
 inland({key:'CC',electric:1,birney:'cct',rail3:1,steamToo:1,wet:0,crops:{vines:.62,cherry:.14,hay:.12,pasture:.12},beast:['horse','cow']}),
 inland({key:'CD',electric:1,birney:'cct',rail3:1,steamToo:1,wet:-0.1,crops:{vines:.4,hay:.3,pasture:.3},beast:['cow','horse']}),
 inland({key:'CE',electric:1,birney:'cct',rail3:1,steamToo:1,wet:-0.2,crops:{hay:.4,pasture:.54,vines:.06},beast:['cow','sheep','horse']}),
 inland({key:'CF',electric:1,birney:'cct',rail3:1,steamToo:1,wet:-0.1,crops:{pasture:.55,hay:.4,vines:.05},beast:['cow','sheep','horse']}),
 inland({key:'CG',electric:1,birney:'cct',rail3:1,steamToo:1,wet:-0.1,crops:{hay:.3,vines:.3,pasture:.3,berries:.1},beast:['cow','horse']}),
 inland({key:'CH',electric:1,birney:'cct',rail3:1,steamToo:1,wet:-0.2,crops:{vines:.4,berries:.24,hay:.24,pasture:.12},beast:['cow','horse']}),
 inland({key:'CI',electric:1,birney:'cct',rail3:1,steamToo:1,wet:-0.1,main:{a:3950,b:7500,half:7.3,walk:7500,rows:[[3950,7500,.05]]},streets:[[3950,7500]],crops:{vines:.24,berries:.16,hay:.36,pasture:.24},beast:['cow','horse']}),
 inland({key:'CK',electric:1,birney:'cct',rail3:1,steamToo:1,wet:0.1,main:{a:0,b:7245,half:[[0,7.3],[5700,8.4]],walk:7245,rows:[[0,5700,.04],[5700,6500,.16],[6500,7245,.95]]},streets:[[0,7245]],crops:{hay:.6,pasture:.4},beast:['cow','horse']}),
 inland({key:'CJ',electric:1,birney:'cct',rail3:1,steamToo:1,wet:0,main:{a:1950,b:3865,half:[[1950,7.3],[3085,9]],walk:3865,rows:[[2700,3085,.1],[3110,3840,.85]]},streets:[[1950,3865]],crops:{vines:.7,cherry:.1,hay:.1,pasture:.1},beast:['horse','cow']}),
 // Sacramento's own streetcars, metres from 4200000 (sacnet.js, saccity.js)
 ...SACLINES.flatMap(l=>l.parts.map(p=>inland({...EBCITY,...p}))))}
const LINES=[{id:'loop',name:'Steam loop, nonstop',by:'Southern Pacific',a:0,b:9,loop:1,stop:34},{id:'campbell',name:'Campbell trolley',by:'Peninsular Railway',a:10,b:11,electric:1,stop:7.24,at:2e5,dest:'SAN JOSE - CAMPBELL - LOS GATOS'},
 {id:'saratoga',name:'Saratoga trolley',by:'Peninsular Railway',a:12,b:14,electric:1,stop:7.24,at:3e5,dest:'SAN JOSE - SARATOGA - LOS GATOS',min:30},
 {id:'congress',name:'Congress Springs trolley',by:'Peninsular Railway',a:15,b:15,electric:1,stop:7.24,at:4e5,dest:'SARATOGA - CONGRESS SPRINGS',hours:[8,10,12,14,16,18],meet:['saratoga','Saratoga']},
 {id:'penin',name:'San Jose to San Francisco',by:'Southern Pacific',a:16,b:21,stop:34,at:5e5},{id:'wye',name:'College Park to West San Jose',by:'Southern Pacific',a:22,b:22,stop:34,at:6e5,hide:1},
 {id:'bay',name:'Santa Clara to Alvarado',by:'Southern Pacific',a:23,b:24,stop:34,at:7e5},{id:'niles',name:'Newark, Niles and Hayward',by:'Southern Pacific',a:25,b:26,stop:34,at:8e5},
 {id:'california',name:'California Street cable car',by:'California Street Cable Railroad',a:27,b:27,electric:1,cable:1,stop:4.61,at:9e5,dest:'CALIFORNIA STREET',hours:Array.from({length:108},(_,i)=>6+i/6)},
 {id:'santacruz',name:'Santa Cruz streetcar',by:'Union Traction Company',a:28,b:28,electric:1,stop:4.27,at:1e6,dest:'CAPITOLA',hours:Array.from({length:34},(_,i)=>6+i/2)},
 {id:'oceancliff',name:'Ocean Cliff streetcar, Santa Cruz',by:'Union Traction Company',a:29,b:29,electric:1,stop:4.27,at:102e4,dest:'OCEAN CLIFF',town:1,hours:Array.from({length:34},(_,i)=>6.25+i/2)},
 {id:'laveaga',name:'Laveaga Park streetcar, Santa Cruz',by:'Union Traction Company',a:30,b:30,electric:1,stop:4.27,at:103e4,dest:'LAVEAGA PARK',town:1,hours:Array.from({length:34},(_,i)=>6.4+i/2)},
 {id:'losaltos',name:'Palo Alto trolley, by Cupertino and Los Altos',by:'Peninsular Railway',a:31,b:33,electric:1,stop:7.24,at:104e4,dest:'SAN JOSE - LOS ALTOS - PALO ALTO',hours:Array.from({length:18},(_,i)=>6.4+i)},
 {id:'cutoff',name:'Los Gatos trolley, Monta Vista to Congress Junction',by:'Peninsular Railway',a:34,b:34,electric:1,stop:7.24,at:107e4,dest:'PALO ALTO - SARATOGA - LOS GATOS',hours:Array.from({length:18},(_,i)=>6.7+i)},
 {id:'hyde',name:'Hyde Street cable car',by:'California Street Cable Railroad',a:35,b:35,electric:1,cable:1,stop:4.61,at:11e5,dest:"O'FARRELL, JONES & HYDE",hours:Array.from({length:108},(_,i)=>6+i/6)},
 {id:'powell',name:'Powell and Mason cable car',by:'Market Street Railway',a:36,b:36,electric:1,cable:'powell',stop:4.21,at:111e4,dest:'POWELL & MASON STS.',hours:Array.from({length:108},(_,i)=>6+i/6)},
 {id:'boulder',name:'Felton to Boulder Creek',by:'Southern Pacific',a:37,b:37,stop:34,at:12e5},
 {id:'geary',name:'B Geary streetcar',by:'San Francisco Municipal Railway',a:38,b:39,electric:1,stop:7.24,at:13e5,dest:'B GEARY-OCEAN',hours:Array.from({length:108},(_,i)=>6+i/6)},
 {id:'davenport',name:'Santa Cruz to Davenport',by:'Southern Pacific',a:40,b:40,stop:34,at:14e5},
 {id:'sanmateo',name:'No. 40 San Mateo interurban',by:'Market Street Railway',a:41,b:45,electric:1,stop:7.24,at:15e5,dest:'40 SAN MATEO',hours:Array.from({length:54},(_,i)=>6+1/6+i/3)},
 {id:'hollister',name:'Gilroy to Hollister and Tres Pinos',by:'Southern Pacific',a:46,b:47,stop:74,at:16e5},
 {id:'monterey',name:'Watsonville Junction to Monterey and Pacific Grove',by:'Southern Pacific',a:48,b:50,stop:34,at:164e4},
 {id:'montereycar',name:'Monterey and Pacific Grove streetcar',by:'Monterey and Pacific Grove Railway',a:51,b:51,electric:1,stop:4.27,at:169e4,dest:'PACIFIC GROVE',town:1,hours:Array.from({length:68},(_,i)=>6.25+i/4)},
 {id:'alumrock',name:'Alum Rock Park streetcar',by:'San Jose Railroads',a:52,b:54,electric:1,stop:7.24,at:17e5,dest:'ALUM ROCK PARK',hours:Array.from({length:17},(_,i)=>6.5+i)},
 ...[['santaclara','Santa Clara',55,56,172e4,'SANTA CLARA',3],['tenth','Tenth Street',57,57,1731e3,'TENTH STREET',3],['hanchett','Hanchett Park',58,58,174e4,'HANCHETT PARK',3],['delmas','Delmas and Julian',59,59,1742e3,'JULIAN - DELMAS',3],['cottage','Cottage Grove',60,60,1748e3,'COTTAGE GROVE',3],['willow','First and Willow',61,61,1753e3,'FIRST & WILLOW',3],['seventh','Seventh and Reed',62,62,1759e3,'SEVENTH & REED',3],
  ['naglee','Naglee Park and Bascom',63,63,1763e3,'NAGLEE PARK - BASCOM',2],['birdave','Bird Avenue and Willow Glen',64,64,177e4,'BIRD AVE. - WILLOW GLEN',2]].map(([id,n,a,b,at,dest,k],i)=>({id,name:n+' streetcar',by:i>6?'Peninsular Railway':'San Jose Railroads',a,b,electric:1,stop:7.24,at,dest,town:1,min:(i>1?i+1:i)*7%20,hours:Array.from({length:17*k},(_,i)=>6+i/k)})), // how often they ran is a guess
 {id:'lindavista',name:'Linda Vista streetcar',by:'San Jose Railroads',a:65,b:66,electric:1,stop:7.24,at:1780000,dest:'LINDA VISTA',town:1,min:14,hours:Array.from({length:17},(_,i)=>6+i)}, // from First Street over the Alum Rock Park car's rails to King Road; hourly in 1935
 {id:'southcity',name:'South San Francisco streetcar',by:'South San Francisco Railroad and Power Company',a:67,b:67,electric:1,stop:4.27,at:18e5,dest:'PACKING HOUSES',hours:Array.from({length:36},(_,i)=>6+i/2)},
 {id:'geary2',name:'C Geary and California streetcar',by:'San Francisco Municipal Railway',a:68,b:70,electric:1,town:1,stop:7.24,at:1890000,dest:'C GEARY-CALIF.',hours:Array.from({length:108},(_,i)=>5.97+i/6)},
 {id:'paloalto',name:'Palo Alto: University Avenue to Stanford',by:'Peninsular Railway',a:71,b:71,electric:1,stop:4.27,at:1900000,dest:'STANFORD',hours:Array.from({length:52},(_,i)=>6.0+i/3)},
 {id:'paloaltob',name:'Palo Alto: Waverley Street to Stanford',by:'Peninsular Railway',a:72,b:72,electric:1,stop:4.27,at:1910000,dest:'STANFORD',hours:Array.from({length:52},(_,i)=>6.1+i/3)},
 {id:'ingleside',name:'K Ingleside streetcar',by:'San Francisco Municipal Railway',a:73,b:75,electric:1,stop:7.24,at:1920000,dest:'K INGLESIDE',hours:Array.from({length:108},(_,i)=>6.05+i/6)},
 {id:'taraval',name:'L Taraval streetcar',by:'San Francisco Municipal Railway',a:76,b:76,electric:1,stop:4.27,at:1940000,dest:'L TARAVAL',hours:Array.from({length:90},(_,i)=>6.1+i/5)},
 {id:'jchurch',name:'J Church streetcar',by:'San Francisco Municipal Railway',a:77,b:77,electric:1,stop:7.24,at:1950000,dest:'J CHURCH',hours:Array.from({length:108},(_,i)=>6.02+i/6)},
 {id:'union',name:'E Union streetcar',by:'San Francisco Municipal Railway',a:78,b:79,electric:1,town:1,stop:4.27,at:1960000,dest:'E UNION',hours:Array.from({length:135},(_,i)=>6.03+i/7.5)},
 {id:'stockton',name:'F Stockton streetcar',by:'San Francisco Municipal Railway',a:80,b:81,electric:1,town:1,stop:7.2,at:1970000,dest:'F STOCKTON',hours:Array.from({length:135},(_,i)=>6.05+i/7.5)},
 {id:'potrero',name:'H Potrero streetcar',by:'San Francisco Municipal Railway',a:82,b:83,electric:1,town:1,stop:7.24,at:1975000,dest:'H POTRERO',hours:Array.from({length:120},(_,i)=>5.9+i/6.6)},
 {id:'geary3',name:'D Geary and Van Ness streetcar',by:'San Francisco Municipal Railway',a:84,b:85,electric:1,town:1,stop:7.24,at:1985000,dest:'D GEARY-VAN NESS',hours:Array.from({length:108},(_,i)=>6.07+i/6)},
 {id:'geary4',name:'A Geary and Tenth Avenue streetcar',by:'San Francisco Municipal Railway',a:86,b:88,electric:1,town:1,stop:7.24,at:1992000,dest:'A GEARY-10TH AVE.',hours:Array.from({length:108},(_,i)=>6.0+i/6)},
 ...(k=>MSRLINES.map(l=>{const a=k;k+=l.parts.length;return{id:l.id,name:l.name,by:l.by||'Market Street Railway',a,b:k-1,electric:1,...(l.cable?{cable:l.cable}:{}),stop:l.stop||7.24,at:l.at,dest:l.dest,town:1,hours:l.hours||Array.from({length:Math.round(18/l.every)},(_,i)=>l.first+i*l.every)}}))(PARTS.findIndex(p=>p.key===MSRLINES[0].parts[0].key)),
 {id:'milpitas',name:'San Jose by Milpitas to Niles',by:'Southern Pacific',a:186,b:188,stop:34,at:27e5},
 (n=>({id:'altamont',name:'Niles to Livermore, Tracy and Stockton',by:'Southern Pacific',a:n,b:n+8,stop:34,at:28e5}))(PARTS.findIndex(p=>p.key==='WA')),
 (n=>({id:'eastoak',name:'Hayward to Oakland streetcar',by:'Key System',a:n,b:n+2,electric:1,stop:7.24,at:3e6,dest:'OAKLAND',hours:[5.5,6,6.5,7,7.5,8,9,10,11,12,13,14,15,16,16.5,17,17.5,18,19,20,21,22,23]}))(PARTS.findIndex(p=>p.key==='I2')),
 (n=>({id:'redseventh',name:'Red trains, Oakland Pier to San Leandro',by:'Southern Pacific',a:n,b:n+2,electric:1,stop:33.6,at:303e4,dest:'SAN LEANDRO',min:20}))(PARTS.findIndex(p=>p.key==='RB1')),
 (n=>({id:'redalameda',name:'Red trains, Alameda loop',by:'Southern Pacific',a:n,b:n+2,electric:1,stop:33.6,at:305e4,dest:'ALAMEDA',min:20}))(PARTS.findIndex(p=>p.key==='RB4')),
 (n=>({id:'redfruitvale',name:'Red trains, Alameda to Fruitvale',by:'Southern Pacific',a:n,b:n,electric:1,stop:33.6,at:307e4,dest:'FRUITVALE',min:20}))(PARTS.findIndex(p=>p.key==='RB7')),
 (n=>({id:'redshattuck',name:'Red trains, Shattuck Avenue',by:'Southern Pacific',a:n,b:n+3,electric:1,stop:33.6,at:3075e3,dest:'BERKELEY',min:20}))(PARTS.findIndex(p=>p.key==='RB8')-1),
 ...(k=>EBLINES.map(l=>{const a=k;k+=l.parts.length;return{id:l.id,name:l.name,by:l.by||'Key System',a,b:k-1,electric:1,stop:7.24,at:l.at,dest:l.dest,town:1,hours:Array.from({length:Math.round(18/l.every)},(_,i)=>l.first+i*l.every)}}))(PARTS.findIndex(p=>p.key===EBLINES[0].parts[0].key)),
 (n=>({id:'redcalifornia',name:'Red trains, California Street',by:'Southern Pacific',a:n,b:n+2,electric:1,stop:33.6,at:35e5,dest:'BERKELEY',min:20}))(PARTS.findIndex(p=>p.key==='RBB')-2),
 (n=>({id:'redninth',name:'Red trains, Ninth Street',by:'Southern Pacific',a:n,b:n+3,electric:1,stop:33.6,at:3515e3,dest:'WEST BERKELEY',min:20}))(PARTS.findIndex(p=>p.key==='RBC')-2),
 (n=>({id:'redellsworth',name:'Red trains, Ellsworth Street',by:'Southern Pacific',a:n,b:n+3,electric:1,stop:33.6,at:353e4,dest:'BERKELEY',min:20}))(PARTS.findIndex(p=>p.key==='RBE')-3),
 (n=>({id:'keyrouteberkeley',name:'Key System trains, Berkeley',by:'Key System',a:n,b:n+2,electric:1,stop:33.6,at:355e4,dest:'BERKELEY',min:20}))(PARTS.findIndex(p=>p.key==='KY3')-2),
 (n=>({id:'keyroutenorthbrae',name:'Key System trains, Northbrae',by:'Key System',a:n,b:n+2,electric:1,stop:33.6,at:3565e3,dest:'NORTHBRAE',min:20}))(PARTS.findIndex(p=>p.key==='KY4')-2),
 (n=>({id:'keyrouteclaremont',name:'Key System trains, Claremont',by:'Key System',a:n,b:n+2,electric:1,stop:33.6,at:358e4,dest:'CLAREMONT',min:20}))(PARTS.findIndex(p=>p.key==='KY5')-2),
 (n=>({id:'keyroutepiedmont',name:'Key System trains, Piedmont Avenue',by:'Key System',a:n,b:n+2,electric:1,stop:33.6,at:3595e3,dest:'PIEDMONT AVE.',min:20}))(PARTS.findIndex(p=>p.key==='KY6')-2),
 (n=>({id:'keyroutetrestleglen',name:'Key System trains, Trestle Glen',by:'Key System',a:n,b:n+3,electric:1,stop:33.6,at:361e4,dest:'TRESTLE GLEN',min:20}))(PARTS.findIndex(p=>p.key==='KY8')-3),
 (n=>({id:'keyroutetwelfth',name:'Key System trains, Twelfth Street',by:'Key System',a:n,b:n+3,electric:1,stop:33.6,at:3625e3,dest:'TWELFTH ST.',min:20}))(PARTS.findIndex(p=>p.key==='KY9')-3),
 ...(k=>ALLINES.map(l=>{const a=k;k+=l.parts.length;return{id:l.id,name:l.name,by:l.by,a,b:k-1,electric:1,stop:7.24,at:l.at,dest:l.dest,town:1,hours:Array.from({length:Math.round(18/l.every)},(_,i)=>l.first+i*l.every)}}))(PARTS.findIndex(p=>p.key==='AL1')),
 (n=>({id:'redeighteenth',name:'Red trains, Eighteenth Street',by:'Southern Pacific',a:n,b:n+2,electric:1,stop:33.6,at:369e4,dest:'OAKLAND',min:20}))(PARTS.findIndex(p=>p.key==='RBF')-2),
 (n=>({id:'redharrison',name:'Red trains, Alameda Pier to Oakland',by:'Southern Pacific',a:n,b:n+1,electric:1,stop:33.6,at:37e5,dest:'OAKLAND',min:20}))(PARTS.findIndex(p=>p.key==='RBG')-1),
 (n=>({id:'eastshore',name:'Oakland by Richmond to Vallejo Junction and Port Costa',by:'Southern Pacific',a:n,b:n+4,stop:34,at:371e4}))(PARTS.findIndex(p=>p.key==='P6')),
 (n=>({id:'traction',name:'Stockton by Lodi to Sacramento',by:'Central California Traction',a:n,b:n+9,electric:1,stop:7.24,at:4e6,dest:'SACRAMENTO - LODI - STOCKTON',hours:[6.25,8.25,10.25,12.25,14.25,16.25,18.25,20.25]}))(PARTS.findIndex(p=>p.key==='CA')),
 (n=>({id:'lodicar',name:'Lodi Junction to Lodi',by:'Central California Traction',a:n,b:n,electric:1,stop:7.24,at:41e5,dest:'LODI',hours:[6,6.5,7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,12.5,13,13.5,14,14.5,15,15.5,16,16.5,17,17.5,18,18.5,19,19.5,20,20.5,21,21.5,22]}))(PARTS.findIndex(p=>p.key==='CJ')),
 ...(k=>SACLINES.map(l=>{const a=k;k+=l.parts.length;return{id:l.id,name:l.name,by:l.by,a,b:k-1,electric:1,stop:7.24,at:l.at,dest:l.dest,town:1,hours:Array.from({length:Math.round(18/l.every)},(_,i)=>l.first+i*l.every)}}))(PARTS.findIndex(p=>p.key==='SC1'))]; // a cable car every ten minutes is a guess; the Santa Cruz cars ran every 30 minutes in winter, every 15 in summer
const lineOf=k=>LINES.find(l=>k>=l.a&&k<=l.b),lineAt=g=>g<2e5?LINES[0]:LINES.findLast(l=>g>=l.at),haltAt=g=>lineAt(g).stop; // how far past the middle of a stop the front of the train stands
// takes in loop.json, which holds the lengths, stations and outline of every landscape
function joinParts(M){PARTS.forEach((P,k)=>{const m=M.parts[k];P.meta=m;P.base=m.base;P.stations=m.stations;P.size??=m.size;P.veg??=[m.nx>>1,m.nz>>1];P.farGrid??=[Math.floor((m.nx*6+18000)/60)+2,Math.floor((m.nz*6+18000)/60)+2];if(P.loop){P.small=m.stations.filter(q=>q[3]).map(q=>q[0]);if(P.street)P.street=P.street.map(s=>s+39620.96-m.base)}});
  PARTS.forEach((P,k)=>{const l=lineOf(k),q=P.stations[P.stations.length-1];P.end=P.cut||(k?P.base+q[1]+Math.max(42,l.stop+8):P.swap);P.from=k>l.a?PARTS[k-1].end:P.base;if(k===l.b&&!l.loop)P.end=P.base+P.meta.len;l.from??=P.base;l.to=P.end});return M.loop}
const partAt=g=>{const l=lineAt(g);let k=l.a;while(k<l.b&&g>PARTS[k].end)k++;return k};
