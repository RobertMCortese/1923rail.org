"""Downloads everything the map is made from into $MAPWORK (default /tmp/w), about 1.5 GB, all public domain, from the USGS.
  python3 fetch.py                   sheets named in sheets.json, heights, water, boundaries, roads, names
  python3 fetch.py find W S E N      lists old survey sheets (to 1930) for a box in degrees, newest first"""
import sys,os,re,json,subprocess,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
from grid import WORK
B='https://prd-tnm.s3.amazonaws.com/StagedProducts/'
HU='18050001 18050002 18050003 18050004 18050005 18050006 18060002 18060005 18060006 18060015 18040003 18040002 18040001 18040014 18040051 18040012 18020163'.split()
def find(box):
    o=[];n=0
    while 1:
        d=json.load(urllib.request.urlopen('https://tnmaccess.nationalmap.gov/api/v1/products?'+urllib.parse.urlencode({'datasets':'Historical Topographic Maps','bbox':box,'max':500,'offset':n}),timeout=90));n+=len(d['items'])
        for i in d['items']:
            m=re.search(r'_(\d{4})_(\d+)_geo',i['downloadURL'])
            if m and int(m[1])<=1930:o.append((int(m[1]),int(m[2]),[round(i['boundingBox'][k],3) for k in('minX','minY','maxX','maxY')],i['downloadURL']))
        if not d['items'] or n>=d['total']:return sorted(o,reverse=True)
def get(a):
    u,f=a
    if not os.path.exists(f):os.makedirs(os.path.dirname(f),exist_ok=True);subprocess.run(['curl','-sf','--retry','3','-o',f,u],check=True)
    return f
if __name__=='__main__':
    if sys.argv[1:2]==['find']:
        for r in find(','.join(sys.argv[2:6])):print(*r)
        sys.exit()
    J=[]
    for k,q in json.load(open(os.path.dirname(os.path.abspath(__file__))+'/sheets.json')).items():
        f=q['file'];scale=f.rsplit('_',1)[1][:-4];n=re.sub(r'(?<=[A-Za-z])_(?=[A-Za-z])','%20',f[3:-4]);J.append((f'{B}Maps/HistoricalTopo/PDF/CA/{scale}/CA_{n}_geo.pdf',f'{WORK}/sheets/{f}'))
    J+=[(f'{B}Hydrography/NHD/HU8/Shape/NHD_H_{h}_HU8_Shape.zip',f'{WORK}/nhd/{h}.zip') for h in HU]+[(B+'GovtUnit/Shape/GOVTUNIT_California_State_Shape.zip',WORK+'/geo/gov.zip'),(B+'Tran/Shape/TRAN_California_State_Shape.zip',WORK+'/geo/tran.zip'),(B+'GeographicNames/DomesticNames/DomesticNames_CA_Text.zip',WORK+'/geo/names.zip')]
    with ThreadPoolExecutor(5) as p:
        for f in p.map(get,J):print(f)
    g=WORK+'/geo/';os.makedirs(g+'x',exist_ok=True)
    for z,pat in(('gov.zip',['Shape/GU_CountyOrEquivalent.*','Shape/GU_PLSS*']),('tran.zip',['Shape/Trans_RoadSegment*'])):subprocess.run(['unzip','-qoj',g+z,*pat,'-d',g+'x'],check=True)
    subprocess.run(['unzip','-qoj',g+'names.zip','-d',g+'x'],check=True)
