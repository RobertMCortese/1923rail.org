"""Changes the ride's map.js to draw the overhead map from tiles. python3 patch_mapjs.py old_map.js new_map.js"""
import sys
s=open(sys.argv[1]).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]);s=s.replace(a,b)
i=s.index("this.im=new Image()");j=s.index("this.line=[]",i);s=s[:i]+"this.pics=new Map();\n    "+s[j:]
i=s.index("  sheets(x,X,Y,m,only)");j=s.index("\n",i)
s=s[:i]+"""  // The paper map comes in squares, fetched when they come into view: map64_* (64 m a pixel, 65.536 km wide) for the whole country,
  // map16_* (16 m a pixel, 16.384 km wide) closer in. A square named map16_2_-1.jpg starts 2 squares east and 1 south of the origin.
  pic(n){let p=this.pics.get(n);if(!p){p=new Image();p.onload=()=>{this.key='';this.draw();this.more?.()};p.onerror=()=>{p.none=true};p.src=n+'.jpg'}this.pics.delete(n);this.pics.set(n,p);return p.complete&&p.naturalWidth?p:null}
  paper(x,X,Y,m,cx,cz,W,H,d){const u=W/2/m,v=H/2/m,put=(S,L,o)=>{for(let i=Math.floor((cx-u)/S);i*S<cx+u;i++)for(let j=Math.floor((cz-v)/S);j*S<cz+v;j++){if(o&&(i<o[0]||j<o[1]||i>o[2]||j>o[3]))continue;const p=this.pic(`map${L}_${i}_${j}`);if(p){const a=Math.round(X(i*S)*d)/d,b=Math.round(Y((j+1)*S)*d)/d;x.drawImage(p,a,b,Math.round(X((i+1)*S)*d)/d-a,Math.round(Y(j*S)*d)/d-b)}}},
      near=(n,a,b,w,h)=>{if(cx+u<a||cx-u>a+w||cz-v>b||cz+v<b-h)return;const p=this.pic(n);if(p)x.drawImage(p,X(a),Y(b),w*m,h*m)};
    put(65536,64,[-2,-1,1,1]);if(m*d>1/32)put(16384,16,[-3,-2,2,4]);if(m*d>1/12)near('mapfull',-7600,13800,13000,30200);if(m*d>1/6)near('map1919',-200,13700,5500,12600);
    for(const[n]of this.pics){if(this.pics.size<=26)break;this.pics.delete(n)}}"""+s[j:]
i=s.index("    {x.globalAlpha=.88");j=s.index("\n",i);s=s[:i]+"    x.globalAlpha=.94;this.paper(x,X,Y,m,cx,cz,this.W,this.H,d);x.globalAlpha=1;"+s[j:]
r("x.fillStyle='#efe2bd';x.fillRect(0,0,this.W,this.H)","x.fillStyle='#f9f1d4';x.fillRect(0,0,this.W,this.H)")
r("maploop.jpg and mappen.jpg (and mapslv.jpg, the San Lorenzo valley) on","each view (the loop, the Peninsula, the San Lorenzo valley) on")
r("if(k==='slv'&&!this.slv.src){this.slv=new Image();this.slv.onload=()=>{this.key='';this.draw()};this.slv.src='mapslv.jpg'}","");r("this.slv={};","")
s=s.replace("mapfull.jpg and map1919.jpg show the mountain line in finer detail","the squares of paper map are drawn by paper()")
open(sys.argv[2],'w').write(s)
# the trip planner draws the same paper map
s=open(sys.argv[3]).read();i=s.index("x.globalAlpha=.85;M.sheets(");j=s.index("x.globalAlpha=1;",i)
s=s[:i]+"x.globalAlpha=.9;M.more=()=>{if(this.w&&!this.box?.hidden)this.draw()};M.paper(x,X,Y,m,this.W.x,this.W.z,this.w,this.h,d);"+s[j:]
r("x.fillStyle='#efe2bd';x.fillRect(0,0,this.w,this.h)","x.fillStyle='#f9f1d4';x.fillRect(0,0,this.w,this.h)");r(",ok=i=>i&&i.complete&&i.naturalWidth","");open(sys.argv[4],'w').write(s)
