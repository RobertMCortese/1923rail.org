import os
if os.environ.get('LINE')=='mil':from lpmap_ml import *
elif os.environ.get('LINE')=='liv':from lpmap_lv import *
elif os.environ.get('LINE') in('cct','sac'):from lpmap_sa import *
elif os.environ.get('LINE','').startswith('eb'):from lpmap_eb import *
else:from lpmap_old import *
