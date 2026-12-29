"""street-name signs where San Francisco's car lines cross other streets: python3 sf_signs.py KEY... ; adds to signs.json by the part's place in loop.json"""
import json,re,sys,numpy as np
from sf_lib import S
from scipy.spatial import cKDTree
import os;R=os.environ.get('RIDE','/work/ride')+'/';L=json.load(open(R+'loop.json'))['parts'];G=json.load(open(R+'signs.json'))
OLD={'Cesar Chavez':'ARMY','S Van Ness':'HOWARD','South Van Ness':'HOWARD','Carlton':'POLK','Octavia':'OCTAVIA','Geneva':'GENEVA','Geary':'GEARY'}
NO=re.compile(r'Muni|Plz|Tunl|^I-|Starr King|Castle Manor|Cleary|Don Chee|John Daly|Funston|Savings|^[EW] Jessie|College Ter|Ramp|Fwy|Freeway|Path|Trail|Tunnel|Bridge|King Jr|Junipero|Sunset Bl|Alemany|Magnin|Terry|Plaza|Bay St(ation)?$ x|I ?-?\d|Onramp|Offramp|Highway|Connector|Driveway|Kezar',re.I)
SUF={'Street':'ST','Avenue':'AVE','Boulevard':'BLVD','Drive':'DR','Place':'PL','Road':'RD','Terrace':'TER','Court':'CT','Way':'WAY','Alley':'ALLEY','Lane':'LANE'}
def nm(n,p=None):
    for k,v in OLD.items():
        if k in n:return v
    w=n.replace('.','').split();
    if w[-1] in SUF:w[-1]=SUF[w[-1]]
    elif re.match(r'^\d',w[0]):w.append('AVE' if (AV if p is None else p[0]<-40350 and p[1]>66000 and (p[0]<-41000 or int(re.match(r'\d+',w[0])[0])<4)) else 'ST')
    return ' '.join(w).upper()
OWN={'A1':['MISSION'],'R1':['MISSION','SAN JOSE'],'R2':['MISSION'],'Q1':['GEARY','GEARY BLVD','MARKET'],'Q2':['GEARY','GEARY BLVD'],'V1':['MARKET'],'V2':[],'V3':['W PORTAL','OCEAN'],'X1':['TARAVAL'],'X2':['CHURCH'],'K1':['CALIFORNIA'],'K2':['HYDE','POWELL'],'K3':['MASON','COLUMBUS']}
W=[(n,np.array(l,float)) for n in S for l in S[n] if len(l)>1]
for K in sys.argv[1:]:
    J=json.load(open(R+f'line{K}.json'));P=np.c_[J['x'],J['z']];dx=[p for p in L if p.get('key')==K][0];D=np.array([dx['dx'],dx['dz']]);out=[];AV=K in('Q2','X1','X6','X7');tun=J.get('tunnels') or dx.get('tunnels') or []
    for n,w in W:
        if NO.search(n):continue
        w=w-D
        if w[:,0].max()<P[:,0].min() or w[:,0].min()>P[:,0].max() or w[:,1].max()<P[:,1].min() or w[:,1].min()>P[:,1].max():continue
        for a,b in zip(w[:-1],w[1:]):
            v=b-a;A=P[:-1];u=P[1:]-A;c=u[:,0]*v[1]-u[:,1]*v[0];c[c==0]=1e-9;q=a-A;t=(q[:,0]*v[1]-q[:,1]*v[0])/c;r=(q[:,0]*u[:,1]-q[:,1]*u[:,0])/c
            for i in np.flatnonzero((t>=0)&(t<1)&(r>=-.02)&(r<=1.02)):
                l=np.hypot(*v);sn=abs(c[i])/l/np.hypot(*u[i]);
                if sn<.4 or any(x[0]-10<i*5<x[1]+10 for x in tun):continue
                p=A[i]+u[i]*t[i];N=nm(n,p+D if K[0]=='N' else None)
                if N in OWN.get(K,[]):continue
                if not any(o[6]==N and np.hypot(o[1]-p[0],o[2]-p[1])<60 for o in out):out.append(['r',round(p[0],1),round(p[1],1),round(v[0]/l,3),round(v[1]/l,3),8 if re.match('Minna|Natoma|Jessie|Steven|Tehama|Clementina|Annie',n) else 14,N])
    for i,p in enumerate(L):
        if p.get('key')==K and K[0]!='N':G[str(i)]=out
    if K[0]=='N':G[K]=out
    print(K,len(out),' '.join(o[6] for o in out)[:230])
json.dump(G,open(R+'signs.json','w'),separators=(',',':'))
