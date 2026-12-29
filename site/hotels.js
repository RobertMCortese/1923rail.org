// A night at a hotel. Where the last train of the day leaves you with none to change to, there is a room for you: walk in, sleep through the night in
// ten seconds with the sky going round over the roofs, and come out in time for the morning train.
// Open in 1923 by the record: Hotel Lyndon (1899 to 1963, across from the depot), Glenwood Hotel (closed 1924), St. George (its Mission front is of 1922),
// Casa del Rey (1911), Appleton (1911), Milias (1922), Vendome (1889 to 1930) and Montgomery (1911). Lundblad's Lodge in Saratoga took guests after 1918, the
// year is not certain. The Sequoia in Redwood City (1912), the St. Matthew in San Mateo (1906, first the Wisnom) and the Utah in San Francisco (1908) are on record too.
// For the hotels at Seabright, Aptos, Sargent, Morgan Hill and Coyote no source gives the year, so those are guesses. Looks and sizes are estimates.
'use strict';
const INNS={'Los Gatos':'Hotel Lyndon','Los Gatos trolley stop':'Hotel Lyndon',Glenwood:'Glenwood Hotel','Santa Cruz':'St. George Hotel',Casino:'Casa del Rey',Seabright:'Seabright Hotel',Capitola:'Hotel Capitola',Aptos:'Anchor Hotel',Watsonville:'Appleton Hotel',Sargent:"Sargent's Hotel",Gilroy:'Milias Hotel','Morgan Hill':'Morgan Hill Hotel',Coyote:'Coyote House','San Jose':'Hotel Vendome','Market Street':'Hotel Montgomery',Saratoga:"Lundblad's Lodge",'Redwood City':'Sequoia Hotel','San Mateo':'Hotel St. Matthew','San Francisco':'Hotel Utah','Powell Street':'Fairmont Hotel','Powell and California':'Fairmont Hotel','Powell and Geary':'St. Francis Hotel','Geary and Powell':'St. Francis Hotel','Market and Montgomery':'Palace Hotel','Market and Montgomery (K car)':'Palace Hotel','Lower Plaza':'St. George Hotel','Casino trolley stop':'Casa del Rey','Capitola trolley stop':'Hotel Capitola'};
{const H=[[1498,12831,{n:'HOTEL LYNDON',w:36,c:'#f4f1e8',r:'#9c4a36'}],[-2001,-14588,{n:'ST. GEORGE HOTEL',w:44,d:20,f:3,c:'#eadfc6',block:1,mission:1}],[-1305,-15640,{n:'CASA DEL REY',w:60,d:20,f:3,c:'#efe3c4',block:1,mission:1}],[21937,-21400,{n:'APPLETON HOTEL',w:24,d:18,f:4,c:'#c98a6a',block:1}],[38713,-10568,{n:'MILIAS HOTEL',w:26,d:20,f:3,c:'#e6d3ae',block:1}],[9156,26476,{n:'HOTEL VENDOME',w:62,f:3,c:'#e8dcc0'}],[9822,25330,{n:'HOTEL MONTGOMERY',w:30,d:20,f:4,c:'#d8c39c',block:1}],[-3058,16645,{n:"LUNDBLAD'S LODGE",w:18,c:'#d9cba6'}]].map(([x,z,o])=>['hotel','@',x,z,o]);
  for(const k of['1','2','3','4','5','6','7','8','9','10','C1','C2','S1','S2','S3','G1','M1','W1'])SITES[k]=[...H,...(SITES[k]||[]).filter(q=>!(q[0]==='hotel'&&q[4]?.n==='HOTEL'))];const PH={rc:['hotel','@',-20285,42039,{n:'SEQUOIA HOTEL',w:26,d:18,f:3,c:'#d9c7a2',block:1}],sm:['hotel','@',-28944,50785,{n:'HOTEL ST. MATTHEW',w:30,d:18,f:3,c:'#d8bf8c',block:1}],sf:['hotel','@',-35659,74419,{n:'HOTEL UTAH',w:16,d:18,f:4,c:'#b9b3a2',block:1}]};
  for(const[k,q]of[['P2','rc'],['P3','rc'],['P3','sm'],['P5','sf']])if(SITES[k])SITES[k]=[PH[q],...SITES[k]];
  SITES['2'].push(['hotel','Glenwood',70,60,{n:'GLENWOOD HOTEL',w:26}])}
// a hotel in a town block: plain walls to the pavement, a cornice, and a canopy over the door
World.prototype.block=function(P){const{f,g,o,w,W,Q,sign}=P,fl=o.f,d=o.d-2,c=hex(o.c),H=fl*3.9,dk=c.map(v=>v*.72);for(let i=0;i<fl;i++)this.hall(P,Q.hb,0,0,w,d,c,i*3.9);const y=H+.2;g.box(w+.9,.35,d+.9,0,y,0,W).box(w+.3,1,.3,0,y+.6,d/2,c).box(w+.3,1,.3,0,y+.6,-d/2,c).box(.3,1,d,-w/2,y+.6,0,c).box(.3,1,d,w/2,y+.6,0,c).box(w-.2,.1,d-.2,0,y+.25,0,hex('#6d655b')).box(w+.35,.3,d+.35,0,3.95,0,dk);
  if(o.mission)for(const x of[-w*.32,0,w*.32]){const s=x?1:1.5;g.box(5*s,1.5*s,.4,x,y+1.6*s,d/2,c).cyl(1.6*s,1.6*s,.4,x,y+2.3*s,d/2,'z',c,18).box(5.4*s,.18,.6,x,y+2.4*s-.05,d/2,hex('#a8543c'))}
  g.box(6,.25,2.6,0,3.45,d/2+1.2,hex('#4a5a4c'));for(const x of[-2.7,2.7])g.cyl(.08,.08,3.5,x,1.7,d/2+2.3,'y',hex('#2f302f'),8);g.box(2.2,2.7,.1,0,1.35,d/2+.06,hex('#4d3324')).box(.9,1.7,.04,-.5,1.6,d/2+.12,hex('#d9b56a')).box(.9,1.7,.04,.5,1.6,d/2+.12,hex('#d9b56a'));
  sign(o.n,Math.min(w*.7,o.n.length*.8),1.1,0,o.mission?H-.6:y+.65,d/2+(o.mission?.12:.22))};
