import re
s=open('world.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]);s=s.replace(a,b)
# drop the old trees, keep atDepot and blot
i=s.index("  treeKinds(){");j=s.index("  atDepot(x,z,tight)");s=s[:i]+s[j:]
i=s.index("  trees(){const shade");j=s.index("  label(text,w,h");s=s[:i]+s[j:]
sub("constructor(scene,d,img){this.sc=scene;","constructor(scene,d,img,plants){this.sc=scene;this.flora=new Flora(this,plants);")
sub("this.solid=this.mat('solid');this.leaf=this.mat('leaf');","this.solid=this.mat('solid');this.shadeMat=this.mat('shade',{alpha:.24,disableLighting:true,diffuseColor:new BABYLON.Color3(0,0,0),disableDepthWrite:true});")
sub("await tick('Planting the forest');this.trees();\n    await tick('Building the stations');this.towns();this.sky();","await tick('Building the stations');this.towns();this.sky();\n    await tick('Growing the trees');await this.flora.models();await tick('Planting the forest');this.flora.plant();")
i=s.index("    const south=clamp(");j=s.index("    c=mix(c,hex('#93805c')");
s=s[:i]+"""    const[t,,cov]=this.flora.type(x+(m-.5)*22,z+(n-.5)*30),shady=t===2||t===3||t===8||t===10,town=this.town(x,z);
    const grass=mix(hex('#d6bb70'),hex('#a9a358'),clamp(n*1.3-.2,0,1)),brush=mix(hex('#8c8354'),hex('#6a7045'),m),duff=mix(hex('#6d5238'),hex('#5d5a36'),m),litter=mix(hex('#a08e58'),hex('#77743f'),m);
    let c=t===0?grass:t===1?mix(grass,brush,.75):mix(grass,shady?duff:litter,clamp(cov*1.1,.2,1)*town);
    if(far)c=mix(c,shady?mix(hex('#2f4529'),hex('#3f5a33'),m):t===1?hex('#6f7146'):mix(hex('#55632f'),hex('#6c7638'),m),(t===0?.1:clamp(cov,.45,.9))*town);
"""+s[j:]
sub("const t=this.s2(this.td,x,z);if(t<16)c=mix(hex('#8a7c62'),c,clamp((t-5)/11,0,1));","const q=this.s2(this.td,x,z);if(q<9)c=mix(hex('#8a7c62'),c,clamp((q-3.5)/5.5,0,1));")
i=s.index("  wood(x,z){");j=s.index("  terrain(){")
s=s[:i]+"""  town(x,z){ // 1 in the country, small where a town has been cleared
    let w=1;for(const q of this.depots){q.p??=this.line.at(q.s);const r=Math.hypot(x-q.p.x,z-q.p.z),R=q.name==='Los Gatos'?800:q.name==='Eva'?70:170;w*=clamp((r-R*.35)/(R*.65),.12,1)}return w}
"""+s[j:]
sub("this.inst(this.shade.mesh('shade',this.sc,this.shadeMat),S)","const sh=new Geo();sh.face(Array.from({length:12},(_,i)=>[Math.cos(i/6*Math.PI),0,Math.sin(i/6*Math.PI)]),[0,0,0],[0,1,0]);this.inst(sh.mesh('shade',this.sc,this.shadeMat),S)")
i=s.index("    for(const g of this.farGroups)");j=s.index("}\n}",i);s=s[:i]+"    this.flora.update(cam,far)"+s[j:]
open('world.js','w').write(s)
m=open('main.js').read()
for a,b in[("const[d,blob]=await Promise.all([fetch('line.json').then(r=>r.json()),bytes('height.png',3265624,v=>bar(Math.min(v,1)*.6))]);\n  const bm=await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c2=document.createElement('canvas');c2.width=bm.width;c2.height=bm.height;const x2=c2.getContext('2d',{willReadFrequently:true});x2.drawImage(bm,0,0);const img=x2.getImageData(0,0,bm.width,bm.height).data;",
"const[d,blob,pb]=await Promise.all([fetch('line.json').then(r=>r.json()),bytes('height.png',3265624,v=>bar(Math.min(v,1)*.55)),bytes('plants.png',263000,()=>{})]);\n  const pixels=async b=>{const bm=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bm,0,0);return x.getImageData(0,0,bm.width,bm.height).data},img=await pixels(blob),plants=await pixels(pb);"),
("new World(sc,d,img)","new World(sc,d,img,plants)"),("bar(.6+.1*++step)","bar(.55+.075*++step)"),
("    world.cull(view==='foot'?nearS():train.s-30,cam.position,st.far||2300);","    if(snap)world.flora.f=null;world.cull(view==='foot'?nearS():train.s-30,cam.position,st.far||3200);world.flora.light(cam,sun,hemi,sc.fogColor,sc.fogDensity);"),
("st.far=Math.max(1100,(st.far||2300)*.82)","st.far=Math.max(1300,(st.far||3200)*.8);world.flora.nearR=Math.max(60,world.flora.nearR*.85);world.flora.f=null;world.flora.farMat.setFloat('nearR',world.flora.nearR)"),
("  const L=world.line,train=","  world.flora.farMat.setFloat('nearR',world.flora.nearR);const L=world.line,train="),
]:
    assert m.count(a)==1,a[:60];m=m.replace(a,b)
open('main.js','w').write(m)
h=open('index.html').read();h=h.replace('<script src="world.js"></script>','<script src="world.js"></script><script src="flora.js"></script>');h=h.replace("The hills and track follow real maps. Trees, houses and stations are stand-ins for now.","The hills, track and kinds of tree follow real maps. Houses, stations and the train are stand-ins for now.");open('index.html','w').write(h)
