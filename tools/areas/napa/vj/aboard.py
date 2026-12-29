"""Puts one recorded "All aboard!" (an MP3 without tags) into call/0.json of the ride. usage: aboard.py CLIP RIDE_FOLDER. Run it after callpack.py, which would bring the computer-made ones back."""
import base64,json,sys
b=open(sys.argv[1],'rb').read();O=sys.argv[2];json.dump(base64.b64encode(b).decode(),open(O+'/call/0.json','w'));c=json.load(open(O+'/calls.json'));c['aboard']=[0,0,len(b)];json.dump(c,open(O+'/calls.json','w'),separators=(',',':'),ensure_ascii=False)
