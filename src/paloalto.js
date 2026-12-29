// The Peninsular Railway's town cars in Palo Alto in 1923: North Palo Alto to Stanford by University Avenue, and Waverley Street to Stanford.
// On record: both routes and their end signs, the years (1906 and 1909 to 1925, the campus car to 1929), the buildings named here and their dates (notes_paloalto.md);
// street plan from the surveys of 1899 and 1953. Guesses: the cars (small ones in the company's red), the times, the exact corner and shape of most buildings.
'use strict';
{const{S0}=World.cab,Y=w=>w.part.key==='Z1'||w.part.key==='Z2',dark=hex('#28343a'),W=hex('#efece2'),sand=hex('#c9ac78'),sand2=hex('#b89a68'),tile=hex('#a5553c'),buff=hex('#dcc9a0'),gy=hex('#b8b3a8'),slate=hex('#545a5c'),wood=hex('#8f7d63'),grass=hex('#8f8a55');
// ---- the car: small, on one four-wheeled truck, in the company's dark red
const REC=[[hex('#d09a2c'),hex('#7a2420')],[hex('#6b4a16'),hex('#4d1714')],[hex('#efe0b8'),hex('#7a2420')]];
class PaloCar extends Birney{
  body(){const g=super.body();for(let i=0;i<g.c.length;i+=4)for(const[a,b]of REC)if(Math.abs(g.c[i]-a[0])<.004&&Math.abs(g.c[i+1]-a[1])<.004&&Math.abs(g.c[i+2]-a[2])<.004){g.c[i]=b[0];g.c[i+1]=b[1];g.c[i+2]=b[2];break}return g}
  letter(m,t,...a){}
  setup(){super.setup();for(const c of this.loco.m.getChildMeshes())if(/UNION/.test(c.material?.name||''))c.dispose();Train.prototype.letter.call(this,this.loco.m,'PENINSULAR RAILWAY',2.7,.2,1.285,2.83,0,'#6d1f1b','#e2c06a')}
  sign(par){const n=this.w.part.key==='Z1'?'N. PALO ALTO':'MAYFIELD';for(const e of[-1,1]){const p=BABYLON.MeshBuilder.CreatePlane('txt',{width:1.2,height:.2},this.sc);p.material=this.w.label(e>0?'STANFORD':n,1.2,.2,'#16140f','#f2ead2');p.parent=par;p.position.set(0,2.86,e*4.325);p.rotation.y=e>0?Math.PI:0;p.isPickable=false}}}
(World.smallCar??={}).pal=PaloCar;
{const sc=Sprite.car;Sprite.car=function(c){if(!/^palo/.test(window.ride?.line?.id||''))return sc.call(this,c);const w='#4a5b5c',sway=this.on?Math.sin(this.p*2.6)*.3:0;c.translate(0,sway);c.beginPath();c.moveTo(0,-18);c.lineTo(-13,-25);c.lineWidth=1.3;c.strokeStyle='#f6efdc';c.stroke();
  this.shapes(c,[['#8a2b26',-16,-14.4,32,10],['#7a2420',-15.4,-13.2,30.8,5],['#5a5650',-17.4,-14.4,-13,-17.4,13,-17.4,17.4,-14.4],['#2c3338',-8,-4.8,16,1.8],['#b98a55',16.5,-2.2,4,1.1]]);c.fillStyle=w;for(let i=0;i<5;i++)c.fillRect(-9.6+i*3.9,-12.6,3.1,3.9);c.fillRect(12.6,-12.6,2.8,3.9);c.fillRect(-15.4,-12.6,2.8,3.9);c.fillStyle='#e9b949';c.beginPath();c.arc(16.6,-7.4,1.6,0,7);c.fill();c.translate(0,-sway);for(const x of[-4.6,4.6])this.wheel(c,x,2.7,'#cfd3bd')}}
// ---- the town: University Avenue paved from Webster Street to the railroad, shops on both sides
const TOWN=[['church','@',-14272,37585,{n:1}],['church','@',-14048,37413,{big:1}],['church','@',-14428,37455,{small:1}],['church','@',-14094,37260,{n:1}],['school','@',-14338,38092,{n:'LYTTON AVENUE SCHOOL',f:2}],['school','@',-13842,37748,{n:'HOMER AVENUE SCHOOL',f:2}],['school','@',-13728,37600,{n:'INTERMEDIATE SCHOOL',f:2}],['school','@',-13492,36764,{n:'CASTILLEJA SCHOOL',f:2}],['library','@',-14470,37322],['hotel','@',-14898,37262,{n:'COMMUNITY HOUSE',w:30,f:1,c:'#8f7a5c'}],['ranch','@',-14060,35330]];
if(!World.prototype.b_library)TOWN.splice(TOWN.findIndex(q=>q[0]==='library'),1);
for(const k of['Z1','Z2']){CORES[k]=[['@',-14567,37503,130],['@',-14640,37330,90]];SITES[k]=TOWN;const p=PARTS.find(p=>p.key===k);p.wideCut=1;p.grazed=()=>1;p.beyond=PARTS.find(p=>p.key==='P2').beyond}
SITES.Z1S=[['freight','Palo Alto',90,-30,{w:30}]];
const W0=World.prototype,HIGH={Z1:1585,Z2:2985};
// room is kept for Fraternal Hall in the row of shops
const cr=W0.coreRows;W0.coreRows=function(){if(!Y(this))return cr.call(this);const T=this.town_,sh=T.shop,p=this.line.off(HIGH[this.part.key]+19,-27.2);T.shop=function(x,z,ry){return (x-p[0])**2+(z-p[2])**2<400?undefined:sh.call(this,x,z,ry)};try{return cr.call(this)}finally{delete T.shop}};
// the car's own rails lie clear of the ground on any slope
{const gd=Town.prototype.grade;Town.prototype.grade=function(){gd.call(this);const w=this.w;if(!Y(w))return;const L=w.line,m=new Map();for(let k=0;k<L.n;k++){const st=w.inStreet(k*L.st,20);this.node(L.x[k],L.z[k],8.5,(i,d)=>{const o=m.get(i);if(!o||d<o[0])m.set(i,[d,L.y[k]-(st?.3:.5)])})}for(const[i,[,y]]of m)w.H[i]=Math.min(w.H[i],y)}}
const l3=W0.landmarks3;W0.landmarks3=function(used,key){if(key||!Y(this))return l3.call(this,used,key);const n0=(this.town_.groupLater||[]).length;this.paloAlto();const out=l3.call(this,used,key),G=(this.town_.groupLater||[]).slice(n0);if(G.length)this.town_.groups.push(...G.filter(g=>!this.town_.groups.includes(g)));return out};
// the railroad's own depot, west of the tracks, drawn with the ride's standard yellow and brown one
{const tw=W0.towns;W0.towns=function(){if(this.part.key!=='Z1'&&this.part.key!=='L3')return tw.call(this);const pt=this.part,e=pt.electric,halt={};this.onSteam(q=>{const d=(q.depots||[]).filter(d=>d.name==='Palo Alto');if(!d.length)return;this.depots=d;this.stops1923=()=>{throw halt};pt.electric=false;try{tw.call(this)}catch(x){if(x!==halt)throw x}finally{pt.electric=e;delete this.stops1923}
  for(let u=-39;u<=39;u+=6)for(const l of[4,10,16]){const p=q.L.off(d[0].s+u,d[0].side*l);(this.spDepot??=[]).push([p[0],p[2],5])}});return tw.call(this)}}
{const st=W0.stops1923;W0.stops1923=function(){st.call(this);if(this.spDepot)this.noTree.push(...this.spDepot);
  if(Y(this)){const M=this.part.main,L=this.line;for(let s=M.a;s<=Math.min(M.b,L.len-2);s+=5){const p=L.at(s);this.noTree.push([p.x,p.z,M.half+4.6])}}}} // nothing grows on the paving or the sidewalks
const foot=(H,w,d,x,z)=>{const q=[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]].map(([a,b])=>H(x+a*w/2,z+b*d/2));return[Math.min(...q)-.5,Math.max(...q)]};
// a hipped tile roof with eaves
const hip=(g,w,d,x,y,z,h,c)=>{const a=w/2+.8,b=d/2+.8,i=Math.min(a,b)*.96,L=a>b;const r=L?[[x-a+i,y+h,z],[x+a-i,y+h,z]]:[[x,y+h,z-b+i],[x,y+h,z+b-i]];const A=[x-a,y,z-b],B=[x+a,y,z-b],C=[x+a,y,z+b],D=[x-a,y,z+b],q=c.map(v=>v*.9);if(L){g.face([A,B,r[1],r[0]],c,[0,1,-1]);g.face([D,C,r[1],r[0]],c,[0,1,1]);g.face([A,D,r[0]],q,[-1,1,0]);g.face([B,C,r[1]],q,[1,1,0])}else{g.face([A,D,r[1],r[0]],c,[-1,1,0]);g.face([B,C,r[1],r[0]],c,[1,1,0]);g.face([A,B,r[0]],q,[0,1,-1]);g.face([D,C,r[1]],q,[0,1,1])}g.box(w+1.6,.25,d+1.6,x,y-.1,z,q)};
// a window: a pale wooden frame with four panes, the upper ones catching a little sky
const PANE=[hex('#2c3c46'),hex('#4b616c')],win=(g,x,y,z,nx,nz,ww,wh,fr)=>{const q=(a,b,o)=>[x+nx*o+(nx?0:a),y+b,z+nz*o+(nz?0:a)],R=(a,b,c,d,o,k)=>g.face([q(a,c,o),q(b,c,o),q(b,d,o),q(a,d,o)],k,[nx,0,nz]),W2=ww/2,H2=wh/2,m=.05,t=H2*.2;R(-W2-.13,W2+.13,-H2-.16,H2+.02,.08,fr||W);for(const e of[-1,1]){const a=e<0?-W2:m,b=e<0?-m:W2;R(a,b,-H2,t-m,.15,PANE[0]);R(a,b,t+m,H2,.15,PANE[1])}};
// a hall of n floors: walls down to the lowest corner, windows with sills, tile hip roof; returns the floor level
const hall=(g,H,w,d,n,h,x,z,c,o={})=>{const[lo,hi]=foot(H,w,d,x,z),y0=hi+(o.up||.3),T=n*h,P=o.bay||4.4,ww=o.ww||1.5,wh=o.wh||h*.55;g.box(w,T+y0-lo,d,x,(y0+T+lo)/2,z,c).box(w+.3,.5,d+.3,x,y0+.1,z,o.lo||c.map(v=>v*.86));for(let f=0;f<n;f++){const y=y0+f*h+h*.55;for(const e of[-1,1]){let a=Math.floor((w-1.6)/P);for(let i=0;i<a;i++){const u=x+(i-(a-1)/2)*P;win(g,u,y,z+e*d/2,0,e,ww,wh,o.fr);if(o.arch&&f===0)g.cyl(ww/2,ww/2,.14,u,y+wh/2,z+e*(d/2+.05),'z',dark,12)}a=Math.floor((d-1.6)/P);for(let i=0;i<a;i++){const v=z+(i-(a-1)/2)*P;win(g,x+e*w/2,y,v,e,0,ww,wh,o.fr);if(o.arch&&f===0)g.cyl(ww/2,ww/2,.14,x+e*(w/2+.05),y+wh/2,v,'x',dark,12)}}}
  for(let f=1;f<n;f++)g.box(w+.24,.22,d+.24,x,y0+f*h-.05,z,c.map(v=>v*.9));
  if(o.flat)g.box(w+.6,.8,d+.6,x,y0+T+.3,z,c.map(v=>v*1.05));else hip(g,w,d,x,y0+T,z,o.roof||Math.min(w,d)*.24,o.tile||tile);return y0};
