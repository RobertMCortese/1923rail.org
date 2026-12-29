"""The Gilroy end of H1 gets the same streets and houses as the Coast Line's landscape (townfile of loop part 7)."""
import json
R='/work/ride/';lp=json.load(open(R+'loop.json'));P=lp['parts'] if isinstance(lp,dict) else lp
h=[q for q in P if q.get('key')=='H1'][0]
a,b=P[5],P[6];t=json.load(open(R+'townH1.json'))
if t.get('filled'):raise SystemExit('already done')
X0,X1,Z0,Z1=h['dx']+36,40400,-12600,h['dz']+h['nz']*6-36
inb=lambda x,z:X0<x<X1 and Z0<z<Z1
def clip(roads,dx,dz,want):
    out=[]
    for r in roads:
        run=[]
        for x,z in r['p']+[None and 0 or [1e9,1e9]]:
            if x<1e8 and inb(x+dx,z+dz)==want:run.append([round(x+dx-h['dx'],1),round(z+dz-h['dz'],1)])
            else:
                if len(run)>2:out.append({**r,'p':run})
                run=[]
    return out
import os
f=[json.load(open(R+'town%d.json'%i)) if os.path.exists(R+'town%d.json'%i) else None for i in(6,7)]
for g,q in zip(f,(a,b)):print(q['stations'][0],len(g['houses']))
src,q=f[1],b
new=clip(src['roads'],q['dx'],q['dz'],True);old=clip(t['roads'],h['dx'],h['dz'],False)
hs=[[round(u[0]+q['dx']-h['dx']),round(u[1]+q['dz']-h['dz']),*u[2:]] for u in src['houses'] if inb(u[0]+q['dx'],u[1]+q['dz'])]
ho=[u for u in t['houses'] if not inb(u[0]+h['dx'],u[1]+h['dz'])]
print('roads',len(t['roads']),len(old),len(new),'houses',len(t['houses']),len(ho),len(hs))
t['roads'],t['houses'],t['filled']=old+new,ho+hs,1;json.dump(t,open(R+'townH1.json','w'),separators=(',',':'))
