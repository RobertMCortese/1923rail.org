"""Cuts the big national files down to small ones for the map area: creeks, lakes, county lines, sections, land grants, roads, names."""
import shapefile,zipfile,glob,os,pickle,csv,sys,io,numpy as np
from concurrent.futures import ProcessPoolExecutor
from grid import *
B=[-122.62,36.78,-121.42,37.90] if len(sys.argv)<5 else list(map(float,sys.argv[1:5]))
def rd(path,stem=None):
    if path.endswith('.zip'):
        z=zipfile.ZipFile(path);g=lambda e:io.BytesIO(z.read(f'Shape/{stem}.{e}'));return shapefile.Reader(shp=g('shp'),dbf=g('dbf'),shx=g('shx'),encoding='latin1')
    return shapefile.Reader(path,encoding='latin1')
def rings(s):
    p=np.array([q[:2] for q in s.points],float)
    if not len(p):return []
    x,z=to_grid(p[:,0],p[:,1]);e=list(s.parts)+[len(p)];return [np.column_stack([x[a:b],z[a:b]]).astype('f4') for a,b in zip(e,e[1:]) if b-a>1]
def job(a):
    kind,path,stem=a;o=[]
    r=rd(path,stem)
    for q in r.iterShapeRecords(bbox=B):
        d=q.record;g=lambda n:str(d[n]).strip()
        if kind=='flow':
            if d['fcode'] in(33600,33601,42800,42801,42802,42803,42804,56600,33400):continue
            v=d['visibility'];n=g('gnis_name')
            if not n and v<24000:continue
            a=(n,v,d['fcode'],d['wbarea_per'].strip() if d['wbarea_per'] else '')
        elif kind=='lake':
            if d['areasqkm']<.03:continue
            a=(g('gnis_name'),d['areasqkm'],d['fcode'],g('permanent_'))
        elif kind=='area':a=('',d['areasqkm'],d['fcode'],g('permanent_'))
        elif kind=='county':a=g('COUNTY_NAM')
        elif kind=='section':
            if g('FRSTDIVTYP')!='SN':continue
            a=(g('FRSTDIVNO'),g('PLSSID'))
        elif kind=='town':a=g('TWNSHPLAB')
        elif kind=='grant':
            if g('SURVTYP')!='G':continue
            a=g('SURVLAB')
        elif kind=='road':a=(g('name'),g('mtfcc_code'),d['tnmfrc'],g('stco_fipsc'))
        for l in rings(q.shape):o.append((a,l))
    return kind,o
if __name__=='__main__':
    J=[(k,f,s) for f in sorted(glob.glob(WORK+'/nhd/*.zip')) for k,s in(('flow','NHDFlowline'),('lake','NHDWaterbody'),('area','NHDArea'))]
    g=WORK+'/geo/x/';J+=[('county',g+'GU_CountyOrEquivalent.shp',0),('section',g+'GU_PLSSFirstDivision.shp',0),('town',g+'GU_PLSSTownship.shp',0),('grant',g+'GU_PLSSSpecialSurvey.shp',0)]+[('road',f,0) for f in sorted(glob.glob(g+'Trans_RoadSegment_*.shp'))]
    D={}
    with ProcessPoolExecutor(4) as p:
        for k,o in p.map(job,J):D.setdefault(k,[]).extend(o)
    N=[]
    for r in csv.DictReader(open(g+'DomesticNames_CA.txt',encoding='utf-8-sig'),delimiter='|'):
        lo,la=float(r['prim_long_dec']),float(r['prim_lat_dec'])
        if B[0]<=lo<=B[2] and B[1]<=la<=B[3]:x,z=to_grid(lo,la);N.append((r['feature_name'],r['feature_class'],float(x),float(z)))
    D['names']=N;pickle.dump(D,open(WORK+'/geo/area.pkl','wb'));print({k:len(v) for k,v in D.items()})
