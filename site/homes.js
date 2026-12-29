// What makes a house look lived in: chairs, benches and swings on the porch, flowers in pots, hanging ferns, a quilt
// airing on the rail, a cat asleep; people sitting out, and children at play in some of the front yards.
// Which house has what is made up, with things that were common in the early 1920s.
'use strict';
const HOME={
  // a clump of real leaves: small blades all round a dark core, with flower heads among them
  leafy(g,x,y,z,r,sy,n,cols,fl=[],nf=0,len=.3){const dark=cols[0].map(v=>v*.42);g.blob(r*.72,sy,x,y,z,dark,dark.map(v=>v*1.3));for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,a=i*2.39996,q=Math.sqrt(1-u*u),d=[Math.cos(a)*q,u,Math.sin(a)*q],h=hash(i,n),R1=r*(.78+h*.28),c=cols[i%cols.length].map(v=>v*(.72+.2*(u+1)+hash(i,7)*.16)),L=r*len*(1.2+h),W=L*.42;
      let t=[-d[2],.5+hash(i,3)*.5,d[0]];const m=Math.hypot(...t);t=t.map(v=>v/m);const b=[d[1]*t[2]-d[2]*t[1],d[2]*t[0]-d[0]*t[2],d[0]*t[1]-d[1]*t[0]],o=[x+d[0]*R1,y+d[1]*R1*sy,z+d[2]*R1],P=(p,w,k)=>[0,1,2].map(j=>o[j]+t[j]*p+b[j]*w+d[j]*k);g.face([P(-L,0,-.02*r),P(0,W,.12*r),P(L,0,.25*r),P(0,-W,.12*r)],c,d)}
    for(let i=0;i<nf;i++){const u=.95-1.25*(i+.5)/nf,a=i*2.39996+.7,q=Math.sqrt(Math.max(0,1-u*u)),c=fl[i%fl.length];g.blob(r*.17,.8,x+Math.cos(a)*q*r*1.02,y+u*r*1.02*sy,z+Math.sin(a)*q*r*1.02,c.map(v=>v*.8),c)}return g},
  pot(g,h=.26,r=.15,c=hex('#a9603f')){g.cyl(r*.72,r,h,0,h/2,0,'y',c,12).cyl(r*1.1,r*1.1,.045,0,h-.02,0,'y',c.map(v=>v*1.08),12).cyl(r*.92,r*.92,.012,0,h+.006,0,'y',[.2,.14,.1],12);return g},
  // every still thing, standing on y=0; +z is away from the house
  models(){const k={},G=()=>new Geo(),W=[.93,.91,.85],br=hex('#6d553f'),gr=['#4d6b33','#5f7f3c','#3f5c2e'].map(hex),wk=hex('#b5935a'),L=this.leafy;
    const red=['#c2352f','#d4503f'].map(hex),pk=['#d98aa0','#efd5da'].map(hex),bl=['#7e8fc4','#a9a2d0'].map(hex),ye=['#e2b340','#efe3b0'].map(hex);
    [['ger',red],['ger2',pk]].forEach(([n,f])=>{const g=this.pot(G());L(g,0,.42,0,.19,.85,54,gr,f,9);k[n]=g});
    {const g=G();g.cyl(.24,.29,.36,0,.18,0,'y',hex('#8a6a48'),14);for(const y of[.08,.28])g.cyl(.285,.29,.03,0,y,0,'y',hex('#39393a'),14,false);L(g,0,.6,0,.33,.85,90,gr,bl,11,.24);k.tub=g}
    const fern=(g,y,n,l)=>{for(let i=0;i<n;i++){const a=i*2.39996,r0=.03,h=.16+hash(i,2)*.14,q=l*(.75+hash(i,4)*.4),c=mix(gr[1],hex('#8fae55'),hash(i,6)*.6);let p=[Math.cos(a)*r0,y,Math.sin(a)*r0];for(let s=1;s<=4;s++){const t=s/4,e=[Math.cos(a)*(r0+q*t),y+h*Math.sin(t*2.2)-q*.55*t*t,Math.sin(a)*(r0+q*t)],w0=.055*Math.sin(((s-1)/4)*2.6+.45),w1=s===4?.004:.055*Math.sin(t*2.6+.45),sx=-Math.sin(a),sz=Math.cos(a);g.face([[p[0]-sx*w0,p[1]-.012,p[2]-sz*w0],[p[0]+sx*w0,p[1]-.012,p[2]+sz*w0],[e[0]+sx*w1,e[1]-.012,e[2]+sz*w1],[e[0]-sx*w1,e[1]-.012,e[2]-sz*w1]],c.map(v=>v*(.75+t*.35)),[0,1,0]);p=e}}};
    {const g=this.pot(G(),.3,.17,hex('#6f7f86'));fern(g,.3,30,.42);k.fern=g}
    {const g=G();g.box(.34,.03,.34,0,.72,0,br);for(const x of[-.14,.14])for(const z of[-.14,.14])g.box(.035,.72,.035,x,.36,z,br);g.at(0,.735,0);this.pot(g,.2,.12,hex('#d8d2c2'));g.home();fern(g,.94,24,.36);k.stand=g}
    // hangs from the porch beam: y=0 is the hook
    {const g=G();for(let i=0;i<3;i++){const a=i*2.094;g.at(Math.cos(a)*.08,-.21,Math.sin(a)*.08,Math.sin(a)*.36,0,-Math.cos(a)*-.36).box(.008,.44,.008,0,0,0,[.2,.2,.2]).home()}g.cyl(.09,.17,.15,0,-.48,0,'y',hex('#6d5a3c'),12);fern(g,-.4,34,.4);k.hang=g}
    // seats
    {const g=G();for(const x of[-.62,.62]){g.box(.06,.44,.06,x,.22,.2,W).box(.06,.9,.06,x,.45,-.22,W).box(.05,.05,.46,x,.62,0,W)}for(let i=0;i<4;i++)g.box(1.36,.03,.1,0,.455,-.17+i*.115,W);for(let i=0;i<3;i++)g.box(1.3,.085,.025,0,.58+i*.13,-.235,W);g.box(1.24,.07,.03,0,.38,.2,W);k.bench=g}
    {const g=G(),c=hex('#6f4c30');g.box(.5,.04,.46,0,.4,0,c);for(const x of[-.23,.23]){g.box(.04,.46,.04,x,.18,.19,c).box(.04,1.02,.04,x,.5,-.21,c).box(.05,.03,.46,x,.62,-.01,c).box(.03,.24,.03,x,.5,.19,c);for(let i=0;i<8;i++){const z=-.42+i*.105;g.box(.035,.03,.112,x,z*z*.32-.02,z+.03,c)}}for(let i=0;i<4;i++)g.box(.44,.055,.02,0,.52+i*.13,-.215,c);k.rock=g}
    {const g=G();g.cyl(.2,.24,.4,0,.2,0,'y',wk,12).cyl(.27,.27,.05,0,.42,0,'y',wk.map(v=>v*1.1),12);for(let i=0;i<9;i++){const a=Math.PI*(1+i/8);g.box(.045,.42,.03,Math.cos(a)*.26,.62,Math.sin(a)*.24,wk.map(v=>v*(i%2?.9:1.05)))}for(let i=0;i<8;i++){const a=Math.PI*(1+(i+.5)/8);g.at(Math.cos(a)*.26,.84,Math.sin(a)*.24,0,-a+Math.PI/2,0).box(.12,.05,.05,0,0,0,wk).home()}g.cyl(.22,.2,.05,0,.46,0,'y',hex('#8f4a44'),12);k.wick=g}
    {const g=G(),c=hex('#7a5a3c');g.cyl(.27,.27,.03,0,.6,0,'y',c,14).cyl(.03,.03,.58,0,.3,0,'y',c,7).cyl(.17,.12,.04,0,.02,0,'y',c,10);g.cyl(.075,.06,.2,.06,.715,-.05,'y',hex('#e9e6dc'),10).cyl(.045,.06,.05,.06,.83,-.05,'y',hex('#e9e6dc'),10).box(.02,.12,.06,.06,.73,-.14,hex('#e9e6dc'));for(const[x,z]of[[-.12,.05],[.02,.15]])g.cyl(.026,.032,.1,x,.665,z,'y',hex('#d9c36a'),8);g.box(.17,.025,.12,-.1,.627,-.13,hex('#5c3c38'));k.table=g}
    // small things
    {const g=G(),t=hex('#8f9699');for(const[x,z]of[[0,0],[.3,.06]])g.cyl(.12,.12,.34,x,.17,z,'y',t,12).cyl(.12,.07,.09,x,.385,z,'y',t,12).cyl(.075,.085,.07,x,.465,z,'y',t.map(v=>v*1.1),12);k.milk=g}
    {const g=G(),q=['#b8483f','#e8dfca','#48618a','#d9b35c','#e8dfca','#6f8a5e'].map(hex);for(let i=0;i<7;i++)for(let j=0;j<5;j++){const c=q[(i*2+j*3+(i*j%3))%6];g.box(.162,.15,.03,-.5+i*.165,.98-j*.15,.055,c);if(j<3)g.box(.162,.15,.03,-.5+i*.165,.98-j*.15,-.055,c)}g.box(1.16,.03,.14,0,1.06,0,q[1]);k.quilt=g}
    {const g=G(),o=hex('#c98a4a'),w2=hex('#f1ebe0');g.blob(.15,.6,0,.09,0,o.map(v=>v*.7),o).blob(.075,.9,.14,.1,.05,o.map(v=>v*.8),o);for(const z of[.02,.085])g.cone(.022,.045,.16,.155,z,o,o,4);g.blob(.03,.8,.2,.085,.06,w2,w2);for(let i=0;i<7;i++){const a=.6+i*.42;g.blob(.028,1,Math.cos(a)*.17-.01,.035,Math.sin(a)*.14,i>4?w2:o,i>4?w2:o)}k.cat=g}
    {const g=G(),d=hex('#8a5a36');g.blob(.2,.55,0,.11,0,d.map(v=>v*.7),d).blob(.17,.6,.22,.1,.01,d.map(v=>v*.7),d).blob(.1,.8,.42,.09,.05,d.map(v=>v*.75),d).blob(.055,.8,.51,.06,.08,hex('#4a3020'),hex('#6a4428'));for(const z of[-.03,.13])g.blob(.045,.5,.39,.13,z,hex('#50331f'),hex('#6a4428'));for(const x of[-.12,.28])g.box(.22,.05,.05,x,.03,.17,d);g.box(.26,.035,.035,-.27,.03,.06,d);k.dog=g}
    {const g=G(),c=hex('#a3855c');for(let j=0;j<3;j++){for(const e of[-1,1]){g.box(.5,.075,.02,0,.05+j*.1,e*.16,c.map(v=>v*(.9+j*.06))).box(.02,.075,.32,e*.24,.05+j*.1,0,c)}}g.box(.48,.02,.3,0,.03,0,c);for(let i=0;i<14;i++)g.blob(.055,1,-.18+(i%5)*.09,.27+(i%3)*.015,-.1+(i/5|0)*.1,hex(i%3?'#c06a30':'#b23b2c'),hex(i%3?'#e09a4a':'#d2573c'));k.crate=g}
    {const g=G(),c=hex('#b9c0c2');g.cyl(.3,.34,.24,0,.62,0,'y',c,16).cyl(.36,.36,.02,0,.74,0,'y',c,16,false);for(const x of[-.26,.26])for(const z of[-.16,.16])g.box(.05,.5,.05,x,.25,z,br);g.box(.6,.04,.4,0,.48,0,br);g.at(.1,.78,.1,-.35,0,0).box(.3,.5,.03,0,0,0,hex('#a98a58')).home();k.washtub=g}
    {const g=G();g.at(0,.62,0,.16,0,0).cyl(.013,.013,1.2,0,0,0,'y',hex('#c09a62'),6).cyl(.12,.05,.3,0,-.7,0,'y',hex('#c8a95c'),8).home();k.broom=g}
    {const g=G();g.box(.86,.012,.5,0,.012,0,hex('#7a4038')).box(.72,.014,.36,0,.013,0,hex('#a98a5c'));k.mat=g}
    // a vine up a porch post, two metres and a half
    {const g=G();for(let i=0;i<9;i++)L(g,Math.sin(i*2.1)*.07,.12+i*.29,Math.cos(i*1.7)*.07,.17+.05*hash(i,2),1.05,26,gr,i>2?bl:[],i>2?4:0,.34);k.vine=g}
    {const g=G();for(let i=0;i<11;i++)L(g,(i-5)*.3,-.02+Math.sin(i*1.9)*.06,.02,.17,.8,22,gr,bl,i%2?4:2,.34);k.vtop=g}
    // toys and things in the yard
    {const g=G(),r=hex('#a8332b');g.box(.42,.11,.8,0,.24,0,r);for(const z of[-.26,.26])for(const x of[-.24,.24]){g.cyl(.1,.1,.03,x,.1,z,'x',hex('#33302c'),12).cyl(.07,.07,.034,x,.1,z,'x',hex('#d8d0ba'),12)}g.at(0,.32,.62,-.7,0,0).box(.025,.025,.6,0,0,0,hex('#2c2a28')).home();k.coaster=g}
    {const g=G(),b2=hex('#8a7355');for(const x of[-1.35,1.35]){for(const e of[-1,1])g.at(x,1.3,e*.42,e*-.31,0,0).box(.1,2.75,.1,0,0,0,b2).home();g.box(.08,.08,1.1,x,.75,0,b2)}g.box(2.95,.12,.12,0,2.6,0,b2);k.frame=g}
    {const g=G(),t=hex('#d9cfae');g.box(1.5,.04,.7,0,.74,0,t);for(const x of[-.65,.65])for(const z of[-.27,.27])g.box(.05,.74,.05,x,.37,z,br);g.box(1.4,.42,.02,0,.5,.34,t);for(let i=0;i<4;i++)g.cyl(.03,.036,.11,-.5+i*.13,.815,.1,'y',hex('#e2c95c'),8);g.cyl(.1,.08,.26,.3,.89,0,'y',hex('#e9e6dc'),12).cyl(.02,.02,.1,.3,.89,.14,'y',hex('#e9e6dc'),6);for(let i=0;i<6;i++)g.blob(.04,1,.52+(i%3)*.08,.79,-.05+(i/3|0)*.09,ye[0],ye[0]);k.stall=g}
    return k},
  // the porch of each kind of house: floor height, beam height, wall and rail depth, the clear bays, post places, step sides
  plan(v){return v<3?(D=>({y:.2,top:v===2?2.4:2.4,wall:D/2+.42,rail:D/2+1.82,mid:D/2+1.12,bays:v===2?[-2.9,2.9,-1.45,1.45]:v?[-1.95,1.95]:[-1.75,1.75],half:v===2?.95:.72,posts:v===2?[-4.2,4.2]:v?[-2.9,2.9]:[-2.5,2.5],post:D/2+2.1,steps:[-1.02,1.02],step:D/2+2.95,out:D/2+2.35,span:v===2?8.4:v?5.8:5}))([9,8,11][v]):
    v<5?{y:.29,top:2.5,wall:5.45,rail:6.95,mid:6.2,bays:[3.75],half:.62,posts:[4.45],post:7.2,steps:[.45,2.8],step:7.75,out:7.5,span:0}:{y:.46,top:2.6,wall:6.0,rail:7.95,mid:7,bays:[-2.75,1.75],half:.95,posts:[],post:8.2,steps:[-1.75,.95],step:9.15,out:8.6,span:0}}};

