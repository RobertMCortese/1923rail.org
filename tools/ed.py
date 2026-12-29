import re
def sub(f,prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:60]);s=s.replace(a,b)
    open(f,'w').write(s)
sub('world.js',[
("const v=205+r()*50;","const v=178+r()*77;"),
("hex('#b9a565'),hex('#7e8747')","hex('#d3b768'),hex('#8f9a4c')"),
("const f=.86+.24*m;","const f=.92+.26*m;"),
("if(t<8.2||this.s2(this.cd,x,z)<6||R()>w*.85+.05)continue;","if(t<8.2||this.s2(this.cd,x,z)<6||R()>w*.85+.05||this.atDepot(x,z))continue;"),
("k===3?.6+R()*.8:(.55+R()*.65)*(t<15?.75:1),1)}\n      const ms=[];","k===3?.6+R()*.8:(.55+R()*.65)*(t<15?.75:1),1);if(k!==3)this.blot(SH,x,z,[3.1,3.2,4.2][k])}\n      for(let i=0;i<1500;i++){const[x,,z]=L.off(a+R()*(b-a),(R()<.5?-1:1)*(4.2+R()*R()*34));if(this.s2(this.td,x,z)<4.1||this.s2(this.cd,x,z)<4||this.atDepot(x,z,1))continue;put(G,x,z,.6+R()*.8,1)}\n      const ms=[];if(SH.length){const m=shade.mesh('shade',this.sc,this.shadeMat);this.inst(m,SH);ms.push(m)}{const m=tuft.mesh('grass',this.sc,this.leaf);this.inst(m,G.M,G.C);ms.push(m)}"),
("B=K.map(()=>({M:[],C:[]}));\n      const n=Math.round((b-a)*216/34);","B=K.map(()=>({M:[],C:[]})),SH=[],G={M:[],C:[]};\n      const n=Math.round((b-a)*216/34);"),
("  trees(){","""  atDepot(x,z,tight){return this.depots.some(q=>{const p=q.p??=this.line.at(q.s),dx=x-p.x,dz=z-p.z,al=Math.abs(dx*p.tx+dz*p.tz),la=(dx*p.tz-dz*p.tx)*q.side;return al<(tight?35:42)&&la>-12&&la<(tight?14:24)})}
  blot(out,x,z,r){ // soft shadow lying on the slope, stretched away from the sun
    const cx=x+r*.55,cz=z+r*.35,e=3,gx=(this.h(cx+e,cz)-this.h(cx-e,cz))/6,gz=(this.h(cx,cz+e)-this.h(cx,cz-e))/6,l=Math.hypot(gx,1,gz),q=new BABYLON.Quaternion();
    BABYLON.Quaternion.FromUnitVectorsToRef(V(0,1,0),V(-gx/l,1/l,-gz/l),q);out.push(...BABYLON.Matrix.Compose(V(r*1.25,1,r),q,V(cx,this.h(cx,cz)+.16,cz)).asArray())}
  trees(){const shade=new Geo();shade.face(Array.from({length:12},(_,i)=>[Math.cos(i/6*Math.PI),0,Math.sin(i/6*Math.PI)]),[0,0,0],[0,1,0]);this.shade=shade;this.shadeMat=this.mat('shade',{alpha:.27,disableLighting:true,diffuseColor:new BABYLON.Color3(0,0,0),disableDepthWrite:true});
    const tuft=new Geo();{const q=rng(2);for(let i=0;i<7;i++){const a=q()*6.28,x=(q()-.5)*.9,z=(q()-.5)*.9,w=.07,h=.35+q()*.45;tuft.face([[x-Math.cos(a)*w,0,z-Math.sin(a)*w],[x+Math.cos(a)*w,0,z+Math.sin(a)*w],[x+(q()-.5)*.35,h,z+(q()-.5)*.35]],[hex('#8d8a48'),hex('#8d8a48'),hex('#e2cd84')],[0,1,.01])}}
"""),
("if(R()>0)","") if False else ("kinds.forEach((g,i)=>{if(B[i].M.length)","{const S=[];for(const u of used)this.blot(S,u[0],u[1],6.5);this.inst(this.shade.mesh('shade',this.sc,this.shadeMat),S)}\n    kinds.forEach((g,i)=>{if(B[i].M.length)"),
("g.addColorStop(0,'#3f7fb8');g.addColorStop(.3,'#78abd0');g.addColorStop(.46,'#c3d8dd');g.addColorStop(.5,'#dfe3d8');g.addColorStop(1,'#d5d6c6')","g.addColorStop(0,'#2f74b5');g.addColorStop(.3,'#5b9acb');g.addColorStop(.43,'#9cc4dc');g.addColorStop(.5,'#d3e2e4');g.addColorStop(1,'#cddcde')"),
])
sub('main.js',[
("sun.intensity=1.05;","sun.intensity=1.4;"),("sun.intensity=1.05*k*k","sun.intensity=1.4*k*k"),
("fogDay=new BABYLON.Color3(.80,.84,.82)","fogDay=new BABYLON.Color3(.78,.86,.89)"),
("hemi.groundColor=new BABYLON.Color3(.38,.36,.3);hemi.intensity=.72","hemi.groundColor=new BABYLON.Color3(.42,.4,.34);hemi.intensity=.8"),(".72*(k*k*.985+.03)",".8*(k*k*.985+.03)"),
("W(L1,1.12,3.33+bob,-3.35)","W(L1,1.14,3.36+bob,-3.02)"),
])
sub('train.js',[
("for(const z of[F-.12,B+.12])g.box(.08,1.2,.24,x,3.3,z,k)","for(const z of[F-.03,B+.05])g.box(.07,1.2,.07,x,3.3,z,k)"),
(".box(.08,1.15,.08,x*1.4,3.35,F,k)}g.box(1.76,.66,.08,0,3.86,F,k)","}g.box(1.76,.45,.08,0,3.97,F,k)"),
])
sub('index.html',[
("padding:10px max(14px,env(safe-area-inset-left)) max(12px,env(safe-area-inset-bottom));display:none;gap:10px 22px","padding:6px max(14px,env(safe-area-inset-left)) max(8px,env(safe-area-inset-bottom));display:none;gap:4px 16px"),
('<small id="keys">Keys: 1 to 4 change view, W and S throttle, B brake, space whistle, P autopilot, H hide panel</small>\n',''),
("#keys{display:none}",""),
("#mph{font-size:44px","#mph{font-size:38px"),
("Trees, houses and stations are stand-ins for now.</p>","Trees, houses and stations are stand-ins for now.</p><p id=\"keys\">Keys: 1 to 4 change view, W and S throttle, B brake, space whistle, P autopilot, H hide the panel.</p>"),
("#title p{font-size:19px;max-width:32em}","#title p{font-size:19px;max-width:32em}#title #keys{font-size:16px;color:var(--soft)}@media(hover:none){#title #keys{display:none}}"),
])
