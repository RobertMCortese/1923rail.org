{const $=i=>document.getElementById(i),f=$('fix');
const SEND='correct.php';
const say=(i,t)=>{$(i+'-e').textContent=t;$(i).toggleAttribute('aria-invalid',!!t);if(t)$(i).setAttribute('aria-invalid','true')};
const pick=()=>{$('namebox').hidden=!$('credit-name').checked;if($('namebox').hidden)say('name','')};
f.addEventListener('change',pick);pick();
f.addEventListener('input',e=>{if($(e.target.id+'-e'))say(e.target.id,'')});
f.addEventListener('submit',async e=>{e.preventDefault();const v=i=>$(i).value.trim();
say('where',v('where')?'':'Tell us the place, so we can find it.');say('what',v('what')?'':'Tell us what looks wrong.');
say('email',!v('email')||$('email').checkValidity()?'':'This address doesn’t look complete.');say('name',!$('credit-name').checked||v('name')?'':'Type the name to show, or choose “A reader”.');
const bad=f.querySelector('[aria-invalid=true]');if(bad)return bad.focus();
$('send-e').textContent='';
if(SEND){const b=f.querySelector('button');b.disabled=true;try{const r=await fetch(SEND,{method:'POST',body:new FormData(f)});if(!r.ok)throw r.status}catch(x){$('send-e').textContent=x===429?'We’ve had a lot of corrections just now. Your text is still here, so please try again in an hour.':'That didn’t go through. Your text is still here, so please try again in a minute.';return}finally{b.disabled=false}}
$('thanks-t').textContent=(SEND?'':'(Preview only: nothing was sent.) ')+(v('email')?'We’ll check it against the old maps and write to you with what we find.':'We’ll check it against the old maps. You didn’t leave an email address, so watch the ride for the change.');
f.reset();pick();f.hidden=true;$('thanks').hidden=false;$('thanks').focus()});
// "Mark this spot" in the ride opens this page with its code after the #
try{const c=decodeURIComponent(location.hash.slice(1));if(/^R\d_[\w.-]{1,190}$/.test(c))$('where').value=c}catch(x){}
$('again').addEventListener('click',()=>{$('thanks').hidden=true;f.hidden=false;$('where').focus()})}
