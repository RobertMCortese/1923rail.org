// Trees and plants. Foliage is painted in code, each kind of tree is modelled from its own habit,
// and plants.png (from California's vegetation map) decides what grows where.
'use strict';
const KIND={redwood:0,fir:1,oak:2,bay:3,madrone:4,tanoak:5,black:6,maple:7,buckeye:8,alder:9,shrub:10,fruit:11,euc:12,willow:13,cypress:14};
// what grows together in each mapped plant type: [kind, share]
const MIX=[
  [['oak',.55],['black',.2],['shrub',.25]],                                                        // grass
  [['shrub',.93],['oak',.03],['madrone',.02],['bay',.02]],                                         // chaparral
  [['redwood',.7],['tanoak',.14],['fir',.07],['bay',.04],['madrone',.03],['maple',.02]],           // redwood
  [['fir',.5],['tanoak',.24],['madrone',.11],['redwood',.07],['oak',.04],['bay',.04]],             // Douglas-fir and tanoak
  [['bay',.6],['oak',.17],['maple',.05],['madrone',.07],['buckeye',.06],['fir',.02],['tanoak',.03]],// bay
  [['oak',.6],['madrone',.14],['bay',.12],['black',.06],['buckeye',.08]],                          // coast live oak
  [['oak',.66],['madrone',.16],['bay',.12],['tanoak',.06]],                                        // canyon oak
  [['madrone',.66],['oak',.12],['tanoak',.12],['fir',.05],['bay',.05]],                            // madrone
  [['maple',.42],['alder',.28],['bay',.18],['buckeye',.06],['oak',.06]],                           // maple and creekside
  [['black',.68],['oak',.2],['madrone',.12]],                                                      // black oak
  [['tanoak',.66],['redwood',.12],['madrone',.12],['fir',.1]],                                     // tanoak
  [['buckeye',.66],['oak',.2],['bay',.14]],                                                       // buckeye
  [['black',.6],['oak',.4]],                                                                       // farmland: a few old valley oaks
  [['willow',.45],['shrub',.55]],                                                                  // tule marsh
  [['willow',.36],['maple',.3],['alder',.12],['oak',.14],['shrub',.08]],                           // valley streams
  [['black',.7],['oak',.3]],                                                                       // oak savanna
  [['fruit',.34],['maple',.24],['oak',.14],['euc',.12],['cypress',.16]],                           // town gardens and streets
  [['shrub',.88],['cypress',.05],['oak',.07]],                                                     // coast scrub
  [['euc',1]]];                                                                                    // eucalyptus                                                       // buckeye
const SHADY=[0,0,1,1,1,0,0,1,1,0,1,0,0,0,0,0,0,0,0]; // plant types whose floor is in deep shade
// Where old records put logging within about ten years of 1923: [east, north (metres from Los Gatos' grid), reach, last year cut, share bare, what]. Centres are
// read from descriptions, so good to about a kilometre; the outline of each clearing is a guess. Sources: notes/logging1923.md
const LOGGED={P:[
  [3630,1260,1300,1914,.3,'Hihn mill at Laurel'],[-13345,11631,900,1923,.75,'Santa Cruz Lumber Company, Waterman Gap'],
  [-17115,-4156,1500,1920,.6,'San Vicente Lumber, Little Creek'],[-16247,-1708,1500,1922,.75,'San Vicente Lumber camp 6, Big Creek'],[-14446,-4355,1500,1915,.4,'San Vicente Lumber camps 3 and 4'],[-13986,-6126,1400,1918,.5,'San Vicente Lumber camp 5'],
  [9589,-6884,1200,1921,.65,"Hoffman's camp, Big Tree Gulch"],[10011,-4992,1000,1918,.5,'Bridge Creek headwaters'],[7795,-5573,1300,1917,.45,'Molino Timber, Hinckley Gulch']],
  // patches of clear ground, dense near the camp and scattered toward the edge: [share of trees gone, years since]
  at(X,Z){let b=null;for(const p of this.P){const d=Math.hypot(X-p[0],Z-p[1])/p[2];if(d>1.25)continue;const n=noise(X/210+5,Z/210+11)*.72+noise(X/60+2,Z/60+7)*.28,want=p[4]*clamp((1.25-d)*1.6,0,1),k=clamp((n-.5+(want-.5)*.55)*12+.5,0,1)*.93;if(k>.02&&(!b||k>b[0]))b=[k,1923-p[3]]}return b}};
const CELL=512,ATLAS=2048,WIDE=4096;
// The trees that change through the year. The right half of the sheet holds their other looks: each entry gives the squares
// for spring, summer, fall and winter (8 across, 4 down). When each tree goes from one look to the next is in YEAR.leaf.
const TURN={cell:[6,7,8,9,15],looks:[[4,10,5,6],[7,11,12,13],[16,14,15,15],[20,17,21,22],[23,27,28,29]],apples:30,of:{black:0,maple:1,buckeye:2,alder:3,willow:3,fruit:4}};

function paintLeaves(scene){ // one sheet of foliage pictures: 4 x 4 of the plants themselves, and beside them the looks of the trees that change
  const t=new BABYLON.DynamicTexture('leaves',{width:WIDE,height:ATLAS},scene,true),x=t.getContext();x.clearRect(0,0,WIDE,ATLAS);
  const col=(h,s,l)=>`hsl(${h},${s}%,${l}%)`;
  let R=rng(91);const put=(n,seed,f)=>{R=rng(91+seed*17);x.save();x.beginPath();x.rect((n%8)*CELL,(n/8|0)*CELL,CELL,CELL);x.clip();x.translate((n%8)*CELL,(n/8|0)*CELL);f();x.restore()},at=(i,f)=>put((i/4|0)*8+i%4,i,f),used=[];
  const turns=(i,...F)=>{const L=TURN.looks[TURN.cell.indexOf(i)];F.forEach((f,k)=>{if(L.indexOf(L[k])===k){put(L[k],i,f);if(L[k]%8>3)used.push(L[k])}})};
  // conifer spray: stem runs left (trunk) to right (tip)
  const spray=(hue,sat,l0,l1,bushy)=>{for(let layer=0;layer<3;layer++){const n=30;
    for(let i=0;i<n;i++){const t=i/n,X=14+t*470+R()*8,side=i%2?1:-1,len=(1-Math.pow(t,1.6))*205*(.72+R()*.4)+22,a=side*(.95-t*.35+(R()-.5)*.25),L=l0+(l1-l0)*(layer/2*.7+R()*.3);
      const ex=X+Math.cos(a)*len*.75,ey=256+Math.sin(a)*len+(bushy?0:len*.1);x.strokeStyle=col(24,30,18);x.lineWidth=2.4;x.beginPath();x.moveTo(X,256);x.lineTo(ex,ey);x.stroke();
      const m=Math.ceil(len/4.6);for(let k=0;k<m;k++){const q=k/m,px=X+(ex-X)*q,py=256+(ey-256)*q,w=(bushy?17:15)*(1-q*.55)*(.8+R()*.4);x.strokeStyle=col(hue+(R()-.5)*14,sat,L+(R()-.5)*7);x.lineWidth=bushy?2.8:3.4;
        for(const s of[-1,1]){const b=a+s*(bushy?.8+R()*.5:1.05);x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(b)*w,py+Math.sin(b)*w);x.stroke()}}}}
    x.strokeStyle=col(22,30,20);x.lineWidth=6;x.beginPath();x.moveTo(0,256);x.lineTo(440,256);x.stroke()};
  // broadleaf cluster
  const leafShape={
    oval:(w,h)=>{x.beginPath();x.ellipse(0,-h/2,w/2,h/2,0,0,7);x.fill()},
    lance:(w,h)=>{x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(w*.75,-h*.45,0,-h);x.quadraticCurveTo(-w*.75,-h*.45,0,0);x.fill()},
    lobed:(w,h)=>{x.beginPath();x.moveTo(0,0);for(const[a,b]of[[.25,.12],[.2,.25],[.52,.36],[.24,.5],[.5,.68],[.2,.78],[0,1]])x.lineTo(a*w,-b*h);for(const[a,b]of[[.2,.78],[.5,.68],[.24,.5],[.52,.36],[.2,.25],[.25,.12]])x.lineTo(-a*w,-b*h);x.fill()},
    palm:(w,h)=>{x.beginPath();x.moveTo(0,0);for(const[a,b]of[[.5,.05],[.32,.25],[.62,.5],[.3,.52],[.22,.72],[0,1]])x.lineTo(a*w,-b*h);for(const[a,b]of[[.22,.72],[.3,.52],[.62,.5],[.32,.25],[.5,.05]])x.lineTo(-a*w,-b*h);x.fill()},
    five:(w,h)=>{for(let i=-2;i<=2;i++){x.save();x.rotate(i*.55);x.beginPath();x.ellipse(0,-h*.55,w*.13,h*.45,0,0,7);x.fill();x.restore()}}};
  const clump=(shape,n,w,h,hue,sat,l0,l1,extra)=>{for(let i=0;i<9;i++){const a=R()*6.28,r=150+R()*60;x.strokeStyle=col(26,24,24);x.lineWidth=5-i*.3;x.beginPath();x.moveTo(256,256);x.quadraticCurveTo(256+Math.cos(a+.3)*r*.5,256+Math.sin(a+.3)*r*.5,256+Math.cos(a)*r,256+Math.sin(a)*r);x.stroke()}
    for(let i=0;i<n;i++){const t=i/n,a=R()*6.283,r=Math.sqrt(R())*205*(.8+.2*Math.sin(a*5+1)),X=256+Math.cos(a)*r,Y=256+Math.sin(a)*r*.95;x.save();x.translate(X,Y);x.rotate(a+Math.PI/2+(R()-.5)*2.2);const s=.75+R()*.5;x.scale(s*(.55+R()*.45),s);
      const L=l0+(l1-l0)*(t*.65+R()*.35);x.fillStyle=col(hue+(R()-.5)*16,sat+(R()-.5)*12,L);leafShape[shape](w,h);if(shape!=='five'){x.strokeStyle=col(hue,sat*.7,L+11);x.lineWidth=1.3;x.beginPath();x.moveTo(0,0);x.lineTo(0,-h*.9);x.stroke()}x.restore();
      if(extra&&i>n*.55&&R()<extra[0]){x.save();x.translate(X,Y);extra[1]();x.restore()}}};
  // the same spray with no leaves on it: twigs forking three times
  const bare=(n=11,l0=30,l1=46,s0=11)=>{const fork=(X,Y,a,len,w,k)=>{let px=X,py=Y;for(let i=0;i<4;i++){a+=(R()-.5)*.34;const nx=px+Math.cos(a)*len/4,ny=py+Math.sin(a)*len/4;x.strokeStyle=col(26+R()*8,s0+R()*6,l0+(l1-l0)*R());x.lineWidth=w*(1-i*.1);x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny;if(k&&i)fork(px,py,a+(R()<.5?-1:1)*(.4+R()*.55),len*(.5+R()*.25),w*.72,k-1)}};x.lineCap='round';for(let i=0;i<n;i++)fork(256,256,i/n*6.283+R()*.4,185+R()*50,12,3)};
  // winter: a few fine twigs with sky between them
  const twigs=(l0,l1,s0,n=4)=>{const fork=(X,Y,a,len,w,k)=>{let px=X,py=Y;for(let i=0;i<5;i++){a+=(R()-.5)*.3;const nx=px+Math.cos(a)*len/5,ny=py+Math.sin(a)*len/5;x.strokeStyle=col(26+R()*8,s0+R()*6,l0+(l1-l0)*R());x.lineWidth=w*(1-i*.09);x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny;if(k&&(i===1||i===3))fork(px,py,a+(i===1?-1:1)*(.45+R()*.4),len*(.48+R()*.2),Math.max(4.6,w*.68),k-1)}};x.lineCap='round';const o=R()*6.28;for(let i=0;i<n;i++)fork(256,256,o+i/n*6.283+(R()-.5)*.6,195+R()*40,9.5,2)};
  const flowers=(n,r,pal)=>{for(let i=0;i<n;i++){const a=R()*6.283,q=Math.sqrt(R())*215,X=256+Math.cos(a)*q,Y=256+Math.sin(a)*q,s=r*(.75+R()*.5),o=R()*6.28;x.fillStyle=pal[R()*pal.length|0];for(let k=0;k<5;k++){x.beginPath();x.ellipse(X+Math.cos(o+k*1.257)*s*.62,Y+Math.sin(o+k*1.257)*s*.62,s*.55,s*.45,o+k*1.257,0,7);x.fill()}x.fillStyle=col(345,45,62);x.beginPath();x.arc(X,Y,s*.2,0,7);x.fill()}};
  const fruits=(n,r,f)=>{for(let i=0;i<n;i++){const a=R()*6.283,q=Math.sqrt(R())*195,X=256+Math.cos(a)*q,Y=256+Math.sin(a)*q,s=r*(.85+R()*.3);x.fillStyle=f();x.beginPath();x.arc(X,Y,s,0,7);x.fill();x.fillStyle='rgba(255,240,225,.3)';x.beginPath();x.arc(X-s*.3,Y-s*.35,s*.35,0,7);x.fill()}};
  at(0,()=>spray(128,34,13,31,false));at(1,()=>spray(98,32,14,33,true));
  at(2,()=>clump('oval',620,20,30,86,26,13,33));                       // coast live oak
  at(3,()=>clump('lance',560,19,54,84,30,15,36));                      // bay laurel
  at(4,()=>clump('oval',300,31,58,88,29,19,42));                       // madrone
  at(5,()=>clump('lance',480,27,54,94,18,17,37));                      // tanoak
  turns(6,()=>{bare(7);clump('lobed',190,38,52,76,42,28,48)},()=>clump('lobed',260,48,66,88,33,18,38),()=>{bare(7);clump('lobed',215,46,64,34,60,28,50)},()=>twigs(30,44,10));  // black oak
  turns(7,()=>{bare(7);clump('palm',130,66,62,78,48,30,52)},()=>clump('palm',170,82,78,84,36,20,41),()=>{bare(6);clump('palm',140,80,76,42,68,30,48)},()=>twigs(36,54,8));  // big-leaf maple
  turns(8,()=>clump('five',210,70,64,90,32,20,38,[.13,()=>{for(let i=0;i<34;i++){x.fillStyle=col(40+R()*12,50,84+R()*10);x.beginPath();x.arc((R()-.5)*15*(1-i/40),-i*2.1,3.6,0,7);x.fill()}}]),()=>{bare(6,44,60,6);clump('five',110,60,60,32,42,24,42)},()=>twigs(48,66,6),()=>twigs(48,66,6));  // buckeye: brown in late summer, bare by fall
  turns(9,()=>{bare(6);clump('oval',330,24,34,84,40,30,52)},()=>clump('oval',420,27,37,98,26,19,38),()=>{bare(7);clump('oval',250,26,36,48,50,25,43)},()=>twigs(38,56,9));  // alder, willow and vines
  at(10,()=>clump('oval',900,10,16,80,24,18,41));                      // chaparral
  at(11,()=>{for(let i=0;i<15;i++){const a=-Math.PI/2+(i-7)*.2+(R()-.5)*.12,len=250+R()*150;let px=256,py=480;for(let k=0;k<44;k++){const q=k/44,b=a+(i-7)*.065*q*2.2,nx=px+Math.cos(b)*len/44,ny=py+Math.sin(b)*len/44;const w=26*Math.sin(Math.PI*Math.min(1,q*.86+.14));x.strokeStyle=col(104+R()*10,40,19+R()*17);x.lineWidth=4.4;for(const s of[-1,1]){x.beginPath();x.moveTo(nx,ny);x.lineTo(nx+Math.cos(b+s*1.35)*w,ny+Math.sin(b+s*1.35)*w);x.stroke()}px=nx;py=ny}}}); // sword fern
  at(14,()=>clump('lance',330,15,78,104,16,22,44));                    // eucalyptus, long hanging leaves
  turns(15,()=>{bare(8,26,40);clump('oval',60,14,24,88,42,34,50);flowers(270,15,['#e4c4c9','#d9bfc2','#ead3d3']);flowers(300,12,['#fff6f4','#fdeaee','#f9dbe2','#ffffff','#f6ccd8'])},()=>clump('oval',520,20,34,92,34,18,40,[.16,()=>{x.fillStyle=col(R()<.5?330:20,38,30+R()*16);x.beginPath();x.ellipse(0,0,6.5,8,0,0,7);x.fill()}]),()=>{bare(8,26,38);clump('oval',330,20,33,44,58,30,52);},()=>twigs(26,40,10,5));  // fruit trees
  put(TURN.apples,15,()=>{bare(8,26,38);clump('oval',330,20,33,44,58,30,52);fruits(26,14,()=>col(R()<.6?6+R()*10:62+R()*14,62,34+R()*16))});used.push(TURN.apples); // where apples are grown
  // bark, tinted by each trunk's own colour
  at(12,()=>{x.fillStyle='#b9b9b9';x.fillRect(0,0,CELL,CELL);for(let i=0;i<900;i++){const X=R()*CELL,Y=R()*CELL,l=40+R()*130,v=R()<.55?70+R()*60:190+R()*60;x.strokeStyle=`rgba(${v},${v},${v},.5)`;x.lineWidth=1.5+R()*4;for(const o of[-CELL,0,CELL]){x.beginPath();x.moveTo(X,Y+o);x.quadraticCurveTo(X+(R()-.5)*14,Y+l/2+o,X+(R()-.5)*8,Y+l+o);x.stroke()}}});
  at(13,()=>{x.fillStyle='#d9d9d9';x.fillRect(0,0,CELL,CELL);for(let i=0;i<150;i++){const X=R()*CELL,Y=R()*CELL,v=R()<.5?170:245;x.fillStyle=`rgba(${v},${v},${v},.35)`;x.beginPath();x.ellipse(X,Y,8+R()*30,14+R()*50,R()-.5,0,7);x.fill()}});
  // spread leaf colour into the clear areas so distant edges stay green
  const q_=MEM.lite?2:1,CW=WIDE/q_,CH=ATLAS/q_,CE=CELL/q_;let from=x;if(q_>1){const c=document.createElement('canvas');c.width=CW;c.height=CH;from=c.getContext('2d',{willReadFrequently:true});from.imageSmoothingQuality='high';from.drawImage(x.canvas,0,0,CW,CH)}
  const im=from.getImageData(0,0,CW,CH),d=im.data;if(q_>1)from.canvas.width=from.canvas.height=0;for(const i of[0,1,2,3,8,9,10,11,16,17,18,19,26,27,...used]){const X0=(i%8)*CE,Y0=(i/8|0)*CE;let r=0,g=0,b=0,n=0;for(let y=0;y<CE;y+=3)for(let q=0;q<CE;q+=3){const k=((Y0+y)*CW+X0+q)*4;if(d[k+3]>200){r+=d[k];g+=d[k+1];b+=d[k+2];n++}}r/=n;g/=n;b/=n;
    for(let y=0;y<CE;y++)for(let q=0;q<CE;q++){const k=((Y0+y)*CW+X0+q)*4;if(d[k+3]<40){d[k]=r;d[k+1]=g;d[k+2]=b;d[k+3]=2}}}
  t.dispose();
  const raw=BABYLON.RawTexture.CreateRGBATexture(new Uint8Array(d.buffer),CW,CH,scene,true,false,BABYLON.Texture.TRILINEAR_SAMPLINGMODE);raw.hasAlpha=true;raw.anisotropicFilteringLevel=4;raw.wrapU=raw.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;return raw}

