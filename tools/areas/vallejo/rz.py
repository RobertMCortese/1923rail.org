import io,sys,requests,zipfile
class R(io.RawIOBase):
    def __init__(s,u):s.u=u;s.S=requests.Session();s.S.headers['User-Agent']='Mozilla/5.0 (compatible; generic)';s.n=int(s.S.head(u).headers['Content-Length']);s.p=0
    def seekable(s):return True
    def readable(s):return True
    def tell(s):return s.p
    def seek(s,o,w=0):s.p=o if w==0 else s.p+o if w==1 else s.n+o;return s.p
    def readinto(s,b):
        n=min(len(b),s.n-s.p)
        if n<=0:return 0
        q=s.S.get(s.u,headers={'Range':f'bytes={s.p}-{s.p+n-1}'}).content;b[:len(q)]=q;s.p+=len(q);return len(q)
z=zipfile.ZipFile(io.BufferedReader(R(sys.argv[1]),1<<22))
for i in z.infolist():
    if 'ail' in i.filename:print(i.filename,i.file_size,i.compress_size)
    if 'RailFeature' in i.filename and len(sys.argv)>2:open(sys.argv[2]+'/'+i.filename.split('/')[-1],'wb').write(z.read(i))
