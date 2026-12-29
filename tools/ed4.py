import re
s=open('world.js').read();f=open('flora.js').read();m=open('main.js').read()
fan="Array.from({length:12},(_,i)=>[Math.cos(i/6*Math.PI),0,Math.sin(i/6*Math.PI)]),[0,0,0],[0,1,0])"
a="const sh=new Geo();sh.face("+fan+";this.inst(sh.mesh('shade',this.sc,this.shadeMat),S)";assert a in s
s=s.replace(a,"this.shadeInst(S)")
s=s.replace("  town(x,z){","""  shadeInst(M){ // a dark disc that fades out at its rim
    const m=new BABYLON.Mesh('shade',this.sc),d=new BABYLON.VertexData(),p=[0,0,0],c=[0,0,0,1],ix=[];for(const[r,a]of[[.62,.8],[1.12,0]])for(let i=0;i<12;i++){p.push(Math.cos(i/6*Math.PI)*r,0,Math.sin(i/6*Math.PI)*r);c.push(0,0,0,a)}
    for(let i=0;i<12;i++){const j=(i+1)%12;ix.push(0,1+i,1+j,1+i,13+i,13+j,1+i,13+j,1+j)}d.positions=p;d.colors=c;d.normals=p.map((_,i)=>i%3===1?1:0);d.indices=ix;d.applyToMesh(m);m.material=this.shadeMat;m.isPickable=false;this.inst(m,M);m.hasVertexAlpha=true;return m}
  town(x,z){""",1)
s=s.replace("alpha:.24,disableLighting","alpha:.3,disableLighting")
s=s.replace("y=c[i][1]-.55;","y=c[i][1]-.3;").replace("new BABYLON.Color3(.17,.29,.27)","new BABYLON.Color3(.13,.21,.18)")
s=s.replace("x.fillText(text,512,H*.53);t.update();t.anisotropicFilteringLevel=8;return this.mat('m'+text,{","x.fillText(text,512,H*.53);t.update();t.anisotropicFilteringLevel=8;return this.mat('m'+text,{backFaceCulling:true,")
i=f.index(",shade=new Geo();shade.face(");j=f.index(";\n",i);f=f[:i]+f[j:]
a="const m=shade.mesh('shade',this.sc,W.shadeMat);W.inst(m,S.M);";assert a in f;f=f.replace(a,"const m=W.shadeInst(S.M);")
m=m.replace("cam.minZ=.12","cam.minZ=.18").replace("bird:[2.45,.36]","bird:[2.45,.5]").replace("dist:62","dist:72")
open('world.js','w').write(s);open('flora.js','w').write(f);open('main.js','w').write(m)
