// parks and landmark boxes of stcity.js for the python tools: node places.js RIDE
const fs=require('fs'),t=fs.readFileSync(process.argv[2]+'/stcity.js','utf8'),g=k=>{const i=t.indexOf(k);return t.slice(i,t.indexOf(';\n',i)+1)};
const code=g('const Q=(x').split('//')[0]+g('const G={')+t.slice(t.indexOf('const at0='),t.indexOf('const box=('))+g('const box=(').replace('const box','const rad=a=>a*Math.PI/180;const box')+'fs.writeFileSync("/tmp/w/net/st/places.json",JSON.stringify(G));fs.writeFileSync("/tmp/w/net/st/marks.json",JSON.stringify(Object.fromEntries(Object.entries(P).map(([k,q])=>[k,box(...q)]))));console.log(Object.keys(P).length,Object.keys(G).length)';
new Function('fs',code)(fs);
