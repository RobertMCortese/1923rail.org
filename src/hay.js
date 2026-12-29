// Southern Pacific from Niles by Decoto and Halvern to Hayward, August 1923. What stood at each place comes from the sources in notes_hayward.md;
// sizes, colours and exact spots are estimates unless the notes say otherwise.
'use strict';
CORES.I1=[['@',-2090,54560,120]];
Object.assign(SIZES,{masonhome:()=>[84,40,{reach:330,slope:15}],wpdepot:()=>[34,10,{reach:90,slope:3,track:8}],brickbank:()=>[13,19,{reach:60}],poultry:()=>[34,14,{reach:200}]});
SITES.I1=[['ware','@',456,52960,{n:'CALIFORNIA NURSERY CO.',w:40}],['ranch','Decoto',-1500,-90],['ranch','Decoto',-2300,110],
 ['cannery','Decoto',-95,-38,{n:'DECOTO CANNERY',w:54}],['freight','Decoto',95,30,{w:22}],['ware','Decoto',170,30,{n:'HAY & GRAIN',w:26}],['school','@',-2130,54850,{n:'DECOTO SCHOOL',f:2}],['church','@',-2010,54660,{small:1}],['hotel','Decoto',-30,75,{n:'HOTEL',w:18}],['masonhome','@',-972,54621],
 ['ranch','Decoto',1200,100],['ranch','Decoto',1900,-110],['ranch','Halvern',-900,100],['beets','Halvern',90,-30],['ranch','Halvern',900,-110],['ranch','Halvern',1900,100],['ranch','Halvern',2900,-100],['school','Halvern',1500,170,{n:'VALLE VISTA SCHOOL'}],['ranch','Halvern',3900,110],['dryer','Hayward',-1100,40],
 ['cannery','Hayward',130,42,{n:'HUNT BROS. CANNERY',w:62}],['packing','Hayward',215,40,{n:'APRICOTS & CHERRIES',w:40}],['freight','Hayward',-110,30,{w:36}],['works','Hayward',-210,-36,{n:'PICKLES & VINEGAR',w:36,d:16,f:1}],['poultry','@',-8560,62380],['ranch','Hayward',900,110],['ranch','Hayward',1500,-100]];