// a covered walk of round arches from (x0,z0) to (x1,z1), its open side on the left or right (e)
const arcade=(g,H,x0,z0,x1,z1,y,h,wd,e,c)=>{const l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,nx=-uz*e,nz=ux*e,n=Math.max(2,Math.round(l/4.4)),al=Math.abs(ux)>.5;for(let i=0;i<=n;i++){const x=x0+ux*l*i/n,z=z0+uz*l*i/n,lo=Math.min(H(x,z),y)-.6;g.box(.95,y+h*.62-lo,.95,x,(y+h*.62+lo)/2,z,c);if(i<n)for(const s of[-1,1]){const k=l/n,p=(t,v)=>[x+ux*(k/2+s*t),y+v,z+uz*(k/2+s*t)];g.face([p(k/2,h*.6),p(k/2-.45,h*.6),p(k*.27,h*.84),p(0,h*.93),p(0,h),p(k/2,h)],c,[nx,0,nz])}}
  const q=(x,z,y)=>[x,y,z];g.face([q(x0-nx*.5,z0-nz*.5,y+h+1.5),q(x1-nx*.5,z1-nz*.5,y+h+1.5),q(x1+nx*.8,z1+nz*.8,y+h),q(x0+nx*.8,z0+nz*.8,y+h)].map((p,i)=>i<2?[p[0]-nx*wd,p[1],p[2]-nz*wd]:p),tile,[nx*.4,1,nz*.4]);
  const m=[(x0+x1)/2-nx*wd/2,(z0+z1)/2-nz*wd/2];g.box(al?l+1:wd,.3,al?wd:l+1,m[0],y-.05,m[1],gy)};
