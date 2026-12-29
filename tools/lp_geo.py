import pymupdf as fitz,glob,re
for f in sorted(glob.glob('/tmp/w/loop/CA_*.pdf')):
    d=fitz.open(f);p=d[0];print(f.split('/')[-1],p.rect,len(d))
    o=d.xref_object(p.xref);m=re.search(r'/LGIDict\s*(\d+) 0 R',o)
    print(o[:0], (d.xref_object(int(m[1]),compressed=True)[:900] if m else o[-900:]))
