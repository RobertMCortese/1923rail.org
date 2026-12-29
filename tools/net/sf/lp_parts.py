"""Landscapes of the line in LINE: cfg.json there holds base and cuts [key, from, to]"""
import json,os
LN=os.environ['LINE'];c=json.load(open(f'/tmp/w/net/{LN}/cfg.json'));_s=json.load(open(f'/tmp/w/net/{LN}/stops.json'))
BASE={LN:float(c['base'])};P=[(k,a,b,[[n,s,1] for n,s in _s if a+20<=s<=b-12]) for k,a,b in c['cuts']]