Object.assign(Folk.prototype,{
  homeParts:SL.fn({homeParts(){const w=this.w,K=this.K,G=()=>new Skinless(),add=(n,g,cap)=>K[n]=new Crowd(w,'folk_'+n,g,cap),W=[.93,.91,.85];
    {const g=G();for(const x of[-.72,.72]){g.box(.05,.05,.52,x,-1.9,.02,W).box(.05,.5,.05,x,-1.62,-.2,W).box(.05,.24,.05,x,-1.78,.2,W).box(.05,.04,.44,x,-1.65,0,W);for(const z of[-.2,.2])g.box(.014,1.7,.014,x,-.82,z*(1),[.25,.25,.25])}for(let i=0;i<4;i++)g.box(1.46,.03,.1,0,-1.86,-.17+i*.115,W);for(let i=0;i<4;i++)g.box(1.4,.07,.022,0,-1.74+i*.1,-.22,W);add('glider',g,60)}
    {const g=G();for(const x of[-.23,.23])g.box(.018,1.95,.018,x,-.975,0,hex('#c2a977'));g.box(.52,.035,.2,0,-1.96,0,hex('#8f6a42'));add('seat',g,8)}
    {const g=G(),P=[],n=14;for(let i=0;i<=n;i++){const a=Math.PI*i/n;P.push([-Math.cos(a)*(.34+.12*Math.sin(a)),-Math.sin(a)*1.12,0,.011])}g.tube(P,P.map(()=>hex('#d8c79a')),5);add('rope',g,10)}
    {const g=G(),n=22;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;g.tube([[0,Math.cos(a)*.38,Math.sin(a)*.38,.014],[0,Math.cos(b)*.38,Math.sin(b)*.38,.014]],[hex('#a07a4c'),hex('#a07a4c')],5)}add('hoop',g,10)}
    {const g=G();g.blob(.065,1,0,0,0,hex('#8c3a30'),hex('#b85244'));add('ball',g,10)}
    {const g=G(),p=[.9,.88,.82];for(const e of[-1,1]){g.at(e*.16,0,0,0,e*.32,0).box(.32,.44,.006,0,0,0,p);for(let i=0;i<8;i++)for(const x of[-.08,.08])g.box(.13,.012,.012,x,.13-i*.042,0,[.5,.49,.47]);g.box(.29,.035,.012,0,.185,0,[.3,.29,.28]).home()}add('paper',g,30)}
    {const g=G(),c=hex('#8e979b');g.cyl(.1,.1,.22,0,-.42,.04,'y',c,12).cyl(.08,.09,.03,0,-.3,.04,'y',c,12);g.at(0,-.42,.26,1.05,0,0).cyl(.018,.028,.34,0,0,0,'y',c,7).cyl(.055,.03,.05,0,.18,0,'y',c,9).home();g.box(.02,.02,.2,0,-.33,.02,c);add('can',g,12)}
    this.home=new Map();this.homeM={...HOME.models(),...TRADE.models()};for(const n in this.homeM)K['h_'+n]=new Crowd(w,'home_'+n,this.homeM[n],{ger:420,ger2:300,tub:220,fern:200,hang:300,vine:90,...TRADE.caps}[n]||160);this.homeN=0;this.homeA=null}}.homeParts,function*(){const w=this.w,K=this.K,G=()=>new Skinless(),add=(n,g,cap)=>K[n]=new Crowd(w,'folk_'+n,g,cap),W=[.93,.91,.85];
    {const g=G();for(const x of[-.72,.72]){if(SL.due())yield;{g.box(.05,.05,.52,x,-1.9,.02,W).box(.05,.5,.05,x,-1.62,-.2,W).box(.05,.24,.05,x,-1.78,.2,W).box(.05,.04,.44,x,-1.65,0,W);for(const z of[-.2,.2]){if(SL.due())yield;g.box(.014,1.7,.014,x,-.82,z*(1),[.25,.25,.25])}}}for(let i=0;i<4;i++){if(SL.due())yield;g.box(1.46,.03,.1,0,-1.86,-.17+i*.115,W);}for(let i=0;i<4;i++){if(SL.due())yield;g.box(1.4,.07,.022,0,-1.74+i*.1,-.22,W);}add('glider',g,60)}
    {const g=G();for(const x of[-.23,.23]){if(SL.due())yield;g.box(.018,1.95,.018,x,-.975,0,hex('#c2a977'));}g.box(.52,.035,.2,0,-1.96,0,hex('#8f6a42'));add('seat',g,8)}
    {const g=G(),P=[],n=14;for(let i=0;i<=n;i++){if(SL.due())yield;{const a=Math.PI*i/n;P.push([-Math.cos(a)*(.34+.12*Math.sin(a)),-Math.sin(a)*1.12,0,.011])}}g.tube(P,P.map(()=>hex('#d8c79a')),5);add('rope',g,10)}
    {const g=G(),n=22;for(let i=0;i<n;i++){if(SL.due())yield;{const a=i/n*6.2832,b=(i+1)/n*6.2832;g.tube([[0,Math.cos(a)*.38,Math.sin(a)*.38,.014],[0,Math.cos(b)*.38,Math.sin(b)*.38,.014]],[hex('#a07a4c'),hex('#a07a4c')],5)}}add('hoop',g,10)}
    {const g=G();g.blob(.065,1,0,0,0,hex('#8c3a30'),hex('#b85244'));add('ball',g,10)}
    {const g=G(),p=[.9,.88,.82];for(const e of[-1,1]){if(SL.due())yield;{g.at(e*.16,0,0,0,e*.32,0).box(.32,.44,.006,0,0,0,p);for(let i=0;i<8;i++){if(SL.due())yield;for(const x of[-.08,.08]){if(SL.due())yield;g.box(.13,.012,.012,x,.13-i*.042,0,[.5,.49,.47]);}}g.box(.29,.035,.012,0,.185,0,[.3,.29,.28]).home()}}add('paper',g,30)}
    {const g=G(),c=hex('#8e979b');g.cyl(.1,.1,.22,0,-.42,.04,'y',c,12).cyl(.08,.09,.03,0,-.3,.04,'y',c,12);g.at(0,-.42,.26,1.05,0,0).cyl(.018,.028,.34,0,0,0,'y',c,7).cyl(.055,.03,.05,0,.18,0,'y',c,9).home();g.box(.02,.02,.2,0,-.33,.02,c);add('can',g,12)}
    this.home=new Map();this.homeM={...HOME.models(),...TRADE.models()};for(const n in this.homeM){if(SL.due())yield;K['h_'+n]=new Crowd(w,'home_'+n,this.homeM[n],{ger:420,ger2:300,tub:220,fern:200,hang:300,vine:90,...TRADE.caps}[n]||160);}this.homeN=0;this.homeA=null}),
  // still things are kept on a coarse grid; the ones near the camera are drawn, one call for each kind
  still(n,x,y,z,ry,s=1,c){const k=(x/60|0)*8192+(z/60|0);let L=this.home.get(k);if(!L)this.home.set(k,L=[]);L.push(['h_'+n,fr(x,y,z,ry,s),c]);this.homeN++},
  stillUpdate(cam){const K=this.K,a=this.homeA;if(!a||a.day!==SKY.day||Math.hypot(a.x-cam.x,a.z-cam.z)>14){this.homeA={x:cam.x,z:cam.z,day:SKY.day};const L=[];const R=215;for(let i=(cam.x-R)/60|0;i<=((cam.x+R)/60|0);i++)for(let j=(cam.z-R)/60|0;j<=((cam.z+R)/60|0);j++)for(const q of this.home.get(i*8192+j)||[]){const d=Math.hypot(q[1][9]-cam.x,q[1][11]-cam.z);if(d>R)continue;if(typeof q[0]!=='function')L.push([d,q]);else if(d<110){const m=q[0](SKY.day);if(m)L.push([d,[m[0],q[1],m[1]]])}}L.sort((p,q)=>p[0]-q[0]);const S={};for(const[,q]of L)(S[q[0]]??=[]).push(q);this.homeS=S;this.homeD=1}
    if(this.homeD){this.homeD=0;for(const n in this.homeM){const k='h_'+n,C=K[k];C.n=0;for(const q of this.homeS[k]||[])C.add(q[1],q[2]);C.flush()}}},
  porches:SL.fn({porches(){const w=this.w,R=this.R;let folk=0,dressed=0;const near=[];for(const h of w.town_.list||[]){const d=this.ndist(h.x,h.z);if(d<700)near.push([d,h])}near.sort((a,b)=>a[0]-b[0]);
    let sunk=0;for(const[d,h]of near){const P=HOME.plan(h.v);if([P.steps[0]-2,0,P.steps[1]+2].some(u=>[P.wall,P.out].some(o=>w.h(...h.at(u,o))>h.y+P.y-.01))){sunk++;h.sunk=1;continue}const r=rng((h.x*7+h.z*13)|0),at=(u,o)=>h.at(u,o),put=(n,u,o,y=0,a=0,s=1,c)=>{const q=at(u,o);this.still(n,q[0],h.y+P.y+y,q[1],h.ry+a,s,c)},pick=a=>a[r()*a.length|0],bare=r()<.13;dressed+=bare?0:1;
      // somebody is out on about two porches in five by the track, fewer further back
      let out=d<230&&folk<190&&r()<(d<100?.42:.26)?(r()<.38?2:1):0;const sit=(o,u,z,y,a=0,e={})=>{const q=at(u,z);folk++;return this.spawn({kind:r()<.52?'w':r()<.13?'c':'m',x:q[0],z:q[1],y:h.y+P.y+y,ry:h.ry+a,act:o,...e})};
      const B=r()<.5?P.bays:[...P.bays].reverse();let seats=0;
      B.forEach((u,i)=>{const s=Math.sign(u),k=r();if(bare&&!(out&&!seats)||i>1){if(r()<.3)put(pick(['fern','ger','stand']),u,P.wall,0,0);return}
        const paper=()=>r()<.3?{kind:'m',hold:'paper'}:{};
        if(P.half>.7&&k<.24){ // a porch swing on chains
          if(out>0){const two=out>1,q=at(u,P.mid),sd=r()*50;for(const e of two?[-.33,.33]:[0]){const p=sit('glide',u,P.mid,0,0,{su:e,lead:e<=0,sd,px:q[0],pz:q[1],top:P.top});p.ph=0}out=0}else{const q=at(u,P.mid);(this.idle??=[]).push([q[0],h.y+P.y+P.top,q[1],h.ry,r()*50])}}
        else if(k<.5){put('bench',u,P.wall);if(out>0){for(const e of out>1?[-.34,.34]:[(r()-.5)*.5])sit('sit',u+e,P.wall,.46,0,paper());out=0}else if(r()<.12)put('cat',u+.2,P.wall,.47,r()*6)}
        else if(k<.86){const m=r()<.5?'rock':'wick',t=P.half>.7&&r()<.55,q=t?.56:0;for(const e of t?[-q,q]:[0]){if(out>0&&m==='rock'){sit('rock',u+e,P.mid-.2,0,-e*.35,paper());out--}else if(out>0){put(m,u+e,P.mid-.35,0,-e*.4);sit('sit',u+e,P.mid-.35,.46,-e*.4,paper());out--}else put(m,u+e,P.mid-.3,0,-e*.4)}if(t)put('table',u,P.mid-.45,0,r()*6)}
        else if(out>0){sit('porch',u,P.mid,0,(r()-.5)*.6);out--}else put(pick(['washtub','crate','crate','milk']),u,P.wall,0,(r()-.5)*.3);seats++});
      if(out>0)sit('porch',P.steps[1]*.6,P.mid,0,(r()-.5)*.5);
      if(bare)continue;
      // flowers by the steps, along the rail and overhead
      const f=pick(['ger','ger','ger2','tub','fern']);if(r()<.55)for(const u of P.steps){const q=at(u,P.step),g=w.h(q[0],q[1]);if(Math.abs(g-h.y)<.8)this.still(f,q[0],g-.02,q[1],r()*6,.95+r()*.3)}
      if(r()<.5)for(const u of P.bays){if(r()<.3)continue;const n=1+(r()*3|0);for(let i=0;i<n;i++)put(r()<.7?f==='tub'?'ger':f:pick(['ger','ger2','fern']),u+(i-(n-1)/2)*.42,P.rail,0,r()*6,.8+r()*.3)}
      if(r()<.38)for(const u of h.v===2?[-2.1,0,2.1].map(q=>q*1.0).filter(q=>q):P.bays)put('hang',u,P.rail+.12,P.top,r()*6,.9);
      if(r()<.6)put('mat',h.v>4?-.4:h.v>2?1.6:0,P.wall-.02);if(r()<.18)put('milk',h.v>4?.55:h.v>2?2.55:.78,P.wall-.1,0,.3);if(r()<.14)put('broom',h.v>4?-1.35:h.v>2?.6:-.78,P.wall-.25,0,0);
      if(h.v<3&&r()<.13)put('quilt',P.bays[0],P.post-P.wall+P.wall,0,0);if(r()<.1)put('dog',(P.steps[0]+P.steps[1])/2+.2,P.rail-.35,0,r()*.8);
      if(h.v<3&&r()<.14){for(const u of P.posts)if(r()<.75)put('vine',u,P.post+.08,0,r()*6);if(r()<.6)for(let u=-P.span/2+1.7;u<P.span/2-1;u+=3.1)put('vtop',u,P.post+.12,P.top+.14)}
      // somebody seeing to the flowers
      if(d<140&&folk<205&&r()<.06){const u=P.steps[1]+.9,q=at(u,P.step+.35);if(this.room(q[0],q[1],.3,8)){folk++;this.spawn({kind:'w',x:q[0],z:q[1],y:w.h(q[0],q[1]),ry:h.ry+Math.PI-.6,act:'water',hold:'can'})}}}
    // wash day behind the house
    for(const t of w.things||[]){if(t[2]!==2.5||R()>.3||this.ndist(t[0],t[1])>200)continue;const h=near.find(q=>Math.hypot(q[1].x-t[0],q[1].z-t[1])<16)?.[1];if(!h)continue;const x=t[0]+Math.sin(h.ry)*.95+Math.cos(h.ry)*.4,z=t[1]+Math.cos(h.ry)*.95-Math.sin(h.ry)*.4;if(this.room(x,z,.3,8))this.spawn({kind:'w',x,z,y:w.h(x,z),ry:h.ry+Math.PI,act:'pegs'})}
    this.homeStat={dressed,sunk,folk,still:this.homeN}}}.porches,function*(){const w=this.w,R=this.R;let folk=0,dressed=0;const near=[];for(const h of w.town_.list||[]){if(SL.due())yield;{const d=this.ndist(h.x,h.z);if(d<700)near.push([d,h])}}near.sort((a,b)=>a[0]-b[0]);
    let sunk=0;for(const[d,h]of near){if(SL.due())yield;{const P=HOME.plan(h.v);if([P.steps[0]-2,0,P.steps[1]+2].some(u=>[P.wall,P.out].some(o=>w.h(...h.at(u,o))>h.y+P.y-.01))){sunk++;h.sunk=1;continue}const r=rng((h.x*7+h.z*13)|0),at=(u,o)=>h.at(u,o),put=(n,u,o,y=0,a=0,s=1,c)=>{const q=at(u,o);this.still(n,q[0],h.y+P.y+y,q[1],h.ry+a,s,c)},pick=a=>a[r()*a.length|0],bare=r()<.13;dressed+=bare?0:1;
      // somebody is out on about two porches in five by the track, fewer further back
      let out=d<230&&folk<190&&r()<(d<100?.42:.26)?(r()<.38?2:1):0;const sit=(o,u,z,y,a=0,e={})=>{const q=at(u,z);folk++;return this.spawn({kind:r()<.52?'w':r()<.13?'c':'m',x:q[0],z:q[1],y:h.y+P.y+y,ry:h.ry+a,act:o,...e})};
      const B=r()<.5?P.bays:[...P.bays].reverse();let seats=0;
      B.forEach((u,i)=>{const s=Math.sign(u),k=r();if(bare&&!(out&&!seats)||i>1){if(r()<.3)put(pick(['fern','ger','stand']),u,P.wall,0,0);return}
        const paper=()=>r()<.3?{kind:'m',hold:'paper'}:{};
        if(P.half>.7&&k<.24){ // a porch swing on chains
          if(out>0){const two=out>1,q=at(u,P.mid),sd=r()*50;for(const e of two?[-.33,.33]:[0]){const p=sit('glide',u,P.mid,0,0,{su:e,lead:e<=0,sd,px:q[0],pz:q[1],top:P.top});p.ph=0}out=0}else{const q=at(u,P.mid);(this.idle??=[]).push([q[0],h.y+P.y+P.top,q[1],h.ry,r()*50])}}
        else if(k<.5){put('bench',u,P.wall);if(out>0){for(const e of out>1?[-.34,.34]:[(r()-.5)*.5])sit('sit',u+e,P.wall,.46,0,paper());out=0}else if(r()<.12)put('cat',u+.2,P.wall,.47,r()*6)}
        else if(k<.86){const m=r()<.5?'rock':'wick',t=P.half>.7&&r()<.55,q=t?.56:0;for(const e of t?[-q,q]:[0]){if(out>0&&m==='rock'){sit('rock',u+e,P.mid-.2,0,-e*.35,paper());out--}else if(out>0){put(m,u+e,P.mid-.35,0,-e*.4);sit('sit',u+e,P.mid-.35,.46,-e*.4,paper());out--}else put(m,u+e,P.mid-.3,0,-e*.4)}if(t)put('table',u,P.mid-.45,0,r()*6)}
        else if(out>0){sit('porch',u,P.mid,0,(r()-.5)*.6);out--}else put(pick(['washtub','crate','crate','milk']),u,P.wall,0,(r()-.5)*.3);seats++});
      if(out>0)sit('porch',P.steps[1]*.6,P.mid,0,(r()-.5)*.5);
      if(bare)continue;
      // flowers by the steps, along the rail and overhead
      const f=pick(['ger','ger','ger2','tub','fern']);if(r()<.55)for(const u of P.steps){if(SL.due())yield;{const q=at(u,P.step),g=w.h(q[0],q[1]);if(Math.abs(g-h.y)<.8)this.still(f,q[0],g-.02,q[1],r()*6,.95+r()*.3)}}
      if(r()<.5)for(const u of P.bays){if(SL.due())yield;{if(r()<.3)continue;const n=1+(r()*3|0);for(let i=0;i<n;i++){if(SL.due())yield;put(r()<.7?f==='tub'?'ger':f:pick(['ger','ger2','fern']),u+(i-(n-1)/2)*.42,P.rail,0,r()*6,.8+r()*.3)}}}
      if(r()<.38)for(const u of h.v===2?[-2.1,0,2.1].map(q=>q*1.0).filter(q=>q):P.bays){if(SL.due())yield;put('hang',u,P.rail+.12,P.top,r()*6,.9);}
      if(r()<.6)put('mat',h.v>4?-.4:h.v>2?1.6:0,P.wall-.02);if(r()<.18)put('milk',h.v>4?.55:h.v>2?2.55:.78,P.wall-.1,0,.3);if(r()<.14)put('broom',h.v>4?-1.35:h.v>2?.6:-.78,P.wall-.25,0,0);
      if(h.v<3&&r()<.13)put('quilt',P.bays[0],P.post-P.wall+P.wall,0,0);if(r()<.1)put('dog',(P.steps[0]+P.steps[1])/2+.2,P.rail-.35,0,r()*.8);
      if(h.v<3&&r()<.14){for(const u of P.posts){if(SL.due())yield;if(r()<.75)put('vine',u,P.post+.08,0,r()*6);}if(r()<.6)for(let u=-P.span/2+1.7;u<P.span/2-1;u+=3.1){if(SL.due())yield;put('vtop',u,P.post+.12,P.top+.14)}}
      // somebody seeing to the flowers
      if(d<140&&folk<205&&r()<.06){const u=P.steps[1]+.9,q=at(u,P.step+.35);if(this.room(q[0],q[1],.3,8)){folk++;if(SL.due())yield;this.spawn({kind:'w',x:q[0],z:q[1],y:w.h(q[0],q[1]),ry:h.ry+Math.PI-.6,act:'water',hold:'can'})}}}}
    // wash day behind the house
    for(const t of w.things||[]){if(SL.due())yield;{if(t[2]!==2.5||R()>.3||this.ndist(t[0],t[1])>200)continue;const h=near.find(q=>Math.hypot(q[1].x-t[0],q[1].z-t[1])<16)?.[1];if(!h)continue;const x=t[0]+Math.sin(h.ry)*.95+Math.cos(h.ry)*.4,z=t[1]+Math.cos(h.ry)*.95-Math.sin(h.ry)*.4;if(this.room(x,z,.3,8))this.spawn({kind:'w',x,z,y:w.h(x,z),ry:h.ry+Math.PI,act:'pegs'})}}
    this.homeStat={dressed,sunk,folk,still:this.homeN}}),
  // children at play in some of the front and side yards
  kids:SL.fn({kids(){const w=this.w,R=this.R,G=w.town_.gates||[],TH=w.things||[],C={};let n=0,last=[];const L=(w.town_.list||[]).map(h=>[this.ndist(h.x,h.z),h]).filter(q=>q[0]<170).sort((a,b)=>a[0]-b[0]);
    const clear=(c,r)=>this.w.s2(w.rd,c[0],c[1])>r+1.6&&[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]].every(e=>this.room(c[0]+e[0]*r,c[1]+e[1]*r,.6,9))&&!w.clearings(c[0],c[1]).some(t=>Math.hypot(t[0]-c[0],t[1]-c[1])<2)&&!w.life.open(c[0],c[1])&&!G.some(g=>Math.hypot(g[0]-c[0],g[1]-c[1])<r+.6)&&!TH.some(t=>Math.hypot(t[0]-c[0],t[1]-c[1])<t[2]+r)&&!last.some(q=>Math.hypot(q[0]-c[0],q[1]-c[1])<q[2]+r+1.5);
    for(const[d,h]of L){if(n>=30||R()>.4)continue;const P=HOME.plan(h.v),q=R(),game=q<.2?'tag':q<.36?'hoop':q<.55?'skip':q<.74?'catch':q<.9?'swing':'stall',r={tag:3.2,hoop:3.4,skip:1.5,catch:3.2,swing:1.9,stall:1.7}[game];
      for(const[u,o]of game==='stall'?[[3.4,P.step+1.6],[-3.4,P.step+1.6]]:[[-3.6,P.step+r+.4],[3.6,P.step+r+.4],[-8.5-r*.5,3],[8.5+r*.5,3],[-9-r*.4,-6],[9+r*.4,-6],[-14,2],[14,2],[0,17]]){const c=h.at(u,o);if(!clear(c,r))continue;const ry=h.ry+(u<0?1:-1)*(Math.abs(u)>7?Math.PI/2*(R()<.5?1:-1):0),cs=Math.cos(ry),sn=Math.sin(ry),pt=(a,b)=>[c[0]+a*cs+b*sn,c[1]-a*sn+b*cs],kid=(a,b,t,e)=>{const p=pt(a,b);return this.spawn({kind:'c',x:p[0],z:p[1],y:w.h(p[0],p[1]),ry:ry+t,cx:c[0],cz:c[1],wave:true,...e})};
        if(game==='tag'){const m=2+(R()<.5);for(let i=0;i<m;i++)kid(0,0,0,{act:'chase',a0:i*1.15})}
        else if(game==='hoop')kid(0,0,0,{act:'chase',a0:0,cr:2.9,toy:'hoop',girl:false});
        else if(game==='skip'){kid(0,0,0,{act:'skip',girl:R()<.8});if(R()<.6)kid(1.25,-.5,-.9,{act:'stand'})}
        else if(game==='catch'){const s=R()*50;kid(0,-2.5,0,{act:'catch',lead:1,sd:s,girl:false});kid(0,2.5,Math.PI,{act:'catch',sd:s,girl:R()<.4})}
        else if(game==='swing'){const y=Math.min(w.h(...pt(-1.35,0)),w.h(...pt(1.35,0)));if(Math.abs(w.h(...pt(-1.35,0))-w.h(...pt(1.35,0)))>.35)continue;this.still('frame',c[0],y,c[1],ry);kid(0,0,0,{act:'swing',y:y+2.56});if(R()<.5)kid(1.9,.9,-1.6,{act:'stand'})}
        else{this.still('stall',c[0],w.h(...c),c[1],ry);kid(-.25,-.65,0,{act:'stand'});if(R()<.7)kid(.45,-.6,.1,{act:'stand',girl:true})}
        if(R()<.3){const p=pt(r*.9,-r*.9);if(this.room(p[0],p[1],.4,8))this.still('coaster',p[0],w.h(...p),p[1],R()*6)}
        C[game]=(C[game]||0)+1;last.push([...c,r]);n++;break}}this.homeStat.games=C}}.kids,function*(){const w=this.w,R=this.R,G=w.town_.gates||[],TH=w.things||[],C={};let n=0,last=[];const L=(w.town_.list||[]).map(h=>[this.ndist(h.x,h.z),h]).filter(q=>q[0]<170).sort((a,b)=>a[0]-b[0]);
    const clear=(c,r)=>this.w.s2(w.rd,c[0],c[1])>r+1.6&&[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]].every(e=>this.room(c[0]+e[0]*r,c[1]+e[1]*r,.6,9))&&!w.clearings(c[0],c[1]).some(t=>Math.hypot(t[0]-c[0],t[1]-c[1])<2)&&!w.life.open(c[0],c[1])&&!G.some(g=>Math.hypot(g[0]-c[0],g[1]-c[1])<r+.6)&&!TH.some(t=>Math.hypot(t[0]-c[0],t[1]-c[1])<t[2]+r)&&!last.some(q=>Math.hypot(q[0]-c[0],q[1]-c[1])<q[2]+r+1.5);
    for(const[d,h]of L){if(SL.due())yield;{if(n>=30||R()>.4)continue;const P=HOME.plan(h.v),q=R(),game=q<.2?'tag':q<.36?'hoop':q<.55?'skip':q<.74?'catch':q<.9?'swing':'stall',r={tag:3.2,hoop:3.4,skip:1.5,catch:3.2,swing:1.9,stall:1.7}[game];
      for(const[u,o]of game==='stall'?[[3.4,P.step+1.6],[-3.4,P.step+1.6]]:[[-3.6,P.step+r+.4],[3.6,P.step+r+.4],[-8.5-r*.5,3],[8.5+r*.5,3],[-9-r*.4,-6],[9+r*.4,-6],[-14,2],[14,2],[0,17]]){if(SL.due())yield;{const c=h.at(u,o);if(!clear(c,r))continue;const ry=h.ry+(u<0?1:-1)*(Math.abs(u)>7?Math.PI/2*(R()<.5?1:-1):0),cs=Math.cos(ry),sn=Math.sin(ry),pt=(a,b)=>[c[0]+a*cs+b*sn,c[1]-a*sn+b*cs],kid=(a,b,t,e)=>{const p=pt(a,b);return this.spawn({kind:'c',x:p[0],z:p[1],y:w.h(p[0],p[1]),ry:ry+t,cx:c[0],cz:c[1],wave:true,...e})};
        if(game==='tag'){const m=2+(R()<.5);for(let i=0;i<m;i++){if(SL.due())yield;kid(0,0,0,{act:'chase',a0:i*1.15})}}
        else if(game==='hoop')kid(0,0,0,{act:'chase',a0:0,cr:2.9,toy:'hoop',girl:false});
        else if(game==='skip'){kid(0,0,0,{act:'skip',girl:R()<.8});if(R()<.6)kid(1.25,-.5,-.9,{act:'stand'})}
        else if(game==='catch'){const s=R()*50;kid(0,-2.5,0,{act:'catch',lead:1,sd:s,girl:false});kid(0,2.5,Math.PI,{act:'catch',sd:s,girl:R()<.4})}
        else if(game==='swing'){const y=Math.min(w.h(...pt(-1.35,0)),w.h(...pt(1.35,0)));if(Math.abs(w.h(...pt(-1.35,0))-w.h(...pt(1.35,0)))>.35)continue;if(SL.due())yield;this.still('frame',c[0],y,c[1],ry);kid(0,0,0,{act:'swing',y:y+2.56});if(R()<.5)kid(1.9,.9,-1.6,{act:'stand'})}
        else{if(SL.due())yield;this.still('stall',c[0],w.h(...c),c[1],ry);kid(-.25,-.65,0,{act:'stand'});if(R()<.7)kid(.45,-.6,.1,{act:'stand',girl:true})}
        if(R()<.3){const p=pt(r*.9,-r*.9);if(this.room(p[0],p[1],.4,8))this.still('coaster',p[0],w.h(...p),p[1],R()*6)}
        C[game]=(C[game]||0)+1;last.push([...c,r]);n++;break}}}}this.homeStat.games=C}),
  // the moves that go with all this, before the figure is drawn; gives back the frame of the hips
  homePose(p,t){const K=this.K,s=Math.sin(p.ry),c=Math.cos(p.ry);
    if(p.act==='glide'){const a=Math.sin(t*1.55+p.sd)*.1,B=limb(fr(p.px,p.y+p.top,p.pz,p.ry),0,0,0,a);if(p.lead)K.glider.add(B);return limb(B,p.su,-1.86+.09,-.02,-a*.6).map((q,i)=>i<9?q*p.sc:q)}
    if(p.act==='swing'){const a=Math.sin(t*2.05+p.seed)*.52,B=limb(fr(p.x,p.y,p.z,p.ry),0,0,0,a);p.swing=a;K.seat.add(B);return limb(B,0,-1.9,0,0).map((q,i)=>i<9?q*p.sc:q)}
    return null},
  toys(p,t,F,B){const K=this.K;if(p.act==='skip'){const r=(t*1.35+p.seed)%1*6.2832;K.rope.add(limb(F,0,.1/p.sc,.12,-r+Math.PI))}
    if(p.toy==='hoop'){const x=p.x+Math.sin(p.ry)*.95,z=p.z+Math.cos(p.ry)*.95;K.hoop.add(limb(fr(x,this.w.h(x,z)+.39,z,p.ry-.08),0,0,0,-p.a0*7.6))}
    if(p.act==='catch'&&p.lead){const u=(t*.62+p.sd)%2,k=u<1?u:2-u,f=Math.min(1,Math.max(0,((u%1)-.12)/.76)),g=u<1?f:1-f,d=4.4,x=p.home[0]+Math.sin(p.home[3])*(.3+g*d),z=p.home[2]+Math.cos(p.home[3])*(.3+g*d);K.ball.add(fr(x,p.y+.95+Math.sin(f*Math.PI)*1.15,z,0))}},
  idlers(cam,t){for(const q of this.idle||[]){if((q[0]-cam.x)**2+(q[2]-cam.z)**2>200*200)continue;this.K.glider.add(limb(fr(q[0],q[1],q[2],q[3]),0,0,0,Math.sin(t*1.1+q[4])*.018))}}
});
