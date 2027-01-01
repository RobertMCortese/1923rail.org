// node slices.js DIR FILE...: writes the pausable form of the slow building methods beside the ordinary one, in place. Run on the published copy only;
// the sources stay as they are. See slices.js in the ride.
const fs=require('fs'),path=require('path'),acorn=require(path.join(__dirname,'acorn.js'));
const NAMES=new Set((process.env.SLICE||`onSteam side creek circuits park names fill parts terrain horizon mountains towns landmarks landmarks2 landmarks3 street track steamTrack westernWorks bridges beach ocean coreRows stops1923 cityMarks
grade build ribbons flushRibbons houses yards crossings flume blocks cityRows plant crops undergrowth cattails rowMeshes stands_ beasts fences crews flock start parts lanes homeParts stations
streets trade porches kids hands creeks strollers kennel roosts hens choose fill_ rocks shafts overhead lampSites work_ vessels flowers ferryEmbark ferryDock ferryFar ferryTown ferryPoint ferrySlips`).split(/\s+/));
const walk=(n,f)=>{if(!n||typeof n!=='object')return;if(Array.isArray(n)){for(const q of n)walk(q,f);return}if(typeof n.type==='string'&&f(n)===false)return;for(const k in n)if(k!=='type'&&k!=='start'&&k!=='end')walk(n[k],f)};
const isF=n=>/^(FunctionExpression|FunctionDeclaration|ArrowFunctionExpression)$/.test(n.type);
const ORIG=new Set();
function one(src,name){
  const ast=acorn.parse(src,{ecmaVersion:2024});let count=0;
  // variables that hold an earlier version of one of the methods: const gd=Town.prototype.grade, or const md=F0.models,ty=F0.type
  const orig=new Set();walk(ast,n=>{if(n.type==='VariableDeclarator'&&n.id.type==='Identifier'&&n.init?.type==='MemberExpression'&&!n.init.computed&&NAMES.has(n.init.property.name))orig.add(n.id.name)});
  const gen=fn=>{ // the text of the pausable form
    const E=[];const put=(p,t,o=0)=>E.push([p,t,o]);
    const visit=n=>walk(n,q=>{
      if(q!==fn&&isF(q))return false;if(q.type==='ClassExpression'||q.type==='ClassDeclaration')return false;
      if(/^(For|While|DoWhile|ForOf|ForIn)Statement$/.test(q.type)){const b=q.body;if(b.type!=='EmptyStatement'){put(b.start,'{if(SL.due())yield;',-1);put(b.end,'}',1)}}
      // between two pieces of work of a method: this.a();this.b()
      if(q.type==='BlockStatement')for(const t of q.body){const e=t.type==='ExpressionStatement'&&t.expression;if(e&&e.type==='CallExpression'&&e.callee.type==='MemberExpression'&&e.callee.object.type==='ThisExpression')put(t.start,'if(SL.due())yield;',-3)}
      if(q.type==='CallExpression'&&q.callee.type==='MemberExpression'&&!q.callee.computed){const c=q.callee,p=c.property.name;
        if(NAMES.has(p)&&c.object.type!=='Super'){const A=q.arguments;put(q.start,'(yield*SL.m(',-2);put(c.object.end,`,'${p}',[`+(A.length?'':'])')+')'.repeat(A.length?0:0),0);
          // drop everything from the end of the object to the first argument, and close the brackets
          if(A.length){E.push([c.object.end,A[0].start,'cut']);put(q.end-1,'])',0);}else{E.push([c.object.end,q.end-1,'cut'])}}
        else if((p==='call'||p==='apply')&&c.object.type==='Identifier'&&orig.has(c.object.name)&&q.arguments.length){const A=q.arguments;put(q.start,'(yield*SL.f(',-2);
          E.push([c.object.end,A[0].start,'cut']);put(c.object.end,',',0);if(p==='call'){if(A.length>1){E.push([A[0].end,A[1].start,'cut']);put(A[0].end,',[',0);put(q.end-1,'])',0)}else put(q.end-1,',[])',0)}else put(q.end-1,')',0)}}
    });
    visit(fn.body);
    const s=fn.body.start,cuts=E.filter(e=>e[2]==='cut'),ins=E.filter(e=>e[2]!=='cut').map((e,i)=>[...e,i]).sort((a,b)=>a[0]-b[0]||(a[2]>0?0:1)-(b[2]>0?0:1)||a[2]-b[2]||a[3]-b[3]);
    let o='',p=s,ii=0;const pts=[...new Set([...ins.map(e=>e[0]),...cuts.flatMap(c=>[c[0],c[1]]),fn.body.end])].sort((a,b)=>a-b);const inCut=x=>cuts.some(c=>x>=c[0]&&x<c[1]);
    for(const q of pts){if(q>p&&!inCut(p))o+=src.slice(p,q);p=q;while(ii<ins.length&&ins[ii][0]===q)o+=ins[ii++][1]}
    const P=fn.params;return`function*(${P.length?src.slice(P[0].start,P[P.length-1].end):''})${o}`};
  const has=fn=>{let y=false;walk(fn.body,q=>{if(q!==fn&&isF(q))return false;if(/^(For|While|DoWhile|ForOf|ForIn)Statement$/.test(q.type))y=true;if(q.type==='CallExpression'&&q.callee.type==='MemberExpression'&&(NAMES.has(q.callee.property.name)||q.callee.object.type==='Identifier'&&orig.has(q.callee.object.name)))y=true;if(q.type==='Super')throw Error('super in '+name)});return y};
  const O=[];
  walk(ast,n=>{
    if(n.type==='ClassDeclaration'){const T=[];for(const m of n.body.body)if(m.type==='MethodDefinition'&&!m.static&&!m.computed&&m.kind==='method'&&NAMES.has(m.key.name)&&!m.value.async&&!m.value.generator&&has(m.value)){T.push(`SL.fn(${n.id.name}.prototype.${m.key.name},${gen(m.value)});`);count++}if(T.length)O.push([n.end,'\n'+T.join('\n')])}
    if(n.type==='AssignmentExpression'&&n.left.type==='MemberExpression'&&!n.left.computed&&NAMES.has(n.left.property.name)&&n.right.type==='FunctionExpression'&&!n.right.async&&!n.right.generator&&has(n.right)){O.push([n.right.start,'SL.fn(',0]);O.push([n.right.end,','+gen(n.right)+')',1]);count++}
    if(n.type==='Property'&&n.method&&!n.computed&&NAMES.has(n.key.name)&&!n.value.async&&!n.value.generator&&has(n.value)){O.push([n.start,n.key.name+':SL.fn({',0]);O.push([n.end,'}.'+n.key.name+','+gen(n.value)+')',1]);count++}
  });
  O.sort((a,b)=>b[0]-a[0]);let s=src;for(const[p,t]of O)s=s.slice(0,p)+t+s.slice(p);
  acorn.parse(s,{ecmaVersion:2024});return[s,count]}
const dir=process.argv[2];let F=process.argv.slice(3);if(!F.length)F=fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&!/^(babylon|slices|main)\.js$/.test(f));let N=0;
for(const f of F){const p=path.join(dir,f),s=fs.readFileSync(p,'utf8');if(s.includes('SL.fn('))continue;const[t,c]=one(s,f);if(c)fs.writeFileSync(p,t);N+=c}
console.log(N,'pausable methods');
