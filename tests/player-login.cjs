// Exercise the game's real login handlers with synthetic fields and an offline provider.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
function part(start, end) {
  const a = html.indexOf(start), b = html.indexOf(end, a);
  assert(a >= 0 && b > a, start);
  return html.slice(a,b);
}
const form = part('<form id="loginForm"', '</form>');
assert.match(form, /<label for="loginName">Player name<\/label>/);
assert.match(form, /name="username"[^>]*autocomplete="username"/);
assert.match(form, /name="password"[^>]*autocomplete="current-password"/);
assert.match(form, /id="loginGo"[^>]*type="submit"/);
assert.match(form, /id="loginReveal"[^>]*type="button"/);

const nodes = {}, events = {}, requests = [], keys = {w:true};
const document = {addEventListener(type,fn){ events[type] = fn; }};
const $ = id => nodes[id] ??= {
  id, value:'', hidden:true, style:{}, classList:{toggle(){}}, closest(){return this;},
  focus(){document.activeElement = this;}, querySelector(){return $('caption');},
  setAttribute(key,val){this[key] = val;}, removeAttribute(key){delete this[key];}
};
let started = 0, kept = 0;
const context = {
  $, document, window:{}, AbortController, keys, ptr:{}, playing:()=>true, resetPick(){}, graceAfterPause(){},
  pendingClone:null, FB:{key:'test'}, fbAuth:null, fbKeep(auth){kept++;context.fbAuth = auth;},
  startAccount(){started++; $('loginPanel').hidden = true;},
  fetch(url, options){
    return new Promise(resolve => requests.push({
      signup:url.includes('signUp'), signal:options.signal,
      finish(error){resolve({ok:!error, json:async()=>error ? {error:{message:error}} : {expiresIn:'3600'}});}
    }));
  }
};
vm.runInNewContext(part('const nameSlug =','\n') + '\n' + part('async function fbPost(', 'async function fbToken(')
  + part('const wrongLogin =', '/* ---------- Swimmers,') + part('function privateInputEvent(', 'function playControl('), context);
const name = $('loginName'), password = $('loginPass'), note = $('loginNote');
const submit = () => {
  let prevented = false;
  const result = $('loginForm').onsubmit({preventDefault(){prevented = true;}});
  assert(prevented);
  return result;
};

(async () => {
  // Browser may supply the password before the player name.
  password.type = 'password';
  password.value = 'sample!';
  context.openLogin();
  assert(!keys.w && context.paused);
  await submit();
  assert.equal(requests.length,0);
  assert.equal(document.activeElement,name);
  assert.equal(name['aria-invalid'],'true');
  assert(password.value);
  name.value = 'Sample';
  $('loginForm').oninput();
  assert(!name['aria-invalid'] && !note.textContent);
  $('loginReveal').onclick();
  assert.equal(password.type,'text');
  document.hidden = true;
  events.visibilitychange();
  assert.equal(password.type,'password');
  $('loginSwap').onclick();
  assert.equal(password.value,'');
  assert.equal(password.autocomplete,'new-password');
  assert.equal(name.value,'Sample');
  password.value = 'short';
  await submit();
  assert(!note.textContent.includes('•'));
  assert.equal(requests.length,0);
  password.value = 'sample!';
  const first = submit();
  await submit();
  assert.equal(requests.length,1);
  assert(requests[0].signup && $('loginSwap').disabled);
  requests[0].finish('EMAIL_EXISTS');
  await first;
  assert.equal(document.activeElement,name);
  assert(!$('loginGo').disabled);
  $('loginSwap').onclick();
  assert.equal(password.autocomplete,'current-password');
  assert.equal(password.value,'');
  password.value = 'sample!';
  const canceled = submit();
  $('loginBack').onclick();
  assert(requests[1].signal.aborted && !context.paused);
  assert(!password.value && !name.value && !note.textContent);
  requests[1].finish();
  await canceled;
  assert.equal(kept,0);
  assert.equal(started,0);
  context.pendingClone = {label:'Otter'};
  context.openLogin({create:true});
  assert.match($('loginExplain').textContent,/Otter/);
  $('loginSwap').onclick();
  assert.match($('loginExplain').textContent,/Otter/);
  $('loginBack').onclick();
  assert.equal(context.pendingClone,null);
  context.openLogin({pet:'Pepper'});
  assert.match($('loginKicker').textContent,/Save/);
  assert.match($('loginExplain').textContent,/Pepper/);
  document.documentElement = {clientHeight:844};
  context.window.visualViewport = {height:410, offsetTop:15};
  context.fitLoginViewport();
  assert.equal($('loginPanel').style.top,'15px');
  assert.equal($('loginPanel').style.bottom,'419px');
  name.value = 'Another';
  password.value = 'sample!';
  const success = submit();
  assert(!requests[2].signup);
  requests[2].finish();
  await success;
  assert.equal(kept,1);
  assert.equal(started,1);
  assert(!password.value && !name.value);

  // Run the capture listener, including the guard, before input bubbles to the dialog.
  const traces = [];
  Object.assign(context,{TRACE:{keyLast:{}}, performance:{now:()=>5000}, traceLog:k=>traces.push(k)});
  vm.runInNewContext(part('// Throttled keyboard intent', "window.addEventListener('error', e => traceLog"), context);
  const field = {closest:selector=>selector.includes('input')};
  document.activeElement = null;
  $('loginPanel').hidden = false;
  events.keydown({code:'KeyW'});
  $('loginPanel').hidden = true;
  events.keydown({target:field, code:'KeyW'});
  document.activeElement = field;
  events.keydown({code:'KeyW'});
  assert.deepEqual(traces,[]);
  document.activeElement = null;
  events.keydown({code:'KeyW'});
  assert.deepEqual(traces,['key']);
  console.log('Player login, signup, validation, cancellation and input privacy passed');
})().catch(error=>{console.error(error);process.exitCode = 1;});
