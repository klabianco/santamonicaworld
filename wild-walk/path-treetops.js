// Treetops. U points northeast along the lower crosswalk, V southeast
// into the atrium. Origins and estimated offsets in docs/zoo/path-treetops.md.
const ZooTreetops=(()=>{
 const s=.543,c=Math.sqrt(1-s*s),point=(u,v)=>[-105.11+c*u+s*v,319.72-s*u+c*v]
 const center=4.10,axis=-11.46,depth=1.56,front=axis+depth,rear=axis-depth
 const [x,z]=point(center,axis),low=72.55,room=76.18,deck=78.28,high=79.86
 const stops=[
   {y:low,side:1,name:'Albert’s Restaurant',number:'1'},
   {y:room,side:1,name:'Treetops Room',number:'2'},
   {y:deck,side:-1,name:'Bistro overflow deck',number:'D'},
   {y:high,side:1,name:'Treetops Bistro',number:'3'}
 ]
 const lift={x,z,a:Math.asin(s),depth,low,high,stops}
 const landing=(u,out,side=1)=>point(center+u,axis+side*(depth+out))
 const hall=front+1.15,deckHall=rear-1.15,west=-4.24,stair=-10.88,east=1.48
 const half=1.15,tower=1.54
 let paths,seam
 function connect(d){
   paths=d
   if(d.treeAlberts!=null)return
   // Raw ways end at the upper atrium. Add both lower walks separately.
   // The last point stops outside the facade at the end of 204.
   const lower=()=>[landing(0,1.15),point(east,hall),point(0,hall),point(0,0),point(0,1.59)]
   const branch=(width,p)=>d.paths.push(['',width,true,p])-1
   d.treeAlberts=branch(2*half,lower())
   d.treeRoom=branch(2*half,lower())
   d.treeDeck=branch(2*half,[landing(0,1.15,-1),point(west,deckHall),point(west,stair),d.paths[20][3][1]])
   d.treeStair=branch(1.91,[point(west,stair),point(east,stair),point(east,hall)])
   // The older canopy sample is centered on the D landing. Retain the
   // tree just outside its railing, including its original seed.
   const trunk=d.trees.find(t=>t[0]===-117&&t[1]===310)
   if(trunk){trunk[0]=-119;trunk.push(-117,310)}
   // Resolve the two broad samples into the slender trees at the steps
   // and in the open court. Their replacement trunks share their solids.
   if(typeof goneTree==='function')for(const p of [[-105,314],[-111,308]])if(!goneTree(p))GONE_TREES.push(p)
 }
 function levels(add,openings){
   clearGround()
   openings[paths.treeStair]=[half,half]
   add(paths.treeStair,[deck,room,room],{pads:[[half,1.02,12]]})
 }
 function profile(id,p){
   const y=id===paths.treeAlberts?low:id===paths.treeRoom?room:id===paths.treeDeck?deck:null
   if(y!=null)return {id,y:p.map(()=>y)}
 }
 function floor(X,Z,h){
   if(h==null||X< -121||X> -99||Z<300||Z>325)return
   const dx=X-x,dz=Z-z,u=center+c*dx-s*dz,v=axis+s*dx+c*dz
   // On each side of the sill, avoid drawing the walker toward a path on
   // another floor. The D stair handles its own changing elevation.
   if(Math.abs(h-high)<.3&&Math.abs(u-center)<=tower&&v>=front&&v<=-8.17)return high
   if(Math.abs(h-deck)<.3){
     if(u>=west-half&&u<=center+tower&&v>=rear-2*half&&v<=rear)return deck
     if(Math.abs(u-west)<=half&&v>rear&&v<=stair+.94)return deck
   }
   if((u>=-half&&u<=center+tower&&v>=front&&v<=hall+half)||
      (Math.abs(u)<=half&&v>hall+half&&v<=2.72)){
     if(Math.abs(h-low)<.3)return low
     if(Math.abs(h-room)<.3)return room
   }
 }
 // The one-metre grid follows the upper plaza over the planted court.
 // Terrain returns through its opening run from 69.8 to 71.5 m.
 function clearGround(){
   for(let X=-112;X<=-95;X++)for(let Z=304;Z<=323;Z++){
     const dx=X-x,dz=Z-z,u=center+c*dx-s*dz,v=axis+s*dx+c*dz
     const i=(Z+300)*1001+X+480
     if(v>=-8.18&&v<=3.84&&u>=-.9&&u<=9.04){
       const soil=70.61+.096*(u-4)+.22*Math.cos(v*1.3)
       heights[i]=Math.min(heights[i],Math.round(soil*100))
     }
     if(v>.45||v<rear-1)continue
     if(v<hall+half+1?u< -half-1||u>center+tower+1:Math.abs(u)>half+1)continue
     heights[i]=Math.min(heights[i],7220)
   }
 }
 const trees=[[4.28,-2.91,.231,89.03],[5.82,-2.21,.185,84.88],[.34,-12.41,.151,87.13]]
 function atrium(g){
   for(const [u,v,r,h] of trees){
     const [x,z]=point(u,v),bottom=H(x,z)-.31
     L(g,'#866342',[u,bottom,v],[u+.27,h,v+.13],1,new T.CylinderGeometry(r*.74,r,1,9))
     EarthMotion.addPackSolid(trailSolids,x,z,r,bottom,h)
     if(!cpu)for(let j=0;j<20;j++){
       const y=bottom+(h-bottom)*j/20
       B(g,j%2?'#8f6945':'#71513b',u+.27*j/20,y,v+.13*j/20,r*(1.08-j*.012),.046,r*(1.08-j*.012),rod)
     }
   }
 }
 function foliage(cards){
   // The doors and waiting aprons interrupt the crown at different
   // heights on opposite faces of the shaft. Retain the tops above it.
   for(let i=cards.length-1;i>=0;i--){
     const p=cards[i],[X,y,Z,w,h]=p,dx=X-x,dz=Z-z
     if(Math.abs(dx)>18||Math.abs(dz)>20||y+h/2<low||y-h/2>83.1)continue
     const u=center+c*dx-s*dz,v=axis+s*dx+c*dz
     const distance=(a,b,f,t)=>Math.hypot(Math.max(a-u,0,u-b),Math.max(f-v,0,v-t))
     const r=Math.min(distance(center-1.64,center+1.64,rear-.05,front),distance(2.2,6.3,front,-7.55))
     if(r>=w*.53)continue
     const top=y+h/2
     if(r>.25&&r*h>(top-83.1)*w*.53)p[3]=r/.53
     else if(top<83.69)cards.splice(i,1)
     else{p[4]=top-83.1;p[1]=top-p[4]/2;p[3]=Math.min(w,p[4]*1.44)}
   }
   for(const [u,v,r,h] of trees){
     const [x,z]=point(u+.27,v+.13)
     cards.push([x,h,z,6.9,5.41,4],[x,h+.22,z,5.24,4.82,5])
   }
   for(let i=0;i<23;i++){
     const [x,z]=point(2.26+4.82*(i*13%23)/22,-5.75+6.12*(i*7%23)/22)
     const height=.85+.94*(i*5%23)/22
     cards.push([x,H(x,z)+height*.44,z,1.46*height,height,6+i%2])
   }
   // Taller foliage on the far side of the bed is visible from both
   // lower balustrades. Keep the central view to the restaurant clear.
   for(const [u,v,w,h] of [[4.55,-2.94,2.55,4.14],[5.75,-2.07,2.21,2.97],[3.52,.08,2.27,2.28],
     [5.99,-5.18,1.91,2.61],[6.20,.59,2.24,3.13],[2.85,-4.17,1.67,1.56]]){
     const [x,z]=point(u,v)
     cards.push([x,H(x,z)+h*.45,z,w,h,7])
   }
 }
 const green='#196054',frame='#125342',cream='#f8ebcf',steel='#b4c4bd',wine='#7f343d'
 // The camera pans across the planted atrium at 01:08 in the April
 // 2024 walkthrough. Shutters are closed, with pale frames and louvers.
 function shutters(g,u,y){
   Q(g,cream,u,y,.104,2.06,1.29,.104)
   for(const side of [-1,1]){
     const a=u+side*.494
     Q(g,'#879d91',a,y,.16,.91,1.115,.06)
     for(let n=-7;n<=7;n++)Q(g,'#eee8d6',a,y+n*.071,.212,.923,.051,.076).rotation.x=.43
   }
   Q(g,cream,u,y+.718,.242,2.29,.143,.45)
   Q(g,wine,u,y+.82,.247,2.38,.081,.54).rotation.x=.13
 }
 function siding(g,u,w,base,top,z){
   if(cpu)return
   seam??=new T.PlaneGeometry()
   for(let y=top-.21;y>base;y-=.129)add(g,seam,'#205644',u,y,z,w,.019,1)
 }
 function guard(g,y,u,v,a,b){
   const n=Math.ceil(Math.hypot(a-u,b-v)/1.56)
   const from=(t,h)=>[u+t*(a-u),y+h,v+t*(b-v)]
   for(let i=0;i<=n;i++)L(g,steel,from(i/n,0),from(i/n,1.10),.035)
   L(g,green,from(0,.055),from(1,.055),.115,box)
   L(g,steel,from(0,1.10),from(1,1.10),.047)
   for(let j=1;j<=7;j++)L(g,'#91a8a4',from(0,.14*j),from(1,.14*j),.009)
   EarthMotion.wall(trailSolids,...point(u,v),...point(a,b),y-.06,y+1.10,.038)
 }
 function panel(g,y,left,top,right,bottom,wood=true){
   const w=right-left,d=bottom-top
   Q(g,frame,(left+right)/2,y-.165,(top+bottom)/2,w,.19,d)
   Q(g,wood?'#896f57':'#b9b09e',(left+right)/2,y-.035,(top+bottom)/2,w,.07,d)
   const n=Math.round(d/(wood?.24:1.04))
   if(!cpu)for(let j=1;j<n;j++)
     Q(g,wood?'#685443':'#9d9484',(left+right)/2,y,top+d*j/n,w,.004,.012)
 }
 function landingDoor(g,{y,side,number,name}){
   const face=group(g,center,y,axis+side*depth,side===1?0:pi)
   for(const sign of [-1,1]){
     Q(face,frame,sign*(tower+.72)/2,1.12,-.086,tower-.72,2.24,.10)
     Q(face,green,sign*(tower+.72)/2,1.12,.049,tower-.72,2.24,.031)
     Q(face,steel,sign*.672,1.115,.014,.117,2.23,.154)
   }
   Q(face,steel,0,2.289,.007,1.467,.124,.134)
   Q(face,'#c2c9bb',0,.009,.023,1.445,.019,.207)
   Q(face,steel,.846,1.19,.101,.167,.54,.049)
   B(face,'#332e29',.846,1.16,.13,.054,.054,.018)
   B(face,'#fff2da',.846,1.16,.142,.037,.037,.018)
   placard(face,-.861,1.42,.097,.179,.237,'#222d2d',[[number,.5,.74,cream]])
   placard(face,1.206,1.688,.098,.554,.646,wine,[
     ['3   Treetops Bistro',.141,.115,cream],['D   Bistro overflow',.366,.115,cream],
     ['2   Treetops Room',.604,.115,cream],['1   Albert’s Restaurant',.835,.115,cream]])
   const sideSign=group(g,center-tower-.012,y+1.44,axis,-pi/2)
   placard(sideSign,0,0,.025,1.92,.416,wine,[[number+'    '+name,.486,.514,cream]])
   placard(sideSign,0,.61,.025,.53,.56,'#472556',[['↑ ↓',.5,.72,cream]])
 }
 function shaft(g){
   const bottom=67.35,top=83.21
   EarthMotion.addPackOBB(trailSolids,x,z,-lift.a,-tower,tower,-depth,depth,bottom,top)
   for(const side of [-1,1]){
     Q(g,green,center+side*(tower-.068),(bottom+top)/2,axis,.136,top-bottom,2*depth)
     let y=bottom
     const wall=h=>{
       Q(g,green,center,(h+y)/2,axis+side*(depth-.099),tower*2,h-y,.126)
     }
     for(const stop of stops.filter(o=>o.side===side)){
       wall(stop.y)
       landingDoor(g,stop)
       y=stop.y+2.24
     }
     wall(top)
     // Horizontal seams on the emerald corrugated siding. The door leaves
     // sit forward of the fixed returns and can slide behind the jambs.
     if(!cpu)for(let h=low-.3;h<top;h+=.129){
       Q(g,frame,center+side*tower,h,axis,.018,.021,2*depth)
       if(stops.some(o=>o.side===side&&h>=o.y&&h<=o.y+2.24)){
         for(const j of [-1,1])Q(g,frame,center+j*(tower+.72)/2,h,axis+side*(depth+.070),tower-.72,.021,.014)
       }else Q(g,frame,center,h,axis+side*(depth-.026),tower*2,.021,.022)
     }
     Q(g,cream,center,top-.3,axis+side*1.88,.064,.625,.071)
     B(g,'#fff3c5',center,top-.656,axis+side*1.88,.164,.117,.164)
     Q(g,cream,center,top-.61,axis+side*1.88,.428,.052,.428)
   }
   const apex=85.32,eave=82.99,radius=2.68
   Q(g,cream,center,eave-.037,axis,2*radius,.143,2*radius)
   add(g,new T.ConeGeometry(Math.SQRT2*radius,apex-eave,4,1,false,pi/4),'#ac5258',
     center,(eave+apex)/2,axis,1,1,1)
   for(const dx of [-1,1])for(const dz of [-1,1]){
     L(g,'#823c48',[center,apex,axis],[center+dx*radius,eave,axis+dz*radius],.048)
     L(g,cream,[center+dx*1.52,eave-.32,axis+dz*1.52],[center+dx*2.05,eave-.1,axis+dz*2.05],.085,box)
   }
 }
 function galleries(g){
   // The corridors line up across the open atrium. Way 80 supplies the
   // upper path. Return its NW guard to the outside of the lift apron.
   const right=center+tower,lip=hall+half
   // The 3 m Bistro deck starts 18 cm beyond the east jamb. Meet its
   // inside guard without putting a post in the elevator opening.
   const bistro=right+.18
   panel(g,high+.008,center-tower,front,bistro,hall,false)
   guard(g,high,-.61,-9.32,center-tower,-9.20)
   guard(g,high,center-tower,front,center-tower,-9.20)
   guard(g,high,right,front,bistro,-9.08)
   for(const y of [room,low]){
     const end=y===room?2.72:1.61
     panel(g,y,-half,front,right,lip)
     panel(g,y,-half,lip,half,end)
     guard(g,y,-half+.05,front,-half+.05,end)
     guard(g,y,half-.05,lip,half-.05,end)
     guard(g,y,half-.05,lip,right-.05,lip)
     guard(g,y,right-.05,lip,right-.05,front)
     if(y===low)guard(g,y,-half+.05,front,center-tower,front)
     else guard(g,y,-half+.05,front,east-.904,front)
   }
   // The level 2 meeting room is an event venue. Show its closed door,
   // separate from the publicly enterable restaurant on the floor below.
   const door=group(g,0,room,2.67,pi)
   Q(door,green,0,1.696,0,2.57,3.39,.081)
   for(const side of [-1,1]){
     Q(door,'#e2dbc1',side*.454,1.129,.056,.886,2.258,.071)
     Q(door,'#445950',side*.454,1.58,.097,.711,.988,.025)
     Q(door,steel,side*.148,1.028,.149,.041,.361,.064)
   }
   placard(door,0,2.549,.074,1.94,.351,wine,[['Treetops Room',.5,.625,cream]])
   EarthMotion.wall(trailSolids,...point(-1.27,2.64),...point(1.27,2.64),room-.025,room+3.3,.075)
   for(const [u,v] of [[-1.13,-7.65],[1.13,-7.65],[-1.13,-4.95],[1.13,-4.95],[5.58,-7.65]]){
     L(g,green,[u,68.4,v],[u,high-.27,v],.123)
     EarthMotion.addPackSolid(trailSolids,...point(u,v),.123,low-.5,high-.30)
   }
   for(const y of [room,high]){
     Q(g,frame,2.225,y-.312,-7.65,7.04,.17,.31)
     Q(g,frame,0,y-.312,-4.95,2.61,.17,.31)
     for(const [u,v] of [[.14,-8.05],[.12,-4.75],[0,-.46],[3.76,-8.28]]){
       Q(g,frame,u,y-.426,v,.046,.39,.046)
       add(g,cone,frame,u,y-.71,v,.205,.204,.205)
       B(g,'#ffe7a4',u,y-.82,v,.118,.087,.118)
     }
   }
 }
 // The last section meets the outside of a bend on 20. Both the landing
 // guard and the stair guard must terminate on the same end posts.
 function turn(){
   const [X,Z]=paths.paths[paths.treeDeck][3].at(-1)
   const bx=X+105.11,bz=Z-319.72
   const a=bx*c-bz*s-west,b=bz*c+bx*s-stair,l=Math.hypot(a,b)
   const post=(t,side=1)=>[west+(a*t+side*(half-.05)*b)/l,stair+(b*t-side*(half-.05)*a)/l]
   return {a,b,l,posts:[post(l-1.51,-1),post(l-1.51)],head:post(1.18)}
 }
 function guardEnds(){return turn().posts.map(p=>point(...p))}
 function overflow(g){
   panel(g,deck,west-half,deckHall-half,center+tower,rear)
   panel(g,deck,west-half,rear,west+half,stair)
   const wire=(...p)=>guard(g,deck,...p),left=west-half+.05,right=center+tower-.05,north=deckHall-half+.05
   wire(left,north,right,north)
   wire(right,north,right,rear)
   wire(west+half-.05,rear,center-tower,rear)
   wire(west+half-.05,rear,west+half-.05,stair-.91)
   wire(left,north,left,stair)
   const {a,b,l,head,posts}=turn()
   const t=group(g,west,0,stair,Math.atan2(a,b))
   panel(t,deck-.008,-half,-.29,half,l)
   wire(left,stair,...posts[0])
   wire(...head,...posts[1])
 }
 function build(){
   const g=group(scene,-105.11,0,319.72,lift.a)
   shaft(g);galleries(g);overflow(g);atrium(g)
 }
 return {connect,build,floor,lift,landing,profile,levels,guardEnds,shutters,siding,foliage}
})()
