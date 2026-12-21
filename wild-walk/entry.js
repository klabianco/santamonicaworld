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
 let ivory='#faf4f0',pine='#164835',lime='#8be126',metal='#344441',cedar='#64514a',glass='#183c43'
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
 for(let x=left;x<right;x+=.52)Q(facade,cedar,x,y+.29,-4.86,.108,.26,12.36)}
 for(let i=-3;i<=3;i++){
 let x=i*1.68+.84
 Q(facade,'#8f9e91',x,.5,-8.24,.26,1,.91)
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
 // Thick timber backing and layered lion crest above the white entry beam.
 // Keep the sign separate from the surrounding trees, gates and booths
 // so a sight line can identify the lettering without labelling the plaza.
 const rest=parts.splice(0)
 Q(facade,ivory,0,4.77,.47,10.39,.79,.49)
 let logo=group(facade,0,5.0,.59);logo.scale.set(1,.95,1)
 function shape(points,c,z){let s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));add(logo,new T.ExtrudeGeometry(s,{depth:.065,bevelEnabled:false}),c,0,0,z,1,1,1)}
 for(let side of [-1,1]){
 let sideShape=(pts,c,z)=>shape(pts.map(([x,y])=>[side*x,y]),c,z)
 sideShape([[0,0],[1.64,0],[1.49,.48],[2.04,.4],[1.82,.93],[2.38,1.2],[1.79,1.32],[2.04,1.96],[1.21,1.73],[.81,1.94],[0,1.83]],'#be253d',0)
 sideShape([[0,0],[1.32,.12],[1.09,.61],[1.55,.52],[1.06,1.25],[1.53,1.35],[.96,1.54],[1.22,1.93],[.51,1.77],[0,1.93]],'#ff864a',.09)
 sideShape([[0,0],[.47,.15],[.69,.77],[.57,1.33],[0,1.21]],ivory,.18)
 sideShape([[1.53,1.54],[1.9,1.84],[2.34,1.91],[2.07,1.57]],lime,.12)
 sideShape([[.16,.95],[.5,1.11],[.42,.8],[.28,.75]],metal,.28)}
 shape([[-.21,1.32],[-.83,2.01],[-1.69,2.3],[-1.07,2.38],[-.4,2.15],[-.78,2.91],[-.13,2.53],[.16,2.04],[.71,2.54],[1.39,2.7],[.82,2.19],[1.54,2.27],[.6,1.87],[.17,1.33]],'#ffbf00',.23)
 shape([[-.22,.36],[0,1.2],[.22,.36]],'#ffca02',.25)
 shape([[-.27,.42],[.27,.42],[0,.1]],metal,.34)
 lettering3(facade,'San Diego Zoo',9.54,4.25,.85,ivory,.19)
 lettering3(facade,'San Diego Zoo',9.54,4.29,1.05,lime,.07)
 const sign=group(facade)
 sign.userData.explorerLabel='San Diego Zoo entrance'
 bake(sign)
 parts.push(...rest)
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
 for(const [x,z,radius] of [[-6.49,1.92,1.55]]){
   const pt=facade.localToWorld(new V(x,0,z))
   parasol(facade,x,2.67,z,radius,'#fff4d6')
   EarthMotion.addPackSolid(trailSolids,pt.x,pt.z,.1,pt.y-.4,pt.y+2.67)
 }
 bake(scene)
 lion()
}
// HG 02:01–02:13. The forepaws touch down in the pavement, with the
// hindquarters high and swept back. Dimensions estimated from the visitors.
function lion(){
 const x=214.7,z=246.6,y=H(x,z),g=group(scene,x,y,z,1.79)
 g.userData.explorerLabel='Rex’s Roar sculpture'
 const bronze='#716f6d',ridge='#807e78',shadow='#55524d',deep='#272521'
 // Vary each elliptical cross-section along the spine, limbs and muzzle.
 // Keeping the normals continuous between rings avoids ball joints.
 function loft(parent,color,axis,rings,n=18){
   const points=[],index=[]
   rings.forEach(([x,y,z,w,h],i)=>{
     for(let j=0;j<n;j++){
       const a=tau*j/n,u=w*C(a),v=h*S(a)
       points.push(...(axis===0?[x,y+u,z+v]:axis===1?[x+v,y,z+u]:[x+u,y+v,z]))
       const k=i*n+j,l=i*n+(j+1)%n
       if(i)index.push(k-n,l-n,k, k,l-n,l)
       if(i===rings.length-1&&j>0&&j<n-1)index.push(i*n,k,l,0,j+1,j)
     }
   })
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
   geo.setIndex(index);geo.computeVertexNormals()
   add(parent,geo,color,0,0,0,1,1,1)
 }
 loft(g,bronze,0,[[-.46,4.23,0,.63,.7],[.08,4.14,0,1.18,1.06],
   [.88,4.31,0,1.42,1.23],[1.48,4.53,0,1.38,1.15],[2.19,4.7,0,1.22,1.02],
   [2.85,5.02,0,1.07,.88],[3.41,5.38,0,1.12,.89],[4.06,5.85,0,1.24,1.04],
   [4.62,6.15,0,1.17,1.03],[5.18,6.16,0,.88,.84],[5.52,6.2,0,.42,.45],[5.58,6.2,0,.14,.19]],24)
 for(const s of [-1,1]){
   const u=s<0?.28:-.23,v=s<0?.65:0
   loft(g,bronze,1,[[u-.42,.23+v,s*.61,.36,.46],[u-.13,.54+v,s*.63,.35,.36],
     [u+.04,1.02+v,s*.63,.29,.31],[u+.42,1.89+v,s*.61,.32,.4],
     [u+.83,2.48+v*.5,s*.68,.36,.42],[u+1.26,3.12,s*.7,.43,.43],
     [u+1.04,3.72,s*.74,.47,.54],[.54,4.44,s*.63,.54,.74],[.65,5.13,s*.57,.38,.43]])
   const foot=group(g,u-.47,.32+v,s*.61)
   B(foot,ridge,0,0,0,.61,.31,.46,round)
   for(let j=-1;j<=1;j++)B(foot,bronze,-.43+.064*Math.abs(j),-.073,j*.236,.265,.205,.163,round)
   const hind=group(g,0,0,0)
   hind.position.set(4.61,6.1,s*.63)
   hind.rotation.z=s*.21
   loft(hind,bronze,0,[[-.97,-.52,0,.59,.32],[-.55,-.19,0,.92,.52],
     [.01,0,0,1.03,.61],[.51,-.08,0,.93,.51],[.96,-.33,0,.66,.39],
     [1.33,-.56,0,.43,.3],[1.65,-.67,0,.38,.27],[1.99,-.61,0,.32,.23],
     [2.23,-.61,0,.28,.215],[2.49,-.86,0,.265,.234],[2.66,-1.06,0,.256,.26],
     [2.88,-1.11,0,.18,.19],[2.96,-1.08,0,.07,.08]])
   for(let j=-1;j<=1;j++)B(hind,bronze,2.76,-1.195,j*.14,.216,.14,.102)
 }
 const tail=new T.CatmullRomCurve3([[4.62,6.98,0],[5.18,7.31,0],[5.78,7.34,.11],[6.28,7,.25],[6.68,6.88,.32],[6.92,7.09,.35]].map(p=>new V(...p)))
 add(g,new T.TubeGeometry(tail,26,.09,9,false),bronze,0,0,0,1,1,1)
 B(g,shadow,6.944,7.146,.355,.104,.208,.103).rotation.z=-.47
 const head=group(g,-.26,4.67,.14,.21)
 head.rotation.order='YXZ';head.rotation.x=.31
 B(head,shadow,0,0,-.22,1.71,1.88,1.45,round)
 // The overlapping swept planes of the cast mane end in angular points.
 for(let i=0;i<24;i++){
   const a=tau*i/24,r=1+.09*S(5*a)+.041*S(3*a),lock=group(head)
   lock.rotation.z=a
   const pts=[.49,-.3,1.05, .85,.32,1.19, 1.53,.48,.63, 1.96*r,.13,-.02, 2.14*r,-.49,-1.08, 1.41,-.45,.43,
      1.09,-.07,1.34, 1.63,.15,1.04, 1.92*r,.13,.54, 1.2,0,-.99]
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   geo.setIndex([0,6,1,1,6,7,1,7,2,2,7,8,2,8,3,3,8,4,8,5,4,7,5,8,6,5,7,0,5,6,3,4,9,4,5,9,2,3,9,5,0,9])
   const facets=geo.toNonIndexed();facets.computeVertexNormals()
   add(lock,facets,i%3?bronze:ridge,0,0,0,1,1,1)
 }
 loft(head,bronze,2,[[0,.02,.1,1.25,1.4],[0,.15,.89,1.25,1.28],[0,.29,1.22,1.17,1.12],
   [0,.34,1.52,.99,.92],[0,.32,1.72,.76,.66],[0,.025,1.99,.54,.47],[0,-.07,2.23,.47,.31]],14)
 B(head,deep,0,-.56,1.72,.57,.405,.265,round)
 B(head,shadow,0,-.843,1.58,.569,.344,.6,round)
 B(head,ridge,0,-.786,1.963,.48,.21,.29,round)
 for(let s of [-1,1]){
   B(head,bronze,s*.96,1.073,.973,.32,.353,.164,round)
   B(head,deep,s*.96,1.073,1.058,.224,.235,.093,round)
   B(head,shadow,s*.477,.457,1.713,.35,.206,.149,round).rotation.z=s*.31
   B(head,deep,s*.459,.416,1.828,.214,.106,.067).rotation.z=s*.31
   B(head,ridge,s*.462,.423,1.869,.078,.08,.053)
   B(head,ridge,s*.514,.683,1.678,.515,.137,.154,round).rotation.z=s*.41
   B(head,bronze,s*.675,.061,1.448,.35,.436,.25,round).rotation.z=s*.51
   B(head,ridge,s*.279,-.18,2.023,.361,.351,.395,round)
   B(head,ridge,s*.351,-.5,2.081,.076,.167,.077,cone).rotation.z=pi
 }
 loft(head,shadow,2,[[0,.046,2.172,.485,.242],[0,.041,2.428,.336,.149],[0,-.015,2.522,.146,.085]],8)
 bake(g)
 // A single softly reflective surface ties the cast pieces together.
 const metal=g.children[g.children.length-1]
 if(!cpu){
   metal.material.dispose()
   metal.material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x8b8780,shininess:23})
 }

 // Flush concentric paving inlays and a compass around the landing paw.
 // Lift the shallow relief just above the existing sloped pedestrian path.
 const pad=group(scene,x,0,z)
 const point=(a,d,h)=>[d*C(a),H(x+d*C(a),z+d*S(a))+h,d*S(a)]
 function band(d1,d2,c,h){
   const vs=[]
   for(let i=0;i<88;i++){
     const a=i*tau/88,b=(i+1)*tau/88
     vs.push(...point(a,d1,h),...point(b,d2,h),...point(a,d2,h),
       ...point(a,d1,h),...point(b,d1,h),...point(b,d2,h))
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.computeVertexNormals()
   add(pad,geo,c,0,0,0,1,1,1)
 }
 for(const [lo,hi,c] of [[.01,.96,'#a5a4a1'],[.96,1.9,'#afaead'],[1.9,2.8,'#a9a6a3'],[2.8,2.86,'#554f4b'],[2.86,3.36,'#919598'],[3.36,3.44,'#797a7a'],[3.44,4.1,'#9d9b99'],[4.1,4.17,'#504b44'],[4.17,4.73,'#d4ad97'],[4.73,4.8,'#72655c']])band(lo,hi,c,.044)
 for(let j=0;j<16;j++){
   const a=tau*j/16
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute([...point(a-.16,.97,.059),...point(a+.16,.97,.059),...point(a,j%2?1.85:2.49,.059)],3))
   geo.computeVertexNormals();add(pad,geo,'#645f5a',0,0,0,1,1,1)
   const [u,v,w]=point(a,3.1,.054)
   B(pad,'#424242',u,v,w,.122,.014,.122,rod)
   B(pad,'#c4bdad',u,v+.011,w,.084,.012,.084,rod)
 }
 bake(pad)
}
