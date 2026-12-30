// The Holiday Forest's mirror balls: lit only on the zoo's published evenings, and clear of the path and the trees.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,'../wild-walk',f),'utf8'),context=vm.createContext({AREA_HOOKS:[],Intl,Date})
vm.runInContext(read('habitats/holiday-forest.js'),context)
const run=s=>vm.runInContext(s,context),day=s=>run('forestDay')(Date.parse(s)),lit=run('forestLit'),up=run('forestUp')
// San Diego's date, not the visitor's or London's.
assert.equal(day('2026-12-30T01:30:00Z'),20261229);assert.equal(day('2027-01-04T07:59:00Z'),20270103)
for(const [d,h,want] of [[20261218,18,false],[20261219,16.99,false],[20261219,17,true],[20261224,18,false],[20261225,19.99,true],[20261229,20,false],[20270103,18,true],[20270104,18,false],[20271220,18,false]])assert.equal(lit(d,h),want,d+' '+h)
assert.ok(up(20261224)&&!up(20270104))
const data=JSON.parse(read('map.json')),balls=run('MIRROR_BALLS'),gap=(x,z,[a,b],[c,d])=>{const l=(c-a)**2+(d-b)**2,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/l));return Math.hypot(x-a-t*(c-a),z-b-t*(d-b))}
for(const [x,z,...ties] of balls){
 const off=Math.min(...data.paths.flatMap(p=>p[3].slice(1).map((q,i)=>gap(x,z,p[3][i],q))));assert.ok(off<1.5,'over the path '+off)
 for(const t of ties)assert.ok(data.trees.some(q=>q[0]===t[0]&&q[1]===t[1]&&q[2]>9),'cable tied to a tall tree '+t)
 assert.ok(data.trees.every(q=>Math.hypot(q[0]-x,q[1]-z)>1.5))
}
assert.ok(run('BALL_UP-BALL_R')>4,'well above every head')
// Tiger Trail's arch stands across the trail with its feet off the paving and room for tall guests.
const A=run('LIGHT_ARCH'),trail=data.paths.find(p=>p[0]==='Tiger Trail'),half=trail[1]/2
assert.ok(Math.abs(Math.hypot(A.dx,A.dz)-1)<.001)
const from=(x,z)=>Math.min(...trail[3].slice(1).map((q,i)=>gap(x,z,trail[3][i],q)))
assert.ok(from(A.x,A.z)<.1);for(const s of [-1,1])assert.ok(from(A.x+A.dz*A.half*s,A.z-A.dx*A.half*s)>half+.3,'foot off the paving')
assert.ok(A.leg+A.half*Math.sqrt(1-(1/A.half)**2)>2.5,'2.5 m of headroom a metre from the middle')
assert.ok(balls.every(([x,z])=>Math.hypot(x-A.x,z-A.z)>300),'only one floodlit grove near a guest')
// The pale trees in the Africa Rocks garden: off the paving, clear of other trees, limbs joined and above head height.
run('H=()=>0');const G=run('ROCKS_GARDEN')
for(const p of run('PALE_TREES')){
 const [x,z,h]=p;assert.ok(Math.min(...data.paths.flatMap(q=>q[3].slice(1).map((e,i)=>gap(x,z,q[3][i],e)-q[1]/2)))>1.5,'off the paving')
 assert.ok(data.trees.every(q=>Math.hypot(q[0]-x,q[1]-z)>2.5)&&Math.hypot(x-G.x,z-G.z)<G.reach)
 const limbs=run('paleTree')(p),ends=limbs.map(l=>l[1]);limbs.forEach(([a,b,q,e],i)=>{assert.ok(q>=e&&e>0)
   if(i>=7&&(i-7)%5>0)assert.ok(ends.some(v=>v.every((n,k)=>Math.abs(n-a[k])<1e-9)),'twig joined');if(i>=7)assert.ok(b[1]>1.5,'above head height '+b[1])})
 assert.ok(Math.max(...ends.map(v=>v[1]))<h*1.25)
}
assert.ok([[A.x,A.z],...balls].every(([x,z])=>Math.hypot(x-G.x,z-G.z)>300))
// Front Street's bird and reeds: beside the path, off the paving, with the lamps' side of it open and nothing underfoot.
const F=run('CELEBRATION'),lines=run('CELEBRATION_LINES')
assert.ok(Math.abs(Math.hypot(F.ux,F.uz)-1)<.001)
const kerb=(x,z)=>Math.min(...data.paths.flatMap(p=>p[3].slice(1).map((q,i)=>gap(x,z,p[3][i],q)-p[1]/2)))
let near=9;for(const [,line] of lines)for(const [u,v] of line){const d=kerb(F.x+u*F.ux,F.z+u*F.uz);near=Math.min(near,d);assert.ok(d>.15,'off the paving '+d);assert.ok(v<2.5)}
assert.ok(near<1.5,'beside the path '+near)
assert.ok(data.trees.every(q=>Math.hypot(q[0]-F.x,q[1]-F.z)>1.5))
assert.ok([[A.x,A.z],[G.x,G.z],...balls].every(([x,z])=>Math.hypot(x-F.x,z-F.z)>200),'only one floodlit grove near a guest')
console.log('Holiday lights: dates, hours, path and cables')
