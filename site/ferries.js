// The ferries of 1923 that the ride did not have yet, and the courses of the boats in the Oakland estuary, drawn again so that none crosses dry land.
// On record: the Creek Route from San Francisco up the estuary to the foot of Broadway in Oakland (since 1876); the Richmond to San Rafael automobile ferry from Point Orient to the wharf at
// San Quentin (since May 1915, Castro Point only from 1924); the Monticello company's steamers to Vallejo; the Santa Fe's San Pablo, San Pedro and Ocean Wave to Ferry Point; the Petaluma steamers.
// Guesses: where each boat is at a given minute, lengths not on record, colors, the shapes, which boats lie in the estuary.
'use strict';
{const F=World.fleets,N=hex('#5b6f9a'),G=hex('#4a5a50');
// a passenger steamer with a bow and a stern, like those to Vallejo: white, two decks, one tall funnel
FLEET.steamer=(g,o)=>{const W=[.94,.93,.88],w2=[.83,.82,.78],dk=hex('#28343a'),rf=hex('#8f8a7f'),L=o.L||66,m=hex('#b08a50');Vessel.hull(g,L,10.4,2.7,2.4,W,{bow:2.8,sheer:.4,deck:hex('#8b7a62')});
  g.box(9.6,2.7,L*.78,0,4.05,-L*.03,W).box(10.6,.2,L*.82,0,5.5,-L*.03,rf).box(7.6,2.5,L*.62,0,6.85,-L*.04,W).box(9.4,.18,L*.68,0,8.2,-L*.04,rf);Vessel.ports(g,4.82,4.3,-L*.4,L*.34,2.3,1.2,1,dk);Vessel.ports(g,3.82,7,-L*.33,L*.25,2.3,1.2,1,dk);
  g.box(4.6,2.4,3.6,0,9.4,L*.24,W).box(4.7,.95,3.7,0,9.8,L*.24,dk).box(5.6,.16,4.6,0,10.7,L*.24,rf).cyl(1.05,1,8,0,12,-L*.02,'y',hex('#26282a'),14);Vessel.mast(g,L*.36,13,3,m,.16);Vessel.mast(g,-L*.36,11,3,m,.14);
  for(const e of[-1,1]){for(const z of[-L*.26,-L*.14,L*.1])g.box(1.5,.8,5,e*3.7,8.9,z,w2);g.box(.06,.8,L*.8,e*5.15,6,-L*.03,w2)}};
// ---- the estuary: the channel between the two railroad piers, then the harbor below the Webster Street bridge, then the water above it
const CH=[[-31450,76560],[-29950,76510],[-29500,76395],[-29250,76305],[-29000,76240],[-28750,76180],[-28500,76140],[-28250,76085],[-28000,76040],[-27750,75985],[-27500,75925],[-27250,75880]],
 HB=[[-26750,75960],[-26500,76060],[-26250,76130],[-25750,76180],[-25300,76150]],
 EB=[[-24650,75760],[-24400,75540],[-24100,75400],[-23850,75250],[-23600,75080],[-23000,74980],[-22400,74620]],sh=(P,x,z)=>P.map(q=>[q[0]+x,q[1]+z]),
 CREEK=['ferry',[[-34969,75927],...CH,...HB,[-25100,76130]],5.6,.3,{b:1,L:62,r:0}],
 BELOW=[['schooner',sh(HB,0,-135),1.6,.3,{b:2}],['tug',sh(HB,0,-93),2.6,.7,{b:2}],['riverboat',sh(HB,0,-48),2.4,.15,{b:2}]],
 ABOVE=[['scow',EB,1.6,.5,{b:2,up:1}],['tug',sh(EB.slice(1),20,45),2.8,.2,{b:2}]],
 QUAY=[['schooner',-25560,76240,92,{c:G}],['scow',-24680,75850,-45,{}],['monterey',-24590,75775,-45,{}],['monterey',-24572,75758,-45,{c:N}],['tug',-24500,75700,-45,{}],['freighter',-23860,75850,4,{f:hex('#8f8a7f')}],['felucca',-24680,75545,40,{}]];
if(F.alameda)F.alameda.way=[CREEK,...BELOW,...ABOVE],F.alameda.lie=[['schooner',-25200,75945,96,{}],...QUAY];
if(F.oakland)F.oakland.way=[['schooner',sh(EB,0,-30),2,.3,{b:2}],['tug',sh(EB,20,45),3,.7,{b:2}],['scow',[...EB,[-22150,74330],[-21960,74160],[-21760,73960]],1.6,.5,{b:2,up:1}],BELOW[2],BELOW[1]],
 F.oakland.lie=[['schooner',-22300,75090,-50,{}],['schooner',-22120,74700,-8,{c:G}],['scow',-24030,75560,80,{}],['tug',-24480,75700,-45,{}],['freighter',-25640,76235,90,{f:hex('#8f8a7f')}],['schooner',-23660,75270,60,{}],['monterey',-23515,75455,45,{}],['monterey',-23485,75487,45,{c:N}],['felucca',-23437,75532,45,{}]];
if(F.eastbay){const E=F.eastbay;for(const q of E.way){if(q[0]==='schooner'&&q[1][0][0]===-31500)q[1]=[[-31500,75500],[-30300,75720],[-28500,75560],[-27400,75300]];if(q[0]==='felucca')q[1]=[[-29900,78150],[-29200,78350],[-29900,78660]];if(q[0]==='scow')q[1]=[[-32600,75150],[-30500,75420],[-28600,75380],[-27700,75480]]}
 for(const q of E.lie){if(q[1]===-26560)q.splice(1,3,-25640,76235,90);if(q[1]===-26150)q.splice(1,3,-26150,75890,82);if(q[1]===-25800)q[2]=75920}
 for(const f of[E,F.keyroute])if(f)f.way.push(CREEK)}
if(F.alameda&&F.eastbay)F.lastred={keys:['RBG'],way:[...F.alameda.way,...F.eastbay.way.filter(q=>(q[0]==='ferry'||q[0]==='freighter')&&q!==CREEK)],lie:[...F.alameda.lie,...F.eastbay.lie.filter(q=>q[1]<-27500)]};
// ---- the open bay, seen from San Francisco, from Oakland Pier and from the Key Route pier
const SF=[[-35150,76480],[-35150,77900],[-35900,80026],[-36150,83000],[-35800,85571],[-35000,88900]],VJ=[[-35080,76480],[-35300,78200],[-36250,80200],[-38124,87779],[-39043,94430]];
F.outer={keys:[...(F.bay?.keys||[]),'RB1','RB4','RB8','RBF','RBG','KY1'],way:[['ferry',SF,6.4,.35,{b:1,L:68}],['steamer',VJ,8,.2,{b:2}],['steamer',sh(VJ,75,0).reverse(),8,.62,{b:2,L:70}],['riverboat',sh(VJ,-180,0),4.6,.8,{b:2}]],lie:[]};
if(F.richmond)F.richmond.way.push(['ferry',[[-38190,94110],[-39000,93500],[-40500,92700],[-42850,92260]],5,.3,{b:1,L:52}],['ferry',[[-38190,94110],[-39000,93420],[-40500,92580],[-42850,92200]],5,.85,{b:1,L:56}],['steamer',[[-36300,80500],[-38300,87779],[-39300,94430],[-37600,99500]],8,.45,{b:2}],['steamer',[[-37600,99500],[-39200,94430],[-38200,87779],[-36300,80500]],8,.1,{b:2,L:70}],['riverboat',[[-36500,80500],[-38600,87779],[-39700,94500],[-41500,100500]],4.6,.7,{b:2}])
// ---- a slip of its own at the Ferry Building for every boat, and starting times (found by tools/phase.js) so that no two boats meet in the first four hours
const SLIP=(f,o)=>{for(const i in o){const P=f.way[i][1],n=+P[0][0]<-34400?0:P.length-1;f.way[i][1]=P.map((p,j)=>j===n?[p[0],o[i]]:p)}};
if(F.bay)SLIP(F.bay,{0:76330,1:76365,2:76250,3:76465,4:76500,5:76575,6:76615});
for(const f of[F.eastbay,F.keyroute])if(f){const k=f===F.keyroute,q=k?2:0;SLIP(f,{[q]:76350,[q+1]:76385,[q+2]:76240,[q+3]:76275,[q+4]:76310,...(k?{0:76465,1:76500}:{5:76465,6:76500})})}
const PHASE={"bay":{"1":1.639,"5":1.625,"6":1.096,"7":1.279,"9":0.91,"14":0.764,"15":0.167,"17":0.807},"outer":{"0":0.334,"2":0.021},"eastbay":{"0":1.056,"1":0.584,"2":1.82,"3":0.807,"7":0.292,"9":0.91,"13":0.528},"keyroute":{"1":0,"2":1.056,"3":0.584,"4":1.82,"5":0.807,"7":0.292,"9":0.91,"13":0.528},"lastred":{"6":1.056,"7":0.584,"8":1.82,"9":0.807,"13":0.292},"richmond":{"3":0,"7":1.82}};
for(const n in PHASE)F[n]?.way.forEach((w,i)=>{if(PHASE[n][i]!=null)w[3]=PHASE[n][i]})}
// boats that go there and back keep to the right, 26 m off the middle of their course, so that they pass each other port to port
{const P=World.prototype,o=P.seaStep;P.seaStep=function(cam){o.call(this,cam);if(!this.sail)return;const t=SURF.t;for(const s of this.sail){if(s.o.b!==1||s.o.r===0||!s.on)continue;const T=s.len/s.v+240,c=(t/T+s.u)%2,back=c>=1;let u=Math.min(1,c%1*T*s.v/s.len);u=u<1?u*u*(3-2*u)*.25+u*.75:1;if(back)u=1-u;
  const w=u*s.len,e=Math.min(1,Math.min(w,s.len-w)/500),f=26*e*e*(3-2*e)*(back?-1:1);let i=1;while(i<s.S.length-1&&s.S[i]<w)i++;const a=s.Q[i-1],b=s.Q[i],l=s.S[i]-s.S[i-1];s.m.position.x+=(b[1]-a[1])/l*f;s.m.position.z-=(b[0]-a[0])/l*f}}}
