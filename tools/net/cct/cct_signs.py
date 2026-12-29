"""Street-name signs of 1923 where the traction cars cross other streets in Stockton, Lodi and Sacramento: python3 cct_signs.py RIDE. Today's names; Broadway was Y Street, Alhambra Boulevard was Thirty-first Street."""
import json,re,sys,numpy as np
R=sys.argv[1].rstrip('/')+'/';L=json.load(open(R+'loop.json'))['parts'];G=json.load(open(R+'signs.json'));W=json.load(open('/tmp/w/net/cct/names.json'))
no=re.compile(r'Brg|Bridge|Fwy|Freeway|Ramp|Tunl|Path|Trl|Trail|Plz|Plaza|I-|US|Hwy|State|Access|Route|Aly|Alley|Mall|Busn|Garage|Driveway| Ct$| Cir$| Dr$',re.I)
ON=dict(CA=[(0,3400)],CJ=[(1950,3860)],CI=[(3950,7500)],CK=[(0,7240)]);n0=0
def nm(n):
    n=re.sub(r'^([NSEW]) | ([NSEW])$','',n);n={'Broadway':'Y St','Alhambra Blvd':'31st St','Capitol Ave':'M St','Capitol Mall':'M St','Martin Luther King Jr Blvd':'Sacramento Blvd'}.get(n,n);return n.upper() if ' ' in n and len(n)<18 else None
for i,q in enumerate(L):
    K=q.get('key')
    if K not in ON:continue
    J=json.load(open(R+f'line{K}.json'));P=np.c_[J['x'],J['z']];D=np.array([q['dx'],q['dz']]);RD=[np.array(r['p'],float) for r in json.load(open(R+f'town{K}.json'))['roads']];RP=np.vstack(RD);out=[]
    for n,GG in W.items():
        if n in('Harding Way','Airport Way','W Harding Way','E Harding Way','S Airport Way','N Airport Way'):continue   # names given later
        N=None if no.search(n) else nm(n)
        if not N:continue
        for g in GG:
            w=np.array(g,float)-D
            if len(w)<2 or w[:,0].max()<P[:,0].min() or w[:,0].min()>P[:,0].max() or w[:,1].max()<P[:,1].min() or w[:,1].min()>P[:,1].max():continue
            for a,b in zip(w[:-1],w[1:]):
                v=b-a;A=P[:-1];u=P[1:]-A;c=u[:,0]*v[1]-u[:,1]*v[0];c=np.where(c==0,1e-9,c);h=a-A;t=(h[:,0]*v[1]-h[:,1]*v[0])/c;r=(h[:,0]*u[:,1]-h[:,1]*u[:,0])/c
                for k in np.flatnonzero((t>=0)&(t<1)&(r>=-.02)&(r<=1.02)):
                    l=np.hypot(*v);p=A[k]+u[k]*t[k]
                    if abs(c[k])/l/np.hypot(*u[k])<.5 or not any(x<=k*5<=y for x,y in ON[K]):continue
                    m=p+v/l*30;m2=p-v/l*30
                    if min(np.hypot(*(RP-m).T).min(),np.hypot(*(RP-m2).T).min())>14:continue   # that street is not in the ride
                    if not any(o[6]==N and np.hypot(o[1]-p[0],o[2]-p[1])<60 for o in out):out.append(['r',round(p[0],1),round(p[1],1),round(v[0]/l,3),round(v[1]/l,3),14,N])
    G[str(i)]=out;n0+=len(out);print(K,i,len(out),' '.join(o[6] for o in out)[:420])
json.dump(G,open(R+'signs.json','w'),separators=(',',':'));print(n0)
