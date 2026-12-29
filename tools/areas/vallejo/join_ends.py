"""Streets that stop a little short of the car line's street are carried on to it: join_ends.py RIDE KEYPREFIX... [--write]"""
import json,glob,sys,re,numpy as np
from scipy.spatial import cKDTree
R=sys.argv[1]+'/';pre=[a for a in sys.argv[2:] if a[0]!='-'];W='--write' in sys.argv;tot=0
for f in sorted(glob.glob(R+'town*.json')):
    m=re.search(r'town(\w+)\.json',f)
    if not m:continue
    k=m.group(1)
    if not any(k.startswith(p) for p in pre):continue
    T=json.load(open(f));J=json.load(open(R+f'line{k}.json'));L=np.c_[J['x'],J['z']];t=cKDTree(L);n=0
    ends=[(i,e) for i,r in enumerate(T['roads']) for e in(0,-1) if r['k']!='path' and len(r['p'])>1]
    E=cKDTree([T['roads'][i]['p'][e] for i,e in ends])
    for i,e in ends:
        p=np.array(T['roads'][i]['p'],float);a=p[e];d,j=t.query(a)
        if not 9<d<62:continue
        fin=j in(0,len(L)-1)
        if not fin and len(E.query_ball_point(a,14))>1:continue
        # another street already passes here
        q=p[::-1] if e==0 else p;s=q[-1]-q[max(0,len(q)-4)];l=np.hypot(*s)
        if l<1:continue
        s/=l;best=None
        if fin and ((L[j]-a)/d)@s>.76:s=(L[j]-a)/d;best=(d,L[j])
        elif fin:continue
        else:
          for u in range(4,86,2):
            c=a+s*u;dd,jj=t.query(c)
            if dd<3.5:best=(u,c);break
        if best is None:continue
        jj=t.query(best[1])[1];v=L[min(jj+1,len(L)-1)]-L[max(jj-1,0)];v/=np.hypot(*v)
        if not fin and abs(v@s)>.94 and best[0]>50:continue
        add=[(a+s*u).round(1).tolist() for u in np.arange(6,best[0],6)]+[best[1].round(1).tolist()]
        T['roads'][i]['p']=(add[::-1]+T['roads'][i]['p']) if e==0 else T['roads'][i]['p']+add;n+=1
    tot+=n;print(k,n,end='  ')
    if W and n:json.dump(T,open(f,'w'),separators=(',',':'))
print('\nstreets joined',tot)
