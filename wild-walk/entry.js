function lettering3(p,text,w,y,z,color,depth=.045){
 let total=[...text].reduce((s,ch)=>s+lettering[ch][0],0),offset=-total/2
 for(let ch of text){
 let [advance,contours]=lettering[ch],loops=contours.map(loop=>loop.map(([x,y])=>new T.Vector2((offset+x)*w/total,y*w/total)))
 let shells=loops.filter(l=>T.ShapeUtils.isClockWise(l)).map(l=>new T.Shape(l))
 for(let loop of loops.filter(l=>!T.ShapeUtils.isClockWise(l)))if(shells.length)shells[ch==='g'?1:0].holes.push(new T.Path(loop))
 for(let shape of shells)add(p,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),color,0,y,z,1,1,1)
 offset+=advance
 }}
function entrance(){
 let ivory='#f7f3de',pine='#164835',lime='#79bd26',metal='#344441',cedar='#593524',glass='#183c43'
 let facade=group(scene,170.4,89.32,248.86,Math.atan2(7.93,-2.23))
 facade.userData.entrance=true
 // Continuous fence runs and queue rails have gaps between visible bars.
 const rail=(x,z,u,v,h)=>{
   const a=facade.localToWorld(new V(x,0,z)),b=facade.localToWorld(new V(u,0,v))
   EarthMotion.wall(trailSolids,a.x,a.z,b.x,b.z,a.y,a.y+h,.04)
 }
 for(const side of [-1,1]){
   rail(side*6,-7.7,side*19,-7.7,2.15)
   for(const x of [2.25,4.6])rail(side*x,3,side*x,11,1)
 }
 for(let [left,right,y] of [[-27,-8,3.51],[-8,8,4.67],[8,31,3.51]]){
 for(let z of [0,-4.8,-9.6]){
 Q(facade,ivory,(left+right)/2,y,z,right-left+.48,.4,.35)
 for(let x=left;x<=right;x+=(right-left)/(y>4?1:3))Q(facade,ivory,x,y/2-.2,z,.31,y+.4,.34)}
 for(let x=left;x<right;x+=.48)Q(facade,cedar,x,y+.32,-4.86,.116,.33,12.06)}
 for(let i=-3;i<=3;i++){
 let x=i*1.68+.84
 Q(facade,metal,x,.5,-8.24,.26,1,.91)
 Q(facade,pine,x,1.08,-8.24,.32,.2,1)
 Q(facade,'#89cf47',x,1.19,-7.94,.18,.04,.24)
 L(facade,metal,[x,.78,-8.12],[x+.52,.78,-8.12],.042)
 L(facade,metal,[x,.78,-8.12],[x+.4,.4,-8.47],.042)}
 for(let side of [-1,1]){
 for(let x=6;x<19;x+=.22)Q(facade,pine,side*x,1.07,-7.7,.052,2.15,.05)
 for(let y of [.28,1.96])Q(facade,pine,side*12.4,y,-7.7,13,.09,.09)
 for(let x of [2.25,4.6])for(let z=3;z<=11;z+=2){
 let X=side*x
 const pt=facade.localToWorld(new V(X,0,z)),foot=H(pt.x,pt.z)-pt.y
 L(facade,metal,[X,foot,z],[X,1+foot,z],.033);B(facade,metal,X,foot+.032,z,.192,.045,.192,rod)
 B(facade,metal,X,1+foot,z,.058,.057,.058)
 if(z<11){
   const end=facade.localToWorld(new V(X,0,z+2)),rise=H(end.x,end.z)-end.y-foot
   Q(facade,'#252e32',X,.93+foot+rise*.5,z+1,.025,.073,2).rotation.x=-Math.atan(rise/2)
 }}
 }
 Q(facade,pine,0,2.92,-7.6,10,.63,.16)
 for(let x of [-3.35,0,3.35])lettering3(group(facade,x,0,0),'ENTER',1.55,2.78,-7.51,ivory)
 let logo=group(facade,0,5.0,.59);logo.scale.set(1.17,1.03,1)
 function shape(points,c,z){let s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));add(logo,new T.ExtrudeGeometry(s,{depth:.065,bevelEnabled:false}),c,0,0,z,1,1,1)}
 for(let side of [-1,1]){
 let sideShape=(pts,c,z)=>shape(pts.map(([x,y])=>[side*x,y]),c,z)
 sideShape([[0,0],[1.64,0],[1.49,.48],[2.04,.4],[1.82,.93],[2.38,1.2],[1.79,1.32],[2.04,1.96],[1.21,1.73],[.81,1.94],[0,1.83]],'#d72934',0)
 sideShape([[0,0],[1.32,.12],[1.09,.61],[1.55,.52],[1.06,1.25],[1.53,1.35],[.96,1.54],[1.22,1.93],[.51,1.77],[0,1.93]],'#ed7627',.09)
 sideShape([[0,0],[.47,.15],[.69,.77],[.57,1.33],[0,1.21]],ivory,.18)
 sideShape([[.16,.95],[.5,1.11],[.42,.8],[.28,.75]],metal,.28)}
 shape([[-.21,1.32],[-.83,2.01],[-1.69,2.3],[-1.07,2.38],[-.4,2.15],[-.78,2.91],[-.13,2.53],[.16,2.04],[.71,2.54],[1.39,2.7],[.82,2.19],[1.54,2.27],[.6,1.87],[.17,1.33]],'#ffdc00',.23)
 shape([[-.22,.36],[0,1.2],[.22,.36]],'#ffca02',.25)
 shape([[-.27,.42],[.27,.42],[0,.1]],metal,.34)
 lettering3(facade,'San Diego Zoo',10.55,4.25,.85,ivory,.19)
 lettering3(facade,'San Diego Zoo',10.55,4.29,1.05,lime,.07)
 gateDetails(facade)
 for(let p of outerBooths){
 let [a,b,,d]=p,x=(a[0]+p[2][0])/2,z=(a[1]+p[2][1])/2,w=Math.hypot(a[0]-b[0],a[1]-b[1]),depth=Math.hypot(a[0]-d[0],a[1]-d[1])
 let g=group(scene,x,H(x,z),z,Math.atan2(d[0]-a[0],d[1]-a[1]))
 Q(g,'#67973c',0,1.28,0,w,2.7,depth)
 Q(g,pine,0,2.69,0,w+.16,.48,depth+.16)
 Q(g,ivory,0,2.99,0,w+.22,.13,depth+.22)
 for(let j=0;j<4;j++){
 let f=group(g,0,0,0,j*pi/2),s=j%2?depth:w,t=(j%2?w:depth)/2
 Q(f,glass,0,1.65,t,s-.26,1.27,.05)
 Q(f,cedar,0,1.02,t+.09,s-.08,.11,.31)
 for(let X of [-.47,0,.47])Q(f,pine,X*s,1.65,t+.04,.08,1.35,.09)
 if(j===0){
 Q(f,'#305136',0,.17,t+.014,s,.26,.06)
 for(let i of [-1,1]){
 Q(f,'#20352e',s*.23*i,1.16,t+.075,.48,.17,.055)
 Q(f,'#506761',s*.23*i,1.16,t+.115,.32,.056,.023)}
 }
 if(j===0)lettering3(f,'Tickets',1.44,2.57,t+.09,ivory)}
 }
 for(const [x,z,radius] of [[-5.68,4.8,1.74],[5.68,4.8,1.74],[-10.3,7.4,2],[10.3,7.4,2]]){
   const pt=facade.localToWorld(new V(x,0,z))
   parasol(facade,x,2.67,z,radius,'#fff4d6')
   EarthMotion.addPackSolid(trailSolids,pt.x,pt.z,.1,pt.y-.4,pt.y+2.67)
 }
 bake(scene)
 lion()
}
function lion(){
 let bronze='#996139',gold='#bd8957',deep='#62402c',g=group(scene,214.7,H(214.7,246.6),246.6,1.79)
 B(g,'#655448',0,.045,0,3.2,.15,3.2,new T.CylinderGeometry(1,1,1,40))
 let body=B(g,bronze,2,5.1,0,3.17,1.26,1.2,round);body.rotation.z=.44
 B(g,bronze,3.9,6.13,0,1.51,1.33,1.19,round)
 function limb(points,radii){
 for(let j=0;j<points.length;j++){
 let v=points[j],r=radii[j];B(g,bronze,...v,r,r,r,round)
 if(j>0)L(g,bronze,points[j-1],v,1,new T.CylinderGeometry(r,radii[j-1],1,10))}}
 for(let s of [-1,1]){
 let X=s<0?-.52:.08,Y=s<0?.43:1.18
 limb([[.7,4,s*.66],[.55,2.61,s*.7],[X,Y,s*.76]],[.74,.47,.33])
 B(g,gold,X-.26,Y-.14,s*.76,.63,.33,.47)
 for(let j=-1;j<=1;j++)B(g,bronze,X-.66,Y-.16,s*.76+j*.23,.29,.24,.18)
 limb([[3.8,6,s*.66],[5.2,5.35,s*.81],[6.1,5.5+s*.35,s*.82],[6.58,4.87+s*.35,s*.78]],[.93,.66,.33,.34])}
 limb([[3.64,7,0],[4.74,7.86,0],[5.81,8.06,.15],[6.76,7.59,.31],[7.29,7.84,.41]],[.18,.14,.12,.1,.15])
 let h=group(g,-.29,4.84,.23,-.44)
 B(h,deep,0,0,0,1.92,2.02,1.49,round)
 for(let i=0;i<24;i++){let a=i*tau/24;let m=B(h,i%3?bronze:gold,1.45*C(a),1.55*S(a),.63,.65,.39,.69);m.rotation.z=a+.39}
 B(h,bronze,0,.24,1.09,1.26,1.22,.93,round)
 B(h,'#38251a',0,-.54,1.84,.62,.64,.26)
 B(h,gold,0,-1.03,1.75,.68,.32,.52)
 for(let s of [-1,1]){
 B(h,deep,s*.49,.44,1.92,.18,.1,.08)
 B(h,gold,s*.53,.65,1.87,.53,.17,.15).rotation.z=s*.34
 B(h,gold,s*.32,-.06,1.95,.47,.38,.42)
 B(h,gold,s*.39,-.48,2.13,.095,.34,.1,cone).rotation.z=pi}
 B(h,deep,0,.12,2.28,.38,.22,.21)
 bake(scene)
}
