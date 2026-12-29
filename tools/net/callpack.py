"""Packs the conductor's MP3s (voices/ready) into a few files of about 14 stops each, in line order. To swap one name: replace its MP3s there under the same names and run this again."""
import base64,json,os,sys
S=sys.argv[1];O=sys.argv[2];c=json.load(open(S+'/calls.json'));os.makedirs(O+'/call',exist_ok=True)
at={};b=bytearray();n=0;files=0
def put(f):
    global b
    d=open(f'{S}/{f}','rb').read();q=[files,len(b),len(d)];b+=d;return q
def flush():
    global b,files
    open(f'{O}/call/{files}.json','w').write(json.dumps(base64.b64encode(bytes(b)).decode()));files+=1;b=bytearray()
ab=[put(a['file']) for a in c['aboard']];flush();st={}
for i,(k,v) in enumerate(c['stops'].items()):
    st[k]=[put(v['next']['file']),put(v['arrive']['file'])]
    if i%14==13:flush()
if b:flush()
json.dump({'aboard':ab,'stops':st},open(O+'/calls.json','w'),separators=(',',':'),ensure_ascii=False);print(files,'packs',len(st),'stops')
