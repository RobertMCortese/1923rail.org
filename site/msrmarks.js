// Landmarks of 1923 beside the Market Street Railway's other lines. On record: the places, their addresses and years (sources in marks.js). Shapes and colors are simple likenesses.
'use strict';
{const{LAWNS,LOTS,PARKS,S0}=World.cab,W0=World.prototype,Y=w=>/^N\d\d$/.test(w.part.key),dark=hex('#28343a'),W=hex('#efece2'),gy=hex('#b8b3a8'),brick=hex('#8d4a38'),slate=hex('#545a5c'),trim=hex('#cfc8b8'),wood=hex('#8f7d63'),green=hex('#3d5a48');
const box4=(c,ux,a,b)=>{const[x,z]=c,n=[-ux[1],ux[0]];return[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>[x+ux[0]*u+n[0]*v,z+ux[1]*u+n[1]*v])};
const E=[.9966,-.083],N=[.083,.9966],PK=[-37877,73053],BP=box4(PK,E,84,77),FIELD=box4([-37890,73066],E,70,63); // the Mission's streets run a little west of north
const LEVI=box4([-37830,73247],E,24,20),AX2=[.9866,.1631],
 OPERA=box4([-34950,69528],[.9715,.237],11,18),B101=[[-34718,72338],[-34676,72334],[-34671,72392],[-34713,72396]],B104=[[-34718,72314],[-34684,72311],[-34687,72280],[-34721,72283]],SHOP=[[-34664,72316],[-34540,72306],[-34544,72264],[-34668,72274]],HALL=[[-36270,76170],[-36222,76178],[-36229,76132],[-36277,76124]],
 WARD=[0,1,2,3].map(i=>box4([-36345,71835-i*52],E,30,8.5));
LOTS.push(BP,LEVI,OPERA,B101,B104,SHOP,HALL,box4([-36340,71757],E,46,105));LAWNS.push(FIELD,box4([-36340,71757],E,44,103));
const ARCH=[[-38619.3,74206],[-38636.5,74309.3],[-38653.8,74412.6],[-38671,74515.9],[-38688.2,74619.2],[-38705.2,74721.4],[-38722.5,74824.9],[-38739.8,74928.4],[-38757.1,75031.8],[-38774.4,75135.4],[-38791.6,75239.1],[-38808.7,75342.1],[-38826.3,75448],[-38843.4,75551.2]];
World.sfArch=ARCH;
const cm=W0.cityMarks;W0.cityMarks=SL.fn(function(){cm.call(this);if(Y(this)||this.part.key==='R1'||this.part.key==='X2'||this.part.key==='X3')this.carLineMarks()},function*(){(yield*SL.f(cm,this,[]));if(Y(this)||this.part.key==='R1'||this.part.key==='X2'||this.part.key==='X3')this.carLineMarks()});
// the arches' bulbs burn after dark
const lw=Town.prototype.litWindows;Town.prototype.litWindows=function(...a){lw.apply(this,a);const b=this.w.archBulbs;if(b&&this.lit)b.parent=this.lit};
Object.assign(W0,{
  carLineMarks(){const d=this.d,cl=(k,n,fh,o,name,w,h,i=0)=>{const b=this.lot(k,n,fh,o);if(b&&name){const e=b.edges[i];this.board(name,Math.min(w,e.w-1),h,e,.42,this.h(e.mx,e.mz)+(o.sign||5.2),o.ink)}return b},at=(x,z,ry,a,b,fn,o)=>{if(this.inside([x,z],40))S0(this,x,z,ry,a,b,fn,o)};
    // the iron arches over Fillmore Street, two crossing at each corner from Fulton to Sacramento Street, 32 feet over the paving, set with electric bulbs in 1907
    {const g=new Geo(),M=[],C=[],T=BABYLON.Matrix,ir=hex('#ece9df');let n=0;for(const p of ARCH){if(!this.inside(p,30))continue;n++;const x=p[0]-d.dx,z=p[1]-d.dz,R=13.2,y0=this.h(x,z),H=9.75,A0=Math.atan2(AX2[1],AX2[0])+Math.PI/4;
      for(const a of[A0,A0+Math.PI/2]){const c=Math.cos(a),s=Math.sin(a),f=u=>{const r=1-Math.pow(Math.abs(u),2.6);return y0+H*Math.pow(Math.max(0,r),.55)},K=22;let pv=null;for(const e of[-1,1]){const X=x+c*e*R,Z=z+s*e*R,yb=this.h(X,Z);g.box(.7,1.2,.7,X,yb+.4,Z,gy).cyl(.22,.16,3.4,X,yb+2.4,Z,'y',ir,10)}
        for(let i=0;i<=K;i++){const u=-1+2*i/K,X=x+c*u*R,Z=z+s*u*R,yy=i===0||i===K?this.h(X,Z)+3.6:Math.max(f(u),this.h(X,Z)+3.6),q=[[-s*.12,0,c*.12],[s*.12,0,-c*.12],[0,.34,0]].map(o=>[X+o[0],yy+o[1],Z+o[2]]);if(pv)for(let j=0;j<3;j++){const k=(j+1)%3,nn=[(q[j][0]+q[k][0])/2-X,(q[j][1]+q[k][1])/2-yy-.12,(q[j][2]+q[k][2])/2-Z];g.face([pv[j],pv[k],q[k],q[j]],ir,nn)}
          if(pv)for(const w of[.25,.75]){const b=[0,1,2].map(m=>pv[0][m]*(1-w)+q[0][m]*w),t=[0,1,2].map(m=>pv[1][m]*(1-w)+q[1][m]*w);for(const v of[b,t]){M.push(...T.Translation(v[0],v[1]-.1,v[2]).asArray());C.push(1,.93,.7,1)}}pv=q}}
      g.blob(.55,1,x,y0+H-.75,z,W,W).cyl(.05,.05,3.4,x,y0+H+2,z,'y',ir,6).face([[x,y0+H+3.7,z],[x+1.5,y0+H+3.5,z+.2],[x+1.5,y0+H+2.7,z+.2],[x,y0+H+2.8,z]],hex('#a5372c'),[0,0,1]).face([[x,y0+H+3.7,z-.01],[x+1.5,y0+H+3.5,z+.19],[x+1.5,y0+H+2.7,z+.19],[x,y0+H+2.8,z-.01]],hex('#a5372c'),[0,0,-1])}
      if(n){const m=g.mesh('landmark',this.sc,this.solid);m.isPickable=false;m.freezeWorldMatrix();(this.town_.groupLater??=[]).push({m,x:ARCH[7][0]-d.dx,z:ARCH[7][1]-d.dz,r:2600});const mt=this.mat('bulb',{disableLighting:true,emissiveColor:new BABYLON.Color3(1,1,1)}),b=new Geo().blob(.085,1,0,0,0,[1,1,1],[1,1,1]).mesh('archbulb',this.sc,mt);this.inst(b,M,C);b.isPickable=false;(this.town_.groupLater).push({m:b,x:ARCH[7][0]-d.dx,z:ARCH[7][1]-d.dz,r:1500})}}
    // Recreation Park, the ball ground of the Seals: home plate at Fifteenth and Valencia, wooden stands along both streets, right field short against Fourteenth Street
    at(...PK,-.0831,84,77,(g,h)=>{const y=h(0,0),wd=hex('#a08c6a'),gr=hex('#4a6a52'),dirt=hex('#a98a62'),L=(x0,x1,z0,z1,c,up=.1)=>{for(let x=x0;x<x1;x+=12)for(let z=z0;z<z1;z+=12){const a=Math.min(x1,x+12),b=Math.min(z1,z+12);g.face([[x,h(x,z)+up,z],[a,h(a,z)+up,z],[a,h(a,b)+up,b],[x,h(x,b)+up,b]],c,[0,1,0])}},
        fence=(x0,z0,x1,z1,H)=>{const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/8);for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,X=x0+(x1-x0)*a,Z=z0+(z1-z0)*a,X2=x0+(x1-x0)*b,Z2=z0+(z1-z0)*b,q=[[X,h(X,Z)-.4,Z],[X2,h(X2,Z2)-.4,Z2],[X2,h(X2,Z2)+H,Z2],[X,h(X,Z)+H,Z]],nx=-(z1-z0),nz=x1-x0;g.face(q,i%3?gr:hex('#5a7a5e'),[nx,0,nz]);g.face(q,gr,[-nx,0,-nz])}};
      fence(-84,-76,-84,76,3.6);fence(-84,76,84,76,8.5);fence(84,76,84,10,4.2);
      const hp=[50,-46];L(hp[0]-30,hp[0]+4,hp[1]-4,hp[1]+30,dirt,.12);L(hp[0]-24,hp[0]-3,hp[1]+3,hp[1]+24,hex('#6b8a48'),.16);g.cyl(2.7,2.7,.35,hp[0]-13,h(hp[0]-13,hp[1]+13)+.2,hp[1]+13,'y',dirt,18);for(const[a,b]of[[0,0],[-27.4,0],[-27.4,27.4],[0,27.4]])g.box(.5,.12,.5,hp[0]+a,h(hp[0]+a,hp[1]+b)+.22,hp[1]+b,W);for(let i=0;i<9;i++)g.box(.15,.03,9,hp[0],h(hp[0],hp[1]+i*10)+.2,hp[1]+4+i*10,W).box(9,.03,.15,hp[0]-4-i*10,h(hp[0]-4-i*10,hp[1])+.2,hp[1],W);
      const R=rng(1923),cl=['#3a4152','#5b4a3c','#7b2f33','#cfc7b2','#2c2c30','#8d7c62','#d9d3c4'].map(hex);
      const stand=(len,put,roofed)=>{for(let u=0;u<len;u+=6){const e=Math.min(len,u+6)-u;for(let r=0;r<9;r++){const q=put(u+e/2,2+r*1.15),Y0=y+1+r*.62;g.box(q[2]?1.15:e,.35,q[2]?e:1.15,q[0],Y0,q[1],r%2?wd:hex('#b09c78'));if(R()<.75)for(let k=0;k<3;k++)if(R()<.5){const j=(R()-.5)*(e-1),X=q[0]+(q[2]?0:j),Z=q[1]+(q[2]?j:0);g.box(.42,.62,.3,X,Y0+.5,Z,cl[R()*7|0]).blob(.13,1.1,X,Y0+.98,Z,hex('#c99a78'),cl[R()*7|0])}}
          const b=put(u+e/2,12.6),f=put(u+e/2,7.4);g.box(q3(b)?.3:e,8.2,q3(b)?e:.3,b[0],y+3.8,b[1],gr);if(roofed(u)){const t=put(u+e/2,7.2);g.box(q3(b)?12:e,.25,q3(b)?e:12,t[0],y+9.4,t[1],hex('#6a5f52'));g.box(.25,8,.25,f[0]+(q3(b)?-4.6:0),y+5.2,f[1]+(q3(b)?0:4.6),wd)}}};
      const q3=b=>b[2];stand(120,(u,v)=>[84-u-8,-64-v,0],u=>u<84);stand(74,(u,v)=>[70+v,-64+u,1],u=>u<60)});
    if(this.inside([-37790,73000],40)){const e={ry:Math.PI/2-.083,mx:-37792.4-d.dx,mz:73052-d.dz};this.board('RECREATION PARK',16,1.4,e,.3,this.h(e.mx,e.mz)+5.2,['#f1ead8','#24433c'])}
    // Levi Strauss & Company's factory of 1906
    cl(LEVI,3,4.2,{c:hex('#d8c48e'),bay:3.6,b:1,sign:4.6},'LEVI STRAUSS & CO.',16,1.1,1);
    // the opera house of 1888 in the southern district then called South San Francisco
    at(-34950,69528,.24,0,0,(g,h)=>{const c=hex('#cdbd98'),y=Math.min(h(-11,-18),h(11,-18),h(-11,18),h(11,18),0)-.3;g.box(20,8.6-y,34,0,(8.6+y)/2,0,c);for(const s of[-1,1])g.face([[s*10.6,8.4,-17.6],[s*10.6,8.4,17.6],[0,13,17.6],[0,13,-17.6]],slate,[s,1.6,0]);for(const z of[-17,17])g.face([[-10,8.5,z],[10,8.5,z],[0,12.9,z]],c,[0,0,z]);g.box(20.8,.5,1,0,8.6,17,trim).box(20.8,.4,.8,0,4.5,17,trim);for(const x of[-7,-2.4,2.4,7])g.box(1.3,2.6,.2,x,6.6,17.05,dark).box(1.7,.3,.4,x,8.05,17.1,trim);for(const x of[-7,7])g.box(1.3,2.4,.2,x,2.4,17.05,dark);g.box(3.6,3.4,.3,0,1.7,17.05,hex('#5a3a28')).box(5.4,.3,2,0,3.8,17.9,trim);for(let i=0;i<5;i++)for(const s of[-1,1])g.box(.2,2.6,1.3,s*10.05,5.6,-13+i*6.5,dark)});
    if(this.inside([-34950,69528],40)){const e={ry:.24,mx:-34945.9-d.dx,mz:69544.6-d.dz};this.board('OPERA HOUSE',7,.7,e,.25,this.h(-34950-d.dx,69528-d.dz)+4.85+.45,['#efe6cf','#5a3a28'])}
    // the Union Iron Works, by 1923 Bethlehem's shipyard: the corner office of 1917, the brick office of 1896, a machine shop of 1885
    cl(B101,4,4.1,{c:hex('#cfc8b6'),bay:4.2},'BETHLEHEM SHIPBUILDING CORP.',30,1.1,3);cl(B104,3,4,{c:hex('#94523d'),bay:3.4},'UNION IRON WORKS',18,.9,3);cl(SHOP,2,6.4,{c:hex('#8d4a38'),bay:5,plain:1});
    // the city's hospital of 1915 on Potrero Avenue: brick ward buildings side by side, open to the sun, with a garden on each roof
    if(this.part.key!=='X3')WARD.forEach((P,i)=>cl(P,4,3.9,{c:hex('#9a5642'),bay:3.3,more:(g,b)=>{const H=b.y+b.H;for(const u of[-20,-7,7,20]){g.box(.35,2.6,.35,b.cx+E[0]*u,H+1.3,b.cz+E[1]*u,trim)}g.box(46,.25,5,b.cx,H+2.7,b.cz,hex('#a2583f'))}},i===1?'SAN FRANCISCO HOSPITAL':'',14,.8,3));
    // the Hall of Justice of 1912, across Kearny Street from Portsmouth Square
    cl(HALL,4,4.6,{c:hex('#c9c2b2'),bay:4.6},'HALL OF JUSTICE',16,1,3)}
});
}