paintLeaves.make=sc=>World.leaves??=paintLeaves(sc);

class Tree{ // builds one tree: textured trunk pieces and leaf cards
  constructor(seed){this.R=rng(seed);this.p=[];this.n=[];this.c=[];this.u=[];this.i=[];this.top=0;this.wide=0;this.parts=[]}
  v(p,n,c,u){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(c[0],c[1],c[2],c[3]??1);this.u.push(u[0],u[1]);this.top=Math.max(this.top,p[1]);this.wide=Math.max(this.wide,Math.hypot(p[0],p[2]));return this.p.length/3-1}
  uv(cell,a,b){const e=.004;return[((cell%4)+e+a*(1-2*e))/4,((cell/4|0)+e+b*(1-2*e))/4]}
  limb(pts,cols,seg,cell,flute=0){let pr=null;this.parts.push({r:pts[0][3],i:this.i.length});for(let k=0;k<pts.length;k++){const a=pts[Math.max(0,k-1)],b=pts[Math.min(pts.length-1,k+1)];let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const l=Math.hypot(...d)||1;d=d.map(q=>q/l);
      const h=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let s=[d[1]*h[2]-d[2]*h[1],d[2]*h[0]-d[0]*h[2],d[0]*h[1]-d[1]*h[0]];const m=Math.hypot(...s);s=s.map(q=>q/m);const w=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]],row=[];
      for(let i=0;i<=seg;i++){const t=i/seg*6.2832,f=1+(flute&&k<3?Math.sin(t*5+1)*flute*(1-k/3):0),c=Math.cos(t),e=Math.sin(t),n=[0,1,2].map(q=>s[q]*c+w[q]*e);row.push(this.v([0,1,2].map(q=>pts[k][q]+n[q]*pts[k][3]*f),n,cols[Math.min(k,cols.length-1)],this.uv(cell,i/seg,(k%2))))}
      if(pr)for(let i=0;i<seg;i++)this.i.push(pr[i],pr[i+1],row[i+1],pr[i],row[i+1],row[i]);pr=row}}
  card(o,a,b,cell,c,n){ // o corner, a and b edge vectors
    this.parts.push({i:this.i.length,v:this.p.length/3});const sh=.02+.94*((this.parts.length*.618034)%1); // when this spray goes as the tree is bared
    const q=[[0,0],[1,0],[1,1],[0,1]].map(([s,t])=>{const p=[0,1,2].map(k=>o[k]+a[k]*s+b[k]*t);const k=Array.isArray(c[0])?c[s]:c;return this.v(p,typeof n==='function'?n(p):n,[k[0],k[1],k[2],sh],this.uv(cell,s,t))});this.i.push(q[0],q[1],q[2],q[0],q[2],q[3])}
  conifer(o){const R=this.R,H=o.H,tr=[],cols=[],bend=(R()-.5)*o.lean;for(let k=0;k<=8;k++){const t=[0,.012,.04,.12,.28,.46,.64,.8,.95][k];tr.push([bend*t*t,H*t-(k?0:.6),bend*.5*t*t,o.r*(k===0?1.75:k===1?1.4:k===2?1.12:(1-t)*.98+.02)]);cols.push(mix(o.bark0,o.bark1,clamp(t*1.6,0,1)))}this.limb(tr,cols,10,12,o.flute);
    for(let i=0;i<o.dead;i++){const y=H*(.09+R()*(o.from-.06)),a=R()*6.28,l=.5+R()*1.5;this.limb([[0,y,0,.045],[Math.cos(a)*(l+o.r*.7),y-.1-R()*.3,Math.sin(a)*(l+o.r*.7),.015]],[o.bark0],3,12)}
    const n=o.n;for(let i=0;i<n;i++){const t=o.from+(1-o.from)*Math.pow((i+R()*.7)/n,.92),q=(t-o.from)/(1-o.from),y=H*t,a=i*2.399+R()*.7,L=(o.L*Math.pow(1-q,o.pow)*(.68+R()*.5)*(q<.16?.55+q*2.8:1)+.55),dr=o.droop*(1-q*1.25)+(R()-.5)*.16,ca=Math.cos(a),sa=Math.sin(a),d=[ca*Math.cos(dr),-Math.sin(dr),sa*Math.cos(dr)],w=L*o.w+.35,x0=bend*t*t,z0=bend*.5*t*t;
      const lit=.62+.5*q+R()*.14;for(const g of[-1,1]){const roll=g*(o.roll+R()*.25),sx=[-sa*Math.cos(roll),Math.sin(roll),ca*Math.cos(roll)],W=sx.map(e=>e*w),s=[x0-W[0]/2,y-W[1]/2,z0-W[2]/2];
        this.card(s,d.map(e=>e*L),W,o.cell,[[lit*.5,lit*.52,lit*.5],[lit*1.12,lit*1.13,lit*1.05]],[ca*.72,.62,sa*.72])}}
    for(let k=0;k<2;k++){const a=k*1.57;this.card([bend-Math.cos(a)*.55,H-.5,bend*.5-Math.sin(a)*.55],[0,2.1,0],[Math.cos(a)*1.1,0,Math.sin(a)*1.1],o.cell,[1.1,1.1,1],[0,1,0])}return this}
  broad(o){const R=this.R,ends=[];const grow=(p,d,len,r,lv)=>{const pts=[[...p,r]],cols=[],n=lv?3:4;let q=[...p],e=[...d];for(let k=1;k<=n;k++){e=e.map((v,i)=>v+(R()-.5)*o.twist+(i===1?o.up*.1:0));const l=Math.hypot(...e);e=e.map(v=>v/l);q=q.map((v,i)=>v+e[i]*len/n);pts.push([...q,r*(1-.45*k/n)])}
      if(!lv){pts[0][1]-=.5;pts[0][3]*=1.45}for(let k=0;k<pts.length;k++)cols.push(mix(o.bark0,o.bark1,clamp((lv+k/n)/2.4,0,1)));this.limb(pts,cols,lv===0?8:lv===1?6:4,o.smooth?13:12);
      if(lv<o.levels){const m=lv?o.kids-1:o.kids,ph=R()*6.28;for(let i=0;i<m;i++){const a=ph+i/m*6.283+(R()-.5)*.8,s=o.spread*(.75+R()*.5),f=[e[0]*.6+Math.cos(a)*s,e[1]*.6+.35,e[2]*.6+Math.sin(a)*s],l=Math.hypot(...f),st=pts[Math.max(1,n-(i%2))];grow(st.slice(0,3),f.map(v=>v/l),len*o.short*(.8+R()*.45),st[3]*.68,lv+1)}}
      else ends.push(q);if(lv===o.levels&&R()<.6)ends.push(pts[n-1].slice(0,3))};
    for(let i=0;i<o.stems;i++){const a=R()*6.28,l=o.lean*(o.stems>1?1:.5+R()*.8);grow([Math.cos(a)*(o.stems>1?.3:0),0,Math.sin(a)*(o.stems>1?.3:0)],[Math.cos(a)*l,1,Math.sin(a)*l],o.trunk*(.85+R()*.3),o.r/(o.stems>1?1.35:1),0)}
    const lo=Math.min(...ends.map(e=>e[1])),hi=Math.max(...ends.map(e=>e[1])),cx=ends.reduce((s,e)=>s+e[0],0)/ends.length,cz=ends.reduce((s,e)=>s+e[2],0)/ends.length,cy=lo+(hi-lo)*.3;
    const nf=p=>{const d=[p[0]-cx,(p[1]-cy)*1.1+.6,p[2]-cz],l=Math.hypot(...d)||1;return d.map(v=>v/l)};
    for(const e of ends)for(let k=0;k<o.cards;k++){const s=o.size*(.75+R()*.5),c=[e[0]+(R()-.5)*o.puff,e[1]+(R()-.35)*o.puff*o.flat,e[2]+(R()-.5)*o.puff],a=R()*6.28,b=(R()-.5)*2,u=[Math.cos(a)*s,Math.sin(b)*s*.4,Math.sin(a)*s];let w=[-Math.sin(a)*Math.sin(b),Math.cos(b),Math.cos(a)*Math.sin(b)].map(v=>v*s);
      const h=clamp((c[1]-lo+1)/(hi-lo+2),0,1),out=clamp(Math.hypot(c[0]-cx,c[2]-cz)/6,0,1),lit=.56+.42*h+.14*out+R()*.14;const T=o.tint||[1,1,.96];this.card([0,1,2].map(q=>c[q]-u[q]/2-w[q]/2),u,w,o.cell,T.map(v=>v*lit),nf)}return this}
  shrub(o){const R=this.R;for(let k=0;k<13;k++){const a=R()*6.28,r=R()*.8,s=1.1+R()*.7,y=.55+R()*.75,b=(R()-.5)*1.6,u=[Math.cos(a)*s,0,Math.sin(a)*s],w=[-Math.sin(a)*Math.sin(b)*s,Math.cos(b)*s,Math.cos(a)*Math.sin(b)*s],q=R()*6.28,c=[Math.cos(q)*r,y,Math.sin(q)*r],l=.6+y*.4;this.card([0,1,2].map(i=>c[i]-u[i]/2-w[i]/2),u,w,o.cell,[l,l,l],p=>{const m=Math.hypot(p[0],p[1]+.3,p[2]);return[p[0]/m,(p[1]+.3)/m,p[2]/m]})}return this}
  fern(){for(let k=0;k<3;k++){const a=k*1.05;this.card([-Math.cos(a)*.75,1.2,-Math.sin(a)*.75],[Math.cos(a)*1.5,0,Math.sin(a)*1.5],[0,-1.27,0],11,[1,1,1],[0,1,0])}return this}
  // a simpler copy for further off: drop thin twigs, keep a share of the leaf cards and widen those to fill the gaps
  simpler(keep,rmin,conifer){const o=Object.create(Tree.prototype);Object.assign(o,this,{p:[],n:[],c:[],u:[],i:[]});let acc=.5;const g=Math.pow(1/keep,conifer?.62:.42),P=this.parts;
    P.forEach((q,k)=>{const end=P[k+1]?.i??this.i.length,ix=this.i.slice(q.i,end);if(q.v===undefined){if(q.r<rmin)return}else{acc+=keep;if(acc<1&&k<P.length-2)return;if(acc>=1)acc--}
      const map=new Map(),c=[0,0,0];if(q.v!==undefined)for(let j=0;j<4;j++)for(let e=0;e<3;e++)c[e]+=this.p[(q.v+j)*3+e]/4;
      for(const v of ix){let w=map.get(v);if(w===undefined){w=o.p.length/3;map.set(v,w);let p=[0,1,2].map(e=>this.p[v*3+e]);
          if(q.v!==undefined){if(conifer){const j=v-q.v,m=j===0||j===3?[0,3]:[1,2],mid=[0,1,2].map(e=>(this.p[(q.v+m[0])*3+e]+this.p[(q.v+m[1])*3+e])/2);p=p.map((a,e)=>mid[e]+(a-mid[e])*g)}else p=p.map((a,e)=>c[e]+(a-c[e])*g)}
          o.p.push(...p);o.n.push(this.n[v*3],this.n[v*3+1],this.n[v*3+2]);o.c.push(this.c[v*4],this.c[v*4+1],this.c[v*4+2],this.c[v*4+3]);o.u.push(this.u[v*2],this.u[v*2+1])}o.i.push(w)}});return o}
  mesh(name,sc,mat){if(this.one?._gen===SL.now()&&this.one.geometry?.getVertexBuffer('position')?.getData()&&this.oneN===this.i.length){const m=twin(this.one,name,sc,mat);m.tris=this.i.length/3;return m}const m=new BABYLON.Mesh(name,sc),d=new BABYLON.VertexData();d.positions=new Float32Array(this.p);d.normals=new Float32Array(this.n);d.colors=new Float32Array(this.c);d.uvs=new Float32Array(this.u);d.indices=new Uint32Array(this.i);d.applyToMesh(m);m.material=mat;m.isPickable=false;m.hasVertexAlpha=false;m.tris=this.i.length/3;this.one=m;this.oneN=this.i.length;return m}
}
const TREES={
  redwood:s=>new Tree(s).conifer({H:36,r:.95,lean:.6,flute:.13,bark0:hex('#8a5a44'),bark1:hex('#8f6f5c'),from:.24,n:104,L:4.7,pow:.62,droop:.34,w:.5,roll:.62,cell:0,dead:9}),
  fir:s=>new Tree(s).conifer({H:31,r:.62,lean:1.2,flute:0,bark0:hex('#5c5046'),bark1:hex('#6f6257'),from:.2,n:92,L:5.7,pow:.8,droop:.14,w:.56,roll:.5,cell:1,dead:16}),
  oak:s=>new Tree(s).broad({stems:1,trunk:2.5,r:.42,lean:.45,twist:.55,up:.6,levels:2,kids:4,spread:1.05,short:.98,smooth:0,bark0:hex('#6d6358'),bark1:hex('#837a6d'),cards:6,size:2.5,puff:2.3,flat:.7,cell:2}),
  bay:s=>new Tree(s).broad({stems:3,trunk:4.4,r:.3,lean:.22,twist:.2,up:1.6,levels:2,kids:3,spread:.5,short:.72,smooth:0,bark0:hex('#75695c'),bark1:hex('#8b8071'),cards:6,size:2.5,puff:2.4,flat:1.1,cell:3}),
  madrone:s=>new Tree(s).broad({stems:s%2?2:1,trunk:4.6,r:.31,lean:.55,twist:.62,up:1,levels:2,kids:3,spread:.85,short:.82,smooth:1,bark0:hex('#9c5a3c'),bark1:hex('#d2703f'),cards:4,size:2.3,puff:1.7,flat:.7,cell:4}),
  tanoak:s=>new Tree(s).broad({stems:1,trunk:6,r:.36,lean:.12,twist:.16,up:1.8,levels:2,kids:4,spread:.55,short:.62,smooth:0,bark0:hex('#7d7568'),bark1:hex('#8f8778'),cards:6,size:2.7,puff:2.6,flat:1,cell:5}),
  black:s=>new Tree(s).broad({stems:1,trunk:5,r:.42,lean:.2,twist:.36,up:1,levels:2,kids:4,spread:.85,short:.8,smooth:0,bark0:hex('#4c443c'),bark1:hex('#645a4e'),cards:5,size:2.8,puff:2.6,flat:.8,cell:6}),
  maple:s=>new Tree(s).broad({stems:s%2?2:1,trunk:5.6,r:.36,lean:.2,twist:.26,up:1.3,levels:2,kids:4,spread:.7,short:.72,smooth:0,bark0:hex('#7a7060'),bark1:hex('#8f8675'),cards:5,size:3,puff:2.8,flat:.9,cell:7}),
  buckeye:s=>new Tree(s).broad({stems:3,trunk:1.7,r:.24,lean:.6,twist:.4,up:.6,levels:2,kids:3,spread:.9,short:.85,smooth:1,bark0:hex('#a49a8c'),bark1:hex('#b5ac9d'),cards:4,size:1.9,puff:1.6,flat:.8,cell:8}),
  alder:s=>new Tree(s).broad({stems:1,trunk:7.4,r:.27,lean:.1,twist:.14,up:1.8,levels:2,kids:4,spread:.5,short:.5,smooth:1,bark0:hex('#a9a496'),bark1:hex('#b9b4a6'),cards:5,size:2.2,puff:2.1,flat:1.2,cell:9}),
  shrub:s=>new Tree(s).shrub({cell:10}),
  fruit:s=>new Tree(s).broad({stems:1,trunk:1.05,r:.13,lean:.12,twist:.2,up:.9,levels:1,kids:5,spread:.95,short:1.25,smooth:0,bark0:hex('#5a4d42'),bark1:hex('#6d6052'),cards:7,size:1.75,puff:1.5,flat:.85,cell:15}),
  euc:s=>new Tree(s).broad({stems:1,trunk:11,r:.5,lean:.1,twist:.14,up:1.9,levels:2,kids:4,spread:.5,short:.55,smooth:1,bark0:hex('#a98f76'),bark1:hex('#d3c4ae'),cards:6,size:3.4,puff:3.2,flat:1.2,cell:14}),
  willow:s=>new Tree(s).broad({stems:4,trunk:2.2,r:.2,lean:.5,twist:.3,up:1.1,levels:2,kids:3,spread:.7,short:.72,smooth:0,bark0:hex('#6f6656'),bark1:hex('#857b68'),cards:5,size:2,puff:1.9,flat:1,cell:9,tint:[1.02,1.12,1]}),
  cypress:s=>new Tree(s).broad({stems:1,trunk:2.4,r:.34,lean:.25,twist:.3,up:1.5,levels:2,kids:5,spread:.75,short:.72,smooth:0,bark0:hex('#74685c'),bark1:hex('#8a7e70'),cards:7,size:2.1,puff:1.9,flat:.6,cell:1,tint:[.72,.8,.66]})};
