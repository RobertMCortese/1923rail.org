import json,urllib.request,urllib.parse,sys
from pyproj import Transformer
T=Transformer.from_crs(4326,32610,always_xy=True)
A={'ssf':((37.6500,-122.4300,37.6640,-122.4020),'Grand Avenue|Baden Avenue|Commercial Avenue|Railroad Avenue|Miller Avenue|Lux Avenue|Linden Avenue|Cypress Avenue|Maple Avenue|Spruce Avenue|Walnut Avenue|Magnolia Avenue|Orange Avenue|Olive Avenue|Pine Avenue|Aspen Avenue|Armour Avenue|Eucalyptus Avenue|Hillside Boulevard|San Bruno Avenue|Airport Boulevard|South Linden Avenue'),
'vis':((37.7060,-122.4200,37.7185,-122.3990),'Leland Avenue|Visitacion Avenue|Sunnydale Avenue|Arleta Avenue|Raymond Avenue|Schwerin Street|Rutland Street|Delta Street|Alpha Street|Peabody Street|Desmond Street|Talbert Street|Bayshore Boulevard|Teddy Avenue|Campbell Avenue'),
'bay':((37.7220,-122.4060,37.7440,-122.3820),'3rd Street|Third Street|Oakdale Avenue|Palou Avenue|Quesada Avenue|Revere Avenue|Shafter Avenue|Thomas Avenue|Underwood Avenue|Van Dyke Avenue|Yosemite Avenue|Newhall Street|Phelps Street|Mendell Street|Lane Street|Keith Street|Jennings Street|Williams Avenue|Paul Avenue|San Bruno Avenue|Bayshore Boulevard|Silver Avenue|Quint Street')}
out={}
for k,(b,n) in A.items():
    q=f'[out:json][timeout:50];way["highway"]["name"~"^(East |West |North |South )?({n})$"]({",".join(map(str,b))});out geom;'
    r=urllib.request.Request('https://overpass-api.de/api/interpreter',data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'old-street-map/1.0'})
    import time
    for a_ in range(4):
        try:j=json.load(urllib.request.urlopen(r,timeout=30));break
        except Exception as e:print(k,a_,e);time.sleep(4*2**a_)
    else:continue
    L=[]
    for e in j['elements']:
        if e['tags'].get('oneway')=='yes' and e['tags']['highway'] in('motorway','trunk','motorway_link'):continue
        p=[T.transform(g['lon'],g['lat']) for g in e['geometry']];L.append((e['tags']['name'],[(x-588676,z-4107097) for x,z in p]))
    out[k]=L;print(k,len(L),sorted({n for n,_ in L}))
json.dump(out,open('osm_old.json','w'))
