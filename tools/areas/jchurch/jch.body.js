// Dolores Park, the block of the burned high school, Mission Dolores with its churchyard, and St. Paul's
const PARK=[[-38290,72374],[-38145,72391],[-38117,72060],[-38262,72045]],SCHOOL=[[-38305,72402],[-38150,72420],[-38153,72474],[-38308,72458]],MISSION=[[-38232,72690],[-38172,72684],[-38166,72778],[-38226,72784]],PAUL=[[-38246,70452],[-38184,70452],[-38184,70500],[-38246,70500]];
LOTS.push(SCHOOL,MISSION,PAUL);LAWNS.push([[-38300,72404],[-38152,72421],[-38154,72470],[-38303,72454]]);
const P=PARTS.find(p=>p.key==='X2');CORES.X2=[];SITES.X2=[];P.tight=()=>false;
// the way of the cars between 18th and 22nd Streets: no house of the line's own street stands there
const way=(X,Z)=>Z<72386&&Z>71668&&X>-38330&&X<-38090;
P.thin=(X,Z,own)=>own?(way(X,Z)?1:.06):1-built(X,Z);
P.open=(X,Z)=>built(X,Z)<.25||Z<72380&&Z>71690&&way(X,Z);P.grazed=function(x,z){const X=x+this.meta.dx,Z=z+this.meta.dz;return inP(PARK,X,Z)?.035:P.open(X,Z)?.12:.03};
P.pick=(X,Z,u,own)=>{const near=(z,d)=>Math.abs(Z-z)<d;if(own)return near(73060,60)||near(72744,45)||near(71324,75)||near(70290,60)?(u<.4?3:u<.7?13:u<.9?2:5):u<.34?0:u<.62?1:u<.8?2:u<.94?3:13;
  if(X>-37700)return u<.24?6:u<.36?5:u<.5?13:u<.75?2:3;return u<.36?0:u<.72?1:u<.86?2:u<.95?3:13};
// ---- the cars' own way: ties and gravel in place of paving
const tk=W0.track;W0.track=function(){tk.call(this);if(!Y(this))return;const L=this.line,g=new Geo(),M=[],T=[],R=rng(1917),grav=hex('#7a7264'),[a,b]=WAY;
  for(let u=a;u<b;u+=5)sweep(g,L,u,Math.min(b,u+5),5,[[C-4.6,-.62],[C-3.2,-.17],[C+3.2,-.17],[C+4.6,-.62]],grav);const X=this.cross.filter(q=>q[1]>a&&q[0]<b);
  for(const o of[0,2*C])for(let s=a+.4;s<b;s+=.68){if(X.some(q=>s>q[0]&&s<q[1]))continue;const p=L.off(s,o),t=L.at(s),f=.75+R()*.3;M.push(...BABYLON.Matrix.RotationY(Math.atan2(t.tx,t.tz)).multiply(BABYLON.Matrix.Translation(p[0],t.y-.12,p[2])).asArray());T.push(.38*f,.3*f,.24*f,1)}
  const t=new Geo().box(2.4,.14,.22,0,0,0,[1,1,1]).mesh('ties',this.sc,this.wood);this.inst(t,M,T);const m=g.mesh('ballast',this.sc,this.solid);m.receiveShadows=true;this.groups.push({s:(a+b)/2,r:1500,ms:[m,t]})};
