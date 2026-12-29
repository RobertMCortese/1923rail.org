# marks_grid.py : write the grid place of every marker in marks.js, from the station it names. Run after a line file or marks.js changes.
import json,re,math,sys
D='/work/ride/';F=D+'marks.js';s=open(F).read();P=json.load(open(D+'loop.json'))['parts']
key=['','2','3','4','5','6','7','8','9','10','C1','C2','S1','S2','S3','G1','M1','W1']
rng={'loop':(0,2e5),'campbell':(2e5,3e5),'saratoga':(3e5,4e5),'congress':(4e5,5e5),'penin':(5e5,6e5),'wye':(6e5,7e5)}
L={}
def off(i,s0,lat):
    d=L.setdefault(i,json.load(open(D+'line%s.json'%key[i])));st=d['step'];k=s0/st;a=max(0,min(len(d['x'])-2,int(k)));t=k-a
    x=d['x'][a]+t*(d['x'][a+1]-d['x'][a]);z=d['z'][a]+t*(d['z'][a+1]-d['z'][a]);dx=d['x'][a+1]-d['x'][a];dz=d['z'][a+1]-d['z'][a];l=math.hypot(dx,dz)
    return x+dz/l*lat+P[i]['dx'],z-dx/l*lat+P[i]['dz']
out=[];s=re.sub(r"grid:\[[^\]]*\],","",s)
def f(m):
    ln=m.group(0);a=re.search(r"at:\[('([^']*)'|-?\d+),(-?\d+)(?:,(-?\d+))?\]",ln);n=re.search(r"n:'((?:[^'\\]|\\.)*)'",ln).group(1)
    if a.group(2) is None: g=(int(a.group(1)),int(a.group(3)))
    else:
        lo,hi=rng[(re.search(r",l:'(\w+)'",ln) or [0,'loop'])[1]];g=None
        for i,p in enumerate(P):
            if not lo<=p['base']<hi:continue
            q=[e for e in p['stations'] if e[0]==a.group(2)]
            if q:
                sd=q[0][1]+int(a.group(3))
                if 0<sd<p['len']:g=off(i,sd,int(a.group(4)));break
        if g is None:print('LOST',n);return ln
    print(n,[round(v) for v in g]);return ln[:1]+'grid:[%d,%d],'%tuple(round(v) for v in g)+ln[1:]
s=re.sub(r"^\{n:.*$",f,s,flags=re.M);open(F,'w').write(s)
