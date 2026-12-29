f=open('flora.js').read();w=open('world.js').read();m=open('main.js').read()
def r(s,a,b):
    assert s.count(a)==1,a[:60];return s.replace(a,b)
f=r(f,"update(p,far,force){\n    if(force||!this.f||Math.hypot(p.x-this.f.x,p.z-this.f.z)>7){","""update(p,far,look){ // look: what the bird's-eye camera is watching; trees in the way are left out
    const hides=r=>{if(!look)return false;const dx=look.x-p.x,dz=look.z-p.z,l=dx*dx+dz*dz||1,t=clamp(((r[0]-p.x)*dx+(r[2]-p.z)*dz)/l,0,1),k=this.kinds[r[4]],d=Math.hypot(p.x+dx*t-r[0],p.z+dz*t-r[2]);return d<k.w*r[3]*.5+5&&r[1]+k.h*r[3]*r[6]>p.y+(look.y-p.y)*t-3};
    if(!this.f||Math.hypot(p.x-this.f.x,p.z-this.f.z)>(look?3:7)){""")
f=r(f,"if(Math.hypot(r[0]-p.x,r[2]-p.z)<R){","if(Math.hypot(r[0]-p.x,r[2]-p.z)<R&&!hides(r)){")
w=r(w,"cull(s,cam,far){","cull(s,cam,far,look){");w=r(w,"this.flora.update(cam,far)","this.flora.update(cam,far,look)")
m=r(m,"cam.position,st.far||3200);","cam.position,st.far||3200,view==='bird'?train.cars[1].m.position:null);")
m=r(m,"const setView=v=>{st.view=v;","const setView=v=>{st.view=v;world.flora.f=null;")
open('flora.js','w').write(f);open('world.js','w').write(w);open('main.js','w').write(m)