class Night{
  constructor(st){this.st=st}
  // the hotel's own building if this landscape has it, otherwise the ground beside the stop
  find(name){const w=this.st.world,f=this.st.foot;return(w.hotels||[]).filter(h=>h.name===name.toUpperCase()).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0]||null}
  // from, to: the clock in hours of the first day; it may run past 24
  run(name,from,to){const st=this.st,h=this.find(name),w=st.world,B=h||{x:st.foot.x,z:st.foot.z,ry:st.yaw+Math.PI,d:6,w:10,y:w.h(st.foot.x,st.foot.z),none:1};this.B=B;this.from=from;this.to=to;this.t=0;this.day=SKY.day;this.ph=-1;const c=Math.cos(B.ry),s=Math.sin(B.ry);this.at=(u,v)=>[B.x+u*c+v*s,B.z-u*s+v*c];
    const e=this.at(0,B.d/2+14);st.foot={x:e[0],z:e[1]};world_near(st);const R=st.riders;this.man=R.person({kind:'m',hold:'case'});this.man.act='stand';this.man.wave=false;
    this.u=[7.5,17];if(h&&w.town_){const T=w.town_,ok=(u,v)=>T.free(...this.at(u,v),0,[1.2,1.2]),see=(u,v)=>[.3,.45,.6,.75,.9,1].every(k=>v*k<4.5||ok(.2+(u-.2)*k,B.d/2+v*k));this.u=[[7.5,17],[-7.5,17],[4,19],[-4,19],[7,13],[-7,13],[3,12],[-3,12],[5,9],[-5,9],[2,8]].find(q=>see(...q))||[2,7]}
    this.lift=clamp((B.none?8:16)+6,14,30);const rise=(SKY.hourAt(-.833,0)+24)%24,set=(SKY.hourAt(-.833,1)+24)%24;this.set=set;this.rise=rise+24;st.cut=this;document.body.classList.add('cut');return new Promise(r=>{this.done=r})}
  skip(){if(this.t<14.6){this.t=14.6;this.lapse(1)}}
  lapse(u){const h=this.from+(this.to-this.from)*u,d=Math.floor(h/24);SKY.set({day:(this.day+d-1)%365+1,h:h-d*24});return h}
  // returns where the camera stands and looks
  step(dt){const st=this.st,B=this.B,F=st.world.life.folk,w=st.world,ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};this.t+=dt;const t=this.t,A=4.8,N=10,Z=A+N,m=this.man,door=B.d/2+.4;
    let v=null;if(t<A){v=door+1.55*(A-.5-t)}else if(t>Z+.4)v=door+1.45*(t-Z-.4);if(v!=null&&v>door&&F){const p=this.at(B.none?0:.2,v);m.x=p[0];m.z=p[1];m.y=w.h(p[0],p[1])+(v<B.d/2+3&&!B.none&&!B.block?.12:0);m.ry=B.ry+(t<A?Math.PI:0);m.v=1.4;m.ph+=dt*1.5*4.55;F.draw(m,SURF.t,false)}
    let h=this.from;if(t>=A&&this.ph<0){this.ph=0;st.crow?.()}if(t>=A&&t<Z)h=this.lapse((t-A)/N);else if(t>=Z){h=this.to;if(this.ph<1){this.ph=1;this.lapse(1);st.clock(true)}}
    if((this.n=(this.n||0)+1)%9===0&&t<Z)st.clock(false);
    // down at the door, or up over the roofs looking after the sun
    const up=ease((t-A)/1.8)*(1-ease((t-Z+1.4)/1.8)),a=this.at(this.u[0],B.d/2+this.u[1]),lo=[a[0],w.h(a[0],a[1])+2,a[1]],b=this.at(this.u[0]*.55,B.d/2+this.u[1]+7),hi=[b[0],w.h(b[0],b[1])+this.lift,b[1]],P=lo.map((q,i)=>q+(hi[i]-q)*up),tg=[B.x,B.y+(B.none?1.6:4.2),B.z],face=Math.atan2(tg[0]-P[0],tg[2]-P[2]),low=Math.atan2(tg[1]-lo[1],22);
    const az=Math.atan2(SKY.sun[0],SKY.sun[2]);if(SKY.alt>-5&&h<this.set+1.2)this.a0=az;const a0=this.a0??-1.9,west=a0>0?a0-2*Math.PI:a0;let sky;if(h<this.set+.4)sky=west;else{const u=ease((h-this.set-.4)/Math.max(.5,this.rise-this.set-.4));sky=west+(-2*Math.PI-2*west)*u} // on round by the south to where the sun comes up
    const turn=ang(sky-face);this.k=up;const yaw=face+(up>0?this.turn(turn,dt):0)*up,dark=clamp((-SKY.alt-2)/10,0,1);return{p:P,yaw,pit:low+(.12+.17*dark-low)*up,end:t>Z+3.2&&(document.body.classList.remove('cut'),this.done?.(),this.done=null,1)}}
  turn(x,dt){this.tw=this.tw==null?x:this.tw+ang(x-this.tw)*Math.min(1,dt*2.6);return this.tw}
}
const theInn=n=>/'s /.test(n)?n:'the '+n;
const world_near=st=>{st.world.flora.f=null};
