// The country round the Linda Vista car, about 1923: ranches, the first golf house, the country club and the Catholic cemetery, within a mile and a half of Toyon Avenue.
// The fire insurance maps of San Jose (Sanborn, 1915 and corrected to 1950) stop at King Road, so roads and buildings here come from the government surveys of 1899 and 1943:
// what stood in 1899 is kept, and about half of what came between the two is taken as built by 1923 (tools/net/lv/). Shapes and colors are guesses.
'use strict';
{const V='@',barn=['#8c3a2a','#7a6a55','#c9c0ab'],B=(x,z,i)=>['bigbarn',V,x,z,{c:barn[i%3]}],R=(x,z)=>['ranch',V,x,z],D=(x,z)=>['dryer',V,x,z];
const HERE=[['lvclub',V,15378,30440],['cemetery',V,14110,28760],['ware',V,15010,28915,{n:'GENERAL STORE',w:14}],['lvgolf',V,15830,31540],
 // where the survey of 1899 has a house with barns round it
 R(13960,30850),B(13790,30690,0),R(14220,30620),D(14330,30310),R(14590,29960),B(14980,30470,1),R(14700,30350),R(13650,29720),B(13430,29870,2),D(14060,29700),R(14490,29500),B(13620,29200,0),R(13260,29000),
 R(14150,28560),B(14350,28420,1),D(14080,28290),R(14700,28170),R(15620,29860),B(15660,29690,2),R(16040,29820),R(16290,29560),B(16480,29420,0),D(16060,29010),R(16250,28330),B(16400,28330,1),R(15400,28070),D(15560,28560),B(15600,27540,2),R(15650,27480),R(14860,27440),
 R(16450,28790),R(16120,30930),B(16270,30620,0),R(16480,30420),R(14960,31650),R(14890,30690)];
const old=(SITES.J4||[]).filter(q=>q[1]===V&&q[2]<12900||/^King Road/.test(q[1]));SITES.J4=[...old,...HERE.filter(q=>q[0]!=='lvgolf')];for(const k of['T2','T3'])SITES[k]=[...(SITES[k]||[]),...HERE.filter(q=>q[3]>30500||k==='T2'&&q[2]<14300&&q[3]>29500)];
SIZES.lvgolf=()=>[25,17,{reach:200,slope:5}];SIZES.lvclub=()=>[30,20,{reach:150,slope:4}];
// San Jose's other lines leave out what stands far from the rails; here the open country is the point
// and places past the end of the track, which a distance along the rails and one to the side cannot name, are kept by their sideways distance
const l3=World.prototype.landmarks3;World.prototype.landmarks3=SL.fn(function(used,k0){if(k0||this.part.key!=='J4')return l3.call(this,used,k0);
  const L=this.line,off=L.off,end=L.at((L.n-1)*L.st),past=[];for(const q of SITES.J4){if(q[1]!==V)continue;const x=q[2]-this.d.dx,z=q[3]-this.d.dz;if((x-end.x)*end.tx+(z-end.z)*end.tz>30)past.push([(x-end.x)*end.tz-(z-end.z)*end.tx,x,z])}
  L.off=function(s,lat,...r){const o=off.call(this,s,lat,...r);if(s>=this.len-31)for(const p of past)if(Math.abs(p[0]-lat)<.01){o[0]=p[1];o[2]=p[2]}return o};
  if(!MEM.lite)this.near2=()=>0;try{return l3.call(this,used,k0)}finally{delete this.near2;delete L.off}},function*(used,k0){if(k0||this.part.key!=='J4')return (yield*SL.f(l3,this,[used,k0]));
  const L=this.line,off=L.off,end=L.at((L.n-1)*L.st),past=[];for(const q of SITES.J4){if(SL.due())yield;{if(q[1]!==V)continue;const x=q[2]-this.d.dx,z=q[3]-this.d.dz;if((x-end.x)*end.tx+(z-end.z)*end.tz>30)past.push([(x-end.x)*end.tz-(z-end.z)*end.tx,x,z])}}
  L.off=function(s,lat,...r){const o=off.call(this,s,lat,...r);if(s>=this.len-31)for(const p of past)if(Math.abs(p[0]-lat)<.01){o[0]=p[1];o[2]=p[2]}return o};
  if(!MEM.lite)this.near2=()=>0;try{return (yield*SL.f(l3,this,[used,k0]))}finally{delete this.near2;delete L.off}});
const wh=hex('#e9e2cf'),fl=hex('#8a7a66'),rf=hex('#5f5a55'),st=hex('#a59c8c');
Object.assign(World.prototype,{
  // from two old photographs (History San José): two floors of pale boards, gabled dormers in the attic, a tower set across the corner over the entrance, and a porch with curved braces round it.
  // By 1925 the tower had lost its pointed roof, so it is flat here; the sizes are judged from the pictures
  b_lvclub(P){const{r,g,Q,sign}=P,c=[.97,.92,.78],cb=hex('#e3d8b8'),gl=hex('#27343a'),M=g.m,BM=BABYLON.Matrix;for(let i=0;i<2;i++)this.hall(P,Q.sc,0,-2,22,12,c,i*3.8);g.box(21.9,3,11.9,0,-1.4,-2,st);g.box(23.2,.35,13.2,0,7.7,-2,wh);this.ridge(r,24,4,14,0,7.85,-2,rf,6.5);
    for(const[x,z]of[[-8,-3],[1,-3.4]])this.stack(g,x,z,12.6,.4);
    const turn=(a,x,z,f)=>{const R=BM.RotationY(a).multiply(BM.Translation(x,0,z));g.m=R.multiply(M);const m0=r.m;r.m=R.multiply(m0);try{f()}finally{g.m=M;r.m=m0}},win=(x,y,z,w,h)=>g.box(w+.3,h+.3,.1,x,y,z,wh).box(w,h,.14,x,y,z+.02,gl).box(.07,h,.18,x,y,z+.02,wh).box(w,.07,.18,x,y,z+.02,wh);
    // attic dormers, one to each road: the box stands a little out over the wall on two brackets
    const dorm=()=>{g.box(3.6,2.7,5.2,0,9.1,-2.2,cb).face([[-1.8,10.4,.4],[1.8,10.4,.4],[0,11.55,.4]],cb,[0,0,1]);r.pitch(4.7,1.5,5.4,0,10.2,-1.8,rf);win(-.62,9.2,.42,.9,1.5);win(.62,9.2,.42,.9,1.5);g.box(3.9,.2,.5,0,7.8,.3,wh);for(const e of[-1,1])g.box(.2,.6,.5,e*1.5,7.4,.25,wh)};
    turn(0,-2.6,4,dorm);turn(Math.PI/2,11,-3.4,dorm);
    turn(Math.PI/4,10.3,3.3,()=>{g.box(4.6,11.6,4.6,0,5.6,.15,cb).box(5,.3,5,0,7.75,.15,wh).box(5.4,.35,5.4,0,11.5,.15,wh).box(4.9,.3,4.9,0,11.8,.15,rf);for(const e of[-1,1]){win(e*.95,5.6,2.47,1.35,2.1);win(e*.95,9.6,2.47,1.35,1.9)}g.box(2.4,2.7,.14,0,1.65,2.48,hex('#5b4632'));sign('LINDA VISTA',3.8,.7,0,3.95,4.35);for(let i=0;i<4;i++)g.box(4,.2,.5,0,.3-i*.22,4.6+i*.42,fl)});
    // the porch, along both roads and across the corner
    g.box(24.4,.35,3,1.2,.3,5.5,fl).box(24.2,1.6,2.8,1.2,-.65,5.5,st).box(3,.35,12.4,12.5,.3,-1.8,fl).box(2.8,1.6,12.2,12.5,-.65,-1.8,st).box(25.2,.24,3.6,1.4,3.5,5.7,rf).box(3.6,.24,12.6,12.7,3.5,-1.8,rf).box(25,.3,.14,1.4,3.28,7,wh).box(.14,.3,15,14,3.28,-.5,wh);
    const post=(x,z,a)=>{g.box(.2,3,.2,x,1.9,z,wh);for(const e of[-1,1])a?g.box(.1,.12,.7,x,2.95,z+e*.35,wh):g.box(.7,.12,.1,x+e*.35,2.95,z,wh);for(const e of[-1,1])a?g.box(.1,.5,.12,x,2.72,z+e*.16,wh):g.box(.12,.5,.1,x+e*.16,2.72,z,wh)};for(let x=-10.8;x<11.6;x+=3.15)post(x,6.9,0);for(let z=4;z>-8;z-=2.95)post(13.9,z,1);g.box(20.6,.1,.1,-.6,1.35,6.9,wh).box(20.6,.1,.1,-.6,.65,6.9,wh).box(.1,.1,11,13.9,1.35,-2.3,wh).box(.1,.1,11,13.9,.65,-2.3,wh)},
  // a low clubhouse with a porch along the links; the only old picture found shows the grass and oaks, so its look is a guess
  b_lvgolf(P){const{r,g,Q}=P,c=[.8,.72,.6];this.hall(P,Q.sc,0,-1.5,22,9,c,0);g.box(21.9,3,8.9,0,-1.4,-1.5,st);this.ridge(r,25,3.4,15.4,0,3.9,.4,rf,6);g.box(22,.3,3.6,0,.3,4.7,fl).box(22,2.6,3.4,0,-1.1,4.7,st);for(let x=-10.6;x<=10.7;x+=3.03)g.box(.26,3.6,.26,x,2.1,6.3,wh);for(const e of[-1,1])g.box(8.6,.1,.1,e*6.3,1.4,6.3,wh);this.stack(g,-6,-2,8.6,.7);for(let i=0;i<4;i++)g.box(3.6,.2,.5,0,.2-i*.22,6.7+i*.45,fl)}});
const g=(x,z,o)=>({grid:[x,z],at:[x,z],l:'lindavista',...o}),US='https://www.usgs.gov/programs/national-cooperative-geologic-mapping-program/topoview';
MARKS.push(
 g(15378,30440,{k:'lvclub',n:'The first golf club',u:'https://calisphere.org/item/ffdb62e8fef90a37bdcd3531493c0af3',s:'Calisphere, History San José',h:15,t:'The Linda Vista Country Club began in 1899. A note on the back of a photograph from 1925 puts the first clubhouse and its links here, on the square of land between Alum Rock Avenue and McKee Road. A second old picture shows what looks like the same house, then with a pointed tower and the sign of the Linda Vista Sanatorium. The streetcar still carries the name.'}),
 g(15830,31540,{k:'lvgolf',n:'San Jose Country Club',u:'https://sanjosecountryclub.org/Join/About_Us',s:'San Jose Country Club',h:13,t:'The golfers took a new name in 1912, when a Scottish professional, Tom Nicoll, laid out the course on these slopes. They have been playing here ever since.'}),
 g(14110,28760,{k:'cemetery',n:'Calvary Cemetery',w:'Calvary_Catholic_Cemetery_(San_Jose,_California)',h:12,t:'The Catholic cemetery of 1882. Louis Pellier is buried here. He brought the French prune to this valley, and by 1923 its trees stood on every side.'}),
 g(16110,30990,{n:'The road to the observatory',w:'Mount_Hamilton_(California)',h:12,t:'Mount Hamilton Road begins here. It was built in 1875 and 1876 so that horses could haul the Lick Observatory up the mountain in wagons, and it seldom climbs more than six and a half feet in a hundred. By 1923 motorcars took visitors up the same curves.'}),
 g(15060,29010,{n:'White Road and Rancho Pala',w:'Rancho_Pala',h:12,t:'These flats and the first hills were Rancho Pala, granted in 1835. Charles White of County Kilkenny later owned it. He died in 1853 when the steamboat Jenny Lind blew up on the bay, and in 1866 the land was confirmed to Ellen White and the heirs.'}),
 g(15190,30690,{n:'Where the first little railway turned',u:US,s:'U.S. Geological Survey, San Jose sheet of 1899',h:10,t:'The survey map of 1899 shows the narrow railway to Alum Rock Park running along this corner, down from the canyon and round to Alum Rock Avenue. By 1923 its rails were gone, and the park cars went by King Road and Berryessa.'}));}
