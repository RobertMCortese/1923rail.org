cd /tmp/w/loop/veg
U=https://services2.arcgis.com/Uq9r85Potqm3MfRV/ArcGIS/rest/services/biosds3116_fpu/FeatureServer/0/query
i=0
while read a b c d n; do for o in $(seq 0 1500 $n);do f=g${i}_$o.json;[ -s $f ]&&continue; curl -s --max-time 120 -o $f -G $U --data-urlencode "geometry={\"xmin\":$a,\"ymin\":$b,\"xmax\":$c,\"ymax\":$d,\"spatialReference\":{\"wkid\":26910}}" -d geometryType=esriGeometryEnvelope -d inSR=26910 -d outSR=26910 -d where=1%3D1 -d outFields=MAP_CLASS,ABS_COVER,STAND_HT_MN -d resultOffset=$o -d resultRecordCount=1500 -d maxAllowableOffset=9 -d orderByFields=OBJECTID -d geometryPrecision=0 -d f=json & [ $(jobs -r|wc -l) -ge 5 ]&&wait -n;done;i=$((i+1));done <<'L'
583000 4082000 601000 4097000 8487
586000 4083000 614000 4087500 1610
609000 4081000 634000 4100000 18427
617000 4092000 632000 4113500 16921
599000 4110000 622000 4136000 29778
588000 4117000 600000 4136000 8232
L
wait; echo done
