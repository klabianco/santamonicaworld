import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import * as money from '../js/money.js';

const { currencyFor, displayUSD, available, localAmount, inDollars, changeBalance, mergeWallet, menuPrice } = money;
for (const city of ['sm','mv','sf','zoo','starbase','getty','disney','hb', undefined]) assert.equal(currencyFor(city),'USD');
assert.equal(currencyFor('kyoto'), 'JPY');
assert.equal(currencyFor('paris'), 'EUR');
assert.equal(displayUSD(1.25, 'USD'), '$1.25');
assert.equal(displayUSD(108.20, 'JPY'), '¥17,442');
assert.equal(displayUSD(108.20, 'EUR').replace(/\s/g, ''), '100€');
assert.equal(displayUSD(inDollars(8.50,'EUR'),'EUR').replace(/\s/g, ''), '8,50€');
assert.equal(available({coins: .999},'USD'), '$0.99');
const legacy = {coins: 250};
assert.equal(available(legacy, 'JPY'), '¥40,300');
assert.equal(available(legacy, 'EUR').replace(/\s/g, ''), '231,05€');
assert.deepEqual(legacy, {coins:250});
assert.equal(mergeWallet(legacy, {coins: 300}).coins, 300);
let saved = {...legacy};
for (let i=0; i<500; i++){
  for (const [value,code] of [[5,'JPY'],[230,'JPY'],[8.50,'EUR'],[1.25,'USD']]) {
    const before = localAmount(saved.coins,code,Math.floor);
    const usd = inDollars(value,code);
    assert.ok(changeBalance(saved,-usd));
    assert.equal(localAmount(saved.coins,code,Math.floor),before - value);
    saved = JSON.parse(JSON.stringify(saved));
    for (const c of money.CURRENCIES) available(saved, c);
    assert.equal(mergeWallet(saved, legacy).coins, saved.coins);
    assert.equal(mergeWallet(legacy, saved).coins, saved.coins);
    assert.ok(changeBalance(saved,usd));
    assert.equal(saved.coins, legacy.coins);
  }
}
const exact = {coins:inDollars(230,'JPY'), walletAt:saved.walletAt};
assert.equal(changeBalance(exact,-inDollars(230,'JPY')),true);
assert.equal(exact.coins,0);
const stamp = exact.walletAt;
for (const bad of [-.01, -inDollars(1,'JPY'), Infinity, NaN]){
  assert.equal(changeBalance(exact,bad),false);
  assert.deepEqual(exact,{coins:0,walletAt:stamp});
}
assert.equal(mergeWallet(saved, exact).coins,0);

// Run the actual game menus and Kyoto interaction handlers. No renderer needed.
const html = readFileSync(new URL('../index.html', import.meta.url),'utf8');
function part(first, next) {
  const a = html.indexOf(first), b = html.indexOf(next,a);
  assert.ok(a !== -1 && b > a, first);
  return html.slice(a,b);
}
const el = {};
const ctx = {
  ...money, mode:'ocean', ocean:{}, zooVisit:null, save:{coins:250}, U:1,
  cityOf:()=> 'kyoto', placeAtX:()=>({id:'kyoto'}), placeLocal:(_,x,y)=>[x,y],
  $:id=>id==='phonePanel'?{hidden:true}:el, markGuestDirty(){}, banner(){}, persist(){}, sfx(){}, setTimeout(){}
};
const { stores, menus, activities, act, choose } = runInNewContext([
  part('function walletCity()', 'function addCoins('),
  part('const KYOTO_ACTS =', "/* Disneyland's rides"),
  part('const SHADES = {', 'const shadesOf ='),
  part('const SCOOPS =', 'const PLAY_VERB ='),
  part('const kyotoKonbini =', 'function atCounter('),
  '({stores: STORE_MENU, menus: BRAND_MENU, activities: KYOTO_ACTS, act: kyotoAct, choose: storeMenu})'
].join('\n'), ctx);
const shop = (name,city,cat) => choose({name,cat,pk:{place:{id:city}}});
let checked = 0, published = 0, estimates = 0;
for (const items of [...Object.values(stores),...Object.values(menus)]) {
  if (!Array.isArray(items)) continue;
  for (const item of items) {
    const city = item.ccy === 'JPY' ? 'kyoto' : item.ccy === 'EUR' ? 'paris' : 'sm';
    const quote = menuPrice(item,city);
    assert.ok(Number.isFinite(quote.usd) && quote.usd >= 0, item.n);
    assert.equal(quote.label.replace('≈',''),displayUSD(quote.usd, currencyFor(city)), item.n);
    if (quote.usd > 0) {
      if (item.listed) published++; else estimates++;
      const account = {coins:2000};
      assert.ok(changeBalance(account, -quote.usd),item.n);
      assert.ok(changeBalance(account,quote.usd),item.n);
      assert.equal(account.coins,2000);
    }
    checked++;
  }
}
assert.ok(checked>400);
const hiho = shop('HiHo Cheeseburger','sm','food')[0];
assert.deepEqual(menuPrice(hiho,'sm'), {usd:12.92,label:'$12.92',detail:'$10.95 + $0.66 fee + $1.31 tax'});
const pier = shop('PierBurger','sm','food');
assert.equal(menuPrice(pier[0],'sm').label, '$9.46');
assert.equal(menuPrice(pier[3],'sm').label, '$5.28');
assert.equal(menuPrice(shop('The Albright','sm','food')[0],'sm').label, '$31.84');
assert.equal(menuPrice(shop('Elephante','sm','food')[0],'sm').label, '$17.89');
const sushi = shop('SUGARFISH by sushi nozawa','sm','food')[0];
assert.equal(menuPrice(sushi,'sm',15.49).label, '$41.30');
assert.equal(menuPrice(sushi,'sm',15.50).label, '$46.46');
assert.equal(menuPrice(shop('Brasserie Tour Eiffel','paris','cafe')[2],'paris').usd, inDollars(8.50,'EUR'));
assert.equal(menuPrice(shop('Café','kyoto','cafe')[0],'kyoto').label,'≈¥650');
assert.equal(menuPrice(shop('Boulangerie','paris','bakery')[0],'paris').usd, inDollars(1.4,'EUR'));
for (const [name,price] of [['FamilyMart',198],['Lawson',171],['7-Eleven',196]]) {
  assert.equal(menuPrice(shop(name,'kyoto','convenience')[0],'kyoto').label, '¥'+price);
}
const espresso = shop('Café Gustave','paris','cafe')[0];
for (const [instant,day] of [['2026-12-14T16:59Z',true],['2026-12-14T17:00Z',false],
  ['2026-07-14T11:00Z',false],['2026-12-13T12:00Z',false],['2027-03-29T12:00Z',false]]) {
  assert.equal(money.parisDayMenu(new Date(instant)),day);
  assert.equal(menuPrice(espresso,'paris',12,day).usd, inDollars(day ? 4.30 : 5.30,'EUR'));
}