SIZES.dryer=()=>[46,20,{reach:160}];SIZES.oddhall=()=>[14,20,{reach:70}];
INNS.Hayward='Hotel';INNS.Decoto='Hotel';
RAILS.list.push([814300,'c',[['deck',[24]]],{},'guess: no record found'],[816470,'c',[['deck',[24]]],{},'guess: no record found']);
{const W0=World.prototype,hay=w=>w.part.key==='I1',dark=hex('#28343a'),brick=hex('#8d4a38'),tile=hex('#a5553c'),white=[.93,.91,.85];
// the hills behind Decoto and Hayward were grazed grass, with trees only in the gullies
const dr=W0.dry;W0.dry=function(x,z){const q=dr.call(this,x,z);return hay(this)&&this.land(x,z)>42?q*.1:q};
const fg=Flora.prototype.grazed;Flora.prototype.grazed=function(x,z){const w=this.w,q=fg.call(this,x,z);return hay(w)&&w.land(x,z)>42&&this.type(x,z)[0]===0?q*.1:q};
// the steel bridge that carries the Western Pacific over our rails at Halvern: a long, very slanting crossing on girders, with posts beside the lower track
const st=W0.westernWorks;W0.westernWorks=function(){st.call(this);if(!hay(this))return;const i=this.d.steam.findIndex(q=>q.wp09),L=this.steam.filter(q=>q.depots)[i]?.L;if(!L)return;let a=1e9,b=0;for(let s=0;s<L.len;s+=2){const p=L.at(s);if(this.s2(this.own,p.x,p.z)<10&&p.y-this.h(p.x,p.z)>4.5){a=Math.min(a,s);b=Math.max(b,s)}}if(b<a)return;this.over=[a,b];
  const g=new Geo(),sl=hex('#3a3f40'),cn=hex('#a8a296');for(const e of[-.85,.85])sweep(g,L,a-3,b+3,3,[[e-.16,-1.85],[e-.16,-.5],[e+.16,-.5],[e+.16,-1.85]],sl);
  for(let s=a;s<=b;s+=3){const p=L.at(s);g.at(p.x,p.y,p.z,0,Math.atan2(p.tx,p.tz),0).box(1.6,.14,.14,0,-1.7,0,sl).box(1.6,.14,.14,0,-.7,0,sl);for(const e of[-1.02,1.02])g.box(.08,1.3,.1,e,-1.18,0,sl)}
  for(const s of[a-3.4,b+3.4]){const p=L.at(s),y=this.h(p.x,p.z);g.at(p.x,p.y,p.z,0,Math.atan2(p.tx,p.tz),0).box(6.4,p.y-y+1.5,1.6,0,-(p.y-y+1.5)/2-.55,0,cn)}
  let last=-99;for(let s=a+4;s<b-3;s+=1){const p=L.at(s),d=this.s2(this.own,p.x,p.z);if(d<4.3||s-last<11)continue;last=s;const y=this.h(p.x,p.z),H=p.y-1.85-y;g.at(p.x,y,p.z,0,Math.atan2(p.tx,p.tz),0);for(const e of[-1,1])g.box(.3,H,.3,e*.95,H/2,0,sl).box(.9,.5,.9,e*.95,.1,0,cn);g.box(2.2,.3,.3,0,H-.15,0,sl)}
  g.home();const m=g.mesh('wpover',this.sc,this.wood);m.receiveShadows=true;m.freezeWorldMatrix()};
Object.assign(W0,{
  // the Masonic Home of 1898 on its hill: brick, three floors, a middle block with a tower and two wings
  b_masonhome(P){const{r,g}=P,rf=hex('#5b5350'),st=hex('#cfc4ac');g.box(84,12,30,0,-5.8,0,st);g.box(24,9,9,0,-4.5,14.5,st);const bl=(x,z,w,d)=>{this.tower2(g,x,z,w,d,11.6,brick,3);this.ridge(r,w+1.6,4.4,d+1.6,x,11.9,z,rf,d*.42);g.box(w+.5,.4,d+.5,x,11.7,z,white);const m=Math.round(w/4),o=Math.round(d/4),q=dark.map(v=>v*1.35);for(let j=0;j<m;j++)for(const e of[-1,1])g.box(w/m*.5,2,.5,x-w/2+(j+.5)*w/m,1.9,z+e*d/2,q);for(let j=0;j<o;j++)for(const e of[-1,1])g.box(.5,2,d/o*.5,x+e*w/2,1.9,z-d/2+(j+.5)*d/o,q)};bl(-26,-2,30,13);bl(26,-2,30,13);bl(0,1,24,17);
    for(const e of[-1,1])bl(e*37,2,9,20);g.box(6.4,20,6.4,0,10,9.4,brick).box(7.2,.5,7.2,0,15.4,9.4,white).box(7.2,.5,7.2,0,20,9.4,white);for(const a of[-1.5,1.5])for(const e of[-1,1]){g.box(1.1,2.6,.1,a,17.6,9.4+e*3.22,dark).box(.1,2.6,1.1,e*3.22,17.6,9.4+a,dark)}r.cone(5.2,6.4,0,20.2,9.4,rf,rf.map(v=>v*.85),4,.785);
    for(let i=0;i<7;i++)g.box(.5,3.4,.5,-9+i*3,1.9,14.6,white);g.box(20,.5,4.4,0,3.7,13,white);for(let i=0;i<5;i++)g.box(6,.34,.5,0,.05-i*.34,15.2+i*.5,st);for(const x of[-32,-16,16,32])g.box(1.1,3.4,1.1,x,16,-3,brick)},
  // the Western Pacific's passenger station of 1909, plastered like an old mission, with an arcade and a tiled roof
  b_wpdepot(P){const{r,g,sign}=P,c=hex('#dccdab');g.box(40,.4,13,0,.05,.6,hex('#a89b84'));g.box(22,4.4,7.4,0,2.3,-.6,c);this.ridge(r,24,2.4,9,0,4.5,-.6,tile);for(const e of[-1,1]){g.box(1,6.4,8,e*11,3.2,-.6,c).box(1,1.1,3.4,e*11,6.8,-.6,c);for(const v of[-3.4,0,3.4])g.box(.8,3.4,.8,e*16,1.8,v-.6,c);g.box(5.6,.7,8,e*13.7,3.8,-.6,c);this.ridge(r,6.2,1.7,8.8,e*13.9,4.1,-.6,tile)}
    for(const e of[-1,1])for(const x of[-8,-4.6,4.6,8])g.box(1.2,1.9,.1,x,2.3,-.6+e*3.73,dark).box(1.5,.14,.16,x,1.3,-.6+e*3.76,white);for(const e of[-1,1])g.box(1.5,2.7,.1,0,1.65,-.6+e*3.73,hex('#5a3d28'));sign('HAYWARD',4.4,.7,0,3.85,3.2)},
  // the Bank of Haywards, 1906: three floors of brick on the corner of B and Main
  b_brickbank(P){const{g,sign}=P,st=hex('#d6cbb4');this.tower2(g,0,-.5,12,17,12.4,brick.map(v=>v*1.08),3);g.box(12.5,.5,17.5,0,4.2,-.5,st).box(12.9,.9,17.9,0,12.6,-.5,st).box(11.2,.2,16.2,0,13.02,-.5,hex('#6b6660'));for(const x of[-5.4,-1.6,1.6,5.4])g.box(.8,4,.5,x,2,8.15,st);sign('BANK OF HAYWARDS',8,.7,0,4.75,8.35,0,'#d6cbb4')},
  // the Odd Fellows' hall of 1868: a tall wooden front, shops below and the lodge room above
  b_oddhall(P){const{r,g,sign}=P,c=hex('#cfc8b4');this.tower2(g,0,-.5,13,18,8,c,2);r.pitch(14,3,19,0,8.1,-.5,hex('#6b625a'));g.box(13.4,3.4,.4,0,9.4,8.6,c).box(14,.4,.9,0,11.2,8.7,white);sign('I.O.O.F.',4.6,1,0,9.6,8.85,0,'#cfc8b4');r.quad([[-6.6,3.6,8.5],[6.6,3.6,8.5],[6.6,3.1,11],[-6.6,3.1,11]],[[0,0],[4,0],[4,1],[0,1]],[0,1,.2],[.42,.4,.37]);for(const x of[-6.2,-2,2,6.2])g.box(.16,3.2,.16,x,1.6,10.8,white)},
  // the poultry growers' house on lower B Street: eggs in, feed out
  b_poultry(P){const{r,g,sign}=P,c=hex('#b9ab8c');g.box(32,4.6,11,0,2.3,-.5,c);this.ridge(r,33.4,2.6,12.4,0,4.6,-.5,hex('#7a6a58'));this.ends(g,32,4.6,2.4,11,c);for(let i=0;i<5;i++)g.box(2.6,2.9,.1,-12+i*6,1.9,5.05,i%2?dark:hex('#5a4030'));g.box(31,.5,2,0,.5,6,hex('#8f8574'));for(let i=0;i<7;i++)g.box(1,.6,.7,-13+i*4.1,1.05,6.1,hex('#c4a878'));sign('HAYWARD POULTRY PRODUCERS',14,1,0,4.05,5.1)},
  // a fruit drying yard: cutting shed, sulphur boxes and rows of trays with halved apricots in the sun
  b_dryer(P){const{r,g,h}=P,wd=hex('#a0937c');g.box(20,.2,8,-11,.2,-5,wd);for(let i=0;i<6;i++)for(const e of[-1,1])g.box(.2,3.4,.2,-20.6+i*3.84,1.7,-5+e*3.8,wd);this.ridge(r,21,1.8,9,-11,3.4,-5,hex('#7a6a58'));for(let i=0;i<4;i++)g.box(1.6,2,1.8,3+i*2.6,1,-7,hex('#8f8574'));const R=rng(77);for(let i=0;i<14;i++)for(let j=0;j<4;j++){const u=-20+i*3,v=1.6+j*2.3,y=h(u,v)+.16;g.box(2.5,.07,1.8,u,y,v,wd).box(2.3,.03,1.6,u,y+.05,v,[.85+R()*.08,.5+R()*.08,.16])}}})}
