"""Stops, lengths and names of the planned lines: writes msrnet.js and the loop.json entries at the end."""
from sf_lib import *;import pickle,re
from msr_routes import R as RT,TAG,CABLE
tag=lambda n:TAG.get(n,n)
from msr_route import S,names,spts
NEW,LINES,PS=pickle.load(open('/tmp/w/net/msr_plan.pkl','rb'));RIDE=os.environ.get('RIDE','/work/ride')+'/'
WIDE={'Market':13,'Mission':8.2,'Valencia':8.2,'Folsom':8.2,'Howard':8.2,'S Van Ness':8.2,'Bryant':8.2,'Harrison':8.2,'3rd':8.2,'4th':8.2,'5th':8.2,'6th':8.2,'8th':8.2,'9th':8.2,'2nd':8.2,'Divisadero':8.2,'Castro':8.2,'Lincoln Way':8,'Sloat Blvd':9,'Ocean':7.6,'Cesar Chavez':8.2,'Guerrero':8.2,'Fillmore':6.9,'Van Ness':11,'16th':8,'24th':8,'Potrero':9,'Bayshore Blvd':8,'Bayshore':8,'Dolores':8}
CARNO={};INFO={ # name, end sign, minutes between cars by day (report of 1929 where it gives one)
'1':('Sutter and California','33RD AVE.'),'2':('Sutter and Clement','CLIFF HOUSE'),'3':('Sutter and Jackson','JACKSON ST.'),'4':('Eddy and Sacramento','FULTON ST.'),'5':('McAllister','OCEAN BEACH'),'6':('Haight and Masonic','9TH AVE.'),'7':('Haight and Ocean','OCEAN BEACH'),'8':('Market and Castro','18TH & CASTRO'),'9':('Valencia','29TH & NOE'),'10':('Guerrero and Sunnyside','SUNNYSIDE'),'11':('Mission and 24th','HOFFMAN AVE.'),'12':('Mission, Ingleside and Ocean','OCEAN BEACH'),'15':('Kearny and North Beach','NORTH BEACH'),'16':('Third and Kearny','FERRY'),'17':('Haight and Ingleside','19TH & SLOAT'),'19':('Ninth and Polk','NORTH POINT'),'20':("Ellis and O'Farrell",'G. G. PARK'),'21':('Hayes','CLEMENT ST.'),'22':('Fillmore and 16th','23RD & 3RD'),'23':('Fillmore and Valencia','ANDOVER'),'24':('Mission and Richmond','FULTON ST.'),'25':('San Bruno Avenue','VISITACION'),'26':('Guerrero and Daly City','DALY CITY'),'27':('Bryant','26TH & MISSION'),'28':('Harrison and Depots','S. P. DEPOT'),'30':('Eighth and Army','22ND & MISSION'),'32':('Hayes and Oak','HAIGHT ST.'),'33':('18th and Park','G. G. PARK'),'34':('Sixth and Sansome','CHESTNUT ST.'),'35':('Howard','24TH ST.'),'36':('Folsom','ARMY ST.'),'42':('First and Fifth','FIFTH & MARKET'),'41':('Second and Depot','S. P. DEPOT'),'51':('Washington and Jackson cable car','WASHINGTON & JACKSON'),'52':('Sacramento and Clay cable car','SACRAMENTO & CLAY'),'53':('Castro Street cable car','CASTRO STREET'),'54':('Pacific Avenue cable car','PACIFIC AVENUE'),'55':('Fillmore Street hill car','FILLMORE HILL'),
'56':('Tenth and Montgomery streetcar','10TH & MONTGOMERY'),'57':('Divisadero Street shuttle','JACKSON ST.'),'58':('Visitacion Valley streetcar','VISITACION'),'59':('Bosworth Street streetcar','GLEN PARK'),'60':('Jones Street shuttle','JONES STREET'),'18':('Mission and Daly City','DALY CITY'),'29':('Third and Broadway','BROADWAY')}
# the hours of those that did not run all day (report of 1929)
HOURS={'29':[6+i/5 for i in range(62)],'41':[6.5+i/4 for i in range(8)]+[16.5+i/4 for i in range(8)],'56':[6.6667+i*2/3 for i in range(18)],'57':[7.2667+i*8/60 for i in range(81)]}
EVERY={'60':6,'18':12,'29':12,'51':6,'52':6,'53':6,'54':10,'55':6,'56':40,'57':8,'58':15,'59':15,'41':15,'34':42,'42':50,'28':15,'32':15,'36':12,'35':12,'30':15,'16':12,'10':12,'26':12,'12':12,'17':12,'33':12,'19':10,'4':10,'20':10}
WORD=dict(zip(['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th'],['First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh']))
OLDN={'S Van Ness':'Howard','Cesar Chavez':'Army','N Point':'North Point','Carlton B Goodlett':'Polk','la Playa':'La Playa','Great Hwy':'the beach'}
NO=re.compile(r'Muni|Plz|Tunl|^I-|Starr King|Castle Manor|Cleary|Don Chee|John Daly|Funston|Savings|^[EW] |Ter$|Ramp|Fwy|Path|Trail|Tunnel|Bridge|Junipero|Sunset Bl|Alemany|Magnin|Terry|Plaza|I ?-?\d|Connector|Driveway| Ct| Pl$| Aly| Ln|Parking|Access|Station|Hwy|Dr$|Way$|Cir|Row|Mall|Park Presidio|King$|Berry Mall|Bayshore|Embarcadero North|Goodlett|Mission Bay|Channel|Owens|Hooper|Illinois|Zoe|Point Lobos',re.I)
W={n:max(0,sum(float(np.hypot(*(np.diff(np.array(l,float),axis=0)).T).sum()) for l in S[n])) for n in S}
BIG=[(n,np.array(LineString(l).segmentize(6).coords)) for n in S for l in S[n] if len(l)>1 and (W[n]>900 or n in('Leese','Hoffman')) and (n in('Great Hwy','Lincoln Way','Sloat Blvd') or not NO.search(n))]
AV={n for n in('9th','8th','6th','33rd','20th','19th','48th')}
def nice(n,p):
    n=OLDN.get(n,n);m=re.match(r'^(\d+)(st|nd|rd|th)$',n)
    if m:
        if p[0]<-40350 and int(m[1])<49 and p[1]>66000 and (p[0]<-41000 or int(m[1])<4):return f"{WORD.get(n,n)} Avenue"
        return WORD.get(n,n)
    return re.sub(r' Blvd$| Way$','',n) if n!='Lincoln Way' else n