const paid = activities.filter(a=>a.yen > 0);
assert.equal(paid.length,17);
for (const {x,y,yen,em,id} of paid) {
  const cost = inDollars(yen,'JPY');
  ctx.save = {coins:cost};
  const action = act({x,y});
  assert.ok(action.label.startsWith(em) && action.label.endsWith(money.formatLocal(yen,'JPY')),id);
  action.go();
  assert.equal(ctx.save.coins,0,id);
  const almost = {coins:inDollars(yen-1,'JPY')};
  ctx.save = {...almost};
  action.go();
  assert.deepEqual(ctx.save,almost,id);
}


// Exercise the checkout buttons themselves, including wearing an owned item,
// returning it after a save and a failed multiplayer transfer.
const ui = new Map();
const element = () => ({ hidden:true, children:[], dataset:{}, appendChild(child){ this.children.push(child); },
  set innerHTML(v){this.children=[];} });
const get = id => { if (!ui.has(id)) ui.set(id,element()); return ui.get(id); };
Object.assign(ctx, {
  save:{coins:250}, storeAt:{name:'Kyoto',cat:'clothes',placeStyle:'kyoto'}, $:get,
  CITY_LIST:[['kyoto','Kyoto']], document:{createElement:element}, htmlText:x=>x, laHour:()=>12, SKYCLOCK:{}, ACT_SAY:{},
  closeStore(){}, flushCloud(){}, maybeNudgeSave(){}, give(){}, friends:[],
  giftSend:async()=>{throw new Error('delivery failed');}
});
const {render,merge,send} = runInNewContext([
  part('const wearKey =', ', shirtColor =') + ';',
  part('function mergeSaves(', '/* Moving a swimmer'),
  part('function payFor(', '/* Home: take things'),
  part('function closetAdd(', 'function bagBadge('),
  part('async function giveCoins(', 'async function giveItem('),
  '({render:renderStore,merge:mergeSaves,send:giveCoins})'
].join('\n'),ctx);
const firstCard = () => get('storeItems').children[0].children;
render();
assert.equal(get('storeCity').textContent, 'Kyoto · JPY');
assert.equal(firstCard()[0].textContent,'Buy · ≈¥9,800');
firstCard()[0].onclick();
assert.equal(available(ctx.save,'JPY'),'¥30,500');
const receipt = structuredClone(ctx.save);
assert.equal(receipt.closet[0].p, inDollars(9800,'JPY'));
ctx.save.wear = {};
render();
assert.equal(firstCard()[0].textContent,'Wear again');
firstCard()[0].onclick();
assert.equal(ctx.save.coins,receipt.coins);
render();
const refund = firstCard()[1];
refund.onclick();
assert.equal(ctx.save.coins,receipt.coins);
refund.onclick();
refund.onclick();
assert.equal(ctx.save.coins,250);
for (const pair of [[ctx.save,receipt],[receipt,ctx.save]]) {
  const merged = merge(...pair);
  assert.equal(merged.coins,250);
  assert.equal(merged.closet.length,0);
  assert.equal(merged.wear.shirt,undefined);
}
render();
firstCard()[0].onclick();
assert.equal(merge(receipt,ctx.save).closet[0].paidAt,ctx.save.walletAt);
await send({name:'Player'}, 5);
assert.equal(ctx.save.coins,receipt.coins);
ctx.save = {coins:inDollars(9799,'JPY')};
render();
firstCard()[0].onclick();
assert.equal(available(ctx.save,'JPY'),'¥9,799');
assert.match(get('storeNote').textContent,/¥1 more/);
assert.equal(ctx.save.closet, undefined);
console.log(`Money checks passed: ${checked} menu entries (${published} listed, ${estimates} estimated, ${checked-published-estimates} free) and ${paid.length} Kyoto charges`);