const NAMES=Object.keys(KIND);

BABYLON.Effect.ShadersStore.farTreeVertexShader=`precision highp float;uniform float time;${SWAY}${LEAFAGE}
attribute vec3 position;attribute vec2 uv;attribute vec4 world0;attribute vec4 world1;
uniform mat4 viewProjection;uniform vec3 eye;uniform vec3 focus;uniform vec3 camUp;uniform float nearR;uniform float farR;uniform float hillR;uniform float kind;uniform vec4 sizes[64];uniform vec4 looks[64];uniform vec4 phA[5];uniform vec4 phB[5];varying float vE;varying vec2 vUV2;varying float vMx;
varying vec2 vUV;varying vec3 vN;varying vec3 vC;varying float vD;varying float vH;varying float vF;
void main(){vec3 b=world0.xyz;float s=world0.w;int k=int(world1.x+.5);vec4 z=sizes[k];
 float d=distance(b.xz,focus.xz);float d3=distance(b,eye);float g=clamp((d3-farR+320.)/300.,0.,1.);vE=(kind<.5?1.-g:kind<1.5?g:1.)*(kind<.5?1.:clamp((hillR-d)/500.,0.,1.));if(vE<=0.){gl_Position=vec4(2.,2.,2.,1.);vF=0.;vMx=0.;vUV2=vec2(0.);vUV=vec2(0.);vN=vec3(0.);vC=vec3(0.);vD=0.;vH=0.;return;}vF=nearR>0.?clamp((d-nearR+26.)/22.,0.,1.):1.;if(d<nearR-26.){gl_Position=vec4(2.,2.,2.,1.);vMx=0.;vUV2=vec2(0.);vUV=vec2(0.);vN=vec3(0.);vC=vec3(0.);vD=0.;vH=0.;return;}
 vec3 f=normalize(eye-b);vec3 r=normalize(vec3(f.z,0.,-f.x)+vec3(1e-5,0.,0.));vec3 u=normalize(mix(vec3(0.,1.,0.),camUp,clamp((f.y-.35)*1.7,0.,1.)));float top=smoothstep(.45,.85,f.y);r=normalize(cross(u,f)+vec3(1e-5,0.,0.));
 float h=z.y*s*world1.z,w=z.x*s*(1.+(kind<.5?.55:0.)*smoothstep(130.,520.,d3));float ht=mix(h,w*.92,top),vy=mix(top*.64,1.-top*.05,uv.y);vec3 p=b+vec3(0.,h*.55*top,0.)+r*(uv.x-.5)*w+u*(uv.y*ht-ht*.5*top);if(nearR>0.)p+=sfSway(b,uv.y*h,time);
 vN=normalize(r*(uv.x-.5)*1.5+vec3(0.,.35+uv.y*.55,0.)+vec3(f.x,0.,f.z)*.55);vH=uv.y;
 float U=world1.w>.5?1.-uv.x:uv.x;float k0=float(k),k1=k0;vMx=0.;
 if(z.z>.5){int sp=int(z.z-.5);vec4 A=phA[sp],B=phB[sp],K=looks[k];LEAFAGE(b.xz)k0=pick(K,lc);k1=pick(K,ln);vMx=lf;}
 vUV=vec2((mod(k0,8.)+.01+U*.98)/8.,(floor(k0/8.)+.004+vy*.992)/9.);vUV2=vec2((mod(k1,8.)+.01+U*.98)/8.,(floor(k1/8.)+.004+vy*.992)/9.);vC=vec3(world1.y,world1.y,world1.y*.96);
 vec4 q=viewProjection*vec4(p,1.);vD=q.w;gl_Position=q;}`;
BABYLON.Effect.ShadersStore.farTreeFragmentShader=`precision highp float;
varying vec2 vUV;varying vec2 vUV2;varying float vMx;varying vec3 vN;varying vec3 vC;varying float vD;varying float vH;varying float vF;varying float vE;uniform sampler2D tex;uniform vec3 sunD;uniform vec3 sunC;uniform vec3 skyC;uniform vec3 gndC;uniform vec3 fogC;uniform float fogK;
void main(){vec4 t=texture2D(tex,vUV);if(vMx>.004){vec4 t2=texture2D(tex,vUV2);float wa=t.a*(1.-vMx)+1e-4,wb=t2.a*vMx+1e-4;t=vec4((t.rgb*wa+t2.rgb*wb)/(wa+wb),mix(t.a,t2.a,vMx));}if(t.a<mix(.42,.12,clamp(vD/1100.,0.,1.)))discard;if(vF<1.||vE<1.){float o=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(o>=vF||o>=vE)discard;}vec3 n=normalize(vN);vec3 l=mix(gndC,skyC,n.y*.5+.5)+sunC*max(0.,dot(n,-sunD));l=min(l,vec3(1.));
 vec3 c=t.rgb*vC*l;float f=clamp(exp(-vD*vD*fogK*fogK),0.,1.);gl_FragColor=vec4(mix(fogC,c,f),1.);}`;