const A=.2227,G=(x,y)=>[-15700+x,36900-y];
Object.assign(W0,{
  paloAlto(){const L=this.line,k=this.part.key,d=this.d;
    // Fraternal Hall, 1898, at University Avenue and High Street: shops below, lodge rooms with round-headed windows above
    {const s=HIGH[k]+19,p=L.off(s,-27.2),t=L.at(s);S0(this,p[0]+d.dx,p[2]+d.dz,Math.atan2(-(-1)*t.tz,(-1)*t.tx),12.5,15,(g,H)=>{const c=hex('#d2c6a8'),y=hall(g,H,24,29,1,5,0,0,c,{flat:1,ww:2.8,wh:3.2,bay:4.6});g.box(24,5.6,29,0,y+7.6,0,hex('#c4b592')).box(25.4,.7,30.4,0,y+10.6,0,c).box(25,.4,30,0,y+5,0,c);for(const e of[-1,1]){for(let i=0;i<5;i++)g.box(1.5,2.6,.16,-9.2+i*4.6,y+7.3,e*14.55,dark).cyl(.75,.75,.16,-9.2+i*4.6,y+8.6,e*14.55,'z',dark,12);for(let i=0;i<6;i++)g.box(.16,2.6,1.5,e*12.05,y+7.3,-11.5+i*4.6,dark).cyl(.75,.75,.16,e*12.05,y+8.6,-11.5+i*4.6,'x',dark,12)}g.cyl(1.9,1.9,6,-11.6,y+8,14,'y',c,12).cone(2.3,2.6,-11.6,y+11,14,slate,slate,12)},{})}
    // Palo Alto Union High School of 1918, at Embarcadero Road and the state highway
    S0(this,...G(1592,430),2.36,58,46,(g,H)=>{const c=hex('#e3d6b8');hall(g,H,62,15,2,4.4,0,-10,c,{arch:1});const y=hall(g,H,16,30,1,8.6,-39,8,c,{arch:1,wh:4});hall(g,H,16,30,1,8.6,39,8,c,{arch:1,wh:4});arcade(g,H,-30,16,30,16,y,3.6,3.6,1,c);g.box(7.4,22,7.4,-25,y+10,-1,c).box(8,.5,8,-25,y+16.4,-1,W);for(const e of[-1,1]){g.box(2,3,.2,-25,y+18.4,-1+e*3.75,dark).box(.2,3,2,-25+e*3.75,y+18.4,-1,dark)}g.cone(6,3.2,-25,y+21,-1,tile,tile,4,.785)},{});
    this.stanfordStadium();this.stanford();this.palms()},
  // the stadium of 1921: a horseshoe of earth thrown up in five months, wooden benches inside, its open end to the south-east
  stanfordStadium(){const[cx,cz]=G(1240,595);S0(this,cx,cz,2.356,100,150,(g,H)=>{const R=[[40,.4],[78,14],[81.5,14],[102,-1]],col=[wood,hex('#a69a80'),grass],P=[];for(let v=98;v>-45;v-=20)P.push([1,0,v]);for(let i=0;i<=18;i++){const a=i/18*Math.PI;P.push([Math.cos(a),-Math.sin(a),-45])}for(let v=-25;v<=100;v+=20)P.push([-1,0,v]);
      const at=(p,[r,y])=>{const x=p[0]*r,z=p[2]+p[1]*r;return[x,(y<0?H(x,z)-.6:Math.max(H(p[0]*60,p[2]+p[1]*60),0)+y),z]};for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];for(let j=0;j<3;j++)g.face([at(a,R[j]),at(b,R[j]),at(b,R[j+1]),at(a,R[j+1])],col[j],[(j?1:-1)*(a[0]+b[0]),2.4,(j?1:-1)*(a[1]+b[1])]);for(let q=1;q<13;q++){const u=[40+q*2.92,.4+q*1.046+.32],v=[u[0]+.8,u[1]];g.face([at(a,u),at(b,u),at(b,v),at(a,v)],q%2?hex('#b7a588'):hex('#a8977a'),[0,1,0])}}
      for(const e of[P[0],P[P.length-1]])g.face([at(e,R[0]),at(e,R[1]),at(e,R[2]),at(e,R[3])],hex('#8f8255'),[0,0,1]);
      const y=Math.max(0,H(0,0),H(0,70),H(0,-40));g.box(50,.3,150,0,y+.1,18,hex('#7e9350'));for(let i=0;i<=10;i++)g.box(48.8,.06,.14,0,y+.28,18-45.7+i*9.14,W);for(const e of[-1,1]){g.box(.14,.06,109.7,e*24.4,y+.28,18,W).box(5.6,.12,.12,0,y+3.1,18+e*54.8,W);for(const u of[-2.8,2.8])g.box(.12,6,.12,u,y+3,18+e*54.8,W)}
      for(const e of[-1,1]){g.box(3.2,3,30,e*79.6,y+15.6,10,hex('#cfc4a4')).box(3.4,1,28,e*78.4,y+16,10,dark).box(4.6,.25,32,e*79.4,y+17.4,10,slate)}},{});
    if(this.inside?.([cx,cz],60)!==false)for(let u=-90;u<=90;u+=18)for(let v=-140;v<=110;v+=18){const c=Math.cos(2.356),s=Math.sin(2.356);this.noTree.push([cx+u*c+v*s-this.d.dx,cz-u*s+v*c-this.d.dz,14])}},
  stanford(){const d=this.d;
    // the Main Quadrangle of 1891 to 1906: a low inner court of twelve sandstone buildings and an outer one round it, all joined by arcades; Memorial Church without the
    // spire it lost in 1906, and the Memorial Arch cut down to its gate posts
    S0(this,...G(446,1376),A,134,124,(g,H)=>{const y=Math.max(H(-90,-36),H(90,-36),H(-90,36),H(90,36))+.4;const c=sand,o={arch:1,bay:4.6,ww:1.6};
      g.box(196,1.1,96,0,y-.55,0,hex('#b7a98c'));for(const[u,v]of[[-58,0],[-29,0],[29,0],[58,0],[-44,18],[44,18],[-44,-14],[44,-14]])g.cyl(6.2,6.2,.5,u,y+.2,v,'y',sand2,18).cyl(5.8,5.8,.56,u,y+.2,v,'y',hex('#6f8146'),18);
      for(const e of[-1,1]){for(const u of[34,76])hall(g,H,36,13,1,6.4,e*u,56,c,o);for(const u of[52,82])hall(g,H,26,13,1,6.4,e*u,-56,c,o);hall(g,H,13,74,1,6.4,e*103,0,c,o);
        arcade(g,H,e*96,48,e*8,48,y,4.2,4,e,c);arcade(g,H,e*96,-48,e*24,-48,y,4.2,4,-e,c);arcade(g,H,e*95,-46,e*95,46,y,4.2,4,e,c);
        hall(g,H,62,17,2,6,e*52,110,c,o);hall(g,H,30,24,3,5.2,e*113,106,c,o);hall(g,H,17,62,2,6,e*121,52,c,o);hall(g,H,17,62,2,6,e*121,-32,c,o);hall(g,H,30,24,3,5.2,e*113,-100,c,o);hall(g,H,58,16,2,6,e*62,-106,c,o);
        arcade(g,H,e*98,121,e*20,121,Math.max(H(e*60,121),H(e*98,121),H(e*20,121))+.3,4.6,4,-e,c);
        g.box(5.5,9.5,9,e*9.5,Math.max(0,H(e*9,112))+4,114,c).box(6.2,.8,9.8,e*9.5,Math.max(0,H(e*9,112))+9,114,sand2)}
      // Memorial Church, its front covered in mosaic
      const z=-74,b=hex('#caa24e');g.box(19,17,46,0,y+7.5,z,c).box(52,14,15,0,y+6,z-8,c).box(27,9,40,0,y+4,z+1,c);for(const e of[-1,1]){g.face([[e*10.4,y+15.6,z-24],[e*10.4,y+15.6,z+24],[0,y+23,z+24],[0,y+23,z-24]],tile,[e,1.4,0]);g.face([[e*14.6,y+8.2,z-19.4],[e*14.6,y+8.2,z+21.8],[e*9.4,y+11.4,z+21.8],[e*9.4,y+11.4,z-19.4]],tile,[e*.4,1,0]);for(const f of[-1,1])g.face([[e*27,y+12.8,z-8+f*8.6],[0,y+12.8,z-8+f*8.6],[0,y+18,z-8],[e*27,y+18,z-8]],tile,[0,1,f]);g.face([[e*26.1,y+12.9,z-15.6],[e*26.1,y+12.9,z-.4],[e*26.1,y+18,z-8]],c,[e,0,0]);for(let i=0;i<5;i++)g.box(.2,3.4,1.5,e*9.6,y+13,z-14+i*7+(i>1?4:0),dark);g.cyl(2.4,2.4,.3,e*26.1,y+9.5,z-8,'x',dark,18)}
      g.face([[-9.5,y+16,z+23.1],[9.5,y+16,z+23.1],[0,y+22.6,z+23.1]],b,[0,0,1]);g.box(18.6,5.2,.2,0,y+13.4,z+23.1,b);for(const u of[-7.4,-4.4,4.4,7.4])g.box(1.5,4.4,.3,u,y+12.6,z+23.14,hex('#7d8f9a'));g.cyl(2.7,2.7,.3,0,y+13.6,z+23.2,'z',dark,20);for(const u of[-6,0,6])g.box(2.8,3.4,.3,u,y+2,z+23.1,dark).cyl(1.4,1.4,.3,u,y+3.7,z+23.1,'z',dark,14);g.box(.24,2.8,.24,0,y+24.2,z+23,W).box(1.5,.24,.24,0,y+24.6,z+23,W);
      g.box(15,4,15,0,y+20,z-8,c);hip(g,15,15,0,y+22,z-8,4.6,tile)},{});
    // the museum of 1891, what stood after 1906: a columned front on Museum Way
    S0(this,...G(352,772),1.79,49,17,(g,H)=>{const c=hex('#cfc4ab'),y=hall(g,H,26,24,2,6.4,0,0,c,{flat:1,bay:5}),q=hall(g,H,34,17,2,5.4,-31,-2,c,{flat:1,bay:4.8});hall(g,H,34,17,2,5.4,31,-2,c,{flat:1,bay:4.8});g.box(17,1.2,5,0,y,14,c);for(let i=0;i<6;i++)g.cyl(.7,.6,9.6,-7+i*2.8,y+5.2,15,'y',c,14);g.box(17.6,1.6,5.4,0,y+10.8,14,c);g.face([[-8.8,y+11.6,16.7],[8.8,y+11.6,16.7],[0,y+15,16.7]],c,[0,0,1]);for(const e of[-1,1])g.face([[e*8.8,y+11.6,16.7],[e*8.8,y+11.6,4],[0,y+15,4],[0,y+15,16.7]],slate,[e,1.6,0])},{});
    S0(this,...G(318,1012),A,30,17,(g,H)=>{hall(g,H,56,18,2,5.6,0,0,sand,{arch:1,tile:slate});const y=hall(g,H,18,30,2,6,0,0,sand,{arch:1,tile:slate});for(const u of[-22,-8,8,22])g.box(1.4,5,1.4,u,y+15,-5,sand2)},{});          // the chemistry building of 1903
    // the library of 1919 and the art gallery of 1917
    S0(this,...G(655,1460),A-Math.PI/2+Math.PI,34,31,(g,H)=>{const y=hall(g,H,64,34,3,5.2,0,-8,buff,{arch:1,bay:5});g.box(26,18.5,13,0,y+9,15,buff);for(const u of[-7.6,0,7.6])g.box(4.2,7.4,.3,u,y+4.8,21.6,dark).cyl(2.1,2.1,.3,u,y+8.5,21.6,'z',dark,18);g.box(27.4,.9,14.4,0,y+18.4,15,W);g.cyl(8.6,8.6,4,0,y+20.4,-6,'y',buff,8).cone(9.4,4.4,0,y+22.4,-6,tile,tile,8)},{});
    S0(this,...G(655,1326),A,24,11,(g,H)=>{const y=hall(g,H,46,18,1,7.6,0,0,buff,{ww:.01,wh:.01});g.box(8,9.4,2,0,y+4.6,9.4,buff).box(3.4,4.6,.4,0,y+2.6,10.4,dark).cyl(1.7,1.7,.4,0,y+4.9,10.4,'z',dark,16)},{});
    // the Stanford Union: two clubhouses of 1915 and the middle building of 1922 round a court
    S0(this,...G(424,1632),A,38,24,(g,H)=>{const y=hall(g,H,28,15,3,3.9,0,-13,buff,{arch:1,bay:3.8});for(const e of[-1,1])hall(g,H,14,38,2,3.9,e*28,0,buff,{arch:1,bay:3.8});arcade(g,H,-21,17,21,17,y,3.6,3,1,buff);g.cyl(2.4,2.4,.7,0,y+.3,3,'y',gy,16).cyl(2.1,2.1,.72,0,y+.32,3,'y',hex('#5f7f88'),16)},{});
    for(let u=-150;u<=150;u+=16)for(let v=125;v<=420;v+=16){if(v>330&&Math.abs(u)>70||Math.abs(u)>60&&noise(u/40+3,v/40)>.62)continue;const[x,z]=G(446,1376);this.noTree.push([x+u*Math.cos(A)+v*Math.sin(A)-d.dx,z-u*Math.sin(A)+v*Math.cos(A)-d.dz,11])}
    // Encina Hall, 1891, where four hundred men lived; the gymnasium of 1915 and the basketball pavilion of 1922 beside Galvez Street
    S0(this,...G(917,1425),A,48,60,(g,H)=>{const o={bay:3.7,ww:1.4,arch:1};hall(g,H,62,17,4,4.3,0,46,sand,o);for(const e of[-1,1]){hall(g,H,17,52,4,4.3,e*36,26,sand,o);hall(g,H,15,34,4,4.3,e*36,-34,sand,o)}hall(g,H,22,46,2,5,0,-2,sand,o);const y=Math.max(H(-10,56),H(10,56))+.3;arcade(g,H,-12,58,12,58,y,4.6,3.4,1,sand)},{});
    S0(this,...G(1012,1093),A,34,25,(g,H)=>{const y=hall(g,H,40,24,2,5.6,0,8,buff,{arch:1});hall(g,H,17,40,2,4.6,-24,-2,buff,{arch:1});hall(g,H,17,40,2,4.6,24,-2,buff,{arch:1});g.box(8,3.6,.4,0,y+2,20.2,dark)},{});
    S0(this,...G(893,1072),1.79,25,15,(g,H)=>{const c=hex('#d9cdb0'),y=hall(g,H,46,26,1,9,0,0,c,{ww:3.4,wh:4.6,bay:6.4,arch:1,roof:5});g.box(14,10.6,3,0,y+5.2,13.2,c);for(const u of[-4,0,4])g.box(2.4,3.6,.3,u,y+2,14.8,dark).cyl(1.2,1.2,.3,u,y+3.8,14.8,'z',dark,14)},{});
    // Toyon Hall of 1923, round a court
    S0(this,...G(1040,1528),A,27,27,(g,H)=>{for(const e of[-1,1]){hall(g,H,50,11,3,3.7,0,e*19.5,buff,{bay:3.6});hall(g,H,11,28,3,3.7,e*19.5,0,buff,{bay:3.6})}},{});
    S0(this,...G(803,1036),A,60,82,(g,H)=>{},{});  // the old football field, open grass
  },
  // Canary palms on both sides of Palm Drive and round the Oval, some thirty years old by then
  palms(){const g=new Geo();this.palm(g,0,0,6.4);const m=g.home().mesh('palms',this.sc,this.solid),M=[],R=rng(1892),d=this.d,put=(x,z)=>{const a=x-d.dx,b=z-d.dz;if(a<30||b<30||a>this.X1-30||b>this.Z1-30||this.s2(this.own,a,b)<7||this.s2(this.td,a,b)<7)return;const s=.8+R()*.45;M.push(...BABYLON.Matrix.Compose(V(s,s,s),BABYLON.Quaternion.FromEulerAngles(0,R()*6,0),V(a,this.h(a,b)-.1,b)).asArray());this.noTree.push([a,b,7])};
    const P=[[540,960],[592,770],[640,585],[690,390],[770,60],[830,-155]].map(q=>G(...q));for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];for(let s=0;s<l;s+=15)for(const e of[-1,1])put(a[0]+u[0]*s+u[1]*e*8.6,a[1]+u[1]*s-u[0]*e*8.6)}
    for(let i=0;i<22;i++){const t=i/22*6.283,[x,z]=G(505,1105);const a=Math.cos(t)*48,b=Math.sin(t)*92;put(x+a*Math.cos(A)+b*Math.sin(A),z-a*Math.sin(A)+b*Math.cos(A))}
    if(!M.length){m.dispose();return}this.inst(m,M);m.isPickable=false;m.freezeWorldMatrix();(this.town_.groupLater??=[]).push({m,x:-15000-d.dx,z:36300-d.dz,r:MEM.lite?1600:3200})}
})}
