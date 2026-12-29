// ground height over rail and hole flags along every tunnel, from the pack files
const fs=require('fs'),z=require('zlib');const S='/work/1923rail/site/';
const src=fs.readFileSync(S+'main.js','utf8').split('\n');const halves=eval('('+src[19].trim().replace(/^const halves=/,'').replace(/$/,'')+src[20]+src[21].replace(/;\s*$/,'')+')');
function px(b){const w=b.w,h=b.h,n=w*h,u=new Uint8Array(z.gunzipSync(Buffer.from(b.g,'base64'))),o=new Uint8ClampedArray(n*4);if(b.half)return halves(w,h,u,o);const hole=u.length>n*3;let up=new Int32Array(w+1),me=new Int32Array(w+1);
for(let j=0,i=0;j<h;j++){for(let x=1;x<=w;x++,i++){const q=u[i]|u[n+i]<<8|u[n*2+i]<<16,v=me[x]=me[x-1]+up[x]-up[x-1]+(q>>>1^-(q&1));o[i*4]=v>>8;o[i*4+1]=v&255;if(hole)o[i*4+2]=u[n*3+i]}const t=up;up=me;me=t}return o}
const P=JSON.parse(fs.readFileSync(S+'loop.json')).parts;
P.forEach((p,i)=>{if(!p.tunnels?.length)return;const f=S+'pack/'+(p.key&&fs.existsSync(S+'pack/'+p.key+'.json')?p.key:i+1)+'.json';let j;try{j=JSON.parse(fs.readFileSync(f))}catch(e){console.log(i,p.key,'nofile',f);return}
if(j.z)Object.assign(j,JSON.parse(z.gunzipSync(Buffer.from(j.z,'base64'))));const d=j.line;if(!j.height.g){console.log(i,p.key,'png');return}
const o=px(j.height),W=d.nx,c=d.cell;let nh=0;for(let k=0;k<W*d.nz;k++)if(o[k*4+2]>128)nh++;
for(const[a,b]of p.tunnels)for(const e of[a,b]){const r=[];for(let s=e-24;s<=e+24;s+=4){const k=Math.round(s/d.step);if(k<0||k>=d.x.length)continue;const X=d.x[k]/c|0,Z=d.z[k]/c|0,q=(Z*W+X)*4;r.push(((o[q]*256+o[q+1])/d.scale+d.base-d.y[k]).toFixed(1)+(o[q+2]>128?'H':''))}console.log(i,p.key||'-','holes',nh,e===a?'in ':'out',e,r.join(' '))}});
