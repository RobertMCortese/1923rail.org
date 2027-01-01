import json,numpy as np,sys
s=open(sys.argv[1]).read();i=s.index('const LIST=')+11;L,_=json.JSONDecoder().raw_decode(s[i:])
P=json.load(open('/work/1923rail/site/loop.json'))['parts']
for K in sys.argv[2].split(','):
 l=json.load(open(f'/work/ride53/line{K}.json'));p=[q for q in P if q.get('key')==K][0]
 x=np.array(l['x'])+p['dx'];z=np.array(l['z'])+p['dz'];tx=np.gradient(x);tz=np.gradient(z);h=np.hypot(tx,tz)+1e-9;tx/=h;tz/=h
 for j,b in enumerate(L):
  if min(np.hypot(x-b[0],z-b[1]))>150:continue
  c,sn=np.cos(b[2]),np.sin(b[2]);dx=x-b[0];dz=z-b[1];u=dx*c-dz*sn;e=dx*sn+dz*c
  D=np.hypot(np.maximum(abs(u)-b[3]/2,0),np.maximum(abs(e)-b[4]/2,0));k=D.argmin()
  if D[k]<7:print(K,j,round(D[k],2),'s',round(k*p['len']/len(x)),'track at u %.1f e %.1f'%(u[k],e[k]),b)
