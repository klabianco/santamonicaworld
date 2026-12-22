// Public sides of the two Reptile Walk galleries. The mapped building
// shells and their wall contacts stay in grounds.js. See path-reptile.md.
const ZooReptile=(()=>{
 const steel='#393c39',oak='#996a43',sand='#bfaa8a',rail='#55574b'
 const turtleRoute=d=>d.paths[136][3].slice(4,9)
 // The old bare-earth grid follows the bank under the Turtles deck.
 // Interpolate between the two exposed ramps. See path-reptile.md for
 // the return bands, the video cuts and the limits of this estimate.
 function grade(d,heights,H,project){
   const [entry,a,b,bend,exit]=turtleRoute(d)
   const threshold=entry.map((x,i)=>x+(a[i]-x)*.517)
   project([d.paths[136][3][3],entry,threshold,a,b,bend,exit],{
     via:{1:81.22,2:80.96,3:80.95,4:80.93,5:80.91},blendIn:2,blendOut:1.1,radius:3.38
   })
   // Estimated 1% fall away from the display cases, easing into the
   // turns and the outer bank. One height-grid unit is one centimetre.
   const length=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length
   for(let x=Math.floor(b[0])-3;x<=a[0]+3;x++)for(let z=Math.floor(a[1])-3;z<=b[1]+3;z++){
     const along=(x-a[0])*dx+(z-a[1])*dz,side=(z-a[1])*dx-(x-a[0])*dz
     const f=Math.min(1,(along+1.2)/2,(length+1.2-along)/2,2.8-Math.abs(side))
     if(f>0)heights[(z+300)*1001+x+480]-=Math.round(side*f)
   }
 }
 // Timber extends under the sills and rails. Cover the old dirt verge in
 // the shader there, leaving the existing route and walk limits untouched.
 function paint(a,m,draw,d){
   const [turn,start,end,exit]=turtleRoute(d)
   const walk=[start.map((v,i)=>v+(turn[i]-v)*.41),start,end,exit]
   for(const [p,w] of [[d.paths[134][3],d.paths[134][1]],[walk,d.paths[136][1]]]){
     draw(a,p,'#816b58',w+1.56)
     if(m)draw(m,p,'#f80',w+1.05)
   }
 }
 // HG 54:18–54:20. The screened bank is beyond the north railing and
 // across the deck from the windows. Keep the open sightline to each bay.
 function foliage(cards){
   const [,a,b]=turtleRoute(data)
   const angle=Math.atan2(a[1]-b[1],b[0]-a[0])
   for(let i=0;i<15;i++){
     const u=-1.86+i*1.11,v=3.98+.28*S(i*2)
     const x=a[0]+C(angle)*u+S(angle)*v,z=a[1]-S(angle)*u+C(angle)*v
     const y=H(x,z),h=5.14+1.08*S(4*i),w=3.09+.47*C(i*1.8)
     if(ZooPaths.clear(x,z,w/2+.23,data))
       cards.push([x,y+.45*h,z,w,h,i%4],[x,y+1.17,z,2.38,2.77,i%3+5])
   }
 }
 // The glazed face is on local +Z. All heights pass through the same
 // ground sampler as movement, including the turtle ramps.
 function frame([x,z],[X,Z]){
   const angle=Math.atan2(z-Z,X-x),length=Math.hypot(X-x,Z-z)
   const point=(u,v=0)=>[x+C(angle)*u+S(angle)*v,z-S(angle)*u+C(angle)*v]
   return {angle,length,point,floor:(u,v=0)=>H(...point(u,v)),g:group(scene,x,0,z,angle)}
 }
 function windows(a,b,count,kind,roof){
   const {g,length,floor}=frame(a,b),pitch=length/count
   const foot=Math.min(floor(0),floor(length),floor(length/2))-.34
   const pool=kind===2,fern=kind===0
   Q(g,sand,length/2,(foot+roof)/2,.017,length,roof-foot,.052)
   for(let i=0;i<count;i++){
     const u=(i+.5)*pitch,y=floor(u,.25),w=pitch*.69
     const frame=group(g,u,y,0)
     Q(frame,'#484439',0,.07,.039,pitch,.67,.09)
     Q(frame,'#393632',0,1.54,.057,w+.046,2.39,.074)
     Q(frame,fern?'#243c2c':pool?'#304b39':'#735334',0,.98,.103,w,1.16,.033)
     Q(frame,'#575044',0,.376,.113,w+.076,.071,.104)
     if(pool){
       Q(frame,'#325457',0,.759,.124,w,.695,.022)
       Q(frame,'#88af97',0,1.104,.139,w,.016,.017)
     }
     if(cpu)continue
     // Narrow interpretation panels between bays. The film resolves their
     // proportions, not a present-day species list or the order of displays.
     if(i<count-1){
       Q(frame,'#eadbb8',pitch/2,1.285,.076,.224,.547,.03)
       Q(frame,fern?'#667d4b':'#795d3b',pitch/2,1.421,.096,.198,.154,.01)
       for(let k=0;k<3;k++)Q(frame,'#89826f',pitch/2,1.282-.052*k,.094,.148,.018,.01)
     }
     // Shallow inset scenery behind the glass. Keep the visitor side
     // within the recess between the shell and the path collision limit.
     const dir=i%2?1:-1
     for(let j=0;j<4;j++)
       B(frame,j%2?'#635540':'#847357',(j-1.5)*w*.206,.462,.149,w*(.134+.028*S(j+i)),.074+.04*C(i*j),.046)
     Q(frame,'#4d3b2a',0,.83,.147,w*.8,.054,.032).rotation.z=(.53+.17*S(i))*dir
     for(let j=0;j<6;j++){
       const color=pool?'#507d60':fern?'#587d49':'#958346'
       const t=(j-2.5)*.25
       B(frame,color,(.235-.32*t)*w*dir,.66-.15*t*t,.157,.036,.192+.08*C(j*i),.021).rotation.z=t*dir
     }
     Q(frame,'#8ea098',0,1.523,.169,w*.93,.013,.012)
   }
   if(!cpu)for(let y=roof-.34;y>foot;y-=.32)
     Q(g,'#85745f',length/2,y,.045,length,.009,.007)
 }
 function rafters(g,x0,x1,front,back,top){
   const wide=back-front,mid=(front+back)*.5,n=Math.ceil((x1-x0)/.88)
   Q(g,oak,(x1+x0)/2,top-.076,mid,x1-x0,.152,wide)
   for(let i=0;i<=n;i++)
     Q(g,steel,x0+(x1-x0)*i/n,top-.234,mid,.108,.178,wide+.038)
   for(const v of [front,back])Q(g,steel,(x1+x0)/2,top-.182,v,x1-x0,.35,.124)
 }
 function amphibians(){
   // Both wall strips follow the cut-out in block 90, including the
   // offset in the corridor. Leave the rounded shoulders unobstructed.
   const [right,left]=data.openings.find(([id])=>id===90)[1]
   const top=87.15,p=data.paths[134][3]
   const {g,floor}=frame(p[3],p[2])
   windows(left[2],left[4],4,0,top)
   windows(left.at(-3),left.at(-2),6,0,top)
   windows(right[0],right[2],5,1,top)
   windows(right[17],right[18],2,1,top)
   for(const [side,from] of [[right,2],[left,4]]){
     for(let i=from;i<from+15;i++){
       const {g,length,floor}=frame(side[i],side[i+1])
       const y=floor(0)
       Q(g,sand,length/2,(y+top)/2,.012,length+.016,top-y,.053)
       Q(g,'#484439',length/2,y+.05,.036,length+.018,.653,.085)
     }
   }
   rafters(g,-.41,13.78,-2.23,3.46,top)
   // Close the space between the lower beams and the generic outer roof.
   const [outline,roof]=data.blocks[90]
   const cap=Math.max(roof,...outline.map(p=>H(...p)+3.7))
   Q(g,'#5c5144',6.79,(cap+top)/2,.53,13.72,cap-top+.019,5.19)
   // Entrance lettering seen from the sloped bridge, HG at 52:07.
   Q(g,'#3a312b',-.43,top-.243,.04,.166,.721,5.34)
   for(const side of [-1,1]){
     const z=side*1.892,y=floor(-.25,z)
     Q(g,steel,-.22,(top+y)*.5-.05,z,.186,top-y+.08,.145)
   }
   placard(g,-.52,top-.314,-1.386,2.34,.456,null,[['AMPHIBIANS',.5,.69,'#ffefdf']],-pi/2)
   placard(g,-.52,top-.242,1.29,2.62,.636,null,[
     ['CALIFORNIA',.247,.445,'#ffefdf'],['NATIVE SPECIES',.762,.44,'#ffefdf']],-pi/2)
 }
 let fixed=false
 // Both exposed concrete slopes have two lines of painted steel at
 // hand height (Zoo Tours 7:46–7:51, 8:19–8:24). Fit the short returns
 // to the existing walls, with the turn and the bench side left open.
 function handrail({g,point,floor},line){
   for(let i=0;i<line.length;i++){
     const [x,z]=line[i],y=floor(x,z)
     Q(g,steel,x,y+.463,z,.066,1.117,.066)
     if(!i)continue
     const [a,b]=line[i-1],h=floor(a,b)
     for(const level of [.76,1.014])L(g,steel,[a,h+level,b],[x,y+level,z],.062)
     if(!fixed)EarthMotion.wall(trailSolids,...point(a,b),...point(x,z),Math.min(y,h)-.13,Math.max(y,h)+1.04,.033)
   }
 }
 function turtles(){
   const [a,b]=data.blocks[91][0].slice(1,3)
   const [entry,start,end,bend,exit]=turtleRoute(data),top=84.01
   const {g,angle,point,floor}=frame(start,end)
   windows(b,a,6,2,top)
   rafters(g,-2.84,14.55,-3.11,1.89,top)
   const east=frame(entry,start),west=frame(bend,exit)
   handrail(east,[[-.32,-1.455],[1.32,-1.455],[2.84,-1.455],[4.39,-1.455]])
   handrail(east,[[1.15,1.475],[2.58,1.475],[3.57,1.68],[3.87,2.12]])
   for(const side of [-1,1]){
     const posts=Array.from({length:7},(_,i)=>[.54+i*1.59,side*1.469])
     if(side>0)posts.unshift([-2.7,.312],[-1.17,1.289])
     handrail(west,posts)
   }
   // Zoo Tours 7:47.78. The title is on the face to the left of the
   // entrance, over the short vertical boards, clear of the canopy.
   const [corner,post]=data.blocks[91][0].slice(3,5)
   const face=frame(post,corner)
   Q(face.g,sand,face.length/2,82.84,.018,face.length,4.2,.046)
   for(let j=0;j<13;j++){
     const h=2.04+.06*S(4*j)
     Q(face.g,'#ac926c',.672+j*.131,80.72+h/2,.081,.124,h,.063)
   }
   Q(face.g,'#56544a',1.45,82.96,.14,1.76,.08,.235)
   placard(face.g,1.804,84.39,.055,1.40,.352,'#463529',[['TURTLES',.5,.76,'#ffefdf']],0)
   // Open slats and uprights over the planted bank. The entrance turns
   // in front of a short pale fence.
   const railZ=1.81,x0=-2.73,x1=14.43
   const guard=[[x0,-3.04],[x0,railZ],[x1,railZ],[x1,.12]]
   for(let i=1;i<guard.length;i++){
     const [u,v]=guard[i-1],[U,V]=guard[i]
     const dist=Math.hypot(U-u,V-v),count=Math.ceil(dist/2.54)
     if(!fixed)EarthMotion.wall(trailSolids,...point(u,v),...point(U,V),77,top,.065)
     for(let j=0;j<=count;j++){
       const x=u+(U-u)*j/count,z=v+(V-v)*j/count,h=floor(x,z)-.28
       Q(g,steel,x,(h+top)/2,z,.125,top-h,.125)
       if(!j)continue
       const k=x-(U-u)/count,l=z-(V-v)/count
       if(i===1){
         const y=floor(x,(z+l)/2)
         Q(g,'#b09a7b',x,y+.72,(z+l)/2,.109,2.48,dist/count)
       }else{
         for(let line=0;line<7;line++){
           const y=.124+line*.16
           L(g,rail,[k,floor(k,l)+y,l],[x,floor(x,z)+y,z],line===6?.111:.074,box)
         }
       }
     }
   }
   // White bench facing the turtle windows, HG 54:19. The walking lane
   // is unaltered. Register contacts and the fixed seat once per visit.
   const u=6.33,v=1.45,y=floor(u,v-.17)
   const seat=group(g,u,y,v)
   Q(seat,'#dbddd5',0,.442,0,1.794,.068,.436)
   for(const side of [-.66,.66]){
     const low=floor(u+side,v)-y-.128
     Q(seat,steel,side,(low+.39)*.5,0,.071,.45-low,.276)
   }
   if(!fixed){
     const [x,z]=point(u,v)
     EarthMotion.addPackOBB(trailSolids,x,z,-angle,-.9,.9,-.222,.222,y-.25,y+.49)
     globalThis.ZooHands?.bench?.(x,z,angle+pi,y)
     fixed=true
   }
 }
 AREA_HOOKS.push([67,414,amphibians],[32,430,turtles])
 return {paint,foliage,grade}
})()
