import json,base64,gzip,deflate,os,re,glob,sys
D='/work/pub97c/';s=open(D+'index.html').read();F=sorted(glob.glob(D+'pack/*.json'),key=os.path.getsize,reverse=True)[:int(sys.argv[1])];tot=0;out=[]
for f in F:
  t=open(f).read();a=len(t);d=json.loads(t);r=gzip.decompress(base64.b64decode(d['z']));q=bytes(deflate.gzip_compress(r,12));assert gzip.decompress(q)==r
  d['z']=base64.b64encode(q).decode();n=json.dumps(d,separators=(',',':'),ensure_ascii=False)
  k=os.path.basename(f);kk='.json' if k=='1.json' else k
  if len(sys.argv)>2:
    if len(n)<a:open(f,'w').write(n)
    s,c=re.subn(r'"line%s":\d+'%re.escape(kk),'"line%s":%d'%(kk,os.path.getsize(f)),s);assert c==1,(k,c)
  tot+=a-len(n);out.append('pack/'+k)
print(len(out),tot/1024,'KB');print(json.dumps(out))
if len(sys.argv)>2:open(D+'index.html','w').write(s)
