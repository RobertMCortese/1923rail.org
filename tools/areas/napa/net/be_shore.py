"""Shore for the Berkeley red lines: shore_eb.py (bay north of Sixteenth Street) and rb_shore.py (Oakland Pier) joined along z 78300."""
import numpy as np,rb_shore as rb,shore_eb as eb,shore as _sh
eb.inside=rb.so.inside=_sh.inside
def _j(f,g,X,Z):X=np.asarray(X,float);Z=np.asarray(Z,float);return np.where((Z>78300)&(X>-28400),f(X,Z),g(X,Z))
def water(X,Z):return _j(eb.water,rb.water,X,Z)
def marsh(X,Z):return _j(eb.marsh,rb.marsh,X,Z)&~water(X,Z)
_P=lambda *p:np.array(p,float)
COVE=_P((-28270,78300),(-28240,78000),(-28170,77820),(-28060,77715),(-27900,77705),(-27740,77725),(-27600,77778),(-27470,77876),(-27390,77978),(-27320,78058),(-27235,78138),(-27130,78228),(-26990,78350),(-26840,78500),(-26765,78610),(-26665,78770),(-26575,78910),(-26505,79050),(-26450,79200),(-26395,79400),(-26350,79600),(-26322,79745),(-26900,79600),(-28100,79290),(-28100,78985),(-28200,78650))
CAP=_P((-28400,77650),(-28400,77900),(-28240,78300),(-28100,79300),(-26900,79610),(-26250,79780),(-26250,79000),(-26700,78400),(-27100,78000),(-27500,77700),(-27900,77640))
MOLE=_P((-26970,79590),(-26330,79752),(-26330,79812),(-26470,79800),(-26970,79650))
_w=water
def water(X,Z):
    X=np.asarray(X,float);Z=np.asarray(Z,float);w=np.where(_sh.inside(CAP,X,Z),_sh.inside(COVE,X,Z),_w(X,Z));return w&~_sh.inside(MOLE,X,Z)&~_sh.inside(rb.KEY,X,Z)
_m=marsh
def marsh(X,Z):return _m(X,Z)&~water(X,Z)
