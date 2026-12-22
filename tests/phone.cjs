// Exercise the in-game phone without signing in, recording audio or sharing.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(__dirname + '/../index.html','utf8');
const slice = (a,b) => html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const nodes = {};
const $ = id => nodes[id] ??= {hidden:true,innerHTML:'',textContent:''};
const ctx = {
  $,clearTimeout,mode:'ocean',ocean:{onLand:true,city:'sm'},cityOf:o=>o.city,account:null,zooVisit:null,save:{},fbAuth:null,STANDALONE:true,
  fullNow:()=>70,wetNow:()=>80,inbox:[],friends:[],musicOn:false,photos:[],myFriendCode:null,
  RANKS:[{n:'Visitor',xp:0},{n:'Day Tripper',xp:200}],rankOf:()=>0,xpNow:()=>0,
  clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),funds:()=>'$250',footCamera:()=>true,camMode:'chase',
  socialOn:()=>!!ctx.account,friendsOnline:()=>[],phoneScreen:'home',phoneArg:null,
  localCityClock:short=>short?'12:17 PM':'12:17 PM GMT+9'
};
const src = slice('const htmlText =','\n') + '\n' + slice('function healthAlerts()', '// camera:') +
  slice('const phoneIcon =','function phoneNote(t)');
vm.runInNewContext(src,ctx);
function render(id='home'){
  ctx.showPhone(id);
  assert.equal($('phoneDock').hidden, id!=='home');
  return $('phoneScreen').innerHTML;
}
const apps = str => [...str.matchAll(/data-app="(\w+)"/g)].map(m=>m[1]);
const dock = () => apps($('phoneDock').innerHTML);
$('hudVal').textContent = '<Promenade>';
const home = render();
assert.equal($('phoneClock').textContent,'12:17 PM');
assert.equal($('phoneBrand').textContent,'<Promenade>');
assert(!home.includes('phone-profile') && !home.includes('pnotif'));
assert(render('player').includes('&lt;Promenade&gt;'));
assert.deepEqual(apps(home), ['camera','controls','friends','music','store','wallet','health','player','signin']);
assert.deepEqual(dock(), ['go','map','bag','settings']);
assert.deepEqual(apps(render('controls')),['view','center']);
ctx.footCamera = () => false;
assert.deepEqual(apps(render('controls')),['view']);
assert.deepEqual(apps(render('health')),['wallet','health','player']);
for(const id of ['friends','find','messages']){
  const page=render(id);
  assert.deepEqual(apps(page), ['friends','messages','find']);
  assert(page.includes('data-act="login"'));
}
ctx.account = {};
ctx.friends = [{name:'A & B'}];
ctx.inbox = [{fromName:'Friend',secs:4}];
ctx.fullNow = () => 10;
ctx.wetNow = () => 20;
$('boatBtn').hidden = $('buildBtn').hidden = true;
$('builderBtn').hidden = false;
ctx.phoneBadge();
assert.equal($('phoneBadge').textContent,3);
const notified = render();
assert.deepEqual(apps(notified), ['camera','controls','friends','music','store','wallet','health','player','builder']);
assert.match(notified,/data-app="health"[^<]*<i>[^<]*<span[^>]+>[^<]+<\/span><b>2<\/b>/);
assert.match(notified,/data-app="friends"[^<]*<i>[^<]*<span[^>]+>[^<]+<\/span><b>1<\/b>/);
assert(render('friends').includes('A &amp; B'));
assert(render('messages').includes('data-act="play"'));
assert(render('messages').includes('data-talk="0"'));
ctx.inbox = [];
ctx.fullNow = ctx.wetNow = () => 90;
ctx.zooVisit = {nextLabel:'Next <stop>',mph:3};
const zoo = render();
assert.match($('phoneDock').innerHTML,/aria-label="Next stop\. Jump to Next &lt;stop&gt;"/);
assert(render('player').includes('Jump to Next &lt;stop&gt;'));
assert.deepEqual(apps(zoo),['shows','tours','camera','controls','shareZoo','friends','store','wallet','health','player']);
assert.deepEqual(dock(),['go','map','next','return']);
ctx.zooVisit.planner={guide:null};
assert.equal(apps(render())[0],'plan');
assert.deepEqual(dock(),['go','map','next','return']);
ctx.zooVisit.planner.guide={};
assert(!apps(render()).includes('plan'));
assert.deepEqual(dock(),['go','map','myWalk','return']);
assert.deepEqual(apps(render('player')),['wallet','health','player','myWalk']);
delete ctx.zooVisit.planner;
ctx.zooVisit.zooClock=()=>'1:50 PM';
ctx.zooVisit.showDue=true;
ctx.phoneBadge();
assert.equal($('phoneBadge').textContent,1);
assert.match(render(),/data-app="shows"[^<]*<i>.*?<b>1<\/b>/);
assert.equal($('phoneClock').textContent,'1:50 PM');
ctx.zooVisit.showDue=false;
ctx.zooVisit.onCart=true;
assert(!apps(render()).includes('controls'));
ctx.zooVisit.onCart=false;
ctx.account=null;
assert(!apps(render()).includes('friends'));
assert.deepEqual(apps(render('controls')),['view','center']);
console.log('Phone shortcuts, grouped screens, alerts, conditional actions and escaping passed');

// A zoo visit retains the city of departure. Moving between stops, returning
// and changing worlds must all update the artwork on the next open.
const art = fs.readFileSync(__dirname + '/../css/phone-scenes.svg','utf8');
function checkScene(city, name, scene) {
  $('hudLbl').textContent = city;
  $('hudVal').textContent = name;
  const h = render();
  assert(h.includes('data-scene="' + scene + '"'), name);
  assert(h.includes('phone-scenes.svg?v=2#' + scene), name);
  assert(art.includes('class="scene" id="' + scene + '"'), scene);
}
for (const [name, scene] of [
  ['Main Entrance','entrance'],['Wegeforth Bowl','bowl'],['Guided Bus Tour','bus'],['Rex’s Roar','rex'],['Flamingo Lagoon','lagoon'],['Giraffe','giraffe'],
  ['Skyfari West','skyfari'],['Giant Panda','bamboo'],['Rady Falls','falls'],['Elephant','elephant'],
  ['Polar Bear Plunge','polar'],['Cheetah','savanna'],['Zoo trails','zoo']
]) checkScene('San Diego Zoo', name, scene);
ctx.zooVisit = null;
checkScene('Santa Monica','3rd Street Promenade','promenade');
checkScene('Santa Monica','Santa Monica Pier','sm');
checkScene('Santa Monica','Venice Canals','beach');
checkScene('World','Open ocean','ocean');
for(const id of ['sf','kyoto','paris','getty','starbase','mv','mv_christmas','disney','hb']){
  ctx.ocean.city=id;
  checkScene(id,id,id);
}
ctx.ocean.city = 'unlisted';
checkScene('New city','Unknown','hills');
for (const mode of ['pool','race']){
  ctx.mode = mode;
  checkScene('Pool',mode,'pool');
  assert.deepEqual(apps(render()), ['friends','store','wallet','health','player','signin']);
  assert.deepEqual(dock(), ['camera','controls','music','settings']);
  assert(!render('player').includes('mph'));
}
console.log('Verified illustrated phone headers across destinations, zoo stops and return travel');
