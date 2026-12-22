// Details on the public route to Outback, HG Virtual Tour 03:40–06:46.
// See docs/zoo/path-verges.md for estimated offsets, finishes and heights.
const ZooPathVerges=(()=>{
 // Upper Center Street, OSM way 5945212 © OpenStreetMap contributors, ODbL.
 // Its first node is shared with the customer way. No public path is added.
 const upper={width:5.2,p:[[148.73,-4.18],[144.2,5.1],[142.53,21],[143.13,39.67],[142.83,66.02],
   [131.08,93.68],[128.28,98.91],[108.5,117.84],[101.13,125.54],[86.46,140.88],
   [52.65,178.52],[39.8,180.11],[9.23,184.12],[-18.12,188.92],[-65.73,196.75],[-72.28,198.09]]}
 // Shorten the understory below the visible ironwork. Keep the same
 // procedural seed by trimming after the existing beds are populated.
 function trim(cards,start){
   if(typeof ZooReptile!=='undefined')ZooReptile.foliage(cards)
   if(typeof ZooHippo!=='undefined')ZooHippo.foliage(cards)
   if(typeof ZooLagoon!=='undefined')ZooLagoon.foliage?.(cards)
   for(let i=cards.length-1;i>=start;i--){
     const [x,y,z,w,h]=cards[i]
     if(x>171&&x<180&&z>75&&z<98&&y-h/2<H(x,z)+1){
       const height=Math.min(h,1.08+.34*S(3*x+5*z))
       cards[i][1]=H(x,z)+.42*height
       cards[i][3]=w*height/h
       cards[i][4]=height
       continue
     }
     if(x<138||x>153||z< -4||z>66||y-h/2>H(x,z)+3)continue
     for(let j=1;j<=4;j++){
       const [a,b]=upper.p[j-1],[c,d]=upper.p[j],dx=c-a,dz=d-b
       const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
       if(Math.hypot(x-a-t*dx,z-b-t*dz)<upper.width/2+w*.28){cards.splice(i,1);break}
     }
   }
   // The view under the low crowns at 6, opposite the aviary and at
   // the service fork is shaded. Keep these on existing tall trunks.
   for(const [x,z,h] of data.trees){
     if(h<12||!((x>=159&&x<=160&&z>=121&&z<=126)||(x>=170&&x<=175&&z>=96&&z<=102)||
       (x>=149&&x<=153&&z>=7&&z<=13)))continue
     cards.push([x-1.44,H(x,z)+Math.max(5.86,.36*h),z-.4,7.98,5.15,Math.floor(h)%4])
   }
   // Plant both sides of the first stretch of the driveway. Leave a
   // clear line to the hydrant in front of the small bed at marker 8.
   const [[x,z],[u,v]]=upper.p,l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l
   for(let i=0;i<13;i++){
     for(const bank of [-1,1]){
       const t=bank<0?4.7+.48*i:2.56+.36*i
       const w=bank<0?2.51+.45*C(i):.78+.08*S(i),out=bank*(upper.width/2+.15+w/2)
       const a=x+dx*t-dz*out,b=z+dz*t+dx*out,h=bank<0?2.37+.84*S(i):1.03+.18*S(i)
       if(ZooPaths.clear(a,b,w/2,data))cards.push([a,H(a,b)+.46*h,b,w,h,i%4])
     }
   }
 }
 // Only the apron changes finish. Keep the edge of the asphalt legible
 // next to the warmer paving under the tables (HG 06:43–06:46).
 function paint(a,m,draw,d){
   const shoulder=[...d.sydneyCourt.slice(0,4),[134.89,-7.12],[128.96,-13.1],[124,-17.2]]
   draw(a,shoulder,'#958f89')
   if(m)draw(m,shoulder,'#f00')
   if(typeof ZooReptile!=='undefined')ZooReptile.paint(a,m,draw,d)
   if(typeof ZooHippo!=='undefined')ZooHippo.paint(a,m,draw,d)
   if(typeof ZooLagoon!=='undefined')ZooLagoon.paint?.(a,m,draw,d)
 }
 // Low stacked masonry around the boarding shelter and the slope at 6.
 // The caller already clips both shoulders at the mouth of path 156.
 function edge(i,side,x,h,z,u,k,v,j,n){
   const wall=i>=19&&(i<=20||i===21&&side>0)
   const handrail=side<0&&i>=24&&i<28
   if(!wall&&!handrail)return false
   const l=Math.hypot(u-x,v-z),a=side*(z-v)/l,b=side*(u-x)/l
   const X=(x+u)/2,Z=(z+v)/2,Y=(h+k)/2
   if(wall){
     const yaw=Math.atan2(z-v,u-x),grade=Math.atan2(k-h,l),length=Math.hypot(l,k-h)
     function strip(color,y,height,width,out,at=.5,len=length+.014){
       Q(scene,color,x+(u-x)*at+a*out,h+(k-h)*at+y,z+(v-z)*at+b*out,len,height,width)
        .rotation.set(0,yaw,grade,'YXZ')
     }
     strip('#51493c',.071,.542,.182,.05)
     strip('#b6afa2',.376,.064,.235,.044)
     // Three courses with a half-block stagger and recessed mortar.
     const blocks=['#756958','#807564','#756d60','#908370']
     for(let row=0;row<3;row++){
       const split=row===1?2:1
       for(let t=0;t<split;t++)
         strip(blocks[(j+2*row+t)%4],.052+.116*row,.107,.201,.046,(t+.5)/split,length/split-.009)
     }
     if(side>0){
       strip('#51412e',.11,.43,.8,.55)
       const f=1.43+.14*S(j*3),w=2.45+.22*C(j*5)
       const px=X+a*f,pz=Z+b*f
       if(j%2===0&&ZooPaths.clear(px,pz,w/2,data)){
         patches.push([px,Math.max(H(px,pz),Y+.32)+.82,pz,w,2.05,6+(j%4===0?1:0)])
         if(j%4===0)patches.push([px,Y+1.68,pz,w*1.06,2.58,4+(i%2)])
       }
     }
   }else{
     // Polished top rail on dark brackets curving out of a narrow bed.
     // HG 04:42, 04:46 and 05:40. No blocky stones under this run.
     const post=(x,y,z)=>{
       const p=(d,h)=>[x+a*d,y+h,z+b*d]
       const pts=[p(.32,-.25),p(.32,.61),p(.26,.77),p(.14,.867),p(0,.91)]
       for(let k=1;k<pts.length;k++)L(scene,'#343934',pts[k-1],pts[k],.035)
     }
     L(scene,'#a6a9a4',[x,h+.91,z],[u,k+.91,v],.038)
     if(j%3===0&&j<n-1)post(x,h,z)
     if(j===n-1)post(u,k,v)
     const px=X+a*.63,pz=Z+b*.63
     if(j%2===0&&ZooPaths.clear(px,pz,.5,data))patches.push([px,H(px,pz)+.26,pz,1.02,.77+.21*S(j),6+(i%2)])
   }
   return true
 }
 // The tall iron fence is behind the planting opposite the aviary.
 // Follow the filmed stretch only, in the gap between paths 21 and 90.
 function fence(){
   const points=[[174.8,97.4],[177.6,85.7],[178.8,73.7]],iron='#303a35'
   for(let i=1;i<points.length;i++){
     const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z
     const n=Math.ceil(Math.hypot(dx,dz)/2.1)
     for(let j=0;j<=n*12;j++){
       const a=x+dx*j/(n*12),b=z+dz*j/(n*12),y=H(a,b),post=j%12===0
       if(!j&&i>1)continue
       const size=post?.085:.032
       Q(scene,iron,a,y+1.21,b,size,post?2.91:2.72,size)
       if(!post||!j)continue
       const c=a-dx/n,d=b-dz/n,h=H(c,d)
       for(const lift of [.32,1.68,2.41])L(scene,iron,[c,h+lift,d],[a,y+lift,b],.03)
     }
   }
 }
 // Drape a flat marking over the sampled ground. Shared baked geometry
 // keeps small lettering legible without a texture or an extra draw call.
 function stamp(g,color,x,z,dx=0,dz=-1,lift=.009){
   const p=g.attributes.position
   for(let i=0;i<p.count;i++){
     const a=p.getX(i),b=p.getY(i),X=x-dz*a+dx*b,Z=z+dx*a+dz*b
     p.setXYZ(i,X,H(X,Z)+lift,Z)
   }
   g.computeVertexNormals()
   add(scene,g,color,0,0,0,1,1,1)
 }
 function cover(x,z,r){
   stamp(new T.RingGeometry(r*.84,r,28),'#413d37',x,z,0,-1,.013)
   stamp(new T.CircleGeometry(r*.84,28),'#625f59',x,z,0,-1,.013)
   for(const a of [-1,1])stamp(new T.CircleGeometry(.068*r,8),'#272626',x+a*.65*r,z,0,-1,.017)
 }
 function junction(){
   // The first line is visible at 06:37.7. The more distant words
   // cannot be resolved reliably in the available footage.
   const [[x,z],[u,v]]=upper.p,l=Math.hypot(x-u,z-v),dx=(u-x)/l,dz=(v-z)/l
   const ink='#d9d8c8',label='DO NOT ENTER'
   // The entrance font includes a round lowercase o. Stretch it to cap height.
   const glyphs=Array.from(label,ch=>lettering[ch==='O'?'o':ch])
   const width=glyphs.reduce((sum,[advance])=>sum+advance,0)
   let offset=-width/2
   for(const [advance,loops] of glyphs){
     const shapes=[]
     for(const loop of loops){
       const pts=loop.map(([a,b])=>new T.Vector2((offset+a)*4.14/width,b*.97/(loops===lettering.o[1]?538:700)))
       if(T.ShapeUtils.isClockWise(pts))shapes.push(new T.Shape(pts))
       else shapes[0].holes.push(new T.Path(pts))
     }
     if(shapes.length)stamp(new T.ShapeGeometry(shapes),ink,x+3.49*dx,z+3.49*dz,dx,dz)
     offset+=advance
   }
   stamp(new T.PlaneGeometry(4.68,.17,16),ink,x+3.21*dx,z+3.21*dz,dx,dz)
   // Pink square repair and inset lid on the walking side of the junction.
   stamp(new T.PlaneGeometry(1.57,1.57,4,4),'#bd8e74',135.82,-16.57,-.909,-.417,.007)
   cover(135.82,-16.57,.191)
 }
 return {upper,edge,fence,paint,junction,cover,trim}
})()
