// Farmland beside the valley lines: parcels with their crops, orchards in rows, pasture, right-of-way fences and shade trees.
// Which valley grew what comes from county histories; which single field held which crop in 1919 is a guess.
'use strict';
const ORCH={prune:[6.7,3.9],apricot:[7,4.1],cherry:[7.6,5.4],apple:[7.4,4.3],pear:[6.6,4.9]}; // spacing and height of the trees, metres
class Farm{
  constructor(w){this.w=w;const L=w.line,a=L.at(L.len*.25),b=L.at(L.len*.75),l=Math.hypot(b.x-a.x,b.z-a.z);this.c=(b.x-a.x)/l;this.s=(b.z-a.z)/l;this.cr=w.part.crops;this.P=new Map();
    // how closely built the land is, and which ground belongs to a house
    const G=this.G=Math.ceil(w.X1/60)+2,J=Math.ceil(w.Z1/60)+2;this.J=J;this.D=new Float32Array(G*J);this.Y=new Map();for(const[x,z]of[...w.townData.houses,...w.lots?.()||[]]){const i=x/60,j=z/60;for(let b=Math.floor(j-3);b<=j+3;b++)for(let a=Math.floor(i-3);a<=i+3;a++){if(a<0||b<0||a>=G||b>=J)continue;const q=1-Math.hypot(a-i,b-j)/3;if(q>0)this.D[b*G+a]+=q}
      const k=(x/28|0)*8192+(z/28|0);let A=this.Y.get(k);if(!A)this.Y.set(k,A=[]);A.push([x,z])}}
  urban(x,z){const u=clamp(x/60,0,this.G-1.01),v=clamp(z/60,0,this.J-1.01),i=u|0,j=v|0,a=u-i,b=v-j,k=j*this.G+i,D=this.D;return clamp(((D[k]*(1-a)+D[k+1]*a)*(1-b)+(D[k+this.G]*(1-a)+D[k+this.G+1]*a)*b-2.2)/4,0,1)}
  yard(x,z,r=25){const a=x/28|0,b=z/28|0;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const q of this.Y.get(i*8192+j)||[])if(Math.hypot(q[0]-x,q[1]-z)<r)return true;return false}
  parcel(i,j){const k=i*4096+j;let p=this.P.get(k);if(!p){let h=hash(i*7+this.w.part.base%977,j*13+5),use='hay';for(const[u,f]of Object.entries(this.cr)){if((h-=f)<=0){use=u;break}}this.P.set(k,p=FIELDS.choose({use,i,j,h:hash(i+91,j+17)},this.w.part))}return p}
  uv(x,z){return[x*this.c+z*this.s,-x*this.s+z*this.c]}
  xz(u,v){return[u*this.c-v*this.s,u*this.s+v*this.c]}
  at(x,z){const[u,v]=this.uv(x,z),A=204,B=136,j=Math.floor(v/B),o=(j&1)*68,i=Math.floor((u+o)/A),e=Math.min(u+o-i*A,(i+1)*A-u-o,v-j*B,(j+1)*B-v);return[this.parcel(i,j),e]}
  crop(x,z){if(x>0&&z>0&&x<this.w.X1&&z<this.w.Z1&&(this.urban(x,z)>.3||this.yard(x,z)))return null;const[p,e]=this.at(x,z);return e<2.6?null:p}
  // ground kept clean by the grower: orchard, vineyard and vegetables with the lanes round each block. Nothing wild takes root here; yards, roadsides and creek banks are not part of it
  tended(x,z){if(x>0&&z>0&&x<this.w.X1&&z<this.w.Z1&&(this.urban(x,z)>.3||this.yard(x,z)))return false;const u=this.at(x,z)[0].use;return u!=='hay'&&u!=='pasture'}
  tint(x,z,m,n){const q=this.crop(x,z);this.turf=!q?.7:q.use==='hay'||q.use==='pasture'?1:ORCH[q.use]||q.use==='vines'?.8:.1;if(!q)return mix(hex('#a4926a'),hex('#8c8a52'),clamp(n*1.3-.2,0,1));const f=.93+q.h*.14,k=q.use,c=ORCH[k]?mix(hex('#a78c66'),hex('#8d7350'),m):k==='vines'?mix(hex('#ab946b'),hex('#94794f'),m):k==='hay'?mix(q.h>.5?hex('#d2b96f'):hex('#c0a45c'),hex('#a98f4f'),m*.6):k==='pasture'?mix(hex('#a39a55'),hex('#7e8a47'),m):FIELDS.tint(this,q,x,z,m);return c.map(v=>v*f)}
  // strips of fenced pasture near the line, kept to level ground free of roads, houses and water
  fields(){const w=this.w,L=w.line,R=rng(w.part.base|0),out=[];for(let s=420;s<L.len-500;s+=1150+R()*700){let done=false;for(let t=0;t<14&&!done;t++){const s0=s+t*55,k=R()<.5?1:-1;let n=130+R()*90;if(w.depots.some(q=>q.s>s0-130&&q.s<s0+n+130))continue;for(const l0 of[18,31]){const l1=l0+48+R()*20,clear=(a0,a1)=>{for(let a=a0;a<=a1;a+=8)for(let l=l0-3;l<=l1+5;l+=6){const p=L.off(s0+a,k*l),x=p[0],z=p[2];if(x<30||z<30||x>w.X1-30||z>w.Z1-30||w.s2(w.cd,x,z)<15||w.s2(w.td,x,z)<14&&l>17||w.townRoad(x,z)<8||w.d.sea!=null&&w.h(x,z)<4||this.urban(x,z)>.12||this.yard(x,z,34))return false;const ty=w.flora.type(x,z)[0];if(ty!==12&&ty!==0&&ty!==15)return false}return true};
        if(!clear(-6,n+6))continue;let b=w.part.beast[R()*w.part.beast.length|0];const use=R()<.8;if(out.length%2===0)b='horse'; // room to run
        if(b==='horse')while(n<430&&!w.depots.some(q=>q.s>s0-130&&q.s<s0+n+150)&&s0+n+40<L.len&&clear(n+2,n+30))n+=24;out.push({s:[s0,s0+n],k,l:[l0,l1],use:'pasture',beasts:b==='cow'?[['cow',6+R()*7|0],['calf',2]]:b==='horse'?[['horse',4+R()*4|0]]:[['sheep',12+R()*10|0]]});done=true;break}}}
    // deer in the canyon and under the oaks
    for(let s=900;s<L.len-500;s+=2600){for(let t=0;t<20;t++){const s0=s+t*70,k=t%2?1:-1,p=L.off(s0+30,k*32),ty=w.flora.type(p[0],p[2])[0];if(![0,1,5,9,15].includes(ty)||w.s2(w.cd,p[0],p[2])<26||w.townRoad(p[0],p[2])<14||out.some(f=>f.s[0]<s0+90&&f.s[1]>s0-20)||Math.abs(w.h(p[0],p[2])-p[1])>9||w.depots.some(q=>Math.abs(q.s-s0)<200))continue;out.push({s:[s0,s0+62],k,l:[10,54],use:'glade',beasts:[['deer',3],...(R()<.5?[['buck',1]]:[])]});break}}
    return out}
  // post and wire fences along both edges of the railroad's land
  fence(){const w=this.w,L=w.line,g=new Geo(),R=rng(9),br=hex('#7d6c57');g.box(.12,1.5,.12,-2,.5,0,br);for(const y of[.35,.7,1.05])g.box(4,.018,.018,0,y,0,[.42,.42,.42]);let n=0;
    for(let a=0;a<L.len;a+=240){const M=[],C=[];for(const k of[-1,1])for(let s=a;s<Math.min(a+240,L.len-5);s+=4){if(w.inBridge(s,12)||w.inStreet(s,40)||w.depots.some(q=>Math.abs(q.s-s)<85))continue;const p=L.off(s,k*14.6),q=L.off(s+4,k*14.6);if([p,q].some(o=>w.s2(w.cd,o[0],o[2])<11||w.s2(w.rd,o[0],o[2])<1.2||w.s2(w.td,o[0],o[2])<13||w.life.at(o[0],o[2])||w.farm.urban(o[0],o[2])>.3||![0,12,13,15].includes(w.flora.type(o[0],o[2])[0])))continue;
          const y0=w.h(p[0],p[2]),y1=w.h(q[0],q[2]),d=[q[0]-p[0],y1-y0,q[2]-p[2]],l=Math.hypot(...d);if(Math.abs(d[1])>1.4)continue;M.push(...BABYLON.Matrix.Scaling(l/4,1,1).multiply(BABYLON.Matrix.RotationZ(Math.asin(d[1]/l))).multiply(BABYLON.Matrix.RotationY(Math.atan2(-d[2],d[0]))).multiply(BABYLON.Matrix.Translation((p[0]+q[0])/2,(y0+y1)/2,(p[2]+q[2])/2)).asArray());const f=.8+R()*.4;C.push(f,f,f,1);n++}
      if(M.length){const m=g.mesh('wirefence',w.sc,w.solid);w.inst(m,M,C);w.groups.push({s:a+120,r:460,ms:[m]})}}this.fences=n}
}
World.prototype.townRoad=function(x,z){return this.s2(this.rd,x,z)};
const hayCock=()=>{const h0=hex('#b0924f'),h1=hex('#dcc27a');return new Geo().cyl(.95,.72,.7,0,.35,0,'y',h0,9,false).cone(.74,.75,0,.68,0,h0,h1,9)};
Object.assign(Flora.prototype,{
  farStand(x,z,t,past,k0,put,R){const go=(i,s)=>put(x,z,s*(past?1.45:1),k0+i);if(t===12){const q=this.w.farm.crop(x,z);if(q&&ORCH[q.use]){if(R()<.93)go(9,.68)}else if(R()<.008&&!this.w.farm.tended(x,z))go(12,.7);return}
    if(this.isHouse(x,z))return;const u=R();if(t===13&&u<.13)go(10,.35);else if(t===14&&u<.72)go(10,.7+R()*.4);else if(t===15&&u<.24)go(12,.7+R()*.3);else if(t===16&&u<.16)go(R()<.3?11:12,.5);else if(t===17&&u<.55)go(8,1);else if(t===18&&u<.85)go(11,.8+R()*.3)},
  crops(R,gd,gw,gh,cell,vines){const W=this.w,F=W.farm,L=W.line,seen=new Set(),rows=new Map(),shocks=new Map();let count=0;const D=(x,z)=>gd[Math.min(gh-1,Math.round(z/60))*gw+Math.min(gw-1,Math.round(x/60))];
    const ok=(x,z,rd=3.2)=>x>10&&z>10&&x<W.X1-20&&z<W.Z1-20&&W.s2(W.td,x,z)>17.5&&W.s2(W.rd,x,z)>rd&&W.s2(W.cd,x,z)>13&&!W.life.open(x,z)&&this.type(x,z)[0]===12&&!!F.crop(x,z)&&!this.isHouse(x,z)&&!W.atDepot(x,z);
    const tree=(x,z,nm,H,wide=1)=>{const v=this.first[KIND[nm]]+(R()<.5?0:1),s=H/this.kinds[v].h,rec=[x,W.h(x,z)-.1,z,s*wide,v,.88+R()*.26,(.95+R()*.1)/wide,R()<.5?1:0,R()*6.28,0],C=cell(x,z);if(!C.ind)C.ind=[];C.ind.push(rec);const nk=(x/50|0)*1000+(z/50|0);let N=this.near.get(nk);if(!N)this.near.set(nk,N=[]);N.push(rec);count++};
    const push=(m,x,z,M,c)=>{const k=(x/150|0)*4096+(z/150|0);let A=m.get(k);if(!A)m.set(k,A={x:((x/150|0)+.5)*150,z:((z/150|0)+.5)*150,M:[],C:[]});A.M.push(...M.asArray());A.C.push(...c,1)},ry=-Math.atan2(F.s,F.c);
    const E=[];for(let j=0;j<gh;j++)for(let i=0;i<gw;i++)if(gd[j*gw+i]<1000)E.push([i*60,j*60]);
    for(const[x,z]of E)for(const[a,b]of[[0,0],[30,30],[30,0],[0,30]]){const[p]=F.at(x+a,z+b),k=p.i*4096+p.j;if(seen.has(k))continue;seen.add(k);const o=(p.j&1)*68,u0=p.i*204-o,v0=p.j*136,T=ORCH[p.use];
      if(T){const st=T[0];for(let v=v0+st*.7;v<v0+136-3;v+=st)for(let u=u0+st*.7;u<u0+204-3;u+=st){const[x,z]=F.xz(u,v),d=D(x,z);if(d>(MEM.lite?170:330)||!ok(x,z)||R()<.03)continue;tree(x+(R()-.5)*.4,z+(R()-.5)*.4,'fruit',T[1]*(.84+R()*.3),p.use==='apricot'||p.use==='apple'?1.12:1)}
        // further off, blocks of orchard are drawn as pictures of several trees
        for(let v=v0+9;v<v0+130;v+=14)for(let u=u0+9;u<u0+198;u+=14){const[x,z]=F.xz(u,v),d=D(x,z);if(d<=(MEM.lite?170:330)||d>960||!ok(x,z,8))continue;const C=cell(x,z);if(!C.ind)C.ind=[];C.ind.push([x,W.h(x,z)-.2,z,.7,this.kinds.length+9,.84+R()*.28,.9+R()*.2+(T[1]-4)*.15,R()<.5?1:0,0,0])}}
      else if(p.use==='vines'){for(let v=v0+3;v<v0+133;v+=2.7)for(let u=u0+3;u<u0+201;u+=2.4){const[x,z]=F.xz(u,v);if(D(x,z)>(MEM.lite?110:230)||!ok(x,z)||R()<.04)continue;const k=(x/150|0)+','+(z/150|0);let A=vines.get(k);if(!A)vines.set(k,A={x,z,M:[],C:[]});const f=.42+R()*.12;A.M.push(...BABYLON.Matrix.Compose(V(f,f*1.1,f),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,W.h(x,z)+.1,z)).asArray());const c=.95+R()*.35;A.C.push(c,c*1.04,c*.8,1)}}
      else if(p.use==='hay'){if(p.h<.45)for(let v=v0+9;v<v0+130;v+=13)for(let u=u0+9;u<u0+198;u+=15){const[x,z]=F.xz(u+R()*2,v+R()*2);if(D(x,z)>300||!ok(x,z,4))continue;const f=.85+R()*.3;const wd=.9+R()*.2,ry=R()*6.28;W.cards.add('prop','hay',x,W.h(x,z)-.05,z,ry,[f,f,f*.95],[1,1,1],f);push(shocks,x,z,BABYLON.Matrix.Compose(V(f*wd,f,f),BABYLON.Quaternion.FromEulerAngles(0,ry,0),V(x,W.h(x,z)-.05,z)),[f,f,f*.95])}}
      else if(p.use!=='pasture')FIELDS.sow(W,p,u0,v0,D,ok,R,ry,rows)}
    // a leafy row, and a cock of hay
    this.rowKit={rows,shocks};
    // shade trees along the Monterey road and some of the farm lanes
    W.town_.roads.forEach((r,ri)=>{const hw=r.k==='hwy',h=hash(ri*5+3,W.part.base|0);if(!hw&&(r.k!=='road'||h>.24))return;const nm=hw?'black':h<.12?'euc':'maple';let acc=0;for(let i=1;i<r.P.length-1;i++){acc+=Math.hypot(r.P[i][0]-r.P[i-1][0],r.P[i][1]-r.P[i-1][1]);if(acc<(hw?15:11))continue;acc=0;if(hw&&noise(i/60,ri)<.36)continue;const a=r.P[i-1],b=r.P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l;for(const e of[-1,1]){const x=r.P[i][0]+nx*e*(r.W/2+4.4),z=r.P[i][1]+nz*e*(r.W/2+4.4);if(x<20||z<20||x>W.X1-20||z>W.Z1-20||D(x,z)>900||W.s2(W.td,x,z)<17.5||W.s2(W.rd,x,z)<2.4||W.s2(W.cd,x,z)<13||W.life.open(x,z)||this.isHouse(x,z)||W.atDepot(x,z)||R()<.12)continue;tree(x,z,nm,nm==='euc'?17+R()*9:hw?8+R()*3:7+R()*3)}}});
    return count},
  rowMeshes(){const W=this.w;FIELDS.meshes(this);
    const hay=W.cards.solid('prop',W.mat('hay'));
    for(const[m,mk,r]of[[this.rowKit.shocks,()=>hayCock().mesh('hay',this.sc,hay),0]])for(const A of m.values()){const o=mk();W.inst(o,A.M,A.C);this.extra.push({m:o,x:A.x,z:A.z,r,far:r?0:()=>W.cards.near.prop+145,when:r?0:YEAR.hay})}}
});