class Flora{
  constructor(world,plants){this.w=world;this.sc=world.sc;this.d=plants;[this.nx,this.nz]=world.part.veg;this.nearR=125;this.crowns=new Map();const n=new Float64Array(20),c=new Float64Array(20),q=this.w.part.loop?10:20;for(let i=0;i<plants.length;i+=4){const t=Math.round(plants[i]/q);n[t]++;c[t]+=plants[i+2]}this.mean=Array.from(n,(v,t)=>v>400?c[t]/v/100:undefined)}
  type(x,z){if(x<0||z<0||x>this.w.X1||z>this.w.Z1)return this.beyond(x,z);const i=clamp(Math.round(x/12),0,this.nx-1),j=clamp(Math.round(z/12),0,this.nz-1),k=(j*this.nx+i)*4;let T=this.w.part.loop?Math.round(this.d[k]/10):Math.round(this.d[k]/20);if(T===12&&this.w.farm.urban(x,z)>.35)T=16;return[T,this.d[k+1]*.3048,this.d[k+2]/100]}
  beyond(x,z){ // past the edge of the vegetation map: a broad guess from height and side of the ridge
    const q=this.w.part.beyond(x,z,this.w.land(x,z),noise(x/420+7,z/420),this.w);if(q[2]<0||q[0]===12)return q;const b=this.wide(x+(noise(x/90,z/90+3)-.5)*300,z+(noise(x/90+8,z/90)-.5)*300);return b||q}
  wide(x,z){ // the federal vegetation maps, one value to 240 m, in the blue of wide.png (tools/net/veg_fed.py)
    const B=World.wide,o=this.w.at0;if(!B||!o)return null;const i=Math.round((x+o[0]+50000)/240),j=Math.round((z+o[1]+72000)/240);if(i<0||j<0||i>=B.W||j>=B.H)return null;const v=B.d[(j*B.W+i)*4+2],t=(v>>4)-1;return t<0?null:[t,[1,1.5,28,26,14,12,12,12,14,12,14,8][t],(v&15)/15,1]}
  async models(){
    this.tex=paintLeaves.make(this.sc);const mat=this.mat=this.w.mat('foliage',{diffuseTexture:this.tex});mat.transparencyMode=1;mat.useAlphaFromDiffuseTexture=true;mat.alphaCutOff=.4;const plain=mat.clone('plainLeaves');new Leaves(mat,{d:this.w.tiles.dapple});
    this.kinds=[];for(const n of NAMES)for(const v of n==='shrub'?[0]:[0,1]){const t=TREES[n](NAMES.indexOf(n)*10+v+3),m=t.mesh(n+v,this.sc,mat);m.setEnabled(false);m.alwaysSelectAsActiveMesh=true;const cf=n==='redwood'||n==='fir',l=[m];for(const[k,r]of n==='shrub'?[[.6,0],[.3,0]]:[[.42,cf?.1:.09],[.16,cf?.1:.17]]){const e=t.simpler(k,r,cf).mesh(n+v+'-'+k,this.sc,mat);e.setEnabled(false);e.alwaysSelectAsActiveMesh=true;l.push(e)}this.kinds.push({name:n,m,l,h:t.top,w:t.wide*2})}
    this.first=NAMES.map(n=>this.kinds.findIndex(k=>k.name===n));
    // stands of trees, each drawn as a single picture on the far hills
    const E=['redwood','redwood','redwood','redwood','redwood','redwood','fir','redwood','redwood','tanoak','bay','tanoak'],D=['fir','fir','redwood','fir','fir','redwood','fir','tanoak','madrone','tanoak','bay'],O=['oak','bay','oak','bay','oak','black','madrone','oak','bay','oak','madrone','oak'];
    this.stands=[[42,41,E],[42,41,E],[42,41,E],[42,37,D],[42,37,D],[38,16,O],[38,16,O],[38,16,O],[24,4.4,Array(22).fill('shrub')],[24,4.9,Array(9).fill('fruit')],[34,13,['willow','maple','willow','oak','willow','maple','alder','willow','oak']],[36,30,['euc','euc','euc','euc','euc','euc']],[30,14,['black','oak','black']]].map(([w,h,p])=>({w,h,p}));
    this.plain=plain;this.apples=(this.w.part.crops?.apple||0)>.3;await this.photograph();const rt=this.far;
    const fm=this.farMat=new BABYLON.ShaderMaterial('farTree',this.sc,'farTree',{attributes:['position','uv'],uniforms:['viewProjection','eye','focus','camUp','nearR','farR','hillR','kind','sizes','looks','phA','phB','sunD','sunC','skyC','gndC','fogC','fogK','time'],samplers:['tex']});fm.backFaceCulling=false;fm.setTexture('tex',rt);
    const sz=[],lk=[];const all=[...this.kinds,...this.stands];for(let i=0;i<64;i++){const k=all[i],q=this.farLooks.get(i);sz.push(k?k.w:1,k?k.h:1,q?q.sp+1:0,0);lk.push(...(q?q.at:[i,i,i,i]))}fm.setArray4('sizes',sz);fm.setArray4('looks',lk);const sm=this.standMat=fm.clone('stands');sm.setTexture('tex',rt);sm.setArray4('sizes',sz);sm.setArray4('looks',lk);sm.setFloat('nearR',0);sm.setVector3('focus',V(0,0,0));sm.backFaceCulling=false;fm.setFloat('kind',0);sm.setFloat('kind',2);const s2=this.standNear=sm.clone('standsNear');s2.setTexture('tex',rt);s2.setArray4('sizes',sz);s2.setArray4('looks',lk);s2.setFloat('nearR',0);s2.setFloat('kind',1);s2.backFaceCulling=false;for(const m of[fm,sm,s2]){m.setFloat('farR',2700);m.setFloat('hillR',11000);m.setVector3('focus',V(0,0,0))}}
  async photograph(){
    // photograph every model once for use in the distance
    const FK=World.farPics??=new Map(),fk=(this.w.part.pines?'p':'')+(this.apples?'a':''),kept=FK.get(fk);const rt=kept||new BABYLON.RenderTargetTexture('far',MEM.lite?{width:1024,height:2304}:{width:2048,height:4608},this.sc,{generateMipMaps:true,type:BABYLON.Constants.TEXTURETYPE_UNSIGNED_BYTE,samplingMode:BABYLON.Texture.TRILINEAR_SAMPLINGMODE});rt.clearColor=new BABYLON.Color4(.16,.2,.1,0);rt.anisotropicFilteringLevel=4;
    const cam=new BABYLON.FreeCamera('photo',V(0,-5000,-50),this.sc);cam.mode=BABYLON.Camera.ORTHOGRAPHIC_CAMERA;cam.orthoLeft=0;cam.orthoRight=8;cam.orthoBottom=0;cam.orthoTop=9;cam.minZ=.1;cam.maxZ=100;cam.rotation.set(0,0,0);
    const flat=this.plain;flat.diffuseTexture=this.tex;flat.disableLighting=true;flat.emissiveColor=new BABYLON.Color3(1,1,1);flat.fogEnabled=false;
    const shots=[],R=rng(19),shot=(k,i,w,h,x,y,z,s,look=1)=>{if(kept)return;const m=k.m.clone('shot'),sp=TURN.of[k.name],K=sp===undefined?null:this.squares(sp);m.makeGeometryUnique();{const v=m.getVerticesData('position');for(let i=1;i<v.length;i+=3)if(v[i]<0)v[i]=0;m.setVerticesData('position',v)}{const u=m.getVerticesData('uv');for(let i=0;i<u.length;i+=2){const c=Math.min(3,u[i]*4|0),e=Math.min(3,u[i+1]*4|0),n=K&&TURN.cell[sp]===e*4+c?K[look]:e*8+c;u[i]=(n%8+u[i]*4-c)/8;u[i+1]=((n/8|0)+u[i+1]*4-e)/4}m.setVerticesData('uv',u)}const sh=K&&K[look]===K[3]?.55:1;if(sh<1){const c=k.m.getVerticesData('color'),ix=k.m.getIndices(),o=[];for(let i=0;i<ix.length;i+=3)if(c[ix[i]*4+3]>.99||c[ix[i]*4+3]<=sh)o.push(ix[i],ix[i+1],ix[i+2]);m.setIndices(o)}m.setEnabled(true);m.material=flat;m.applyFog=false;m.scaling.set(.98/w*s,.992/h*s,.98/w*s*.4);m.rotation.y=0;m.position.set(i%8+.5+x/w*.98,-5000+(i/8|0)+.004+y/h,z);m.alwaysSelectAsActiveMesh=true;shots.push(m)};
    this.kinds.forEach((k,i)=>shot(k,i,k.w,k.h,0,0,0,1));
    // every tree in summer, then those that change in their other looks as well, and the stands made of them
    let slot=this.kinds.length+this.stands.length;const F=this.farLooks=new Map(),more=(ids,sp,looks,take)=>{const at=[0,1,2,3].map(()=>ids[0]),K=this.squares(sp),first={};for(const l of looks){if(first[K[l]]!==undefined){at[l]=first[K[l]];continue}at[l]=first[K[l]]=slot;take(l,slot++)}for(const i of ids)F.set(i,{sp,at:at.map((q,l)=>looks.includes(l)?q:i)})};
    for(const nm in TURN.of){const i=this.first[KIND[nm]],k=this.kinds[i];more([i,i+1],TURN.of[nm],[0,2,3],(l,q)=>shot(k,q,k.w,k.h,0,0,0,1,l))}
    const group=(S,q,look)=>{const R=rng(191+S.w*7+S.h),n=S.p.length;S.p.forEach((nm,j)=>{const k=this.kinds[this.first[KIND[nm]]+(nm==='shrub'?0:j%2)],back=1-j/n,room=S.h*(nm==='redwood'||nm==='fir'?.7+R()*.28:Math.min(.98,k.h/S.h*(.8+R()*.35))),s=room/k.h,half=Math.max(0,S.w/2-k.w*s/2);shot(k,q,S.w,S.h,((j*.618+R()*.2)%1*2-1)*half,0,back*3+.5,s,look)})};
    this.stands.forEach((S,q)=>{const i=this.kinds.length+q;group(S,i,1);const sp=S.p.every(n=>n==='fruit')?4:S.p.includes('willow')?3:S.p.length===3?0:-1;if(sp>=0)more([i],sp,[0,2,3],(l,q)=>group(S,q,l))});this.slots=slot;
    if(kept){cam.dispose();this.far=rt;return}rt.renderList=shots;rt.activeCamera=cam;
    // graphics drivers may build the drawing program in the background and skip whatever is not ready, so look at the picture and take it again until it has trees in it
    const nap=t=>SL.wait(new Promise(r=>setTimeout(r,t)));while(!this.tex.isReady())await nap(15);
    for(let n=0;n<400;n++){rt.render();const d=await SL.wait(rt.readPixels(0,5));let a=0;if(d)for(let i=3;i<d.length;i+=4)a+=d[i]>60?1:0;this.painted=d?a/(d.length/4):1;if(this.painted>.05)break;await nap(25)}
    if(!(this.painted>.05))console.error('The distant tree pictures came out empty');rt.renderList=[];shots.forEach(m=>m.dispose());cam.dispose();this.far=rt;FK.set(fk,rt)}
  squares(sp){const K=TURN.looks[sp].slice();if(sp===4&&this.apples)K[2]=TURN.apples;return K}
  age(x,z){return this.w.part.age(x,z)}
  cleared(x,z,t){return t===2||t===3||t===10?LOGGED.at(x+(this.w.part.meta?.dx||0),z+(this.w.part.meta?.dz||0)):null}
  grazed(x,z){return this.w.part.grazed(x,z)}
  wireAt(s){const W=this.w;let k=Math.floor(s/45)*45;if(k>=45&&s<W.poleAt(k))k-=45;else if(k+90<W.line.len&&s>W.poleAt(k+45))k+=45;if(k<45||k+45>W.line.len||W.inT(k,8)||W.inT(k+45,8)||W.inT(k+22,8))return null;const a=W.top2(k),b=W.top2(k+45),A=W.poleAt(k),B=W.poleAt(k+45),t=(s-A)/(B-A),lat=W.wlat(A)+(W.wlat(B)-W.wlat(A))*t;return[lat,a.y+(b.y-a.y)*t-2.4*t*(1-t)]}
  plant(){const thin=MEM.trees/100,wider=Math.min(1.6,Math.pow(thin,-.3)),keepOut=MEM.lite?420:1e9,F=this.w.life,sea=this.w.part.sea!=null,cuts=[],cut=(x,z,r,h,old)=>cuts.push([x,z,r,h,old]);
    const L=this.w.line,W=this.w,R=rng(404),X=[],{nx,nz,cell:c}=W.d,mx=nx*c-14,mz=nz*c-14,Q=MEM.lite?600:300,cells=new Map(),near=new Map();this.cells=[];this.cellR=Q*.7071+3;this.near=near;let count=0;const tally=this.tally={};
    // distance to the track on a coarse grid
    const gw=Math.ceil(mx/60)+2,gh=Math.ceil(mz/60)+2,gd=new Float32Array(gw*gh);for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){let q=1e9;for(let k=0;k<L.n;k+=8)q=Math.min(q,Math.hypot(L.x[k]-i*60,L.z[k]-j*60));gd[j*gw+i]=q}
    const house=new Map();const HS=[...W.houses,...W.yardClear];for(const u of HS){const k=(u[0]/20|0)*8192+(u[1]/20|0);let A=house.get(k);if(!A)house.set(k,A=[]);A.push(u)}const NT=new Map();for(const u of W.noTree)for(let a=(u[0]-u[2])/40|0;a<=((u[0]+u[2])/40|0);a++)for(let b=(u[1]-u[2])/40|0;b<=((u[1]+u[2])/40|0);b++){const k=a*8192+b;let A=NT.get(k);if(!A)NT.set(k,A=[]);A.push(u)}const isHouse=(x,z)=>{if(W.town_.box&&!W.town_.free(x,z,0,[.9,.9]))return true;const N=NT.get((x/40|0)*8192+(z/40|0));if(N)for(const u of N)if(Math.hypot(u[0]-x,u[1]-z)<u[2])return true;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const A=house.get(((x/20|0)+a)*8192+(z/20|0)+b);if(A)for(const u of A)if(Math.hypot(u[0]-x,u[1]-z)<9)return true}return false};this.isHouse=isHouse;
    const cell=(x,z)=>{const a=Math.floor(x/Q),b=Math.floor(z/Q),k=a+','+b;let C=cells.get(k);if(!C){const i=Math.round((a+.5)*Q/60),j=Math.round((b+.5)*Q/60),D=i>=0&&j>=0&&i<gw&&j<gh?gd[j*gw+i]:1e9;cells.set(k,C={ind:D<600+Q?[]:null,st:[]})}return C};
    for(let j=0;j<gh-1;j++)for(let i=0;i<gw-1;i++){const D=gd[j*gw+i];if(D>1200)continue;const room=D<190?33:52,n=3600/room;
      for(let k=0;k<n;k++){const x=i*60+R()*60,z=j*60+R()*60;if(x<8||z<8||x>mx+6||z>mz+6)continue;const C=cell(x,z);if(!C.ind)continue;
        if(F.at(x,z))continue;let[t,hh,cov]=this.type(x+(R()-.5)*18,z+(R()-.5)*18);const cd=W.s2(W.cd,x,z);if(cd<5.5||W.s2(W.rd,x,z)<1.6||sea&&W.h(x,z)<3)continue;if(!W.part.loop&&cd<17&&R()<.6)t=8;if(t===12&&W.s2(W.td,x,z)<17||W.farm&&cd>=13&&this.type(x,z)[0]===12&&W.farm.tended(x,z))continue;
        let young=0;const cl=this.cleared(x,z,t);if(R()>this.cover(t,this.sky(x,z,t,cov),hh,room)*W.town(x,z)*this.grazed(x,z)*(cl?1-cl[0]:1)){if(cl&&cl[1]>3&&R()<cl[0]*.5)young=cl[1];else{if(cl&&D<360&&R()<cl[0]*.5&&W.s2(W.td,x,z)>7)cut(x,z,.5+R()*.9,.7+R()*1.2,1);continue}}
        const g=MIX[t];let q=R(),nm=g[0][0];for(const[a,b]of g){if((q-=b)<=0){nm=a;break}}if(young&&R()<.45)nm='shrub';
        const td=W.s2(W.td,x,z),tall=nm==='redwood'||nm==='fir';if(td<(nm==='shrub'?5:tall?6.3:8.4)||W.atDepot(x,z)||isHouse(x,z))continue;
        const hm=hh>4?hh:12,base_=n=>this.kinds[this.first[KIND[n]]].h;let base=base_(nm);const[old,felled]=tall||nm==='tanoak'?this.age(x,z):[1,0];if(felled>.5&&R()<felled){if(tall&&D<360&&R()<.62)cut(x,z,(nm==='redwood'?.75:.5)*(.7+R()*.9),.7+R()*1.5,1);if(R()<.16)nm=R()<.6?'shrub':'tanoak'}else if(tall&&felled&&R()<felled&&D<240&&td>9)cut(x+2.5,z+1.5,.7+R()*.8,.8+R()*1.2,1);
        const tall2=nm==='redwood'||nm==='fir';let H=nm==='fruit'?3.6+R()*1.5:nm==='euc'?base*(.55+R()*.6):nm==='willow'||nm==='cypress'?base*(.6+R()*.55):tall2?clamp(Math.max(hm,22)*(.74+R()*.62)*old,old<.6?6:11,old>1.3?84:60):nm==='shrub'?(base=base_(nm))*(.9+R()*1.1):nm==='buckeye'?base*(.75+R()*.5):base*clamp((hm/12)*.45+.55,.7,1.35)*(.78+R()*.5);
        if(young&&nm!=='shrub')H=Math.min(H,young*(.4+R()*.45));if(R()<.1&&nm!=='shrub')H*=.55;if(nm==='shrub'&&tall)H=1.6+R()*2.4;const v=this.first[KIND[nm]]+(nm==='shrub'?0:R()<.5?0:1),s=H/this.kinds[v].h,y=W.h(x,z)-.12;
        if(td<18){const G=this.gauge(x,z);
          if(G[3]>-999&&H>4.4&&nm!=='shrub'){const w=this.wireAt(G[4]),lat=(x-G[0])*Math.cos(G[2])-(z-G[1])*Math.sin(G[2]);if(w&&(lat*w[0]>0||Math.abs(lat-w[0])<1.8)&&Math.abs(lat-w[0])<2.7+(tall2?1.5:.4)*s){if(td>4.6)cut(x,z,(nm==='redwood'?.9:nm==='fir'?.62:.42)*s,.45+R()*.4,0);continue}}
          if(G[3]>-999&&Math.hypot(G[0]-x,G[1]-z)<(nm==='redwood'?3.7+1.55*s:nm==='fir'?3.7+1.2*s:nm==='shrub'?4.6:5.6))continue} // trunks stay clear of the cars
        if(thin<1&&hash(x*7|0,z*7|0)>thin)continue;
        const slim=tall2&&old>1?Math.min(old,1.75):1,rec=[x,y,z,s/slim,v,(.84+R()*.32),(.93+R()*.14)*slim,R()<.5?1:0,R()*6.28,SHADY[t]?1:0];tally[nm]=(tally[nm]||0)+1;count++;C.ind.push(rec);if(D>keepOut)continue;
        const nk=(x/50|0)*1000+(z/50|0);let N=near.get(nk);if(!N)near.set(nk,N=[]);N.push(rec)}}
    // big trees left standing by the line, whose limbs meet over the train
    if(!W.part.loop)for(let u=90;u<L.len-60;u+=6){if(noise(u/85,6)<.47||R()<.3||W.inT(u,25)||W.inBridge(u,8))continue;const sd=W.wlat(u)>0||W.wlat(u-60)>0||W.wlat(u+60)>0?-1:1,la=sd*(5.9+R()*1.7),p=L.off(u,la),x=p[0],z=p[2],g=MIX[this.type(x,z)[0]].filter(q=>/oak|bay|maple|tanoak|madrone|black/.test(q[0]));
      if(!g.length||F.at(x,z)||W.town(x,z)<.9||W.atDepot(x,z)||isHouse(x,z)||W.s2(W.cd,x,z)<5||W.s2(W.rd,x,z)<1.6||Math.abs(W.h(x,z)-p[1])>3.5)continue;{const w=this.wireAt(u);if(w&&Math.abs(w[0]-la)<3.2)continue}let q=R()*g.reduce((a,b)=>a+b[1],0),nm=g[0][0];for(const[a,b]of g){if((q-=b)<=0){nm=a;break}}
      const v=this.first[KIND[nm]]+(R()<.5?0:1),k=this.kinds[v],s=Math.max((12.5+R()*4)/k.h,(13+R()*3)/k.w),C=cell(x,z);if(!C.ind)continue;const rec=[x,W.h(x,z)-.15,z,s,v,.88+R()*.26,Math.min(1.15,16/(k.h*s)),R()<.5?1:0,R()*6.28,1];C.ind.push(rec);const nk=(x/50|0)*1000+(z/50|0);if(!near.has(nk))near.set(nk,[]);near.get(nk).push(rec);count++;this.arch=(this.arch||0)+1}
    // orchards in rows, and the vines
    const vines=new Map();for(const q of F.F){const o=q.use==='orchard'||q.use==='citrus',v=q.use==='vines';if(!o&&!v)continue;const st=o?6.4:2.6,P=[];if(q.box)for(let z=q.box[2]+3;z<q.box[3];z+=st)for(let x=q.box[0]+3;x<q.box[1];x+=st)P.push([x,z]);else for(let s=q.s[0]+4;s<q.s[1]-2;s+=st)for(let l=q.l[0]+4;l<q.l[1]-2;l+=st){const p=L.off(s,q.k*l);P.push([p[0],p[2]])}
      for(const[x0,z0]of P){const x=x0+(R()-.5)*.5,z=z0+(R()-.5)*.5;if(!F.at(x,z)||W.s2(W.rd,x,z)<1.6||W.s2(W.cd,x,z)<11||isHouse(x,z)||R()<.05||W.atDepot(x,z))continue;const y=W.h(x,z);if(v){const k=(x/150|0)+','+(z/150|0);let A=vines.get(k);if(!A)vines.set(k,A={x,z,M:[],C:[]});const f=.45+R()*.13;A.M.push(...BABYLON.Matrix.Compose(V(f,f*1.15,f),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,y+.12,z)).asArray());const c=.95+R()*.35;A.C.push(c,c*1.04,c*.8,1);continue}
        const nm=q.use==='citrus'?'bay':'fruit',vv=this.first[KIND[nm]]+(R()<.5?0:1),H=(q.use==='citrus'?3.4:4.1)*(.85+R()*.3),s=H/this.kinds[vv].h,rec=[x,y-.1,z,s,vv,.95+R()*.25,.95+R()*.1,R()<.5?1:0,R()*6.28,0],C=cell(x,z);if(!C.ind)C.ind=[];C.ind.push(rec);const nk=(x/50|0)*1000+(z/50|0);if(!near.has(nk))near.set(nk,[]);near.get(nk).push(rec);count++}}
    if(W.farm)count+=this.crops(R,gd,gw,gh,cell,vines);
    this.extra=[];const vm=new Tree(21).shrub({cell:9});for(const A of vines.values()){const m=vm.mesh('vines',this.sc,this.mat);W.inst(m,A.M,A.C);this.extra.push({m,x:A.x,z:A.z,r:900})}
    if(W.farm)this.rowMeshes();
    // stumps
    // no stump under a living tree, nor two stumps in one another
    const kept=new Map(),near2=(m,x,z,f)=>{const a=x/50|0,b=z/50|0;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const N=m.get(i*1000+j);if(N)for(const r of N)if(f(r))return true}return false};
    this.stumpAt=(x,z,p)=>near2(kept,x,z,c=>Math.hypot(c[0]-x,c[1]-z)<c[2]*1.32+p);
    {const own=cuts.filter(([x,z,r])=>{if(W.s2(W.rd,x,z)<1.2||near2(near,x,z,t=>Math.hypot(t[0]-x,t[2]-z)<r*1.32+(this.kinds[t[4]].name==='shrub'?1.1*t[3]:this.kinds[t[4]].name==='redwood'?1.5+1.2*t[3]:.9+.8*t[3]))||this.stumpAt(x,z,r*1.32+.3))return false;const k=(x/50|0)*1000+(z/50|0);if(!kept.has(k))kept.set(k,[]);kept.get(k).push([x,z,r]);return true});this.cutsDropped=cuts.length-own.length;cuts.length=0;cuts.push(...own)}
    {const by=new Map(),g=[0,1].map(o=>{const G=new Geo(),b=o?hex('#4a3b31'):hex('#6a5646'),tp=o?hex('#8b7d6c'):hex('#c79f6e');G.cyl(1.32,1.05,.35,0,-.1,0,'y',b,12,false).cyl(1.05,.97,.95,0,.52,0,'y',b.map(v=>v*1.12),12,false);const cx=G.p.length/3;G.face(Array.from({length:12},(_,i)=>[Math.cos(i/12*6.28319)*.97,1+(o?Math.sin(i*2.3)*.05:0),Math.sin(i/12*6.28319)*.97]),tp,[0,1,0]);G.face(Array.from({length:10},(_,i)=>[Math.cos(i/10*6.28319)*.5,1.03,Math.sin(i/10*6.28319)*.5]),tp.map(v=>v*.82),[0,1,0]);return G});
      for(const[x,z,r,h,o]of cuts){const k=(x/240|0)+','+(z/240|0)+','+o;let A=by.get(k);if(!A)by.set(k,A={x,z,o,M:[],C:[]});A.M.push(...BABYLON.Matrix.Compose(V(r,h,r),BABYLON.Quaternion.FromEulerAngles((R()-.5)*.08,R()*6.28,(R()-.5)*.08),V(x,W.h(x,z)-.05,z)).asArray());const f=.75+R()*.4;A.C.push(f,f,f,1)}this.stumps=cuts.length;
      for(const A of by.values()){const m=g[A.o].mesh('stumps',this.sc,W.post);W.inst(m,A.M,A.C);this.extra.push({m,x:A.x,z:A.z,r:620})}}
    // stands over all the land, seen where single trees are not drawn
    const k0=this.kinds.length;const outer=new Map(),big_=(x,z)=>{const k=Math.floor(x/1500)+','+Math.floor(z/1500);let C=outer.get(k);if(!C)outer.set(k,C=[]);return C};let stands=0;const stand=(x,z,big)=>{if(F.at(x,z))return;const past=big>1;let[t,,cov,on]=this.type(x,z);if(cov<0||sea&&W.land(x,z)<2.5||x>0&&z>0&&x<mx&&z<mz&&W.s2(W.rd,x,z)<2)return;const cl=this.cleared(x,z,t);if(R()>this.standCover(t,this.sky(x,z,t,cov,on))*W.town(x,z)*this.grazed(x,z)*1.05*(cl?1-cl[0]:1))return;if(thin<1&&hash(x*7|0,z*7|0)>thin)return;big*=wider;const[old,fel]=t===2||t===3||t===10?this.age(x,z):[1,0];if(fel>.5&&R()<.12)t=1;if(t>11)return this.farStand(x,z,t,past,k0,(X,Z,s,v)=>{(past?big_(X,Z):cell(X,Z).st).push([X,W.land(X,Z)-.6,Z,s,v,.82+R()*.3,.9+R()*.2,R()<.5?1:0]);stands++},R);if(t!==1&&t!==0)big*=old<.6?.55:Math.min(1.08,old+.08);
      const v=k0+(t===2?R()*3|0:t===3||t===10?3+(R()*2|0):t===1||(t===0&&R()<.4)?8:5+(R()*3|0)),s=(.8+R()*.4)*big;(past?big_(x,z):cell(x,z).st).push([x,W.land(x,z)-1.2,z,s*(v===k0+8?1.35:1),v,.8+R()*.3,(.9+R()*.2)/Math.sqrt(big),R()<.5?1:0]);stands++};
    for(let z=20;z<mz;z+=20)for(let x=20;x<mx;x+=20)stand(x+(R()-.5)*20,z+(R()-.5)*20,1);
    for(let z=-4300;z<mz+3300;z+=40)for(let x=-3900;x<mx+3900;x+=40){if(x>0&&x<mx&&z>0&&z<mz)continue;stand(x+(R()-.5)*38,z+(R()-.5)*38,1.7)}
    // wider spaced and wider clumps on the ranges beyond, drawn in larger pieces
    const rings=[];for(const[Q2,st,wide,lo,hi]of[[3000,84,3.4,3900,9400],[6000,190,7,9400,21000]]){const M=new Map();rings.push([Q2,M]);
      for(let z=-hi;z<mz+hi;z+=st)for(let x=-hi;x<mx+hi;x+=st){if(x>-lo&&x<mx+lo&&z>-lo&&z<mz+lo)continue;const X=x+(R()-.5)*st*.95,Z=z+(R()-.5)*st*.95,y=W.land(X,Z);if(y<2.5)continue;const[t,,cov,on]=this.type(X,Z);if(cov<0||t===12||R()>this.standCover(t,this.sky(X,Z,t,cov,on))*(on?1:W.dry(X,Z)))continue;const cl=this.cleared(X,Z,t);if(cl&&R()<cl[0])continue;
        const v=k0+(t===2?R()*3|0:t===3||t===10?3+(R()*2|0):t===1||t===0?8:5+(R()*3|0)),k=Math.floor(X/Q2)+','+Math.floor(Z/Q2);let C=M.get(k);if(!C)M.set(k,C=[]);if(thin<1&&hash(X|0,Z|0)>thin)continue;const s=wide*wider*(.8+R()*.4);C.push([X,y-3,Z,s*(v===k0+8?1.35:1),v,.8+R()*.3,(.85+R()*.3)/s*(v===k0+8?1.2:1),R()<.5?1:0]);stands++}}
    this.count=count;this.standCount=stands;
    const board=(C,mat)=>{const M=new Float32Array(C.length*16);let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];C.forEach((r,i)=>{M.set([r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]],i*16);for(let q=0;q<3;q++){a[q]=Math.min(a[q],r[q]);b[q]=Math.max(b[q],r[q])}});
      const m=new BABYLON.Mesh('far',this.sc),v=new BABYLON.VertexData();v.positions=[0,0,0,1,0,0,1,1,0,0,1,0];v.uvs=[0,0,1,0,1,1,0,1];v.indices=[0,1,2,0,2,3];v.applyToMesh(m);m.material=mat;m.isPickable=false;m.thinInstanceSetBuffer('matrix',M,16,true);m.freezeWorldMatrix();m.doNotSyncBoundingInfo=true;m.setBoundingInfo(new BABYLON.BoundingInfo(V(a[0]-40,a[1],a[2]-40),V(b[0]+40,b[1]+70,b[2]+40)));m.setEnabled(false);return m};
    const wideC=new Map();for(const[k,C]of cells){const[a,b]=k.split(',').map(Number);if(!(C.ind&&C.ind.length)){if(C.st.length){const K=Math.floor(a/3)+','+Math.floor(b/3);let S=wideC.get(K);if(!S)wideC.set(K,S=[]);for(const q of C.st)S.push(q)}continue}this.cells.push({x:(a+.5)*Q,z:(b+.5)*Q,ind:C.ind&&C.ind.length?board(C.ind,this.farMat):null,st:C.st.length?board(C.st,C.ind&&C.ind.length?this.standNear:this.standMat):null})}
    for(const[k,C]of wideC){const[a,b]=k.split(',').map(Number);this.cells.push({x:(a+.5)*Q*3,z:(b+.5)*Q*3,ind:null,st:board(C,this.standMat),big:Q*3})}wideC.clear();
    for(const[k,C]of outer){const[a,b]=k.split(',').map(Number);this.cells.push({x:(a+.5)*1500,z:(b+.5)*1500,ind:null,st:board(C,this.standMat),big:1500})}
    for(const[Q2,M]of rings)for(const[k,C]of M){const[a,b]=k.split(',').map(Number);this.cells.push({x:(a+.5)*Q2,z:(b+.5)*Q2,ind:null,st:board(C,this.standMat),big:Q2})}
    cells.clear();outer.clear();for(const r of rings)r[1].clear();cuts.length=0;vines.clear();
    this.undergrowth()}
  // how much of the sky the mapped plants of a type cover here, 0 to 1. Past the edge of the map the types keep the mean cover they have on it.
  sky(x,z,t,cov,on){if(!on&&(x<0||z<0||x>this.w.X1||z>this.w.Z1))cov=this.mean[t]??cov;return clamp(SHADY[t]?Math.max(.9,cov):cov,0,.97)}
  // crowns dropped at random cover 1-exp(-n*area) of the ground: turned round, this gives the chance that a tree stands on each `room` square metres
  cover(t,cov,hh=12,room=33){if(t>11)return[.012,.16,.72,.1,.2,.5,.85][t-12];if(t===1)return .95;const h=Math.round(hh>4?hh:12),k=t*100+Math.min(h,99);let A=this.crowns.get(k);
    if(A===undefined){A=0;let n=0;for(const[nm,q]of MIX[t]){if(nm==='shrub')continue;const K=this.kinds[this.first[KIND[nm]]],f=nm==='redwood'||nm==='fir'?Math.max(h,22)*1.05/K.h:clamp(h/12*.45+.55,.7,1.35)*.98;A+=q*.7854*(K.w*f*.86)**2;n+=q}A/=n;this.crowns.set(k,A)}
    return Math.min(1,-Math.log(1-cov)*room/A)}
  standCover(t,cov){return t>11||t===1?this.cover(t,cov):Math.min(1,-Math.log(1-cov)*.5)}
  wild(){const g=new Geo(),q=rng(12),st=hex('#5c7a34');for(let i=0;i<9;i++){const x=(q()-.5)*1.1,z=(q()-.5)*1.1,h=.16+q()*.24,a=q()*6.28,r=.055+q()*.025;g.face([[x-.008,0,z],[x+.008,0,z],[x,h,z]],st,[0,1,.01]);g.face([0,1,2,3,4].map(k=>[x+Math.cos(a+k*1.257)*r,h+.012*(k%2),z+Math.sin(a+k*1.257)*r]),[1,1,1],[0,1,0]);for(const e of[a,a+1.57])g.face([[x-Math.cos(e)*r,h+.045,z-Math.sin(e)*r],[x+Math.cos(e)*r,h+.045,z+Math.sin(e)*r],[x,h-.02,z]],[.92,.92,.92],[0,1,.2])}return g}
  undergrowth(){ // grass in the open, ferns under the redwoods, all close to the track
    const W=this.w,L=W.line,R=rng(55),tuft=new Geo(),q=rng(2);for(let i=0;i<9;i++){const a=q()*6.28,x=(q()-.5)*1,z=(q()-.5)*1,w=.045,h=.3+q()*.45;tuft.face([[x-Math.cos(a)*w,0,z-Math.sin(a)*w],[x+Math.cos(a)*w,0,z+Math.sin(a)*w],[x+(q()-.5)*.4,h,z+(q()-.5)*.4]],[hex('#8d8a48'),hex('#8d8a48'),hex('#dcc67e')],[0,1,.01])}
    this.tuftMat=W.mat('tuft',{diffuseColor:new BABYLON.Color3(...YEAR.blade)});const wild=this.wild();W.vernal.flowers(wild);
    const bush=[new Tree(9).shrub({cell:5}),new Tree(14).shrub({cell:10})],fern=new Tree(8).fern();
    for(let a=0;a<L.len;a+=240){const b=Math.min(a+240,L.len),G={M:[],C:[]},F={M:[],C:[]},B=[{M:[],C:[]},{M:[],C:[]}],ms=[];if(W.tuns.some(t=>a>t[0]+60&&b<t[1]-60))continue;
      for(let i=0,n=MEM.lite?1900:5200;i<n;i++){const s=a+R()*(b-a);if(W.inT(s,2))continue;const lat=(R()<.5?-1:1)*(3.9+R()*R()*52),[x,,z]=L.off(s,lat),td=W.s2(W.td,x,z);if(td<3.8||W.s2(W.cd,x,z)<4.5||W.s2(W.rd,x,z)<.7||W.atDepot(x,z,1))continue;const fd=W.life.at(x,z),[t,,cov]=fd?[0,0,0]:this.type(x,z),shady=SHADY[t];if(W.inStreet(s,10)||W.part.bare&&R()<W.part.bare(s)||t===16&&R()<.7||t===12&&td>13&&(W.farm.crop(x,z)||W.farm.tended(x,z)))continue;if(fd&&td>7&&R()<.75)continue;if(!fd&&td>7.5&&R()<(shady?.2:.13)){if(this.stumpAt(x,z,1.3))continue;const o=B[R()*2|0],k=.55+R()*R()*1.5,f=.75+R()*.4;o.M.push(...BABYLON.Matrix.Compose(V(k,k*(.8+R()*.5),k),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,W.h(x,z)-.15,z)).asArray());o.C.push(f,f,f,1);continue}
        if(shady?(R()>.72||td<4.6):R()>.85)continue;const o=shady?F:G,f=.8+R()*.4,k=shady?.6+R()*.7:.6+R()*.8;o.M.push(...BABYLON.Matrix.Compose(V(k,k*(.8+R()*.4),k),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,W.h(x,z)-.06,z)).asArray());o.C.push(f,f,f,1)}
      if(G.M.length){const m=tuft.mesh('grass',this.sc,this.tuftMat);W.inst(m,G.M,G.C);ms.push(m)}if(F.M.length){const m=fern.mesh('fern',this.sc,this.mat);W.inst(m,F.M,F.C);ms.push(m)}B.forEach((q,i)=>{if(q.M.length){const m=bush[i].mesh('bush',this.sc,this.mat);W.inst(m,q.M,q.C);ms.push(m)}});
      W.groups.push({s:(a+b)/2,r:420,ms,u:1});
      // poppies, mustard and lupine in drifts, for the spring
      {const M=[],C=[];for(let i=0;i<1500&&M.length<16*420;i++){const s=a+R()*(b-a),lat=(R()<.5?-1:1)*(4.4+R()*R()*44),[x,,z]=L.off(s,lat),q=noise(x/17,z/17);if(q<.52||R()>(q-.45)*4||W.inT(s,2)||W.s2(W.td,x,z)<4.2||W.s2(W.cd,x,z)<5||W.s2(W.rd,x,z)<1||W.atDepot(x,z,1)||W.inStreet(s,10))continue;const[t]=W.life.at(x,z)?[0]:this.type(x,z);if(SHADY[t]||t===16&&R()<.6||this.isHouse(x,z))continue;const k=.7+R()*.6,h=noise(x/31+40,z/31),c=h<.44?[.98,.52,.08]:h<.58?[.95,.86,.2]:h<.66?[.45,.42,.85]:[.98,.6,.1],f=.85+R()*.25;M.push(...BABYLON.Matrix.Compose(V(k,k,k),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,W.h(x,z)-.03,z)).asArray());C.push(c[0]*f,c[1]*f,c[2]*f,1)}if(M.length){const m=wild.mesh('wildflowers',this.sc,W.solid);W.inst(m,M,C);W.groups.push({s:(a+b)/2,r:420,ms:[m],u:1,when:YEAR.bloom})}}}
    // soft shadows under trees near the line
    const by=new Map();for(const N of this.near.values())for(const r of N){const n=this.kinds[r[4]].name;if(r[9]||W.s2(W.td,r[0],r[2])>90||(W.s2(W.td,r[0],r[2])>46&&R()<.55))continue;const k=(r[2]/200|0)*100+(r[0]/200|0);let S=by.get(k);if(!S)by.set(k,S={x:r[0],z:r[2],M:[]});W.blot(S.M,r[0],r[2],n==='shrub'?1.1*r[3]:n==='redwood'||n==='fir'?3.4*r[3]:Math.min(5,this.kinds[r[4]].w*.36*r[3]))}
    this.shades=[...by.values()].map(S=>{const m=W.shadeInst(S.M);return{m,x:S.x,z:S.z}})}
  update(p,far){
    if(!this.f){this.f={};this.near01=this.near2=null}
    const c=this.sc.activeCamera??this.sc.cameras[0],R=this.nearR;this.near01=this.trees(p,c,this.near01,[0,1],6,7);this.near2=this.trees(p,c,this.near2,[2],R>200?20:6,R>200?22:7);
    SURF.apples=this.apples;if(this.leafDay!==SKY.day){this.leafDay=SKY.day;const A=YEAR.leaf.flatMap((_,i)=>YEAR.ph(i)[0]),B=YEAR.leaf.flatMap((_,i)=>YEAR.ph(i)[1]);for(const m of[this.farMat,this.standMat,this.standNear]){m.setArray4('phA',A);m.setArray4('phB',B)}}
    SURF.fx=p.x;SURF.fz=p.z;SURF.nearR=this.nearR;const rk=SURF.reach;const hills=this.hills||11000,fo=V(p.x,0,p.z);for(const m of[this.farMat,this.standMat,this.standNear]){m.setVector3('focus',fo);m.setFloat('farR',far);m.setFloat('hillR',hills)}
    for(const g of this.cells){const d=Math.hypot(g.x-p.x,g.z-p.z),r=g.big?g.big*.714:this.cellR,up=Math.max(0,Math.abs(p.y-(g.y??=this.w.land(g.x,g.z)))),n3=Math.hypot(Math.max(0,d-r),Math.max(0,up-160)),f3=Math.hypot(d+r,up+160),a=!!g.ind&&n3<far,b=!!g.st&&d-r<hills&&(!g.ind||f3>far-320),v=(a?1:0)+(b?2:0);if(g.v!==v){g.v=v;g.ind?.setEnabled(a);g.st?.setEnabled(b)}}
    for(const g of this.extra){const on=Math.hypot(g.x-p.x,g.z-p.z)<(g.far?g.far():g.r*rk)&&(!g.when||!!g.when[SKY.season]);if(g.on!==on){g.on=on;g.m.setEnabled(on)}}
    for(const g of this.shades){const d=Math.hypot(g.x-p.x,g.z-p.z),on=d<620*rk;if(g.on!==on){g.on=on;g.m.setEnabled(on)}if(on)g.m.visibility=clamp((620*rk-d)/160,0,1)}}
  levels(){const R=this.nearR;return[0,R>125?45+(R-125)*.24:R*.36,R>125?82+(R-125)*.5:R*.66,0]}
  // fills the model trees for some detail levels: whole 50 m squares at a time, and only those the camera can turn to before the next refill
  trees(p,cam,o,lvs,step,pad){
    const tv=Math.tan(cam.fov/2)*1.03,asp=this.sc.getEngine().getAspectRatio(cam),pit=Math.abs(cam.rotation.x),fw=Math.cos(pit)-tv*Math.sin(pit),half=fw>.15?Math.atan2(tv*asp,fw):4,yaw=cam.rotation.y,turn=o?Math.abs(Math.atan2(Math.sin(yaw-o.yaw),Math.cos(yaw-o.yaw))):0;
    if(o&&Math.hypot(p.x-o.x,p.z-o.z)<=step&&(o.half>Math.PI||turn+Math.min(half,4)<=o.half)&&!(o.half>half+.9))return o;
    o={x:p.x,z:p.z,yaw,half:half+.35};const R=this.nearR+pad,E=this.levels(),bw=this.nearR*.07,A=Math.floor((p.x-R)/50),B=Math.floor((p.x+R)/50),C=Math.floor((p.z-R)/50),D=Math.floor((p.z+R)/50),S=[],Q=this.sets??=new Map();
    for(let i=A;i<=B;i++)for(let j=C;j<=D;j++){const key=i*1000+j;if(!this.near.has(key))continue;const dx=i*50+25-p.x,dz=j*50+25-p.z,d=Math.hypot(dx,dz);if(d-36>R)continue;
      if(o.half<Math.PI&&d>110&&Math.abs(Math.atan2(Math.sin(Math.atan2(dx,dz)-yaw),Math.cos(Math.atan2(dx,dz)-yaw)))>o.half+Math.atan((50+step)/d))continue;S.push([d,key])}
    S.sort((a,b)=>a[0]-b[0]);const out=new Map(); // nearest first, so hidden leaves are never painted
    for(const[d,key]of S){const F=this.packed(key);F.used=SURF.t;for(const lv of lvs){const lo=lv?E[lv]-bw-pad:-1,hi=lv<2?E[lv+1]+pad:R;if(d+36<lo||d-36>hi)continue;const all=d-36>=lo&&d+36<=hi;for(const b of F){const k=b.v*3+lv;let q=out.get(k);if(!q)out.set(k,q=[]);if(all)q.push(b,0,b.n);else{ // a square on the edge of a level: tree by tree
          let a=-1;for(let n=0;n<=b.n;n++){const r=n<b.n?Math.hypot(b.M[n*16+12]-p.x,b.M[n*16+14]-p.z):0,ok=n<b.n&&r>=lo&&r<hi;if(ok&&a<0)a=n;if(!ok&&a>=0){q.push(b,a,n);a=-1}}}}}}
    this.kinds.forEach((K,v)=>{for(const lv of lvs){const m=K.l[lv],q=out.get(v*3+lv);let n=0;if(q)for(let i=0;i<q.length;i+=3)n+=q[i+2]-q[i+1];m.setEnabled(n>0);if(!n)continue;let g=m.pack;const fresh=!g||g.cap<n;
        if(fresh){const cap=Math.ceil(n*1.4)+32;g=m.pack={cap,M:new Float32Array(cap*16),C:new Float32Array(cap*4),G:new Float32Array(cap*4),W:new Float32Array(cap*4)}}
        let u=0;for(let i=0;i<q.length;i+=3){const b=q[i],a=q[i+1],e=q[i+2],w=a===0&&e===b.n,W=b.W[lv];g.M.set(w?b.M:b.M.subarray(a*16,e*16),u*16);g.C.set(w?b.C:b.C.subarray(a*4,e*4),u*4);g.G.set(w?b.G:b.G.subarray(a*4,e*4),u*4);g.W.set(w?W:W.subarray(a*4,e*4),u*4);u+=e-a}
        if(fresh){m.doNotSyncBoundingInfo=true;m.thinInstanceSetBuffer('matrix',g.M,16,false);m.thinInstanceSetBuffer('color',g.C,4,false);m.thinInstanceSetBuffer('gauge',g.G,4,false);m.thinInstanceSetBuffer('wire',g.W,4,false);m.thinInstanceCount=n}
        else{m.thinInstanceCount=n;for(const k of['matrix','color','gauge','wire'])m.thinInstancePartialBufferUpdate(k,n,0)}}});
    if(Q.size>9000)for(const[k,F]of Q)if(F.used<SURF.t-20)Q.delete(k);return o}
  packed(key){ // the trees of one square, laid out ready to copy to the graphics card
    if(this.setsR!==this.nearR){this.sets.clear();this.setsR=this.nearR}let F=this.sets.get(key);if(F)return F;F=[];const E=this.levels(),by=new Map();for(const r of this.near.get(key)){let L=by.get(r[4]);if(!L)by.set(r[4],L=[]);L.push(r)}
    for(const[v,L]of by){const n=L.length,b={v,n,M:new Float32Array(n*16),C:new Float32Array(n*4),G:new Float32Array(n*4),W:[0,1,2].map(()=>new Float32Array(n*4))};L.forEach((r,i)=>{const s=r[3],co=Math.cos(r[8])*s,si=Math.sin(r[8])*s,G=r[10]??=this.gauge(r[0],r[2]),w=r[11]??=(G[3]>-999&&this.wireAt(G[4]))||[0,0];
        b.M.set([co,0,-si,0,0,s*r[6],0,0,si,0,co,0,r[0],r[1],r[2],1],i*16);b.C.set([r[5],r[5],r[5]*.96,1],i*4);b.G.set([G[0],G[1],G[2],G[3]],i*4);for(let l=0;l<3;l++)b.W[l].set([w[0],w[1],E[l],E[l+1]],i*4)});F.push(b)}
    this.sets.set(key,F);return F}
  // open ground out to 300 m from the rails, sown a piece at a time ahead of the train when the grass is turned up
  meadow(s){const W=this.w,g=SURF.grass,L=W.line,S=this.meads??=Array.from({length:Math.ceil(L.len/120)},(_,i)=>({s:i*120+60,on:false}));let made=0;
    if(g<=1.2){if(this.meadOn)for(const q of S)if(q.ms){q.ms.forEach(m=>m.dispose());q.ms=null}this.meadOn=0;return}this.meadOn=1;const r=300*g;
    for(const q of S){const d=Math.abs(q.s-s);if(!q.ms&&d<r+260&&!made){q.ms=this.sow(q.s-60,Math.min(L.len,q.s+60));q.on=true;made=1}else if(q.ms&&d>r+700){q.ms.forEach(m=>m.dispose());q.ms=null}
      if(q.ms){const on=d<r+120;if(q.on!==on){q.on=on;q.ms.forEach(m=>m.setEnabled(on))}}}}
  sow(a,b){const W=this.w,L=W.line,R=rng(7e4+a|0),G={M:[],C:[]},F={M:[],C:[]},loop=W.part.loop,sea=W.part.sea!=null;if(W.tuns.some(t=>a>t[0]+60&&b<t[1]-60))return[];
    if(!this.tuft){const g=new Geo(),q=rng(5);for(let i=0;i<13;i++){const a=q()*6.28,x=(q()-.5)*2.1,z=(q()-.5)*2.1,w=.055,h=.3+q()*.5;g.face([[x-Math.cos(a)*w,0,z-Math.sin(a)*w],[x+Math.cos(a)*w,0,z+Math.sin(a)*w],[x+(q()-.5)*.45,h,z+(q()-.5)*.45]],[hex('#8d8a48'),hex('#8d8a48'),hex('#dcc67e')],[0,1,.01])}this.tuft=g;this.frond=new Tree(8).fern()}
    for(let i=0;i<7000;i++){const s=a+R()*(b-a),l=(R()<.5?-1:1)*(34+R()*266),[x,,z]=L.off(s,l);if(x<4||z<4||x>W.X1-4||z>W.Z1-4)continue;const td=W.s2(W.td,x,z);if(td<Math.abs(l)*.8&&td<200||W.s2(W.cd,x,z)<4.5||W.s2(W.rd,x,z)<.7)continue;const fd=W.life.at(x,z);if(fd&&R()<.7)continue;const[t]=fd?[0]:this.type(x,z),sh=SHADY[t];if(sh&&R()<.55||t===16||t===12&&loop&&W.farm.crop(x,z))continue;const y=W.h(x,z);if(sea&&y<2||R()>W.town(x,z)||this.isHouse(x,z))continue;
      const o=sh?F:G,f=.8+R()*.4,k=(sh?.8:.7)+R()*.7;o.M.push(...BABYLON.Matrix.Compose(V(k,k*(.75+R()*.4),k),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,y-.08,z)).asArray());o.C.push(f,f,f,1)}
    return[[G,this.tuft,this.tuftMat,'grass'],[F,this.frond,this.mat,'fern']].filter(q=>q[0].M.length).map(([q,g,mat,n])=>{const m=g.mesh(n,this.sc,mat);W.inst(m,q.M,q.C);return m})}
  gauge(x,z){ // the stretch of track a tree stands beside: branches are cut back to clear the train there
    const W=this.w,L=W.line;if(W.s2(W.td,x,z)>26)return[0,0,0,-9999];let b=0,m=1e9;for(let i=0;i<L.n;i+=4){const q=(L.x[i]-x)**2+(L.z[i]-z)**2;if(q<m){m=q;b=i}}
    let s=b*L.st;m=1e9;for(let u=s-20;u<=s+20;u+=1){const a=L.at(u),q=(a.x-x)**2+(a.z-z)**2;if(q<m){m=q;b=u}}if(W.inT(b,-14))return[0,0,0,-9999];const a=L.at(b);return[a.x,a.z,Math.atan2(a.tx,a.tz),a.y,b]}
  blocked(p,t){ // how many crowns stand between the camera and the train
    let n=0;const dx=t.x-p.x,dy=t.y-p.y,dz=t.z-p.z,l=dx*dx+dz*dz||1,L=Math.sqrt(l),seen=new Set();
    for(let u=0;u<=L;u+=20)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=(Math.floor((p.x+dx*u/L)/50)+a)*1000+Math.floor((p.z+dz*u/L)/50)+b;if(seen.has(k))continue;seen.add(k);const N=this.near.get(k);if(!N)continue;
      for(const r of N){const s=((r[0]-p.x)*dx+(r[2]-p.z)*dz)/l;if(s<.04||s>.97)continue;const k=this.kinds[r[4]];if(Math.hypot(p.x+dx*s-r[0],p.z+dz*s-r[2])<k.w*r[3]*.42&&p.y+dy*s<r[1]+k.h*r[3]*r[6]*.93)n++}}return n}
  light(cam,sun,hemi,fog,k){const s=sun.intensity,h=hemi.intensity,up=cam.getDirection(BABYLON.Axis.Y);for(const m of[this.farMat,this.standMat,this.standNear]){m.setVector3('eye',cam.position);m.setVector3('camUp',up);m.setVector3('sunD',sun.direction);m.setColor3('sunC',sun.diffuse.scale(s));m.setColor3('skyC',hemi.diffuse.scale(h));m.setColor3('gndC',hemi.groundColor.scale(h));m.setColor3('fogC',fog);m.setFloat('fogK',k);m.setFloat('time',SURF.t)}this.w.water.light(cam,sun,fog,k);this.w.town_.light(cam,sun,fog,k);this.w.thin.light(cam,sun,hemi,fog,k);if(this.w.skyM)this.w.skyLight();this.w.cards.light(cam,sun,hemi,fog,k)}
}
SL.fn(Flora.prototype.plant,function*(){const thin=MEM.trees/100,wider=Math.min(1.6,Math.pow(thin,-.3)),keepOut=MEM.lite?420:1e9,F=this.w.life,sea=this.w.part.sea!=null,cuts=[],cut=(x,z,r,h,old)=>cuts.push([x,z,r,h,old]);
    const L=this.w.line,W=this.w,R=rng(404),X=[],{nx,nz,cell:c}=W.d,mx=nx*c-14,mz=nz*c-14,Q=MEM.lite?600:300,cells=new Map(),near=new Map();this.cells=[];this.cellR=Q*.7071+3;this.near=near;let count=0;const tally=this.tally={};
    // distance to the track on a coarse grid
    const gw=Math.ceil(mx/60)+2,gh=Math.ceil(mz/60)+2,gd=new Float32Array(gw*gh);for(let j=0;j<gh;j++){if(SL.due())yield;for(let i=0;i<gw;i++){if(SL.due())yield;{let q=1e9;for(let k=0;k<L.n;k+=8){if(SL.due())yield;q=Math.min(q,Math.hypot(L.x[k]-i*60,L.z[k]-j*60));}gd[j*gw+i]=q}}}
    const house=new Map();const HS=[...W.houses,...W.yardClear];for(const u of HS){if(SL.due())yield;{const k=(u[0]/20|0)*8192+(u[1]/20|0);let A=house.get(k);if(!A)house.set(k,A=[]);A.push(u)}}const NT=new Map();for(const u of W.noTree){if(SL.due())yield;for(let a=(u[0]-u[2])/40|0;a<=((u[0]+u[2])/40|0);a++){if(SL.due())yield;for(let b=(u[1]-u[2])/40|0;b<=((u[1]+u[2])/40|0);b++){if(SL.due())yield;{const k=a*8192+b;let A=NT.get(k);if(!A)NT.set(k,A=[]);A.push(u)}}}}const isHouse=(x,z)=>{if(W.town_.box&&!W.town_.free(x,z,0,[.9,.9]))return true;const N=NT.get((x/40|0)*8192+(z/40|0));if(N)for(const u of N)if(Math.hypot(u[0]-x,u[1]-z)<u[2])return true;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const A=house.get(((x/20|0)+a)*8192+(z/20|0)+b);if(A)for(const u of A)if(Math.hypot(u[0]-x,u[1]-z)<9)return true}return false};this.isHouse=isHouse;
    const cell=(x,z)=>{const a=Math.floor(x/Q),b=Math.floor(z/Q),k=a+','+b;let C=cells.get(k);if(!C){const i=Math.round((a+.5)*Q/60),j=Math.round((b+.5)*Q/60),D=i>=0&&j>=0&&i<gw&&j<gh?gd[j*gw+i]:1e9;cells.set(k,C={ind:D<600+Q?[]:null,st:[]})}return C};
    for(let j=0;j<gh-1;j++){if(SL.due())yield;for(let i=0;i<gw-1;i++){if(SL.due())yield;{const D=gd[j*gw+i];if(D>1200)continue;const room=D<190?33:52,n=3600/room;
      for(let k=0;k<n;k++){if(SL.due())yield;{const x=i*60+R()*60,z=j*60+R()*60;if(x<8||z<8||x>mx+6||z>mz+6)continue;const C=cell(x,z);if(!C.ind)continue;
        if(F.at(x,z))continue;let[t,hh,cov]=this.type(x+(R()-.5)*18,z+(R()-.5)*18);const cd=W.s2(W.cd,x,z);if(cd<5.5||W.s2(W.rd,x,z)<1.6||sea&&W.h(x,z)<3)continue;if(!W.part.loop&&cd<17&&R()<.6)t=8;if(t===12&&W.s2(W.td,x,z)<17||W.farm&&cd>=13&&this.type(x,z)[0]===12&&W.farm.tended(x,z))continue;
        let young=0;const cl=this.cleared(x,z,t);if(R()>this.cover(t,this.sky(x,z,t,cov),hh,room)*W.town(x,z)*this.grazed(x,z)*(cl?1-cl[0]:1)){if(cl&&cl[1]>3&&R()<cl[0]*.5)young=cl[1];else{if(cl&&D<360&&R()<cl[0]*.5&&W.s2(W.td,x,z)>7)cut(x,z,.5+R()*.9,.7+R()*1.2,1);continue}}
        const g=MIX[t];let q=R(),nm=g[0][0];for(const[a,b]of g){if(SL.due())yield;{if((q-=b)<=0){nm=a;break}}}if(young&&R()<.45)nm='shrub';
        const td=W.s2(W.td,x,z),tall=nm==='redwood'||nm==='fir';if(td<(nm==='shrub'?5:tall?6.3:8.4)||W.atDepot(x,z)||isHouse(x,z))continue;
        const hm=hh>4?hh:12,base_=n=>this.kinds[this.first[KIND[n]]].h;let base=base_(nm);const[old,felled]=tall||nm==='tanoak'?this.age(x,z):[1,0];if(felled>.5&&R()<felled){if(tall&&D<360&&R()<.62)cut(x,z,(nm==='redwood'?.75:.5)*(.7+R()*.9),.7+R()*1.5,1);if(R()<.16)nm=R()<.6?'shrub':'tanoak'}else if(tall&&felled&&R()<felled&&D<240&&td>9)cut(x+2.5,z+1.5,.7+R()*.8,.8+R()*1.2,1);
        const tall2=nm==='redwood'||nm==='fir';let H=nm==='fruit'?3.6+R()*1.5:nm==='euc'?base*(.55+R()*.6):nm==='willow'||nm==='cypress'?base*(.6+R()*.55):tall2?clamp(Math.max(hm,22)*(.74+R()*.62)*old,old<.6?6:11,old>1.3?84:60):nm==='shrub'?(base=base_(nm))*(.9+R()*1.1):nm==='buckeye'?base*(.75+R()*.5):base*clamp((hm/12)*.45+.55,.7,1.35)*(.78+R()*.5);
        if(young&&nm!=='shrub')H=Math.min(H,young*(.4+R()*.45));if(R()<.1&&nm!=='shrub')H*=.55;if(nm==='shrub'&&tall)H=1.6+R()*2.4;const v=this.first[KIND[nm]]+(nm==='shrub'?0:R()<.5?0:1),s=H/this.kinds[v].h,y=W.h(x,z)-.12;
        if(td<18){const G=this.gauge(x,z);
          if(G[3]>-999&&H>4.4&&nm!=='shrub'){const w=this.wireAt(G[4]),lat=(x-G[0])*Math.cos(G[2])-(z-G[1])*Math.sin(G[2]);if(w&&(lat*w[0]>0||Math.abs(lat-w[0])<1.8)&&Math.abs(lat-w[0])<2.7+(tall2?1.5:.4)*s){if(td>4.6)cut(x,z,(nm==='redwood'?.9:nm==='fir'?.62:.42)*s,.45+R()*.4,0);continue}}
          if(G[3]>-999&&Math.hypot(G[0]-x,G[1]-z)<(nm==='redwood'?3.7+1.55*s:nm==='fir'?3.7+1.2*s:nm==='shrub'?4.6:5.6))continue} // trunks stay clear of the cars
        if(thin<1&&hash(x*7|0,z*7|0)>thin)continue;
        const slim=tall2&&old>1?Math.min(old,1.75):1,rec=[x,y,z,s/slim,v,(.84+R()*.32),(.93+R()*.14)*slim,R()<.5?1:0,R()*6.28,SHADY[t]?1:0];tally[nm]=(tally[nm]||0)+1;count++;C.ind.push(rec);if(D>keepOut)continue;
        const nk=(x/50|0)*1000+(z/50|0);let N=near.get(nk);if(!N)near.set(nk,N=[]);N.push(rec)}}}}}
    // big trees left standing by the line, whose limbs meet over the train
    if(!W.part.loop)for(let u=90;u<L.len-60;u+=6){if(SL.due())yield;{if(noise(u/85,6)<.47||R()<.3||W.inT(u,25)||W.inBridge(u,8))continue;const sd=W.wlat(u)>0||W.wlat(u-60)>0||W.wlat(u+60)>0?-1:1,la=sd*(5.9+R()*1.7),p=L.off(u,la),x=p[0],z=p[2],g=MIX[this.type(x,z)[0]].filter(q=>/oak|bay|maple|tanoak|madrone|black/.test(q[0]));
      if(!g.length||F.at(x,z)||W.town(x,z)<.9||W.atDepot(x,z)||isHouse(x,z)||W.s2(W.cd,x,z)<5||W.s2(W.rd,x,z)<1.6||Math.abs(W.h(x,z)-p[1])>3.5)continue;{const w=this.wireAt(u);if(w&&Math.abs(w[0]-la)<3.2)continue}let q=R()*g.reduce((a,b)=>a+b[1],0),nm=g[0][0];for(const[a,b]of g){if(SL.due())yield;{if((q-=b)<=0){nm=a;break}}}
      const v=this.first[KIND[nm]]+(R()<.5?0:1),k=this.kinds[v],s=Math.max((12.5+R()*4)/k.h,(13+R()*3)/k.w),C=cell(x,z);if(!C.ind)continue;const rec=[x,W.h(x,z)-.15,z,s,v,.88+R()*.26,Math.min(1.15,16/(k.h*s)),R()<.5?1:0,R()*6.28,1];C.ind.push(rec);const nk=(x/50|0)*1000+(z/50|0);if(!near.has(nk))near.set(nk,[]);near.get(nk).push(rec);count++;this.arch=(this.arch||0)+1}}
    // orchards in rows, and the vines
    const vines=new Map();for(const q of F.F){if(SL.due())yield;{const o=q.use==='orchard'||q.use==='citrus',v=q.use==='vines';if(!o&&!v)continue;const st=o?6.4:2.6,P=[];if(q.box)for(let z=q.box[2]+3;z<q.box[3];z+=st){if(SL.due())yield;for(let x=q.box[0]+3;x<q.box[1];x+=st){if(SL.due())yield;P.push([x,z]);}}else for(let s=q.s[0]+4;s<q.s[1]-2;s+=st){if(SL.due())yield;for(let l=q.l[0]+4;l<q.l[1]-2;l+=st){if(SL.due())yield;{const p=L.off(s,q.k*l);P.push([p[0],p[2]])}}}
      for(const[x0,z0]of P){if(SL.due())yield;{const x=x0+(R()-.5)*.5,z=z0+(R()-.5)*.5;if(!F.at(x,z)||W.s2(W.rd,x,z)<1.6||W.s2(W.cd,x,z)<11||isHouse(x,z)||R()<.05||W.atDepot(x,z))continue;const y=W.h(x,z);if(v){const k=(x/150|0)+','+(z/150|0);let A=vines.get(k);if(!A)vines.set(k,A={x,z,M:[],C:[]});const f=.45+R()*.13;A.M.push(...BABYLON.Matrix.Compose(V(f,f*1.15,f),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,y+.12,z)).asArray());const c=.95+R()*.35;A.C.push(c,c*1.04,c*.8,1);continue}
        const nm=q.use==='citrus'?'bay':'fruit',vv=this.first[KIND[nm]]+(R()<.5?0:1),H=(q.use==='citrus'?3.4:4.1)*(.85+R()*.3),s=H/this.kinds[vv].h,rec=[x,y-.1,z,s,vv,.95+R()*.25,.95+R()*.1,R()<.5?1:0,R()*6.28,0],C=cell(x,z);if(!C.ind)C.ind=[];C.ind.push(rec);const nk=(x/50|0)*1000+(z/50|0);if(!near.has(nk))near.set(nk,[]);near.get(nk).push(rec);count++}}}}
    if(W.farm)count+=(yield*SL.m(this,'crops',[R,gd,gw,gh,cell,vines]));
    this.extra=[];const vm=new Tree(21).shrub({cell:9});for(const A of vines.values()){if(SL.due())yield;{const m=vm.mesh('vines',this.sc,this.mat);W.inst(m,A.M,A.C);this.extra.push({m,x:A.x,z:A.z,r:900})}}
    if(W.farm)(yield*SL.m(this,'rowMeshes',[]));
    // stumps
    // no stump under a living tree, nor two stumps in one another
    const kept=new Map(),near2=(m,x,z,f)=>{const a=x/50|0,b=z/50|0;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const N=m.get(i*1000+j);if(N)for(const r of N)if(f(r))return true}return false};
    this.stumpAt=(x,z,p)=>near2(kept,x,z,c=>Math.hypot(c[0]-x,c[1]-z)<c[2]*1.32+p);
    {const own=cuts.filter(([x,z,r])=>{if(W.s2(W.rd,x,z)<1.2||near2(near,x,z,t=>Math.hypot(t[0]-x,t[2]-z)<r*1.32+(this.kinds[t[4]].name==='shrub'?1.1*t[3]:this.kinds[t[4]].name==='redwood'?1.5+1.2*t[3]:.9+.8*t[3]))||this.stumpAt(x,z,r*1.32+.3))return false;const k=(x/50|0)*1000+(z/50|0);if(!kept.has(k))kept.set(k,[]);kept.get(k).push([x,z,r]);return true});this.cutsDropped=cuts.length-own.length;cuts.length=0;cuts.push(...own)}
    {const by=new Map(),g=[0,1].map(o=>{const G=new Geo(),b=o?hex('#4a3b31'):hex('#6a5646'),tp=o?hex('#8b7d6c'):hex('#c79f6e');G.cyl(1.32,1.05,.35,0,-.1,0,'y',b,12,false).cyl(1.05,.97,.95,0,.52,0,'y',b.map(v=>v*1.12),12,false);const cx=G.p.length/3;G.face(Array.from({length:12},(_,i)=>[Math.cos(i/12*6.28319)*.97,1+(o?Math.sin(i*2.3)*.05:0),Math.sin(i/12*6.28319)*.97]),tp,[0,1,0]);G.face(Array.from({length:10},(_,i)=>[Math.cos(i/10*6.28319)*.5,1.03,Math.sin(i/10*6.28319)*.5]),tp.map(v=>v*.82),[0,1,0]);return G});
      for(const[x,z,r,h,o]of cuts){if(SL.due())yield;{const k=(x/240|0)+','+(z/240|0)+','+o;let A=by.get(k);if(!A)by.set(k,A={x,z,o,M:[],C:[]});A.M.push(...BABYLON.Matrix.Compose(V(r,h,r),BABYLON.Quaternion.FromEulerAngles((R()-.5)*.08,R()*6.28,(R()-.5)*.08),V(x,W.h(x,z)-.05,z)).asArray());const f=.75+R()*.4;A.C.push(f,f,f,1)}}this.stumps=cuts.length;
      for(const A of by.values()){if(SL.due())yield;{const m=g[A.o].mesh('stumps',this.sc,W.post);W.inst(m,A.M,A.C);this.extra.push({m,x:A.x,z:A.z,r:620})}}}
    // stands over all the land, seen where single trees are not drawn
    const k0=this.kinds.length;const outer=new Map(),big_=(x,z)=>{const k=Math.floor(x/1500)+','+Math.floor(z/1500);let C=outer.get(k);if(!C)outer.set(k,C=[]);return C};let stands=0;const stand=(x,z,big)=>{if(F.at(x,z))return;const past=big>1;let[t,,cov,on]=this.type(x,z);if(cov<0||sea&&W.land(x,z)<2.5||x>0&&z>0&&x<mx&&z<mz&&W.s2(W.rd,x,z)<2)return;const cl=this.cleared(x,z,t);if(R()>this.standCover(t,this.sky(x,z,t,cov,on))*W.town(x,z)*this.grazed(x,z)*1.05*(cl?1-cl[0]:1))return;if(thin<1&&hash(x*7|0,z*7|0)>thin)return;big*=wider;const[old,fel]=t===2||t===3||t===10?this.age(x,z):[1,0];if(fel>.5&&R()<.12)t=1;if(t>11)return this.farStand(x,z,t,past,k0,(X,Z,s,v)=>{(past?big_(X,Z):cell(X,Z).st).push([X,W.land(X,Z)-.6,Z,s,v,.82+R()*.3,.9+R()*.2,R()<.5?1:0]);stands++},R);if(t!==1&&t!==0)big*=old<.6?.55:Math.min(1.08,old+.08);
      const v=k0+(t===2?R()*3|0:t===3||t===10?3+(R()*2|0):t===1||(t===0&&R()<.4)?8:5+(R()*3|0)),s=(.8+R()*.4)*big;(past?big_(x,z):cell(x,z).st).push([x,W.land(x,z)-1.2,z,s*(v===k0+8?1.35:1),v,.8+R()*.3,(.9+R()*.2)/Math.sqrt(big),R()<.5?1:0]);stands++};
    for(let z=20;z<mz;z+=20){if(SL.due())yield;for(let x=20;x<mx;x+=20){if(SL.due())yield;stand(x+(R()-.5)*20,z+(R()-.5)*20,1);}}
    for(let z=-4300;z<mz+3300;z+=40){if(SL.due())yield;for(let x=-3900;x<mx+3900;x+=40){if(SL.due())yield;{if(x>0&&x<mx&&z>0&&z<mz)continue;stand(x+(R()-.5)*38,z+(R()-.5)*38,1.7)}}}
    // wider spaced and wider clumps on the ranges beyond, drawn in larger pieces
    const rings=[];for(const[Q2,st,wide,lo,hi]of[[3000,84,3.4,3900,9400],[6000,190,7,9400,21000]]){if(SL.due())yield;{const M=new Map();rings.push([Q2,M]);
      for(let z=-hi;z<mz+hi;z+=st){if(SL.due())yield;for(let x=-hi;x<mx+hi;x+=st){if(SL.due())yield;{if(x>-lo&&x<mx+lo&&z>-lo&&z<mz+lo)continue;const X=x+(R()-.5)*st*.95,Z=z+(R()-.5)*st*.95,y=W.land(X,Z);if(y<2.5)continue;const[t,,cov,on]=this.type(X,Z);if(cov<0||t===12||R()>this.standCover(t,this.sky(X,Z,t,cov,on))*(on?1:W.dry(X,Z)))continue;const cl=this.cleared(X,Z,t);if(cl&&R()<cl[0])continue;
        const v=k0+(t===2?R()*3|0:t===3||t===10?3+(R()*2|0):t===1||t===0?8:5+(R()*3|0)),k=Math.floor(X/Q2)+','+Math.floor(Z/Q2);let C=M.get(k);if(!C)M.set(k,C=[]);if(thin<1&&hash(X|0,Z|0)>thin)continue;const s=wide*wider*(.8+R()*.4);C.push([X,y-3,Z,s*(v===k0+8?1.35:1),v,.8+R()*.3,(.85+R()*.3)/s*(v===k0+8?1.2:1),R()<.5?1:0]);stands++}}}}}
    this.count=count;this.standCount=stands;
    const board=(C,mat)=>{const M=new Float32Array(C.length*16);let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];C.forEach((r,i)=>{M.set([r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]],i*16);for(let q=0;q<3;q++){a[q]=Math.min(a[q],r[q]);b[q]=Math.max(b[q],r[q])}});
      const m=new BABYLON.Mesh('far',this.sc),v=new BABYLON.VertexData();v.positions=[0,0,0,1,0,0,1,1,0,0,1,0];v.uvs=[0,0,1,0,1,1,0,1];v.indices=[0,1,2,0,2,3];v.applyToMesh(m);m.material=mat;m.isPickable=false;m.thinInstanceSetBuffer('matrix',M,16,true);m.freezeWorldMatrix();m.doNotSyncBoundingInfo=true;m.setBoundingInfo(new BABYLON.BoundingInfo(V(a[0]-40,a[1],a[2]-40),V(b[0]+40,b[1]+70,b[2]+40)));m.setEnabled(false);return m};
    const wideC=new Map();for(const[k,C]of cells){if(SL.due())yield;{const[a,b]=k.split(',').map(Number);if(!(C.ind&&C.ind.length)){if(C.st.length){const K=Math.floor(a/3)+','+Math.floor(b/3);let S=wideC.get(K);if(!S)wideC.set(K,S=[]);for(const q of C.st){if(SL.due())yield;S.push(q)}}continue}this.cells.push({x:(a+.5)*Q,z:(b+.5)*Q,ind:C.ind&&C.ind.length?board(C.ind,this.farMat):null,st:C.st.length?board(C.st,C.ind&&C.ind.length?this.standNear:this.standMat):null})}}
    for(const[k,C]of wideC){if(SL.due())yield;{const[a,b]=k.split(',').map(Number);this.cells.push({x:(a+.5)*Q*3,z:(b+.5)*Q*3,ind:null,st:board(C,this.standMat),big:Q*3})}}wideC.clear();
    for(const[k,C]of outer){if(SL.due())yield;{const[a,b]=k.split(',').map(Number);this.cells.push({x:(a+.5)*1500,z:(b+.5)*1500,ind:null,st:board(C,this.standMat),big:1500})}}
    for(const[Q2,M]of rings){if(SL.due())yield;for(const[k,C]of M){if(SL.due())yield;{const[a,b]=k.split(',').map(Number);this.cells.push({x:(a+.5)*Q2,z:(b+.5)*Q2,ind:null,st:board(C,this.standMat),big:Q2})}}}
    cells.clear();outer.clear();for(const r of rings){if(SL.due())yield;r[1].clear();}cuts.length=0;vines.clear();
    if(SL.due())yield;(yield*SL.m(this,'undergrowth',[]))});
