"""Creeks near the Key System lines, from the 1915 sheet, mouth first, kilometres."""
import re
s=open('/work/net/be_streams.py').read()
a=s.index("('Strawberry Creek',.35");b=s.index("q=np.load(")
s=s[:a]+"""('Trestle Glen Creek',.3,[(-22.62,77.70),(-22.45,77.76),(-22.25,77.90),(-22.05,77.88),(-21.9,77.79),(-21.8,77.73),(-21.68,77.69),(-21.58,77.665),(-21.45,77.61),(-21.2,77.595),(-21.0,77.62),(-20.85,77.69),(-20.7,77.80),(-20.55,77.93),(-20.4,78.09)]),
('Glen Echo Creek',.3,[(-23.66,78.25),(-23.55,78.45),(-23.45,78.7),(-23.4,78.95),(-23.3,79.2)])]
"""+s[b:]
exec(compile(s,'ky_streams','exec'))
