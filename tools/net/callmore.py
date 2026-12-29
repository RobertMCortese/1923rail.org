"""Adds a later batch of single-clip stop names to the ride's calls: python3 callmore.py BATCH_FOLDER RIDE ... (the "Next stop" clip came with batch 2). A name that is there already is left alone."""
import base64,json,os,sys
S=sys.argv[1].rstrip('/')+'/';d=json.load(open(S+'calls.json'))
for R in sys.argv[2:]:
    R=R.rstrip('/')+'/';c=json.load(open(R+'calls.json'));assert 'next' in c;n=len(os.listdir(R+'call'));b=bytearray();N=0
    def fl():
        global n,b
        json.dump(base64.b64encode(bytes(b)).decode(),open(f'{R}call/{n}.json','w'));n+=1;b=bytearray()
    for k,v in d['stops'].items():
        if k in c['stops']:continue
        m=open(S+v['file'],'rb').read();c['stops'][k]=[[n,len(b),len(m)]];b+=m;N+=1
        if N%40==0:fl()
    if b:fl()
    json.dump(c,open(R+'calls.json','w'),separators=(',',':'),ensure_ascii=False);print(R,n,'packs',N,'new',len(c['stops']))