// ---- the old steam line on its berm, its timber trestle over Dolores and 27th Streets, and the rails of Market Street, flush with the paving
const st0=W0.steamTrack;W0.steamTrack=function(){if(!Y(this))return st0.call(this);const all=this.steam;this.steam=all.filter(q=>!q.el);st0.call(this);this.steam=all;const g=new Geo(),b=new Geo(),ru=hex('#5d4a3e'),tp=hex('#c4c6c8'),tb=hex('#5f4d3b');
  for(const q of all.filter(q=>q.el)){const L=q.L;let pv=null;for(let s=0;s<L.len;s+=5){const r=[-.7625,-.6725,.6725,.7625].map(o=>{const p=L.off(s,o);return[p[0],Math.max(L.at(s).y,this.h(p[0],p[2])+.15),p[2]]});if(pv)for(const i of[0,2])g.face([pv[i],pv[i+1],r[i+1],r[i]],hex('#8b8d8e'),[0,1,0]);pv=r}}
  for(const[i,q]of all.entries()){const TR=this.d.steam[i]?.trestle;if(!TR)continue;const L=q.L,[a,z]=TR;for(let s=a-4;s<=z+5;s+=4.6){const p=L.at(s),gy=this.h(p.x,p.z)-.4,H=p.y-.62-gy;if(this.town_.onRoad(p.x,p.z,null,-3)&&Math.round(s/4.6)%3)continue;if(H<.8)continue;b.at(p.x,gy,p.z,0,Math.atan2(p.tx,p.tz),0);for(const e of[-1.9,-.7,.7,1.9])b.box(.32,H,.32,e,H/2,0,tb);b.box(4.8,.36,.36,0,H,0,tb).home()}
    for(const e of[-1.15,1.15])sweep(b,L,a-6,z+6,4,[[e-.2,-.98],[e-.2,-.3],[e+.2,-.3],[e+.2,-.98],[e-.2,-.98]],tb,true);sweep(b,L,a-6,z+6,4,[[-2.3,-.28],[2.3,-.28]],hex('#4f4335'),true)}
  for(const[k,G]of[['siding',g],['trestle',b]]){if(!G.p.length)continue;const m=G.mesh(k,this.sc,this.solid);m.freezeWorldMatrix();m.receiveShadows=true}};
{const gd=Town.prototype.grade;Town.prototype.grade=function(){const w=this.w,d=w.d;if(Y(w)&&!World.cab.jchBerm){World.cab.jchBerm=1;for(const[i,q]of w.steam.entries())if(!q.el){const L=q.L,G=(s,l)=>{const p=L.off(clamp(s,0,L.len-.1),l);return[p[0]+d.dx,p[2]+d.dz]},[a,b]=w.d.steam[i]?.trestle||[0,0];for(let s=0;s<L.len;s+=30){const r=s>a-200&&s<b+200?15:8;LOTS.push([G(s,-r),G(s+31,-r),G(s+31,r),G(s,r)])}}}return gd.call(this)}}
const box=(g,h,w,d,H,x,z,c)=>{const y=Math.min(0,h(x-w/2,z-d/2),h(x+w/2,z-d/2),h(x-w/2,z+d/2),h(x+w/2,z+d/2))-.3;g.box(w,H-y,d,x,(H+y)/2,z,c)};
const roof=(g,w,d,y,r,x,z,c,q=.6)=>{for(const s of[-1,1])g.face([[x+s*(w/2+q),y-.15,z-d/2-q],[x+s*(w/2+q),y-.15,z+d/2+q],[x,y+r,z+d/2+q],[x,y+r,z-d/2-q]],c,[s,1.4,0])};
const ends=(g,w,d,y,r,x,z,c)=>{for(const s of[-1,1])g.face([[x-w/2,y-.02,z+s*d/2],[x+w/2,y-.02,z+s*d/2],[x,y+r-.05,z+s*d/2]],c,[0,0,s])};
const cm=W0.cityMarks;W0.cityMarks=function(){cm.call(this);if(Y(this))this.churchMarks()};
Object.assign(W0,{
  churchMarks(){const d=this.d,L=this.line,east=Math.PI/2-.08;
    // Mission Dolores of 1791, small and white, and the new church of 1918 beside it, before its ornate front of 1926
    S0(this,-38196,72716,east,8,17,(g,h)=>{box(g,h,12,30,6.5,0,0,W);roof(g,12,30,6.5,3.9,0,0,tile,1.1);ends(g,12,30,6.5,3.9,0,0,W);for(const x of[-3.6,-1.3,1.3,3.6])g.cyl(.5,.45,3.2,x,1.8,15.6,'y',W,10).cyl(.35,.3,2.2,x,5.4,15.5,'y',W,10);g.box(10,.5,1.2,0,3.7,15.6,W).box(2,2.7,.2,0,1.4,15.1,hex('#4c3a2c'))});
    S0(this,-38194,72750,east,11,28,(g,h)=>{const c=hex('#d3c8b0');box(g,h,20,50,12.4,0,0,c);roof(g,20,50,12.4,4.8,0,0,tile,.9);ends(g,20,50,12.4,4.8,0,0,c);for(const s of[-1,1]){box(g,h,5,5,17.4,s*8,24,c);g.box(5.6,.5,5.6,s*8,17.4,24,trim);for(const z of[26.55])g.box(1.6,3,.2,s*8,14.4,z,dark);g.cyl(2.3,1.6,1.8,s*8,18.5,24,'y',tile,14).cone(1.7,2,s*8,19.4,24,tile,tile,14);for(let i=0;i<7;i++)g.box(.2,4.4,1.7,s*10.05,7,-20+i*6,dark)}g.cyl(2.2,2.2,.3,0,10.6,25.1,'z',dark,18).box(3.6,5,.3,0,2.4,25.1,dark).box(5,.4,.6,0,5.2,25.2,trim)});
    // the churchyard behind its wall: a few white stones under the trees
    S0(this,-38200,72697,east,5,11,g=>{const R=rng(1782);for(let i=0;i<26;i++){const x=(R()-.5)*8,z=(R()-.5)*20,s=.6+R()*.8;g.box(.55,s,.12,x,s/2-.1,z,hex(R()<.5?'#d9d6cc':'#b9b6aa'));if(R()<.25)g.box(.12,1.5,.12,x+.9,.7,z,W).box(.7,.12,.12,x+.9,1.05,z,W)}});
    // St. Paul's, English Gothic in gray stone, fourteen years in building and dedicated in 1911: two tall steeples over Church Street
    S0(this,-38214,70476,east,13,29,(g,h)=>{const c=hex('#aca89d'),t=hex('#c2beb2');box(g,h,22,50,13,0,-2,c);roof(g,22,50,13,9,0,-2,slate,.7);ends(g,22,50,13,9,0,-2,c);for(const[s,H]of[[-1,27],[1,24]]){box(g,h,6.4,6.4,H,s*8.6,22.5,c);for(const u of[-1,1])for(const v of[-1,1])g.box(.9,H,.9,s*8.6+u*3.1,H/2-.2,22.5+v*3.1,t).cone(.6,2.6,s*8.6+u*3.1,H-.2,22.5+v*3.1,t,t,4,.785);g.box(6.9,.5,6.9,s*8.6,H,22.5,t).cone(3.9,19,s*8.6,H+.2,22.5,slate,slate,8).box(.16,2,.16,s*8.6,H+20,22.5,hex('#c9a040')).box(1.1,.16,.16,s*8.6,H+20.3,22.5,hex('#c9a040'));
        for(const y of[6,13,H-4.4]){g.box(1.5,3.6,.2,s*8.6,y,25.75,dark).cyl(.75,.75,.2,s*8.6,y+1.8,25.75,'z',dark,14);g.box(.2,3.6,1.5,s*11.85,y,22.5,dark)}for(let i=0;i<7;i++){g.box(.2,5.4,1.5,s*11.05,6.4,-22+i*6,dark);g.box(1.3,10,.9,s*11.5,4.6,-25+i*6,t)}}
      g.cyl(2.9,2.9,.3,0,14.4,23.1,'z',t,22).cyl(2.4,2.4,.34,0,14.4,23.1,'z',dark,22).box(6,7,.5,0,3.3,23.1,t).box(2.1,4.2,.2,-1.25,2,23.42,hex('#5a3a28')).box(2.1,4.2,.2,1.25,2,23.42,hex('#5a3a28'));for(let i=0;i<5;i++)g.box(12,.22,.5,0,.9-i*.2,24+i*.45,gran)});
    // Mission High School of 1898 burned in 1922 and the new one was still to come: a board fence, a heap of brick, lumber
    {const x=-38236,z=72437,ry=.11;S0(this,x,z,ry+Math.PI,60,22,(g,h)=>{for(let u=-58;u<58;u+=4){const y=h(u+2,21);g.box(3.9,2.1,.08,u+2,y+.95,21,wood.map(v=>v*(.85+hash(u+99,3)*.25)));g.box(.14,2.3,.14,u,h(u,21)+1,20.9,dark)}const R=rng(1922);for(let i=0;i<46;i++){const r=R()*5,a=R()*6.28,x=-22+Math.cos(a)*r,z=-2+Math.sin(a)*r*.7;g.box(.9+R(),.5+R()*.9*(1-r/6),.8+R(),x,h(x,z)+.3*(2-r/3),z,hex(R()<.7?'#9a5a45':'#b4ab9b'))}for(let k=0;k<4;k++)for(let i=0;i<4;i++)g.box(6,.24,1.5,8+k*8,h(8+k*8,2)+.15+i*.27,2,hex('#b08a58'))})}
    // footbridges from the Church Street side over the cars and into Dolores Park
    for(const[s,name]of[[868,1],[1010,2]]){const t=L.at(s),q=l=>{const p=L.off(s,C+l);return p},g=new Geo(),y=t.y+6.35,hy=l=>{const p=q(l);return this.h(p[0],p[2])},reach=e=>{let m=-1e9,k=8;for(let l=7;l<=17;l+=.5){const v=hy(e*l);if(v>m+.15){m=v;k=l}if(v>y-.3)break}return e*(k+.6)},a=reach(-1),b=reach(1),ry=Math.atan2(t.tx,t.tz);g.at(q(0)[0],0,q(0)[2],0,ry,0);
      g.box(b-a,.3,2.3,(a+b)/2,y,0,conc);for(const e of[-1,1]){g.box(b-a,.95,.12,(a+b)/2,y+.6,e*1.1,conc).box(b-a,.12,.24,(a+b)/2,y+1.12,e*1.1,trim);for(const l of[a+.5,-4.7,5,b-.5]){const k=hy(l)-.6;if(y-k>.4)g.box(.45,y-k,.34,l,(y+k)/2,e*.85,conc)}}
      // steps down to the ground on both sides
      for(const[l0,e]of[[a,-1],[b,1]]){let l=l0,Yh=y;for(let i=0;i<44;i++){const k=hy(l+e*.17);if(Yh<=k+.1)break;g.box(.36,.2,2.1,l+e*.17,Yh-.02,0,gran);for(const f of[-1,1])if(i%4===0)g.box(.06,1,.06,l+e*.17,Yh+.5,f*1,dark);l+=e*.33;Yh-=.18}}
      const m=g.home().mesh('landmark',this.sc,this.solid);m.freezeWorldMatrix();m.receiveShadows=true;this.groups.push({s,r:900,ms:[m]});for(let l=-16;l<=16;l+=8){const p=q(l);this.noTree.push([p[0],p[2],6])}}
    // palms at the corners of the park and along the middle of Dolores Street
    {const g=new Geo(),spots=[];for(const p of PARK)spots.push([p[0]+(p[0]<-38200?22:-9),p[1]+(p[1]>72200?-9:9),9]);for(let z=73020;z>71700;z-=MEM.lite?52:26)spots.push([-38023-(z-71163)*.0805,z,6.5+hash(z|0,5)*2.5]);let n=0;for(const[X,Z,h]of spots){const x=X-d.dx,z=Z-d.dz;if(x<20||z<20||x>this.X1-20||z>this.Z1-20)continue;this.palmAt(g,x,z,h);n++}const m=g.home().mesh('palms',this.sc,this.solid);m.freezeWorldMatrix();this.groups.push({s:900,r:1500,ms:[m]})}},
  palmAt(g,x,z,h){g.at(x,this.h(x,z),z,0,hash(x|0,z|0)*6.28,0);this.palm(g,0,0,h);g.home()}
});
}
