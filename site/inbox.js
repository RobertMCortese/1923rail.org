// Scenes that an AI sent (mcp.php) open here: ride.html#scene=CODE. They come from strangers, so each goes through SCENE.read like a pasted one, and words are only ever set as text.
// Also adds "Connect your AI" to the dialog "Direct with an AI".
'use strict';
{
const DOOR='https://1923rail.org/mcp.php',$=i=>document.getElementById(i),
  el=(t,x,o={})=>{const e=Object.assign(document.createElement(t),o);if(x!=null)e.textContent=x;return e},
  code=()=>/^#scene=([0-9a-z]{14})$/.exec(location.hash)?.[1],
  done=()=>{if(code())history.replaceState(null,'',location.pathname+location.search)};
let box=null;
function card(title,...parts){if(!box){const s=el('style','#inbox{position:fixed;z-index:9;left:50%;top:50%;transform:translate(-50%,-50%);width:min(460px,calc(100vw - 28px));max-height:calc(100dvh - 28px);overflow:auto;background:#17332a;color:var(--ink);border:1.5px solid var(--gold);border-radius:8px;padding:18px 20px}#inbox p,#inbox ul{margin:10px 0 0}#inbox ul{padding-left:20px;max-height:30dvh;overflow:auto}#inbox .g{margin-top:14px}#inbox li{margin:3px 0}');document.head.append(s);box=el('div',null,{id:'inbox'});box.setAttribute('role','dialog');box.setAttribute('aria-labelledby','inboxt');document.body.append(box)}
  box.replaceChildren(el('h2',title,{id:'inboxt'}),...parts);box.hidden=false;box.querySelector('button')?.focus()}
const shut=()=>{if(box)box.hidden=true},row=(...b)=>{const g=el('div',null,{className:'g'});g.append(...b);return g},
  btn=(t,f,gold)=>el('button',t,{onclick:f,className:gold?'gold':''});
const ready=()=>new Promise(r=>{const f=()=>window.ride?.reel&&window.ride.ready&&!$('go').disabled?r(window.ride):setTimeout(f,150);f()});
async function watch(st,id,R){const D=st.reel;shut();done();if(!$('plan').hidden)st.closePlan();if(!st.run)st.begin('bird');if(!D.on)await D.open();
  if(!D.on)return card('The scene could not be opened just now',el('p','Leave what is open in the ride first, then use the link again.'),row(btn('Close',shut)));
  if(D.film)return D.say('Your video is still being made. Open the link again when it is done.');
  const ids=R.map(r=>`ai-${id}-${r.i}`);
  // the first scene ends up on top. One that is here already stays as the rider changed it
  for(let j=R.length-1;j>=0;j--){if(D.shelf().some(e=>e.id===ids[j]))continue;const S=R[j].scene;S.title=D.title(S.title);D.store([{id:ids[j],at:Date.now(),scene:S},...D.shelf()])}
  await D.openScene(ids[0]);if(!D.on||D.id!==ids[0])return;const n=[...R[0].notes,...D.look()],w=R[0].scene.wishes;if(w)n.unshift('The ride cannot play this yet, but it is kept with the scene: '+w[0].replace(/\.$/,'')+(w.length>1?`, and ${w.length-1} more`:''));
  if(R.length>1)n.unshift(`All ${R.length} scenes are in My scenes`);D.play(true);if(n.length)D.say(n.slice(0,3).join('. ')+'.',12000)}
async function open(){const id=code();if(!id)return;let A;try{const r=await fetch('mcp.php?scene='+id,{cache:'no-store'});if(r.status===404)A=null;else if(!r.ok)throw Error(r.status);else A=(await r.json()).scenes;if(A&&!Array.isArray(A))A=null}catch(e){return card('The scene could not be fetched',el('p','Check your connection and try again.'),row(btn('Try again',()=>{shut();open()},1),btn('Close',shut)))}
  if(!A?.length)return done(),card('This scene is no longer here',el('p','Links to scenes work for 90 days. Ask your AI to send it again.'),row(btn('Close',shut)));
  const st=await ready();if(code()!==id)return;const R=[],bad=[];
  A.slice(0,20).forEach((o,i)=>{try{const r=st.reel.read(o);if(!r.scene.camera.length)throw Error('Please put this right: the scene has no camera points.');r.i=i;R.push(r)}catch(e){bad.push(`Scene ${i+1}: ${SCENE.line1(e.message,900)}`)}});
  const parts=[];if(R.length){const u=el('ul');u.append(...R.map(r=>el('li',`${st.reel.nameOf(r.scene)}, ${r.scene.length} seconds`)));parts.push(u)}
  const go=[];if(R.length)go.push(btn(R.length>1?'Watch the first scene':'Watch',()=>watch(st,id,R),1));
  if(bad.length){parts.push(el('p',(R.length?'Some scenes cannot be played yet. ':'The ride cannot play this yet. ')+'Give this message to your AI:'),el('p',bad.join(' ')));go.push(btn('Copy the message',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(bad.join('\n'));b.textContent='Copied'}catch(x){b.textContent='This browser would not copy'}}))}
  go.push(btn('Not now',()=>{shut();done()}));card(R.length>1?`Your AI sent ${R.length} scenes`:R.length?'Your AI sent a scene':'Your AI sent something that needs a change',...parts,row(...go))}
if(typeof Director!=='undefined'){const old=Director.prototype.setUp;Director.prototype.setUp=function(...a){const had=this.box;old.apply(this,a);if(had)return;const h=$('dai')?.querySelector('h3');if(!h)return;
  const d=el('details',null,{id:'dcon'}),u=el('input',null,{value:DOOR,readOnly:true}),c=btn('Copy the address',()=>this.copy(DOOR,c));u.setAttribute('aria-label','Address of the connector');c.name0=c.textContent;u.onfocus=()=>u.select();
  d.append(el('summary','Connect your AI, so that there is nothing to paste'),el('p','Add this address to your AI once. After that, ask it for a scene in 1923 Rail, and it answers with a link that plays the scene here.'),u,row(c),
    el('p','In Claude: Settings, Connectors, Add, Add custom connector. Paste the address and choose no sign-in.'),el('p','In ChatGPT on the web: Plugins, the plus button, Add custom MCP server. Paste the address and choose No authentication.'),
    el('p','Scenes sent this way are kept on our server for 90 days, so that the link works for anyone who has it. Your name and your chat are not sent with them.'),
    el('p','If you ask for an action the ride cannot play yet, the AI writes it down in the scene, and we keep that line with the station and the day, without a name, to choose what to build next. If you do not want that, tell your AI to leave out the wishes.'));
  const s=el('style','#dcon{margin:12px 0}#dcon summary{cursor:pointer;color:var(--gold);min-height:32px}#dcon input{width:100%;box-sizing:border-box;margin:10px 0 0;padding:9px 11px;font:inherit;color:var(--ink);background:#10231d;border:1.5px solid var(--line);border-radius:6px}');document.head.append(s);h.before(d)}}
addEventListener('hashchange',open);open();
}