def crossings(P):
    T=cKDTree(P);o={}
    g=np.gradient(P,axis=0);g/=np.linalg.norm(g,axis=1)[:,None]
    for n,l in BIG:
        d,i=T.query(l);k=np.flatnonzero(d<5)
        if not len(k):continue
        j=k[d[k].argmin()];a=max(0,j-4);b=min(len(l)-1,j+4);v=l[b]-l[a];v=v/(np.hypot(*v)+1e-9);c=abs(v[0]*g[i[j]][1]-v[1]*g[i[j]][0])
        if c<.5:continue
        s=int(i[j])*5
        o.setdefault(n,[]).append(s)
    out=[]
    for n,v in o.items():
        v=sorted(v);q=[v[0]]
        for s in v[1:]:
            if s-q[-1]>60:q.append(s)
        out+=[(s,n) for s in q]
    return sorted(out)
ST_=None
def near_street(c,K,i):
    global ST_
    if ST_ is None:
        pts=[];nm=[];tg=[]
        for n,l in BIG:
            g=np.gradient(l,axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-9;pts.append(l);nm+=[n]*len(l);tg.append(g)
        ST_=(cKDTree(np.vstack(pts)),nm,np.vstack(tg))
    a=K[max(0,i-3)];b=K[min(len(K)-1,i+3)];v=(b-a)/(np.hypot(*(b-a))+1e-9);best=None
    for j in ST_[0].query_ball_point(c,9):
        if abs(ST_[2][j]@v)>.8:
            d=np.hypot(*(ST_[0].data[j]-c))
            if best is None or d<best[0]:best=(d,ST_[1][j])
    return best and best[1]
def main():
    allP={n:PS[n][0] for n in LINES};TA={n:cKDTree(p) for n,p in allP.items()};loop=json.load(open(RIDE+'loop.json'));parts=[];js=[];B0=2020000;OFF={p['key']:p for p in loop['parts'] if p.get('key')};report=[]
    order=list(LINES);LATE=('41','18','29');order=sorted([n for n in order if n not in LATE and int(n)<50],key=int)+[n for n in order if n in LATE or int(n)>50];MSTOP=[('Ferry Building',40),('Market and Bush',491),("Market and O'Farrell",1171),('Market and Sixth',1876),('Market and Ninth',2616),('Market and Van Ness',2981)]
    for li,no in enumerate(order):
        TR={n:t for n,t in TA.items() if no in('41','18','29') or int(no)>50 or n not in('41','18','29') and int(n)<50};P=allP[no];X=crossings(P);R=RT[no];n=len(P);L=(n-1)*5;W_=PS[no][1];T=cKDTree(P);wi=[int(T.query(w)[1]) for w in W_];wi[0]=0;wi[-1]=n
        for i in range(1,len(wi)):wi[i]=max(wi[i],wi[i-1]+1)
        ks=R[1:-1]
        def on(s):
            i=s/5
            for a in range(len(ks)):
                if i<wi[a+1] or a==len(ks)-1:
                    k=ks[a];k=k[0] if isinstance(k,tuple) else k;
                    if isinstance(ks[a],tuple):
                        c=[(cKDTree(spts(q)[1]).query(P[min(n-1,int(i))])[0],q) for q in ks[a] if isinstance(q,str)];k=min(c)[1]
                    return k
        # where the ride goes from one landscape to the next
        pp=LINES[no];sw=[pp[i+1][3]*5+(60 if pp[i+1][0][0]=='N' else 40) for i in range(len(pp)-1)]
        far=lambda s:all(abs(s-q)>75 for q in sw)
        def bonus(s,m):
            p=P[min(n-1,int(s/5))];v=W[m]/1000
            for q,t in TR.items():
                if q!=no and t.query(p)[0]<14:v+=1.5
            return v
        # corners where the car turns are not stops
        g=np.unwrap(np.arctan2(*np.diff(P,axis=0).T));turn=np.array([abs(g[min(n-2,i+5)]-g[max(0,i-5)]) for i in range(n)])
        C=[(s-14,m) for s,m in X if 0<s-14<L-30 and turn[int((s-14)/5)]<.2 and nice(m,P[int(s/5)])!=nice(on(s-14),P[int(s/5)])]
        def label(s,m):return f"{nice(on(s),P[min(n-1,int(s/5))])} and {nice(m,P[min(n-1,int(s/5))])}"
        def endname(e):
            k=on(20 if e==0 else L-20);x=R[0] if e==0 else R[-1];x=x[0] if isinstance(x,tuple) else x
            p=P[0 if e==0 else -1]
            if no in('8','52') and e==0:return 'Ferry Building'
            if no=='51' and e==0:return 'Powell and Market'
            if no=='59' and e:return 'Glen Park'
            if no=='29' and not e:return 'San Bruno and Wilde'
            if no=='18' and e:return 'Daly City'
            if no in('10','26','11','12') and e==0:return None
            return f"{nice(k,p)} and {nice(x,p)}"
        st=[(40,endname(0))];last=40
        while True:
            c=[(s,m) for s,m in C if last+330<=s<=last+780 and far(s) and s<L-270]
            if not c:
                c=[(s,m) for s,m in C if last+780<s<L-270 and far(s)][:1]
                if not c:break
            s,m=max(c,key=lambda q:bonus(*q));st.append((s,label(s,m)));last=s
        st.append((L-42,endname(1)))
        pre=[]
        MK=allP['8'];mk=0
        if no in('1','2','3','4','5','6','7','17','9','21','32'):
            mt=int(cKDTree(MK).query(P[0])[1])*5;mk=mt
            for m_,s_ in [(q[0],q[1]) for q in MSTOP if q[1]<mt-190]+[(f"Market and {nice(on(30),P[2])}",mt-80)]:pre.append([m_,int(s_)])
            pre=[('N14',pre)];st=[q for q in st if q[0]>75]
        if no in('10','26','11','12'):pre=[('A1',[['Ferry Building',40],['Mission and First',736],['Mission and Third',1291],['Mission and Fifth',1841],['Mission and Seventh',2396]])];st=[q for q in st if q[1]]
        if no=='58':st=[(40,'Geneva and Mission'),(476,'Geneva and Naples'),(840,'Geneva Avenue, east end'),(1735,'Walbridge Street'),(2660,'Walbridge and Schwerin'),(3080,'Macdonald Street'),(3693,'San Bruno and Sunnydale')]
        if no=='53':st=[(40,'Castro and Eighteenth'),(330,'Castro and Twentieth'),(696,'Castro and Twenty-second'),(1051,'Castro and Twenty-fourth'),(1363,'Castro and Twenty-sixth')]
        if no=='55':st=[(40,'Fillmore and Broadway'),(262,'Fillmore and Green'),(601,'Fillmore and Lombard'),(931,'Fillmore and Bay'),(1303,'Fillmore and Marina')]
        seen=set();st2=[]
        for s,m in st:
            q=f"{m} ({tag(no)} car)"
            if q in seen:continue
            seen.add(q);st2.append((int(s),q))
        st=st2;base=B0+li*15000;PT=[];pos=base
        if mk:PT.append(dict(key='N14',base=float(base),as_=1,st=[[f"{a} ({no} car)",b] for a,b in pre[0][1]],cut=base+mk-25));pos=base+mk-85
        elif pre:
            meta=OFF['A1'];PT.append(dict(key='A1',base=float(base),as_=1,st=[[f"{a} ({no} car)",b] for a,b in pre[0][1]],cut=None));pos=base+1690   # A1 s = R1 s + 1690
        for i,(k,a,b,i0,i1) in enumerate(pp):
            if i==0:
                if no=='29':pos=base+a*5   # begins part way along its landscape
                bs=pos-(a*5 if mk or not pre else 0);R0=bs+a*5-i0*5   # metres of the ride at the first point of the way
            else:bs=R0+i0*5-a*5
            lo=0 if i==0 else sw[i-1];hi=sw[i] if i<len(sw) else 1e9
            PT.append(dict(key=k,base=float(bs),as_=int(k[0]!='N' or NEW[k]['line']!=no),st=[[m,int(R0+s-bs)] for s,m in st if lo<=s<hi],cut=None if hi>1e8 else R0+hi))
        every=EVERY.get(no,8);E=[]
        for qi,q in enumerate(PT):
            k=q['key'];wd=[[0,13]] if k=='N14' else [[0,8.2]] if k in('A1','R1','R2') else []
            if not wd:
                lo=q['base']-R0;Ls=json.load(open(f'/tmp/w/net/part{k}.json'))['len'];own=allP[NEW[k]['line']]
                Kp=NEW[k]['p']
                for u in range(0,int(Ls),40):
                    c=Kp[min(len(Kp)-1,u//5)];w_=WIDE.get(near_street(c,Kp,u//5),6.9)
                    if not wd or wd[-1][1]!=w_:wd.append([u,w_])
                if len(wd)>1:wd=[w for i_,w in enumerate(wd) if i_==len(wd)-1 or wd[i_+1][0]-w[0]>60 or i_==0];wd=[w for i_,w in enumerate(wd) if not i_ or w[1]!=wd[i_-1][1]]
            pk=json.load(open(f'/tmp/w/net/part{k}.json')) if k[0]=='N' else {a:v for a,v in OFF[k].items() if a not in('as','stations','base')}
            parts.append({**pk,'base':q['base'],**({'as':1} if q['as_'] else {}),'stations':[[m,s,1,0] for m,s in q['st']]});E.append({'key':k,**({'as':1} if q['as_'] else {}),**({'cut':q['cut']} if q.get('cut') else {}),'len':pk['len'],'wide':wd,'no':no})
        js.append(dict(id='m'+no,name=INFO[no][0] if no in TAG else f'{no} {INFO[no][0]} streetcar',dest=INFO[no][1] if no in TAG else f'{no} {INFO[no][1]}',at=base,every=round(every/60,4),first=round(5.8+(int(no)*7%11)/60,3),no=no,parts=E));report.append((no,L,[(q['key'],round(q['base']-base),[(m.replace(f' ({tag(no)} car)',''),s) for m,s in q['st']]) for q in PT]))
    return loop,parts,js,report,order
if __name__=='__main__':
    loop,parts,js,rep,order=main()
    for r in rep:print(r[0],r[1],' | '.join(f"{k}@{b}: "+', '.join(f'{m} {s}' for m,s in v) for k,b,v in r[2]))
    pickle.dump((parts,js),open('/tmp/w/net/msr_lines.pkl','wb'));print(sum(len(p['stations']) for p in parts),'stops')
    # which lines share a landscape: their cars are met there
    use={}
    for l in js:
        for p in l['parts']:use.setdefault(p['key'],[]).append(l['no'])
    q=PS['58'][0];from msr_route import S as S_;wp=np.array(S_['Private Way'][0]);WAY58=[int(np.hypot(*(q-wp[i]).T).argmin())*5 for i in(0,-1)];print('way',WAY58)
    ids=lambda n:str(1100+int(n)*13%480+7)
    out=[]
    for l in js:
        P=[]
        for p in l['parts']:
            oth=[n for n in use[p['key']] if n!=l['no'] and n not in TAG] or [l['no']];m=[[ids(l['no']),f"{INFO[l['no']][1]}"],[str(int(ids(oth[0]))+1),INFO[oth[0]][1]]]
            for q,n in zip(m,(l['no'],oth[0])):q[1]=q[1] if n in TAG else f"{n} {q[1]}"
            if p['key'] in('R1',):m[1]=['1241','40 SAN MATEO']
            o={'key':p['key']}
            if p.get('as'):o['as']=1
            if p['key'] in('A1','R1','R2'):
                if p['key']=='A1':o.update(msr=1,ferry=1,bare=[[0,168]])
                else:o['car40']=1
            else:o['msr']=1
            if p['key']=='N14':o['ferry']=1
            o.update(sfm=1,**({'crops':{'pasture':1}} if o['key'][0]=='N' else {}),wide=p['wide'],streets=[[0,int(p['len'])]],double=[0,int(p['len'])],mates=m)
            if 'cut' in p:o['cut']=round(p['cut'],1)
            c=CABLE.get(l['no'])
            if c:
                for q in('msr','mates'):o.pop(q)
                o.update(cable=c,city=0)
            if l['no']=='55':o.pop('msr');o['birney']='hill'
            if l['no']=='58':o['way']=WAY58
            P.append(o)
        out.append(dict(id=l['id'],name=l['name'],dest=l['dest'],at=l['at'],every=l['every'],first=l['first'],**({'cable':CABLE[l['no']],**({'by':'California Street Cable Railroad'} if l['no']=='60' else {}),'stop':4.21 if l['no']=='51' else 9.9 if l['no']=='54' else 4.61} if l['no'] in CABLE else {'stop':4.27} if l['no']=='55' else {}),**({'hours':[round(h,3) for h in HOURS[l['no']]]} if l['no'] in HOURS else {}),parts=P))
    # walks between stops of different lines close to each other
    loopP=[p for p in loop['parts'] if p.get('key') and p['base']<2020000]+parts;SP=[]
    for p in loopP:
        q=np.array(p['pts'],float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]
        for t in p['stations']:
            n,s_=t[0],t[1];SP.append((n,np.interp(s_,d,q[:,0]),np.interp(s_,d,q[:,1]),p['base']))
    A=np.array([[a[1],a[2]] for a in SP]);T=cKDTree(A);lid=lambda b:next((o['id'] for o in reversed(out) if b>=o['at']),'k'+str(int(b//10000)))
    best={}
    for i,j in T.query_pairs(190):
        if SP[j][3]<2020000 and SP[i][3]<2020000 or SP[i][0]==SP[j][0]:continue
        a,b=lid(SP[i][3]),lid(SP[j][3])
        if a==b:continue
        d=float(np.hypot(*(A[i]-A[j])))
        if d>45 and (any(k in best for k in[(SP[i][0],b),(SP[j][0],a)]) and min(best.get((SP[i][0],b),(1e9,))[0],best.get((SP[j][0],a),(1e9,))[0])<=d):continue
        best[(SP[i][0],b)]=best[(SP[j][0],a)]=(d,);best[(SP[i][0],SP[j][0],1)]=(d,)
    WK=[]
    for k,(d,) in best.items():
        if len(k)==3 and not d>best[(k[0],lid(next(q[3] for q in SP if q[0]==k[1])))][0]+1:WK.append([k[0],k[1],max(1,round(d/70)),round(d*1.2/1609,2)])
    pc=[]
    for l in js:
        a=[p for p in l['parts']];b0=l['at']
        if l['no'] in CABLE:pc.append([b0,9.5]);continue
        if l['no']=='55':pc+=[[b0,7],[b0+330,12]];continue
        pc+=[[b0,9],[b0+200,13]]
        t=b0
        ps=[p for p in parts if b0<=p['base']<b0+14999 or p['base']==b0]
        pc.append([b0+4500,15])
        en=ps[-1]['base']+ps[-1]['stations'][-1][1];pc.append([max(b0+4600,en-300),11])
    pc=sorted(x for x in pc)
    J=lambda v:json.dumps(v,separators=(',',':'),ensure_ascii=False)
    PK=json.load(open('/tmp/w/net/msr_parks.json'));PK.pop('washington');PK['golden gate']=[[max(-45430,a),b] for a,b in PK['golden gate']]
    g=np.load('/tmp/w/net/hgrid.npy');G=''.join(str(int(min(9,v))) for r in g for v in r)
    open(RIDE+'msrnet.js','w').write("""// The other lines of the Market Street Railway, made by tools/net/sf (msr_routes.py holds the streets, from the city's report on street railway routes of 1929; msr_lines.py writes this file).
// Where the cars stopped is a guess: at the more important cross streets, about every 500 metres. How often they ran is partly from that report, otherwise a guess.
'use strict';
MSRLINES.push(
 """+',\n '.join(J(o) for o in out)+""");
// minutes on foot between stops of different lines
MSRWALK.push("""+','.join(J(w) for w in WK)+""");
MSRPACE.push("""+','.join(J(p) for p in pc)+""");
// houses on the survey of 1915, how many in each square of 100 metres, from the south-west corner; and the city's parks beside these lines
window.MSRGRID={x:-46000,z:66200,c:100,nx:100,g:'"""+G+"""'};
window.MSRPARKS="""+J(list(PK.values()))+""";
""")
    m=json.load(open(RIDE+'loop.json'));m['parts']=[p for p in m['parts'] if p['base']<2020000]+parts;json.dump(m,open(RIDE+'loop.json','w'),separators=(',',':'))
    B=[p['base'] for p in m['parts']];print('ascending',B==sorted(B),len(B),'walks',len(WK),os.path.getsize(RIDE+'msrnet.js'),os.path.getsize(RIDE+'loop.json'))
    N=[t[0] for p in m['parts'] for t in p['stations']];D=[n for n in set(N) if N.count(n)>1];print('double names',D[:20])
    Z=np.array([w for p in parts for w in p['pts']]);print(Z.min(0),Z.max(0))
