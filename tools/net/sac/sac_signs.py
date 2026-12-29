"""street-name signs of 1923 where the East Bay's car lines cross other streets: python3 eb_signs.py"""
from sac_lib import *;import json,re,os
R=os.environ.get('RIDE','/work/ridew')+'/';L=json.load(open(R+'loop.json'))['parts'];G=json.load(open(R+'signs.json'))
s=open('sac_lines.py').read();exec(s[s.index("WORDS=["):s.index("W={n:")])
T={'Ave':'AVE','St':'ST','Blvd':'BLVD','Way':'WAY','Rd':'RD','Dr':'DR','Ter':'TER','Pl':'PL','Ct':'CT','Ln':'LANE'}
def nm(n,p):
    b=nice(n,p)
    if not b or 'Tunl' in n:return None
    if b=='22nd':return '22ND ST'
    if b=='Twelfth':return '12TH ST'
    if b in('Grove','38th','East 14th','Hopkins','Moss','Leona','Twelfth'):b={'Moss':'Moss Ave'}.get(b,b+' St')
    elif b.endswith('Avenue'):b=b[:-6]+'Ave'
    elif b=='Lake Shore':b='Lake Shore Ave'
    else:
        k=n.split()[-1];b=b+(' '+k if k in T else ' St' if re.match(r'^\d|^East \d',b) or b in WORD.values() else '')
    b=b.upper()
    if ' ' not in b:return None
    for i,w in sorted(WORD.items(),key=lambda q:-len(q[1])):
        b=re.sub(r'\b'+w.upper()+r'\b',str(i)+('TH' if 10<i<20 else {1:'ST',2:'ND',3:'RD'}.get(i%10,'TH')),b)
    b=b.replace('M AVE','M ST').replace('31ST BLVD','31ST ST')
    return re.sub(r'\b(AVE|ST|BLVD)( \1)+$',r'\1',b)
W=[(n,np.array(l,float)) for n in S for l in S[n] if len(l)>1 and not NO.search(n)];n0=0;seen=set()
for dx in L:
    K=dx.get('key','')
    if K[:2]!='SC' or K in seen:continue
    seen.add(K);J=json.load(open(R+f'line{K}.json'));P=np.c_[J['x'],J['z']];D=np.array([dx['dx'],dx['dz']]);out=[]
    for n,w in W:
        w=w-D
        if w[:,0].max()<P[:,0].min() or w[:,0].min()>P[:,0].max() or w[:,1].max()<P[:,1].min() or w[:,1].min()>P[:,1].max():continue
        for a,b in zip(w[:-1],w[1:]):
            v=b-a;A=P[:-1];u=P[1:]-A;c=u[:,0]*v[1]-u[:,1]*v[0];c=np.where(c==0,1e-9,c);q=a-A;t=(q[:,0]*v[1]-q[:,1]*v[0])/c;r=(q[:,0]*u[:,1]-q[:,1]*u[:,0])/c
            for i in np.flatnonzero((t>=0)&(t<1)&(r>=-.02)&(r<=1.02)):
                l=np.hypot(*v)
                if abs(c[i])/l/np.hypot(*u[i])<.4:continue
                p=A[i]+u[i]*t[i];N=nm(n,p+D)
                if N and not any(o[6]==N and np.hypot(o[1]-p[0],o[2]-p[1])<60 for o in out):out.append(['r',round(p[0],1),round(p[1],1),round(v[0]/l,3),round(v[1]/l,3),14,N])
    G[K]=out;n0+=len(out)
    if 1:print(K,len(out),' '.join(o[6] for o in out)[:260])
json.dump(G,open(R+'signs.json','w'),separators=(',',':'));print(n0,'signs',os.path.getsize(R+'signs.json'))
