# three faults seen on Market Street in the live ride: wires, buildings on the pavement, bird's-eye view inside a building. usage: fix_market.py DIR
import sys,os
D=sys.argv[1]
def sub(f,a,b):
    p=os.path.join(D,f);s=open(p).read()
    if b in s:return
    assert s.count(a)==1,(f,a[:60],s.count(a));open(p,'w').write(s.replace(a,b))
sub('cable.js',"ms.forEach(m=>{m.receiveShadows=true});this.groups.push({s:(a+b)/2,r:1500,ms})}};","ms.forEach(m=>{m.receiveShadows=true});this.groups.push({s:(a+b)/2,r:1500,ms})}if(this.part.city)this.overhead()};")
sub('cable.js',"own.ws??=[];own.ws.push(2*H(w,s))}","own.ws??=[];own.ws.push(2*H(w,s))}\n    // no corner of a building may stand on the pavement of the line's own street, whichever street the building belongs to\n    const paved=q=>{if(w.s2(w.td,...q)>28)return false;for(let i=1;i<own.P.length;i++){const a=own.P[i-1],b=own.P[i];if(Math.abs(a[0]-q[0])>32||Math.abs(a[1]-q[1])>32)continue;const X=b[0]-a[0],Z=b[1]-a[1],t=clamp(((q[0]-a[0])*X+(q[1]-a[1])*Z)/(X*X+Z*Z),0,1);if(Math.hypot(q[0]-a[0]-X*t,q[1]-a[1]-Z*t)<own.ws[i]/2+walk-.25)return true}return false};")
sub('cable.js',"if(g)v=v>5?3:v;","if(g)v=v>8?6:v>5?3:v;")
sub('cable.js',"if(C.some(q=>w.s2(w.td,...q)<8.2||","if(C.some(q=>w.s2(w.td,...q)<8.2||paved(q)||")
sub('main.js',"for(const q of[0,.15,.3,.45,.6,.8]){const n=world.flora.blocked(place(q),c);","for(const q of world.part.city||line.cable?[0,.15,.3,.45,.6,.8,1]:[0,.15,.3,.45,.6,.8]){const n=world.flora.blocked(place(q),c)+World.street.walled(world,place(q),train.s);")
sub('cable.js',"World.street={M,H,shift,cab};","World.street={M,H,shift,cab,\n  // how badly the walls of a city street are in the way of the bird's-eye camera at p\n  walled:(w,p,s)=>{if(!cab(w)||p.y>w.line.at(clamp(s,0,w.line.len-.1)).y+45)return 0;let b=1e9,k=0;for(let u=Math.max(0,s-90);u<Math.min(w.line.len-.1,s+90);u+=3){const q=w.line.off(u,M(w,u)),d=Math.hypot(q[0]-p.x,q[2]-p.z);if(d<b){b=d;k=u}}const o=b-H(w,k)-walk+1;return o>0?5+o:0}};")
