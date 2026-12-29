// What the farms grew about 1923 besides fruit trees: vegetables, berries, seed and flowers, each with its own look, rows and months in the ground.
// Which district grew what is on record (notes/crops1923.md). Which single field held which crop, the shares and the exact planting days are guesses.
'use strict';
const FIELDS={
  // rows apart, height and breadth of a full-grown row in metres; day of the year planted, days to full size, day cleared (past 365: the next year;
  // 0 planted and 0 cleared: always there); color of the plants seen from far off
  C:{
    tomato:[1.9,.62,1.5,115,75,300,'#5c7038'],stringbean:[1.7,1.95,.55,125,55,285,'#55713a'],drybean:[1.3,.42,.8,135,45,265,'#6b7c40'],pea:[1.4,.62,.85,305,95,520,'#7d9a5c'],
    onion:[1.3,.46,.6,10,95,235,'#7f9a78'],garlic:[1.3,.48,.55,310,110,550,'#86996b'],potato:[1.4,.55,1,65,55,235,'#56703a'],beet:[1.3,.5,.8,40,85,290,'#55773a'],
    cabbage:[1.35,.36,.85,195,75,455,'#7e9c86'],cauliflower:[1.45,.6,.9,200,80,425,'#74917a'],sprout:[1.5,.85,.75,175,95,440,'#6d8b6f'],artichoke:[2.3,1.15,1.8,0,0,0,'#8c9d88'],
    lettuce:[1.3,.26,.62,60,50,325,'#93ad55'],celery:[1.45,.6,.55,185,85,400,'#7fa04f'],asparagus:[2.3,1.4,1.1,150,45,330,'#8aa062'],rhubarb:[1.7,.72,1.2,0,0,0,'#64843c'],
    cucumber:[1.9,.34,1.6,130,50,265,'#66833f'],melon:[2.2,.32,1.9,125,60,260,'#70894a'],corn:[1.35,2.25,.85,120,75,300,'#6f8a3c'],strawberry:[1.35,.24,.75,0,0,0,'#5a7c3b'],
    loganberry:[2.3,1.4,.8,70,40,335,'#5a7340'],alfalfa:[1.7,.42,1.95,0,0,0,'#5f8a3a'],hops:[2.4,5.4,.9,100,60,262,'#6d8a3e'],violets:[1.3,.22,.7,280,40,480,'#56694a'],
    chrysanth:[1.4,.9,.7,140,110,330,'#7d8450'],onionseed:[1.4,1.05,.6,20,120,220,'#a3ae97'],lettuceseed:[1.4,1.1,.7,40,120,250,'#a8a558'],sweetpea:[1.6,1.25,.6,40,90,215,'#93819a'],radishseed:[1.4,.95,.8,30,90,205,'#a99fae']},
  // districts: share of all fields given over from orchard to vegetables, share of the hay land in alfalfa, what stands for each general use, and what a
  // market garden grows side by side in strips
  R:{
    valley:{add:.08,alf:.12,row:{tomato:.32,garden:.24,stringbean:.12,pea:.08,strawberry:.08,cucumber:.05,onion:.05,corn:.06},garden:['tomato','stringbean','cucumber','lettuce','cabbage','corn','cauliflower','celery','onion','strawberry','potato','artichoke']},
    alviso:{add:.06,alf:.16,row:{tomato:.2,strawberry:.18,garden:.18,asparagus:.14,pea:.1,potato:.08,beet:.06,onion:.06},garden:['celery','strawberry','cauliflower','lettuce','onion','cabbage','tomato','asparagus']},
    gilroy:{add:.08,alf:.25,row:{tomato:.4,garlic:.14,onion:.1,garden:.12,potato:.1,drybean:.14},seed:{onionseed:.34,lettuceseed:.26,radishseed:.2,sweetpea:.2},garden:['tomato','garlic','onion','strawberry','celery','pea','cabbage','corn']},
    hollister:{add:.03,alf:.3,row:{drybean:.3,potato:.12,garlic:.1,onion:.18,tomato:.3},seed:{onionseed:.4,lettuceseed:.24,radishseed:.24,sweetpea:.12},garden:['onion','tomato','garlic','corn']},
    pajaro:{add:.05,alf:.08,row:{lettuce:.3,potato:.24,drybean:.24,garden:.22},berries:{strawberry:.6,loganberry:.4},garden:['lettuce','strawberry','cabbage','potato','cauliflower','onion','corn']},
    santacruz:{add:0,alf:.06,row:{garden:.44,sprout:.18,artichoke:.16,potato:.12,drybean:.1},berries:{strawberry:.4,loganberry:.6},garden:['cabbage','lettuce','cauliflower','sprout','artichoke','potato','pea','onion']},
    coast:{add:0,alf:0,row:{artichoke:.56,sprout:.32,pea:.06,potato:.06},garden:['artichoke','sprout']},
    castroville:{add:0,alf:.14,row:{artichoke:.12,drybean:.32,potato:.24,lettuce:.2,garden:.12},berries:{strawberry:.7,loganberry:.3},garden:['lettuce','potato','cabbage','onion','artichoke']},
    monterey:{add:0,alf:.05,row:{garden:.5,potato:.3,drybean:.2},garden:['lettuce','potato','cabbage','onion','artichoke','strawberry']},
    peninsula:{add:.02,alf:.08,row:{garden:.6,chrysanth:.14,potato:.08,pea:.1,strawberry:.08},garden:['cabbage','cauliflower','lettuce','potato','artichoke','pea','celery','corn']},
    colma:{add:0,alf:0,row:{garden:.46,cabbage:.2,sprout:.08,potato:.12,violets:.08,artichoke:.06},garden:['cabbage','lettuce','pea','beet','artichoke','cauliflower','sprout','violets','potato']},
    washington:{add:.05,alf:.16,row:{tomato:.24,beet:.18,pea:.12,cucumber:.12,garden:.12,potato:.08,asparagus:.06,strawberry:.05,cauliflower:.03},garden:['cauliflower','cucumber','tomato','strawberry','pea','rhubarb','onion','corn']},
    eden:{add:.05,alf:.08,row:{rhubarb:.18,tomato:.2,pea:.18,garden:.14,cucumber:.08,asparagus:.1,strawberry:.06,beet:.06},garden:['rhubarb','pea','tomato','cauliflower','cucumber','strawberry','lettuce']},
    oakland:{add:0,alf:0,row:{garden:1},garden:['cabbage','cauliflower','lettuce','celery','onion','pea','rhubarb','potato','corn','artichoke']},
    strait:{add:0,alf:0,row:{garden:.5,tomato:.3,potato:.2},garden:['tomato','cabbage','onion','corn','lettuce']},
    amador:{add:.02,alf:.2,row:{tomato:.24,potato:.16,hops:.1,beet:.2,drybean:.1,garden:.2},garden:['tomato','cucumber','corn','onion','cabbage']},
    tracy:{add:0,alf:.35,row:{drybean:.5,melon:.2,corn:.2,potato:.1},garden:['corn','melon','tomato']},
    delta:{add:0,alf:.3,row:{potato:.22,drybean:.24,asparagus:.18,onion:.14,celery:.05,corn:.05,melon:.05,garden:.07},garden:['tomato','onion','celery','cabbage','melon','corn']}},
  // landscapes of each district, by their keys; the San Jose plain is the rule where nothing is said
  K:[['pajaro',/^[45]$/],['gilroy',/^[678]$/],['hollister',/^H/],['santacruz',/^(3|U\d|B1)$/],['coast',/^D1$/],['castroville',/^O[12]$/],['monterey',/^O[34]$/],['alviso',/^(F1|KA|KB|M1)$/],['peninsula',/^(P[23]|R5|L3|Z\d)$/],
    ['colma',/^(P[45]|R[1-4]|Y1|V[23]|X1|N\d+|A1)$/],['washington',/^(F2|N1|I1|KC|WA)$/],['eden',/^(P8|I[23]|RB3)$/],['strait',/^P[90]$/],['oakland',/^(P[67]|I4|RB|KY|O[AR]\d|AL)/],['amador',/^W[BC]$/],['tracy',/^W[DEFG]$/],['delta',/^(WH|WI|SK|CA$)/]],
  region(part){return this.R[part.farms]||this.R[this.K.find(k=>k[1].test(part.key||''))?.[0]||'valley']},
  pick(o,h){let n=0;for(const k in o)n+=o[k];h*=n;let q;for(q in o)if((h-=o[q])<=0)return q;return q},
  // the general use of a parcel is already drawn; this says what stands on it
  choose(p,part){const r=this.region(part),a=hash(p.i*3+417,p.j*5+88),b=hash(p.i*11+29,p.j*3+611);if(p.use==='pasture')return p;if(ORCH[p.use]){if(a<r.add)p.use='row'}else if(p.use==='hay'&&a<r.alf){p.use='row';p.crop='alfalfa'}
    if(p.crop||ORCH[p.use]||p.use==='hay'||p.use==='vines')return p;const o={beets:{beet:1},berries:r.berries||{strawberry:1},seed:r.seed||{lettuceseed:1},row:r.row}[p.use];p.crop=o?this.pick(o,b):'tomato';
    // a garden is six strips along the rows, no two neighbours alike
    if(p.crop==='garden'){const G=r.garden,n=G.length;let k=b*977|0;p.strips=Array.from({length:6},(_,i)=>G[(k+=1+(hash(p.i+i*7,p.j+i*13)*(n-1)|0))%n])}return p},
  at(p,v){return p.strips?p.strips[clamp((v-p.j*136)/22.667|0,0,5)]:p.crop},
  // how far along a crop is on a day: 0 not there, 1 full grown. The shader does the same sum
  grown(k,day=SKY.day){const c=this.C[k];if(!c[5])return 1;const a=((day-c[3])%365+365)%365;return a>c[5]-c[3]?0:clamp(a/c[4],0,1)},
  tint(F,p,x,z,m){const k=this.at(p,F.uv(x,z)[1]),c=this.C[k],g=this.grown(k),soil=mix(hex('#8d7850'),hex('#7a6748'),m);return mix(soil,hex(c[6]),(k==='alfalfa'?.8:.52)*g*(.85+m*.3))},

  // ---- pictures of the rows, painted in code: for each crop 3 m of row from the side (left) and from above (right)
  sheet(sc){return World.rowPics??=this.paint(sc)},
  paint(sc){const N=Object.keys(this.C),W=512,H=128,c=document.createElement('canvas'),q=MEM.lite?2:1;c.width=W*2/q;c.height=H*N.length/q;const x=c.getContext('2d',{willReadFrequently:true});x.scale(1/q,1/q);
    N.forEach((k,i)=>{for(const top of[0,1]){x.save();x.translate(top*W,i*H);x.beginPath();x.rect(0,0,W,H);x.clip();this.draw(x,k,top,rng(300+i*2+top),W,H);x.restore()}});
    const d=x.getImageData(0,0,c.width,c.height).data,w=W/q,h=H/q;for(let i=0;i<d.length;i+=4){const l=d[i]*.35+d[i+1]*.5+d[i+2]*.15,k=d[i+1]>d[i]&&d[i+1]>d[i+2]?.7:.92;d[i]=(l+(d[i]-l)*k)*1.06;d[i+1]=l+(d[i+1]-l)*k;d[i+2]=(l+(d[i+2]-l)*k)*.92} // sun and dust take the edge off the greens // clear places take the picture's own color, so that far-off edges do not go dark
    for(let i=0;i<N.length;i++)for(const t of[0,1]){let r=0,g=0,b=0,n=0;const f=(y,e)=>((i*h+y)*c.width+t*w+e)*4;for(let y=0;y<h;y+=2)for(let e=0;e<w;e+=2){const a=f(y,e);if(d[a+3]>200){r+=d[a];g+=d[a+1];b+=d[a+2];n++}}n=n||1;for(let y=0;y<h;y++)for(let e=0;e<w;e++){const a=f(y,e);if(d[a+3]<60){d[a]=r/n;d[a+1]=g/n;d[a+2]=b/n;d[a+3]=2}else d[a+3]=255}}
    const t=BABYLON.RawTexture.CreateRGBATexture(new Uint8Array(d.buffer),c.width,c.height,sc,true,false,BABYLON.Texture.TRILINEAR_SAMPLINGMODE);t.name='rows';t.hasAlpha=true;t.anisotropicFilteringLevel=8;t.wrapU=t.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;c.width=c.height=0;return t},
  draw(x,k,top,R,W,H){
    const col=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`,dot=(X,Y,r,f,e=1)=>{x.fillStyle=f;x.beginPath();x.ellipse(X,Y,r,r*e,0,0,7);x.fill()},line=(X,Y,A,B,w,f)=>{x.strokeStyle=f;x.lineWidth=w;x.beginPath();x.moveTo(X,Y);x.lineTo(A,B);x.stroke()};
    const leaf=(X,Y,a,l,w,f)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=f;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.45,-w,l,0);x.quadraticCurveTo(l*.45,w,0,0);x.fill();x.restore()};
    // a hedge of small leaves: hue, saturation, darkest and lightest, leaf size, how much of the height is solid, how ragged the edge
    const hedge=(hu,sa,l0,l1,sz,full=.72,rag=.22,n=950)=>{for(let i=0;i<n;i++){const t=i/n,X=R()*W,e=H*(1-full-rag*(.5+.5*Math.sin(X/W*6.283*5+1.3)*Math.cos(X/W*6.283*2))),Y=top?H*(.5+(R()-.5)*(.74+.2*Math.sin(X/W*6.283*6))):e+Math.pow(R(),.8)*(H-e),L=l0+(l1-l0)*(top?.35+.65*t*R():clamp((1-(Y-e)/(H-e))*.75+R()*.35,0,1));leaf(X,Y,R()*6.28,sz*(.7+R()*.6),sz*.42,col(hu+(R()-.5)*14,sa+(R()-.5)*10,L))}};
    const spots=(n,r,f,y0=.25,y1=.95)=>{for(let i=0;i<n;i++)dot(R()*W,H*(top?.18+R()*.64:y0+R()*(y1-y0)),r*(.8+R()*.4),f(R()))};
    // single plants set out along the row
    const each=(n,f)=>{for(let i=0;i<n;i++)f((i+.5)*W/n+(R()-.5)*8,i)};
    // broad leaves standing out from a crown
    const rosette=(n,len,wid,hu,sa,l0,l1,m=15,up=1)=>each(n,X=>{for(let i=0;i<m;i++){const t=i/m;if(top){const a=i*2.4+R()*.4,l=len*(1.05-.55*t);leaf(X,H/2,a,l,wid*(1-.3*t),col(hu+(R()-.5)*8,sa,l0+(l1-l0)*t+R()*4))}else{const a=-Math.PI/2+((i*.618)%1-.5)*2*(1.45-t*.75)*up;leaf(X,H-2,a,len*(.8+R()*.35),wid,col(hu+(R()-.5)*8,sa,l0+(l1-l0)*(.25+.75*t)+R()*4))}}});
    const strap=(n,hu,sa,l0,l1,w,lean)=>{for(let i=0;i<n;i++){const X=R()*W,Y=top?H*(.3+R()*.4):H,a=top?R()*6.28:-Math.PI/2+(R()-.5)*lean,l=top?26+R()*26:H*(.6+R()*.38);leaf(X,Y,a,l,w,col(hu+(R()-.5)*10,sa,l0+(l1-l0)*R()))}};
    const stakes=(gap,w)=>{if(!top)for(let X=gap/2;X<W;X+=gap)line(X,0,X+(R()-.5)*4,H,w,col(32,22,38))};
    ({
      tomato(){hedge(98,34,15,38,15,.62,.3);spots(top?26:34,5.2,q=>q<.72?col(6+q*8,74,42):col(78,45,45))},
      stringbean(){stakes(64,5);for(let i=0;i<8&&!top;i++)line(0,6+i*15,W,8+i*15,1.2,col(40,20,55));hedge(102,38,16,40,13,.8,.14,1100);if(!top)for(let i=0;i<80;i++){const X=R()*W,Y=20+R()*90;line(X,Y,X+2,Y+13,2.4,col(92,42,46))}},
      drybean(){hedge(92,36,20,42,14,.6,.3)},
      pea(){hedge(108,26,24,50,11,.6,.36);spots(46,3,()=>'#f1f2e6',.2,.7)},
      onion(){strap(420,118,20,26,52,3.2,.75)},garlic(){strap(330,92,24,30,54,4.4,.7)},
      potato(){hedge(100,34,15,36,16,.6,.3);spots(22,3.4,q=>q<.6?'#ece8ee':'#b9a3c6',.12,.45)},
      beet(){rosette(9,top?56:118,top?15:19,103,42,17,40,17,.8)},
      cabbage(){rosette(7,top?60:88,top?25:30,150,16,28,50,13,1.15);each(7,X=>{for(let i=0;i<4;i++)dot(X+(R()-.5)*6,top?H/2:H*.62,(top?25:29)-i*5,col(128,22,48+i*6),.86)})},
      cauliflower(){rosette(6,top?62:112,top?20:24,140,18,26,48,17,.85);if(top)each(6,X=>{for(let i=0;i<24;i++)dot(X+(R()-.5)*22,H/2+(R()-.5)*22,5,col(48,40,84+R()*8))})},
      sprout(){if(!top)each(8,X=>{line(X,H,X,34,9,col(95,20,48));for(let i=0;i<42;i++)dot(X+(R()-.5)*20,46+R()*78,4.4,col(100,30,34+R()*20))});each(8,X=>{for(let i=0;i<13;i++){const a=top?i*2.4:-Math.PI/2+((i*.618)%1-.5)*3.3;leaf(X,top?H/2:36,a,top?48:40,top?14:15,col(142,18,28+R()*22))}})},
      artichoke(){const n=2,L=top?118:150;each(n,X=>{for(let i=0;i<30;i++){const t=i/30,a=top?i*2.4:-Math.PI/2+((i*.618)%1-.5)*2.9*(1-.35*t),l=L*(top?.9-.3*t:.75+R()*.35),l0=27+t*20+R()*6;x.save();x.translate(X,top?H/2:H);x.rotate(a);x.fillStyle=col(104,11,l0);for(let j=2;j<9;j++){const s=j/9;for(const e of[-1,1]){x.beginPath();x.moveTo(l*s-9,0);x.lineTo(l*s+10,e*19*Math.sin(s*2.7));x.lineTo(l*s+7,0);x.fill()}}line(0,0,l,0,3,col(100,14,l0+18));x.restore()}for(let i=0;i<4;i++){const px=X+(i-1.5)*(top?26:42),py=top?H/2+(R()-.5)*40:16+R()*22;if(!top)line(X,H*.7,px,py,4,col(98,16,40));dot(px,py,9,col(98,18,38),1.1);dot(px,py-2,5,col(98,20,52))}})},
      lettuce(){rosette(9,top?38:74,top?21:26,84,42,34,60,12,1.3);each(9,X=>dot(X,top?H/2:H*.7,top?14:22,col(82,46,60),.9))},
      celery(){for(let i=0;i<150&&!top;i++){const X=R()*W;line(X,H,X+(R()-.5)*18,H*.4,4,col(82,34,46+R()*18))}hedge(92,44,24,46,13,top?.7:.24,.24,620);if(!top)hedge(92,44,24,46,13,.5,.2,170)},
      asparagus(){for(let i=0;i<46&&!top;i++){const X=R()*W;line(X,H,X+(R()-.5)*50,H*.15,2.2,col(84,26,40))}for(let i=0;i<4200;i++){const X=R()*W,Y=top?H*(.12+R()*.76):H*Math.pow(R(),.75);if(!top&&Y<H*(.12+.2*Math.sin(X/W*31.4)**2))continue;const a=R()*6.28;line(X,Y,X+Math.cos(a)*9,Y+Math.sin(a)*9,1.5,col(84+R()*14,30,28+R()*26))}},
      rhubarb(){if(!top)each(4,X=>{for(let i=0;i<11;i++)line(X,H,X+(i-5)*12,H*.42,6,col(350,46,40+R()*10))});each(4,X=>{for(let i=0;i<17;i++){const a=i*2.4,r=top?20+34*((i*.618)%1):0,px=X+(top?Math.cos(a)*r*1.2:(i-8)*8),py=top?H/2+Math.sin(a)*r*.75:H*(.2+R()*.34);x.save();x.translate(px,py);x.rotate(R()*6.28);x.fillStyle=col(100,38,22+R()*22);x.beginPath();x.ellipse(0,0,32,23,0,0,7);x.fill();line(-28,0,28,0,2,col(92,34,50));x.restore()}})},
      cucumber(){hedge(96,36,20,42,20,.5,.34,620);spots(20,4,()=>'#e8c83c',.3,.8)},
      melon(){hedge(94,28,24,46,16,.42,.3,560);each(top?5:4,X=>{const Y=top?H*(.25+R()*.5):H*.76;dot(X,Y,20,col(112,34,24),.8);for(let i=-2;i<3;i++)line(X-17,Y+i*5,X+17,Y+i*6,2,col(98,30,46))})},
      corn(){each(10,X=>{if(!top)line(X,H,X+(R()-.5)*6,16,5,col(78,34,38));for(let i=0;i<12;i++){const Y=top?H/2:22+i*8.4,s=i%2?1:-1,a=top?i*2.4+R():(s>0?-.5:Math.PI+.5)+(R()-.5)*.6;leaf(X,Y,a,44+R()*16,6.5,col(88+R()*8,40,24+R()*22))}if(!top){for(let i=0;i<7;i++)line(X,18,X+(i-3)*5,2+Math.abs(i-3)*2,2,col(44,46,58));dot(X+7,66,6,col(74,38,44),2)}else dot(X,H/2,6,col(44,46,58))})},
      strawberry(){hedge(106,40,18,40,15,.62,.24,760);spots(30,4,q=>q<.6?'#f4f3ec':'#c92b26',.35,.95)},
      loganberry(){stakes(170,8);if(!top)for(const y of[24,62])line(0,y,W,y,2,'#8b8478');hedge(100,28,18,38,13,.74,.2,980);spots(46,3.8,q=>q<.6?'#7a1f33':'#a8343a',.2,.9)},
      alfalfa(){hedge(98,42,24,46,9,.66,.26,1900);spots(60,2.6,()=>'#8574b0',.1,.4)},
      hops(){stakes(256,7);if(!top){for(let i=0;i<10;i++){const X=i*W/10+18;line(X,H,X+(R()-.5)*20,2,1.6,'#a89a78');for(let j=0;j<190;j++){const Y=4+R()*(H-4);leaf(X+(R()-.5)*(26-Y*.09),Y,R()*6.28,8,3.4,col(88+R()*14,38,20+R()*26))}for(let j=0;j<26;j++)dot(X+(R()-.5)*22,8+R()*80,2.3,col(72,42,60),1.3)}line(0,4,W,4,2,'#6e6452')}else hedge(94,38,24,46,9,.6,.2)},
      violets(){hedge(112,34,16,36,13,.6,.24,760);spots(120,3.2,()=>col(266+R()*14,46,42+R()*14),.2,.8)},
      chrysanth(){hedge(102,24,18,36,13,.74,.16,800);const f=q=>['#f2eee2','#e6b93a','#b8583c','#d9a0b4'][q*4|0];for(let i=0;i<90;i++){const X=R()*W,Y=top?H*(.16+R()*.68):8+R()*44,r=7+R()*4,c=f(((X/128|0)*.37+.1)%1);dot(X,Y,r,c);dot(X,Y,r*.45,'rgba(120,70,20,.3)')}},
      onionseed(){strap(200,116,18,30,48,3,.4);for(let i=0;i<95;i++){const X=R()*W,Y=top?H*(.16+R()*.68):10+R()*26;if(!top)line(X,H,X,Y,3,col(108,20,42));for(let j=0;j<12;j++)dot(X+(R()-.5)*13,Y+(R()-.5)*13,3,col(70,14,78+R()*14))}},
      lettuceseed(){for(let i=0;i<60&&!top;i++){const X=R()*W;line(X,H,X+(R()-.5)*20,14,3,col(78,24,44))}hedge(76,32,30,52,9,.7,.26,900);spots(240,2.6,q=>q<.6?'#e6d45a':'#efeadd',.08,.6)},
      sweetpea(){hedge(106,26,24,42,10,.76,.2,900);spots(330,5,q=>['#d47fa4','#8d6fb8','#f0e4ea','#b8405f','#e9b0c0'][q*5|0],.06,.72)},
      radishseed(){hedge(92,28,26,46,10,.66,.26,900);spots(420,3.4,q=>q<.55?'#efe6f0':'#c7a3cf',.06,.62)}
    })[k]()},

  // ---- rows as instances of one low hedge shape: two leaning sides and a top; `rowk` says which picture, and when it was planted
  model(far){const T=new Tree(5),L=far?12:6,n=2,w=L/n;const quad=(a,b,c,d,nr,t,lo,hi,fl)=>{const u=fl?[1,0]:[0,1],q=[[a,[u[0],1+t],lo],[b,[u[1],1+t],lo],[c,[u[1],t],hi],[d,[u[0],t],hi]].map(([p,uv,s])=>T.v(p,nr,[s,s,s],uv));T.i.push(q[0],q[1],q[2],q[0],q[2],q[3])};
    for(let i=0;i<n;i++){const x=-L/2+i*w,e=x+w,f=i%2;for(const s of[-1,1])quad([x,0,s*.5],[e,0,s*.5],[e,1,s*.17],[x,1,s*.17],[0,.86,s*.5],0,.62,1.02,f);quad([x,.74,-.43],[e,.74,-.43],[e,.74,.43],[x,.74,.43],[0,1,0],2,1.05,1.05,f)}
    if(!far)for(const e of[-1,1]){const x=e*(L/2-.03),a=T.v([x,0,-.5],[e*.5,.86,0],[.6,.6,.6],[.1,1]),b=T.v([x,0,.5],[e*.5,.86,0],[.6,.6,.6],[.38,1]),c=T.v([x-e*.1,.98,.3],[e*.5,.86,0],[1,1,1],[.33,0]),d=T.v([x-e*.1,.98,-.3],[e*.5,.86,0],[1,1,1],[.15,0]);T.i.push(a,b,c,a,c,d)}return T},
  id(k){return(this.ids??=Object.fromEntries(Object.keys(this.C).map((k,i)=>[k,i])))[k]},
  sow(W,p,u0,v0,D,ok,R,ry,out){const F=W.farm,near=MEM.lite?70:150,wide=MEM.lite?0:330,put=(x,z,M,c)=>{const k=(x/150|0)*4096+(z/150|0)+(c?.far?.5:0);let A=out.get(k);if(!A)out.set(k,A={x:((x/150|0)+.5)*150,z:((z/150|0)+.5)*150,far:c.far,M:[],C:[],K:[]});A.M.push(...M.asArray());A.C.push(...c.t,1);A.K.push(...c.k)};
    const trunk=(x,z)=>{for(let i=(x-4)/50|0;i<=((x+4)/50|0);i++)for(let j=(z-4)/50|0;j<=((z+4)/50|0);j++){const N=W.flora.near.get(i*1000+j);if(N)for(const t of N){const dx=t[0]-x,dz=t[2]-z;if(Math.abs(dx*F.c+dz*F.s)<4&&Math.abs(-dx*F.s+dz*F.c)<1.5)return true}}return false}; // no row runs through a tree
    const late=(hash(p.i+5,p.j+77)-.5)*22; // neighbours do not plant on the same day
    for(const far of wide?[0,1]:[0]){const len=far?12:6;for(let b=0;b<(p.strips?6:1);b++){const nm=p.strips?p.strips[b]:p.crop,[gap,h,w,d0,n,d1]=this.C[nm],lo=v0+(p.strips?b*22.667:0)+2.4+gap/2,hi=v0+(p.strips?(b+1)*22.667:136)-(p.strips&&b<5?.6:2.8),st=gap*(far?2:1),k=[this.id(nm),d1?(d0+late+365)%365:0,n,d1?d1-d0:999];
        for(let v=lo;v<hi;v+=st)for(let u=u0+(far?9:5);u<u0+199-(far?6:0);u+=len){const[x,z]=F.xz(u,v),d=D(x,z);if(far?d<=near||d>wide:d>near)continue;if(!ok(x,z,h>1.6?5.4:4.6)||W.s2(W.cd,x,z)<17||!far&&trunk(x,z))continue;const[xa,za]=F.xz(u-len/2,v),[xb,zb]=F.xz(u+len/2,v);if(far&&(!ok(xa,za,4)||!ok(xb,zb,4)))continue;const ya=W.h(xa,za),yb=W.h(xb,zb);if(Math.abs(ya-yb)>len*.2)continue;
          const f=.88+R()*.24;put(x,z,BABYLON.Matrix.Scaling(1,h*(.88+R()*.24),w*(far?1.7:.92+R()*.16)).multiply(BABYLON.Matrix.RotationZ(Math.atan2(yb-ya,len))).multiply(BABYLON.Matrix.RotationY(ry)).multiply(BABYLON.Matrix.Translation(x,(ya+yb)/2-.03,z)),{far,t:[f,f,f*.98],k})}}}},
  meshes(fl){const W=fl.w,sc=fl.sc,T=[this.model(0),this.model(1)];let m=null;for(const A of fl.rowKit.rows.values()){if(!m){m=W.mat('rows',{diffuseTexture:this.sheet(sc)});m.transparencyMode=1;m.useAlphaFromDiffuseTexture=true;m.alphaCutOff=.4;new Rows(m)}
      const o=T[A.far?1:0].mesh('croprow',sc,m);W.inst(o,A.M,A.C);o.thinInstanceSetBuffer('rowk',new Float32Array(A.K),4,true);A.M=A.C=A.K=null;fl.extra.push({m:o,x:A.x,z:A.z,r:A.far?560:330})}}
};
// chooses the picture and lets the row grow with the date. Nothing is built again when the day changes
class Rows extends BABYLON.MaterialPluginBase{
  constructor(mat){super(mat,'Rows',215,{ROWS:false});this._enable(true)}
  getClassName(){return'Rows'}
  isCompatible(){return true}
  prepareDefines(d){d.ROWS=true}
  getAttributes(a){a.push('rowk')}
  getUniforms(){return plainToo([{name:'rwD',size:4,type:'vec4'}])}
  bindForSubMesh(u){u.updateFloat4('rwD',SKY.day,Object.keys(FIELDS.C).length,SURF.t,SURF.wind)}
  getCustomCode(type){if(type!=='vertex')return null;return{CUSTOM_VERTEX_DEFINITIONS:'\nattribute vec4 rowk;\nfloat rwG;',
    CUSTOM_VERTEX_UPDATE_POSITION:`{float a=mod(rwD.x-rowk.y+730.,365.);rwG=rowk.w>900.?1.:a>rowk.w?0.:smoothstep(0.,1.,.08+.92*clamp(a/max(rowk.z,1.),0.,1.));positionUpdated.y*=rwG;positionUpdated.z*=mix(.3,1.,rwG);}`,
    CUSTOM_VERTEX_UPDATE_WORLDPOS:`{float tp=step(1.5,uvUpdated.y);uvUpdated=vec2((tp+clamp(uvUpdated.x,.003,.997))*.5,(floor(rowk.x+.5)+clamp(uvUpdated.y-tp*2.,.02,.98))/rwD.y);}
 if(rwG<.004)worldPos.xyz=finalWorld[3].xyz-vec3(0.,3.,0.);else{float s=sin(rwD.z*1.7+worldPos.x*.23+worldPos.z*.31)*.5+sin(rwD.z*2.9+worldPos.x*.9)*.2;worldPos.xz+=s*rwD.w*.05*positionUpdated.y*vec2(1.,.6);}`,
    CUSTOM_VERTEX_MAIN_END:''}}
}
