// Tree Tops and Asian Passage. The six one-way crossways in OSM meet at
// three paired lift doors. Their shared plan coordinates are NOT a walking
// shortcut from one floor to the other. Sources in docs/zoo/public-paths.md.
const Bashor=(()=>{
 const cx=-87.88,cz=254.09,cos=Math.sqrt(3)/2,high=81.21,low=60.15
 const bays=[3,0,-2.43],sides=[-1,1]
 const world=(u,v)=>[cx+cos*u-.5*v,cz+.5*u+cos*v]
 const local=(x,z)=>[cos*(x-cx)+.5*(z-cz),cos*(z-cz)-.5*(x-cx)]
 const clamp=t=>Math.min(1,Math.max(0,t))
 const ease=t=>t*t*(3-2*t)
 const blend=(a,b,t)=>a+(b-a)*t
 const green='#1a594e',dark='#15413f',cream='#efe8cf',red='#b04b39',iron='#575b54'
 const liftLine=id=>(id>=75&&id<=77)||(id>=85&&id<=87)
 function grade(){
   // Level the whole lower ring, including its far corners. The west
   // pavement drops toward the street. Two intersecting planes bring
   // both legs of that corner down to the same height. Start the ramp
   // beyond the last lift door and leave all six sills on one level.
   for(let x=-106;x<=-74;x++)for(let z=240;z<=269;z++){
     const [u,v]=local(x,z),apron=clamp((v-3.3)/3.3)
     const d=Math.max(0,-u-6.65-5*apron,u-5.2,-v-6.9,v-9.55)
     if(d>=3)continue
     const i=(z+300)*1001+x+480
     const run=Math.min(-u-.8,(v-4.05)*1.12+Math.max(0,-u-4.85))
     const drop=Math.min(.82,.077*Math.max(0,run))
     heights[i]=Math.round(blend((low-drop)*100,heights[i],ease(d/3)))
   }
   data.paving.courts.push(ZooPaths.polygon([world(-5.15,-5),world(4,-5),world(4,8),world(-5.15,8)],'concrete'))
 }
 function floor(x,z,h){
   if(Math.abs(x-cx)>12||Math.abs(z-cz)>13||Math.abs(h-high)>.4)return
   const [u,v]=local(x,z)
   if(u< -6.67||u>7.45||v< -8.66||v>10.24)return
   // Start following the stair profile at the mouth of the flight.
   if(u> -5.15&&u<5.52&&v> -6.84&&v< -4.81)return
   return high
 }
 function arrival(n){
   if(!liftLine(n.s.id))return n
   const [u,v]=local(n.X,n.Z)
   if(Math.abs(u)>2.1)return n
   const [X,Z]=world(2.85,v)
   return {...n,X,Z}
 }
 // Broad red hip roof and louvered cross gables visible from the bridge.
 function shelter(tower){
   const eave=high+3.32,rise=2.55,roof=group(tower,.39,eave,.77),w=7.57,d=9.98
   Q(roof,'#d9ccaf',0,-.13,0,w*2,.22,d*2)
   Q(roof,cream,0,-.03,0,w*2+.14,.16,d*2+.14)
   const skin=new T.BufferGeometry()
   const a=[-w,0,d],b=[w,0,d],c=[w,0,-d],k=[-w,0,-d]
   const p=[0,rise,d-w],q=[0,rise,w-d]
   skin.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...p,...b,...c,...p,...c,...q,...p,
     ...c,...k,...q,...k,...a,...p,...k,...p,...q],3))
   skin.computeVertexNormals()
   add(roof,skin,red,0,0,0,1,1,1)
   for(const s of sides){
     for(const v of sides)L(roof,'#883a2b',[s*w,0,v*d],[0,rise,v*(d-w)],.075)
     for(let i=-25;i<=25;i++){
       const t=i/26
       L(roof,'#ca6046',[w*s,0,d*t],[w*s*Math.abs(t),rise*(1-Math.abs(t)),d*t],.021)
       L(roof,'#c75a42',[w*t,0,d*s],[w*t,rise*(1-Math.abs(t)),s*(d-w*(1-Math.abs(t)))],.021)
     }
     for(const v of [-7.95,-3.75,.25,4.25,8.22]){
       const u=s<0?-6.72:6.98
       Q(roof,green,u,-1.79,v,.153,3.18,.153)
       Q(roof,'#9ba79f',u,-.57,v,.205,.55,.205)
       L(roof,cream,[u,-.94,v],[u-s*.87,-.23,v],.08,box)
       const [x,z]=world(u+.39,v+.77)
       EarthMotion.addPackSolid(trailSolids,x,z,.083,high-.1,eave)
     }
     for(const v of [-6.7,-2,2.5,6.9]){
       Q(roof,'#908d7c',s*3.8,-.26,v,1.26,.09,.28)
       Q(roof,'#fff6d5',s*3.8,-.316,v,1.16,.05,.235)
     }
     for(const dir of [0,Math.PI/2]){
       const edge=dir?w:d,front=group(roof,0,0,0,dir+(s===1?0:Math.PI))
       // Each raised gable meets the main roof at its inner ridge.
       const run=3.45,peak=2.08,depth=Math.min(w,peak*w/rise)
       for(let j=0;j<15;j++){
         const t=(j+.5)/15
         Q(front,j%2?'#d2c9b7':'#e3dac6',0,t*peak,edge-.12,2*run*(1-t),peak/15,.14)
       }
       for(const sign of sides){
         const length=Math.hypot(run,peak)
         const angle=-sign*Math.atan2(peak,run)
         Q(front,red,sign*run/2,peak/2+.075,edge-depth/2,length+.16,.15,depth+.18).rotation.z=angle
         Q(front,cream,sign*run/2,peak/2,edge+.09,length+.28,.19,.18).rotation.z=angle
         for(let j=0;j<12;j++)
           Q(front,'#ca6045',sign*run/2,peak/2+.16,edge-depth*j/12,length,.027,.044).rotation.z=angle
       }
       Q(front,'#722e2a',0,.84,edge+.051,1.22,1.22,.085).rotation.z=Math.PI/4
       placard(front,0,.85,edge+.1,1.05,.66,null,[['BASHOR',.32,.235,cream],['BRIDGE',.66,.24,cream]])
     }
   }
 }
 function facade(tower,y,side){
   const wall=group(tower,0,y,0)
   const facing=side*Math.PI/2
   const bronze='#aaa193',metal='#c9c6b8'
   function panel(a,b){
     // The seams in the board-formed walls run horizontally.
     for(let j=0;j<7;j++)Q(wall,['#ada08c','#b5a690','#ae9e88'][j%3],
       side*1.62,.216+j*.432,(a+b)/2,.198,.431,b-a)
   }
   let edge=-3.78
   for(const v of [...bays].reverse()){
     panel(edge,v-.67)
     edge=v+.67
     Q(wall,'#a99985',side*1.62,2.73,v,.2,.6,1.34)
     Q(wall,metal,side*1.64,2.335,v,.195,.223,1.42)
     for(const dir of sides){
       Q(wall,iron,side*1.62,1.115,v+dir*.638,.22,2.23,.08)
       Q(wall,bronze,side*1.736,1.115,v+dir*.659,.023,2.23,.095)
       Q(wall,iron,side*1.754,1.58,v+dir*.661,.019,.126,.086)
     }
     Q(wall,metal,side*1.725,.008,v,.39,.014,1.32)
     if(side>0)placard(wall,side*1.749,2.351,v,.61,.284,dark,[['ELEVATOR',.32,.275,'white'],['ENTRANCE',.695,.275,'white']],facing)
     else Q(wall,dark,side*1.732,2.499,v,.04,.166,.166)
   }
   panel(edge,4.36)
   for(const v of [-1.215,1.5]){
     Q(wall,metal,side*1.748,1.165,v,.047,y===high?.32:.58,.134)
     B(wall,iron,side*1.775,1.11,v,.012,.041,.041)
     B(wall,cream,side*1.786,1.11,v,.013,.025,.025)
   }
 }

 function build(){
   const tower=group(scene,cx,0,cz,-Math.PI/6)
   EarthMotion.addPackOBB(trailSolids,cx,cz,Math.PI/6,-1.76,1.76,-4.36,3.78,low-.7,high+3.5)
   for(const side of sides){
     const v=side>0?4.31:-3.73
     Q(tower,green,0,(high+low)/2+1.27,v,3.43,high-low+3.93,.105)
     for(const u of [-1.66,1.66])Q(tower,dark,u,(high+low)/2+1.27,v,.135,high-low+3.93,.174)
     Q(tower,'#b9aa93',side*1.62,(high+low)/2+1.36,.29,.196,high-low-2.66,8.14)
     for(const y of [low,high])facade(tower,y,side)
   }
   shelter(tower)
   bake(tower)
   // Pass-through car. Walk in from the east and exit on the west.
   ZooLifts.install(tower,{title:'Bashor Bridge elevator',bays,world,local,call,target,high,low,
     yaw:Math.PI/3,through:true,depth:1.463,exit:-2.89,travel:22})
 }
 const target=h=>h===high?'Tree Tops':'Asian Passage'
 function call(x,z,h){
   if(Math.abs(x-cx)>12||Math.abs(z-cz)>12)return
   const [u,v]=local(x,z),from=Math.abs(h-high)<.18?high:Math.abs(h-low)<.63?low:null
   if(!from||u< -6.55||u>7.28||v< -3.9||v>9.6)return
   if(from===low&&(u< -5.6||u>4.75||v>8.35))return
   const to=from===high?low:high
   let bay=0
   for(let i=1;i<bays.length;i++)if(Math.abs(bays[i]-v)<Math.abs(bays[bay]-v))bay=i
   if(u>1.7&&u<3.83&&Math.abs(bays[bay]-v)<1.27){
     return {label:'Elevator to '+target(to),u,v,bay,from,to}
   }
   // From the bridge, the visitor sees the exit doors first. Lead them
   // around the south end using the normal walking and collision loop.
   const via=[]
   if(u<2.12){
     if(u< -1.76&&v<5.67)via.push([Math.min(-2.8,u),5.88])
     via.push([3.12,Math.max(v,5.88)])
     bay=0
   }
   via.push([3.06,bays[bay]])
   let path=null
   for(const [a,b] of via.reverse()){
     const [x,z]=world(a,b)
     path={x,z,liftWalk:true,stuck:0,next:path}
   }
   return {label:'Walk to elevators',path}
 }
 return {high,low,world,local,grade,floor,arrival,build}
})()
