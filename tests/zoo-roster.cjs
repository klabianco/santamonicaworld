// Exercise the actual builders in both the geometry test and the WebGL review.
// Sizes are for the given pose (including tails and horns), in world metres.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
function source(dir=__dirname+'/../wild-walk'){
 const read=f=>fs.readFileSync(dir+'/'+f+'.js','utf8'),w=read('walk'),v=read('visuals')
 return [
  'const T=THREE,V=T.Vector3,scene=new T.Scene(),pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cpu=false,gameHost=null,detail=m=>m,H=()=>0,GiraffeView={rim:[]};',
  w.slice(w.indexOf('let seed='),w.indexOf('function animal(')),
  v.slice(v.indexOf('function giraffeSkin('),v.indexOf('function groundShade(')),
  read('areas'),read('life'),roster.toString()
 ].join('\n')
}
function roster(){
 const variants={}
 function add(section,name,build){
   if(variants[name])throw Error('Duplicate model '+name)
   variants[name]={section,build}
 }
 const h=(n,b)=>add('Hoofed mammals',n,b),m=(n,b)=>add('Other mammals',n,b),p=(n,b)=>add('Primates',n,b)
 const b=(n,f)=>add('Birds',n,f),r=(n,f)=>add('Reptiles, fish and insects',n,f)
 h('Pygmy hippopotamus',()=>pygmyHippoActor(0,0,0,0))
 h('Masai giraffe',()=>giraffeActor(0,0,0,1))
 h('Younger giraffe',()=>giraffeActor(0,0,0,.78))
 h('Dromedary',()=>camelActor(0,0,0))
 h('Nubian ibex',()=>ibexActor(0,0,0,true))
 h('Female ibex',()=>ibexActor(0,0,0,false))
 h('Chacoan peccary',()=>pigActor(0,0,0,'#6f675c','#d8cdb8',false))
 h('Visayan warty pig',()=>pigActor(0,0,0,'#2e2a27','#d8cdb8',true))
 h('Okapi',()=>okapiActor(0,0,0))
 h('Greater one-horned rhino',()=>rhinoActor(0,0,0))
 h('Malayan tapir',()=>tapirActor(0,0,0))
 h('Klipspringer',()=>klipActor(0,0,0,0))
 h('Plains zebra',()=>hoofedActor(0,0,'zebra',0))
 h('Zebra foal',()=>{const g=hoofedActor(0,0,'zebra',0,true);g.scale.setScalar(.62);return g})
 h('Eland',()=>hoofedActor(0,0,'eland',0))
 h('Plains gazelle',()=>hoofedActor(0,0,'gazelle',0))
 h('Soemmerring’s gazelle',()=>hoofedActor(0,0,'soemmerring',0))
 h('Hippopotamus',()=>hippoActor(0,0,0,1))
 m('Naked mole-rat',()=>moleRatActor(0,0,0,0))
 m('Elephant',()=>elephantActor(0,0,0,1))
 m('Elephant calf',()=>elephantActor(0,0,0,.5))
 for(const [n,k,s] of [['Tiger','tiger',1.35],['Lion','male',1.3],['Lioness','female',1.1],['Lion cub','female',.42],
  ['Jaguar','jaguar',1],['Leopard','leopard',.85],['Snow leopard','snow',.85],['Cougar','cougar',.85],
  ['Fishing cat','fishing',.45],['Cheetah','cheetah',.85]])m(n,()=>catActor(0,0,0,k,s))
 m('Maned wolf',()=>manedWolfActor(0,0,0,0))
 m('Coati',()=>coatiActor(0,0,0,0))
 m('Polar bear',()=>bearActor(0,0,0,false,false,true))
 m('Polar bear swimming',()=>polarSwimmer(0,0,0))
 m('Grizzly bear',()=>bearActor(0,0,0))
 m('Sun bear',()=>bearActor(0,0,0,false,true))
 m('Andean bear',()=>bearActor(0,0,0,true))
 m('Giant panda',()=>pandaActor(0,0,0))
 m('Koala',()=>koalaActor(0,0,0,0))
 m('Koala and joey',()=>koalaActor(0,0,0,0,true))
 m('Male koala',()=>koalaActor(0,0,0,0,false,true))
 m('Wombat',()=>wombatActor(0,0,0))
 m('Tasmanian devil',()=>devilActor(0,0,0))
 m('Kangaroo',()=>kangarooActor(0,0,0,1))
 m('Two-toed sloth',()=>slothActor(0,0,0))
 m('Fossa',()=>fossaActor(0,0,0))
 m('Binturong',()=>binturongActor(0,0,0))
 m('Meerkat',()=>meerkatActor(0,0,0))
 m('Black-tailed prairie dog',()=>prairieDogActor(0,0,0,0))
 m('California ground squirrel',()=>squirrelActor(0,0,0))
 m('Dwarf mongoose',()=>mongooseActor(0,0,0,1))
 m('Rock hyrax',()=>hyraxActor(0,0,0,0))
 m('Fennec fox',()=>{fennecFox(0,0,0)})
 p('Silverback gorilla',()=>apeActor(0,0,0,1.05,true))
 p('Gorilla with infant',()=>{const g=apeActor(0,0,0,.84,false);babyOnBack(g);return g})
 p('Bonobo',()=>apeActor(0,0,0,.62,false,true))
 p('Sumatran orangutan',()=>orangutanActor(0,0,0,1,'female'))
 p('Young male Sumatran orangutan',()=>orangutanActor(0,0,0,1.17,'male'))
 p('Infant Sumatran orangutan',()=>orangutanActor(0,0,0,.52,'kid'))
 p('Lion-tailed macaque',()=>macaqueActor(0,0,0))
 p('Swamp monkey',()=>macaqueActor(0,0,0,'#76735a','#a9a688',.62))
 p("Wolf's monkey",()=>wolfMonkeyActor(0,0,0,0))
 p('Angolan colobus',()=>colobusActor(0,0,0,0))
 p('Infant Angolan colobus',()=>colobusActor(0,0,0,0,.4,true))
 p('Northern black-crested mangabey',()=>mangabeyActor(0,0,0,0))
 p('Squirrel monkey',()=>saimiriActor(0,0,0,0))
 p('Vervet monkey',()=>vervetActor(0,0,0))
 p('Golden lion tamarin',()=>tamarinActor(0,0,0))
 p('Ring-tailed lemur',()=>lemurActor(0,0,0,0,'ring'))
 p('Coquerel’s sifaka',()=>lemurActor(0,0,0,0,'sifaka'))
 p('Hamadryas baboon',()=>baboonActor(0,0,0,0,'male'))
 p('Female baboon',()=>baboonActor(0,0,0,0,'female'))
 p('Gelada',()=>baboonActor(0,0,0,0,'gelada'))
 p('Red-cheeked gibbon',()=>gibbonActor(0,0,0,false,1))
 p('Siamang',()=>siamangActor(0,0,0,0,1))
 p('Female gibbon',()=>gibbonActor(0,0,0,true,.95))
 p('Young gibbon',()=>gibbonActor(0,0,0,true,.7))
 b('Palm cockatoo',()=>palmCockatooActor(0,0,0,0))
 b('African penguin',()=>penguinWalker(0,0,0,0))
 b('Penguin swimming',()=>penguinSwimmer(0,0,0))
 b('Flamingo',()=>flamingoActor(0,0,0,0))
 b('Bateleur male',()=>bateleurActor(0,0,0,0,false))
 b('Bateleur female',()=>bateleurActor(0,0,0,0,true))
 b('Southern ground hornbill',()=>hornbillActor(0,0,0))
 b('Secretary bird',()=>secretaryActor(0,0,0))
 b('Peacock',()=>peafowlActor(0,0,0,true))
 b('Peahen',()=>peafowlActor(0,0,0,false))
 b('Burrowing owl',()=>burrowingOwl(0,0,0,0))
 for(const [n,k] of [['Andean condor','condor'],['California condor','cal'],['Sea eagle','sea'],['Crowned eagle','crowned']])b(n,()=>raptor(0,0,0,0,k))
 for(const [n,bl] of [['Aviary bird',0],['Medium aviary bird',.25],['Large-billed aviary bird',.5]]){
   for(const rest of [true,false])b(n+(rest?' perched':' flying'),()=>aviaryBird(0,0,0,0,'#4c8370','#255660','#dc9a28',bl,rest))
 }
 for(const kind of ['turaco','weaver','starling','hornbill','golden','goaway','bishop','toucan','macaw','rock','motmot','oropendola']){
   for(const perched of [true,false])b('Aviary '+kind+(perched?' perched':' flying'),()=>aviaryBird(0,0,0,0,'#2b5fa8','#e3a33a',null,0,perched,kind))
 }
 b('Mallard drake',()=>mallardModel(0,0,0,true))
 b('Mallard hen',()=>mallardModel(0,0,0,false))
 b('Anna’s hummingbird',()=>hummerModel(true))
 b('Female hummingbird',()=>hummerModel(false))
 b('Black phoebe',()=>phoebeModel())
 b('Western gull',()=>skyBird(scene,true))
 b('American crow',()=>skyBird(scene,false))
 m('Spotted-necked otter',()=>otterActor(0,0,0))
 r('Galápagos tortoise',()=>tortoiseActor(0,0,0))
 r('Gharial',()=>gharialActor(0,0,0,0))
 m('African crested porcupine',()=>crestedPorcupineActor(0,0,0,0)),
 m('North American porcupine',()=>twirlPorcupineActor(0,0,0,0)),
 m('Southern tamandua',()=>tamanduaActor(0,0,0,0)),
 m('Ocelot',()=>catActor(0,0,0,'ocelot',OCELOT_LIMB.k))
 r('Siamese crocodile',()=>siameseCrocodileActor(0,0,0,0))
 r('West African dwarf crocodile',()=>dwarfCrocodileActor(0,0,0,0))
 r('Burmese star tortoise',()=>starTortoiseActor(0,0,0,0));r('Dwarf caiman',()=>dwarfCaimanActor(0,0,0,0));r('Red diamond rattlesnake',()=>rattlesnakeActor(0,0,0,0,'red'));r('Southwestern speckled rattlesnake',()=>rattlesnakeActor(0,0,0,0,'speckled'));r('Southern Pacific rattlesnake',()=>rattlesnakeActor(0,0,0,0,'pacific'));r('Mang Mountain pit viper',()=>mangViperActor(0,0,0,0));r('Golden orb weaver',()=>orbWeaverActor(0,0,0,0));r('Leafcutter ant',()=>leafcutterActor(0,0,0,0));r('Red ruffed lemur',()=>ruffedLemurActor(0,0,0,0));r('Chinese giant salamander',()=>andriasActor(0,0,0,0));r('Blue-eyed black lemur',()=>blueLemurActor(0,0,0,0));r('Sloth bear',()=>slothBearActor(0,0,0));r('Sloth bear cub',()=>slothBearActor(0,0,0,true));r('Red-collared lemur, male',()=>collaredLemurActor(0,0,0,0,0));r('Red-collared lemur, female',()=>collaredLemurActor(0,0,0,0,1));r('Black duiker, male',()=>blackDuikerActor(0,0,0,0));r('Black duiker, female',()=>blackDuikerActor(0,0,0,1));r('Black duiker, young',()=>blackDuikerActor(0,0,0,2));r('Red-headed agama, male',()=>agamaActor(0,0,0,0,true));r('Red-headed agama, female',()=>agamaActor(0,0,0,0,false))
 r('Madagascar big-headed turtle',()=>riverTurtleActor(0,0,0,0,true))
 r('West African mud turtle',()=>riverTurtleActor(0,0,0,0,false))
 b('White-breasted cormorant',()=>cormorantActor(0,0,0,0))
 r('Narrow-headed softshell turtle',()=>softshellActor(0,0,0,0))
 r('Painted terrapin',()=>terrapinActor(0,0,0,0))
 b('Black-headed weaver',()=>weaverActor(0,0,0,0))
 b('Blue-crowned motmot',()=>motmotActor(0,0,0,0))
 b('Scarlet macaw',()=>scarletMacawActor(0,0,0))
 b('Keel-billed toucan',()=>keelToucanActor(0,0,0,0))
 b('Andean cock-of-the-rock male',()=>rockCockActor(0,0,0,0))
 b('Andean cock-of-the-rock female',()=>rockCockActor(0,0,0,0,true))
 b('Emerald starling',()=>emeraldStarlingActor(0,0,0,0))
 b('Capuchinbird',()=>capuchinActor(0,0,0,0))
 b('Crested oropendola',()=>oropendolaActor(0,0,0,0))
 b('Bathing hummingbird',()=>bathingHummer(0,0,0,0))
 b('Courting Gouldian finch',()=>gouldFinch(0,0,0,0,'#17161a',true))
 r('Western fence lizard',()=>lizardModel())
 r('Koi',()=>koiActor(0))
 r('Pink katydid',()=>katydidActor(0,0,0,0))
 for(const [n,k] of [['Monarch','monarch'],['Painted lady','lady'],['Cabbage white','white']])r(n,()=>butterflyModel(k))
 if(typeof basecampTurtle==='function'){
   r('Wood turtle',()=>basecampTurtle(0,0,0,0))
   r('Spotted turtle',()=>basecampTurtle(0,0,0,0,true))
 }
 if(typeof basecampCrocodile==='function')r('Basecamp crocodilian',()=>basecampCrocodile(0,0,0,0))
 if(typeof westAfricaCichlid==='function')r('West Africa fish',()=>westAfricaCichlid(0,0,0,0,'#5399b3'))
 for(const [name,kind] of [['Gouldian finch','gouldian'],['Wompoo fruit-dove','wompoo'],['Crested pigeon','crested']])
   for(const perched of [true,false])b(name+(perched?' perched':' flying'),()=>aviaryBird(0,0,0,0,'#2b5fa8','#e3a33a',null,0,perched,kind))
 return variants
}
function prepare(entry){
 const old=ACTORS.size
 let g=entry.build()
 if(!g&&ACTORS.size>old)g=Array.from(ACTORS).at(-1).g
 if(!g)throw Error('Model was not built')
 bake(g)
 g.rotation.y=0
 for(const m of [g.userData.puff,g.userData.ring])if(m)m.removeFromParent()
 return g
}
// Canonical pose in world metres. Box3.setFromObject includes invisible
// alternate poses (for example a folded peacock train's hidden display fan).
function visibleBounds(g){
 const box=new T.Box3(),v=new V()
 g.updateWorldMatrix(true,true)
 g.traverseVisible(mesh=>{
   if(!mesh.isMesh||!mesh.material.visible||mesh.material.opacity===0)return
   const pos=mesh.geometry.attributes.position
   for(let i=0;i<pos.count;i++)box.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld))
 })
 return box
}
function check(){
 const context=vm.createContext({console:{warn(){},log:console.log}})
 vm.runInContext(fs.readFileSync(__dirname+'/../wild-walk/three.js','utf8'),context)
 vm.runInContext([source(),prepare,visibleBounds].join('\n'),context)
 const factories=[...fs.readFileSync(__dirname+'/../wild-walk/life.js','utf8')
   .matchAll(/^function (\w+(?:Actor|Model))\(/gm)].map(m=>m[1]).filter(n=>n!=='keeperModel')
 factories.push('aviaryBird','raptor','basecampTurtle','basecampCrocodile','westAfricaCichlid','penguinWalker','penguinSwimmer','polarSwimmer','burrowingOwl','skyBird','fennecFox')
 const missing=new Set(factories)
 for(const name of factories){
   const build=context[name]
   assert.equal(typeof build,'function',name)
   context[name]=(...args)=>{missing.delete(name);return build(...args)}
 }
 const result=vm.runInContext(`Object.entries(roster()).map(([name,entry])=>{
   const g=prepare(entry),box=visibleBounds(g)
   if(box.isEmpty())throw Error('Empty visible model '+name)
   return [name,...box.getSize(new V()).toArray()]
 })`,context)
 assert.deepEqual([...missing],[],'Missing animal builders in roster')
 // These are regression limits, not biological ranges. Review any intentional
 // change against the anatomical measurements before editing the fixture.
 const expected=require('./zoo-model-metres.json')
 assert.deepEqual(Object.keys(expected).sort(),Array.from(result,r=>r[0]).sort())
 for(const [name,...dimensions] of result){
   const reference=expected[name]
   for(const [i,value] of dimensions.entries()){
     const target=reference[i],tolerance=Math.max(.0001,target*.015)
     assert(value>0&&Math.abs(value-target)<=tolerance,
       name+' '+['width','height','length'][i]+' measured '+value+' m, expected '+target+' ± '+tolerance+' m')
   }
 }
 console.log('Checked '+result.length+' visible zoo models and poses against their individual dimensions in metres')
}
if(require.main===module)check()
module.exports={source,prepare}