SL.fn(Flora.prototype.undergrowth,function*(){ // grass in the open, ferns under the redwoods, all close to the track
    const W=this.w,L=W.line,R=rng(55),tuft=new Geo(),q=rng(2);for(let i=0;i<9;i++){if(SL.due())yield;{const a=q()*6.28,x=(q()-.5)*1,z=(q()-.5)*1,w=.045,h=.3+q()*.45;tuft.face([[x-Math.cos(a)*w,0,z-Math.sin(a)*w],[x+Math.cos(a)*w,0,z+Math.sin(a)*w],[x+(q()-.5)*.4,h,z+(q()-.5)*.4]],[hex('#8d8a48'),hex('#8d8a48'),hex('#dcc67e')],[0,1,.01])}}
    this.tuftMat=W.mat('tuft',{diffuseColor:new BABYLON.Color3(...YEAR.blade)});const wild=this.wild();(yield*SL.m(W.vernal,'flowers',[wild]));
    const bush=[new Tree(9).shrub({cell:5}),new Tree(14).shrub({cell:10})],fern=new Tree(8).fern();
    for(let a=0;a<L.len;a+=240){if(SL.due())yield;{const b=Math.min(a+240,L.len),G={M:[],C:[]},F={M:[],C:[]},B=[{M:[],C:[]},{M:[],C:[]}],ms=[];if(W.tuns.some(t=>a>t[0]+60&&b<t[1]-60))continue;
      for(let i=0,n=MEM.lite?1900:5200;i<n;i++){if(SL.due())yield;{const s=a+R()*(b-a);if(W.inT(s,2))continue;const lat=(R()<.5?-1:1)*(3.9+R()*R()*52),[x,,z]=L.off(s,lat),td=W.s2(W.td,x,z);if(td<3.8||W.s2(W.cd,x,z)<4.5||W.s2(W.rd,x,z)<.7||W.atDepot(x,z,1))continue;const fd=W.life.at(x,z),[t,,cov]=fd?[0,0,0]:this.type(x,z),shady=SHADY[t];if(W.inStreet(s,10)||W.part.bare&&R()<W.part.bare(s)||t===16&&R()<.7||t===12&&td>13&&(W.farm.crop(x,z)||W.farm.tended(x,z)))continue;if(fd&&td>7&&R()<.75)continue;if(!fd&&td>7.5&&R()<(shady?.2:.13)){if(this.stumpAt(x,z,1.3))continue;const o=B[R()*2|0],k=.55+R()*R()*1.5,f=.75+R()*.4;o.M.push(...BABYLON.Matrix.Compose(V(k,k*(.8+R()*.5),k),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,W.h(x,z)-.15,z)).asArray());o.C.push(f,f,f,1);continue}
        if(shady?(R()>.72||td<4.6):R()>.85)continue;const o=shady?F:G,f=.8+R()*.4,k=shady?.6+R()*.7:.6+R()*.8;o.M.push(...BABYLON.Matrix.Compose(V(k,k*(.8+R()*.4),k),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,W.h(x,z)-.06,z)).asArray());o.C.push(f,f,f,1)}}
      if(G.M.length){const m=tuft.mesh('grass',this.sc,this.tuftMat);W.inst(m,G.M,G.C);ms.push(m)}if(F.M.length){const m=fern.mesh('fern',this.sc,this.mat);W.inst(m,F.M,F.C);ms.push(m)}B.forEach((q,i)=>{if(q.M.length){const m=bush[i].mesh('bush',this.sc,this.mat);W.inst(m,q.M,q.C);ms.push(m)}});
      W.groups.push({s:(a+b)/2,r:420,ms,u:1});
      // poppies, mustard and lupine in drifts, for the spring
      {const M=[],C=[];for(let i=0;i<1500&&M.length<16*420;i++){if(SL.due())yield;{const s=a+R()*(b-a),lat=(R()<.5?-1:1)*(4.4+R()*R()*44),[x,,z]=L.off(s,lat),q=noise(x/17,z/17);if(q<.52||R()>(q-.45)*4||W.inT(s,2)||W.s2(W.td,x,z)<4.2||W.s2(W.cd,x,z)<5||W.s2(W.rd,x,z)<1||W.atDepot(x,z,1)||W.inStreet(s,10))continue;const[t]=W.life.at(x,z)?[0]:this.type(x,z);if(SHADY[t]||t===16&&R()<.6||this.isHouse(x,z))continue;const k=.7+R()*.6,h=noise(x/31+40,z/31),c=h<.44?[.98,.52,.08]:h<.58?[.95,.86,.2]:h<.66?[.45,.42,.85]:[.98,.6,.1],f=.85+R()*.25;M.push(...BABYLON.Matrix.Compose(V(k,k,k),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,W.h(x,z)-.03,z)).asArray());C.push(c[0]*f,c[1]*f,c[2]*f,1)}}if(M.length){const m=wild.mesh('wildflowers',this.sc,W.solid);W.inst(m,M,C);W.groups.push({s:(a+b)/2,r:420,ms:[m],u:1,when:YEAR.bloom})}}}}
    // soft shadows under trees near the line
    const by=new Map();for(const N of this.near.values()){if(SL.due())yield;for(const r of N){if(SL.due())yield;{const n=this.kinds[r[4]].name;if(r[9]||W.s2(W.td,r[0],r[2])>90||(W.s2(W.td,r[0],r[2])>46&&R()<.55))continue;const k=(r[2]/200|0)*100+(r[0]/200|0);let S=by.get(k);if(!S)by.set(k,S={x:r[0],z:r[2],M:[]});W.blot(S.M,r[0],r[2],n==='shrub'?1.1*r[3]:n==='redwood'||n==='fir'?3.4*r[3]:Math.min(5,this.kinds[r[4]].w*.36*r[3]))}}}
    this.shades=[...by.values()].map(S=>{const m=W.shadeInst(S.M);return{m,x:S.x,z:S.z}})});
