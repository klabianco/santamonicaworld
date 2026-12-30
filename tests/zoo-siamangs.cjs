// The siamangs: they sing in the morning only, throat full on each boom and mouth open on each bark, faster and faster; and
// Unkie's hands stay on the rope and his feet on the pole, with no jumps and nobody bumping into anyone.
const {program,context}=require('./zoo-scene.cjs')(true),vm=require('node:vm'),seed=+(process.env.ZOO_SEED||2718)
program.push(`{
 let k=${seed};const real=Math.random;Math.random=()=>((k=k*16807%2147483647)/2147483647)
 dropActors([...ACTORS]);tileActors=[];orangYard();parts=[];orangGroup();const apes=[...ACTORS],song=siamangPair()
 const clock=habitatClock;let hour=9;habitatClock=()=>({month:4,hour,second:1})
 const pair=[...ACTORS].filter(a=>!apes.includes(a)),E=pair[0].g,U=pair[1].g,all=[...ACTORS],F=SIAMANG_FRAME;assert.deepEqual([E.userData.name,U.userData.name],['Ellie','Unkie'])
 const hand=(g,i)=>g.userData.limbs[i].fore.localToWorld(new V(0,i<2?-.352:-.215,0)),off=q=>Math.hypot(q.y-siamangRope(q.x),q.z-F.z),sacAt=g=>g.userData.sac.localToWorld(new V(0,-.045,.055))
 const joints=pair.flatMap(a=>{const u=a.g.userData;return [u.body,u.head,...u.limbs.flatMap(l=>[l.up,l.fore])]}),jq=joints.map(j=>j.quaternion.clone()),was=pair.map(a=>[a.g.position.clone(),a.g.rotation.y])
 const r={songs:0,barks:0,booms:0,swings:0,step:0,turn:0,joint:0,rope:0,hangRope:0,feet:0,seat:0,pair:9,orang:9,beam:9,shut:0,full:1,gaps:[]};let t=1,wasOn=false,mode='sit',open=false,puff=false,last=0,verse=0,held=0
 const frame=(n,every)=>{t+=1/60;for(const a of every?all:pair)a.brain(a,t,1/60);for(const a of pair)a.g.updateMatrixWorld(true);const u=U.userData
  pair.forEach((a,i)=>{const p=a.g.position,[q,y]=was[i];if(n>60){const d=p.distanceTo(q);if(d>r.step){r.step=d;r.sw=u.mode+held}r.turn=Math.max(r.turn,Math.abs(wrapA(a.g.rotation.y-y)))}q.copy(p);was[i][1]=a.g.rotation.y})
  joints.forEach((j,i)=>{const d=j.quaternion.angleTo(jq[i]);if(n>60&&d>r.joint){r.joint=d;r.who=pair[i/10|0].g.userData.name+' '+i%10+' '+u.mode+' '+t.toFixed(2)}jq[i].copy(j.quaternion)})
  if(song.on&&!wasOn)r.songs++;wasOn=song.on;if(u.mode!==mode){if(u.mode==='swing')r.swings++;mode=u.mode;held=0}held++
  if(u.mode==='swing'&&held>45)r.rope=Math.max(r.rope,Math.min(off(hand(U,0)),off(hand(U,1))))
  if(u.mode==='hang'&&held>45){r.hangRope=Math.max(r.hangRope,off(hand(U,0)),off(hand(U,1)));for(const i of [2,3]){const q=hand(U,i);r.feet=Math.max(r.feet,Math.abs(Math.hypot(q.x-F.x0,q.z-F.z)-.085))}}
  for(const g of u.mode==='sit'&&held>45?[E,U]:[E])r.seat=Math.max(r.seat,Math.abs(g.position.y-siamangBase()-F.beam-.155))
  r.pair=Math.min(r.pair,U.position.distanceTo(E.position));r.beam=Math.min(r.beam,u.mode==='swing'&&held>45?U.position.y-siamangBase()-F.beam:9)
  if(every)for(const a of apes)r.orang=Math.min(r.orang,Math.hypot(a.g.position.x-U.position.x,a.g.position.z-U.position.z),Math.hypot(a.g.position.x-E.position.x,a.g.position.z-E.position.z))
  if(u.open>.75&&!open){r.barks++;const v=Math.floor(song.t/27);if(v===verse&&v===1)r.gaps.push(+(t-last).toFixed(2));verse=v;last=t}open=u.open>.75?true:u.open<.3?false:open
  if(u.puff>.9&&!puff)r.booms++;puff=u.puff>.9?true:u.puff<.8?false:puff;if(!song.on)r.shut=Math.max(r.shut,held>60?u.open:0)}
 for(let n=0;n<60*60*12;n++)frame(n,n%5===0)
 r.morning=[r.songs,r.barks];const first=r.gaps.slice(0,15);hour=14;for(let n=0;n<60*60*5;n++)frame(n+99);const s0=r.songs,b0=r.barks;for(let n=0;n<60*60*8;n++)frame(n+99);r.noon=[r.songs-s0,r.barks-b0]
 hour=22;for(let n=0;n<60*60*3;n++)frame(n+99);const p=U.position.clone();for(let n=0;n<60*60*2;n++)frame(n+99);r.night=p.distanceTo(U.position);r.gaps=first
 console.log('seed',${seed},JSON.stringify(r,(k,x)=>typeof x==='number'?+x.toFixed(3):x))
 assert.ok(r.morning[0]>=1&&r.barks>150&&r.booms>150,'they sing');assert.deepEqual(r.noon,[0,0],'not in the afternoon');assert.ok(r.gaps[0]>1.3&&r.gaps[r.gaps.length-1]<.8,'the song speeds up')
 assert.ok(r.swings>=20&&r.rope<.03&&r.hangRope<.03&&r.feet<.04&&r.seat<.03,'hands on the rope, feet on the pole');assert.ok(r.pair>.8&&r.orang>1.2&&r.beam>.3,'clear of each other and the beam')
 assert.ok(r.step<.06&&r.turn<.12&&r.joint<.4,'nothing jumps');assert.ok(r.shut<.05&&r.night<.05,'quiet when not singing, still at night')
 const props=tileActors;dropActors(props);tileActors=null;habitatClock=clock;Math.random=real
}`)
vm.runInNewContext(program.join('\n'),context)
