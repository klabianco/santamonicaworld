// Upper Africa Rocks, south of path 52. OSM way 1481687652
// © OpenStreetMap contributors, ODbL. See docs/zoo/path-kopje.md.
// Keep the five existing meerkats in the open part of the mapped habitat,
// clear of the perimeter boulders, the raised planting bed and the trees.
const MEERKAT_YARD=[[26.9,-195.61],[36.99,-195.61],[41.84,-192.86],[42.22,-190.38],
 [29.4,-190.56],[26.78,-192.06],[26.9,-195.61]]
const ZooKopje=(()=>{
 const outline=[[20.19,-197.34],[45.71,-196.78],[44.26,-186.39],[21.21,-189.92],[20.19,-197.34]]
 const curb=[[12.7,-200.96],[25.2,-201.1],[29.8,-200.52],[53.5,-200.52]]
 const front=[[19,-197.31],[23.6,-196.6],[26.1,-196.2],[37.5,-196.2],
   [38.46,-196.84],[41.46,-196.8],[42.4,-195.88],[46.3,-195.88],[50.2,-197.32]]
 let facade
 function connect(courts,polygon,d){
   // The paved viewing apron reaches the windows and bus guard. Outside
   // the apron the mapped width stays unchanged, including both forks.
   courts.push(polygon([[10.91,-200.32],...curb,[56,-200.32],[53.5,-197.32],...front.slice().reverse(),[10.91,-197.32]],'paved'))
   // The open area by the restroom wall is continuous with footway
   // 1481687649 (path 196). Stop at the mapped block 16 facade.
   courts.push(polygon([[-3.46,-200.21],[10.91,-200.32],curb[0],[12.7,-197.32],[12.97,-196.24],
     [13.25,-193.33],[14.28,-188.09],[4.02,-190.24],[-2.39,-191.6],[-3.11,-193.64]],'paved'))
   const [edge,roof]=d.blocks[16],[[u,v],[x,z],[a,b]]=edge
   const angle=Math.atan2(b-v,a-u)
   facade={x,z,roof,angle}
   // The OSM line ends exactly on the wall. Leave a standing space
   // under its eave for a visitor reaching the end of the route.
   d.paths[196][3][0]=[x+.75*S(angle),z-.75*C(angle)]
   // A trunk inferred from the older canopy survey fills the viewing
   // area. The newer ground returns and film show a sandy rise here.
   if(typeof goneTree==='function'&&!goneTree([35,-194]))GONE_TREES.push([35,-194])
 }
 function paint(a,m,draw){
   // The tour lane keeps the bus alignment and remains outside the
   // public mask. Extend its asphalt to the kerb beneath the handrail.
   const road=BUS_ROADS[0].slice(8,11),apron=[road[1],road[0],[53.5,-201.12],...curb.slice().reverse()]
   draw(a,road,'#636260',6.3)
   draw(a,apron,'#636260')
   if(m){draw(m,road,'#000',6.3);draw(m,apron,'#000')}
   draw(a,[...front.slice(1,-1),outline[2],outline[3]],'#b69972')
   draw(a,[[27,-195.8],[36.66,-195.91],[35.62,-194.56],[32.22,-193.48],[27.43,-194.8]],'#c9ad84')
   draw(a,[[27.1,-191.3],[30.31,-191.1],[34.36,-189.88],[37,-190.4],[38.1,-189.25],[28.2,-189.61]],'#957551')
 }
 function foliage(cards){
   // HG 11:05–11:40. The screening beyond the bus lane is continuous.
   // Reuse the existing leaf atlas, without consuming a shared seed.
   for(let i=0;i<34;i++){
     const x=2+1.86*i,z=-208.61-.016*x+.58*C(i*5.2),y=H(x,z),h=7.9+1.74*S(i*8.1)
     cards.push([x,y+h*.46,z,3.87,h,i%4],[x+.38,y+1.31,z+.29,3.95,3.34,i%2])
   }
   for(let i=0;i<17;i++){
     const x=20.5+1.48*i,z=-189.52+.15*(x-20.5),y=H(x,z)
     cards.push([x,y+1.48+.49*S(i),z,3.91,3.6+.73*C(i),i%4])
   }
   for(const [x,z,w,h] of [[14.84,-194.83,2.65,2.73],[16.2,-195.07,3.89,3.44],
     [16.48,-193.17,5.65,6.1],[18.38,-195.11,3.29,2.35],[22.9,-195.36,3,1.6],[39.61,-195.2,2.1,1.4],[40.71,-195.31,1.76,1.1],
     [26.81,-190.67,2.52,.91],[36.31,-190.16,1.98,.94],[42.83,-191.57,1.53,.94]]){
     cards.push([x,H(x,z)+h*.42,z,w,h,6])
   }
 }
 // HG 11:09 and 11:32. The glass is set straight into a low green
 // sill, interrupted by granite, with a planted recess at the east end.
 const glass=[[26.1,-196.2],[29.35,-196.2],[33.72,-196.2],[35.9,-196.2],[37.5,-196.2]]
 const east=front.slice(6,8)
 let installed=false
 function edge(line,kind,first){
   const window=kind==='glass',bus=kind==='bus',top=window?1.49:bus?.96:.94
   const iron=bus?'#515451':'#373a38'
   if(window)glassRun(line,line,.126,top,true,.008)
   for(let j=1;j<line.length;j++){
     const [x,z]=line[j-1],[u,v]=line[j],length=Math.hypot(u-x,v-z)
     const n=Math.ceil(length/(window?1.39:1.97))
     for(let k=0;k<n;k++){
       const a=x+(u-x)*k/n,b=z+(v-z)*k/n,c=x+(u-x)*(k+1)/n,d=z+(v-z)*(k+1)/n
       const h=H(a,b),t=H(c,d)
       const lip=window?.136:bus?.078:.188
       Q(scene,window?'#95a593':bus?'#958e85':'#998570',(a+c)/2,(h+t)/2+lip-.15,(b+d)/2,
         Math.hypot(length/n,t-h)+.01,.3,window?.23:.164).rotation.set(0,Math.atan2(b-d,c-a),Math.atan2(t-h,length/n),'YXZ')
       if(!window){
         L(scene,iron,[a,h,b],[a,h+top,b],.022)
         if(k===n-1&&j===line.length-1)L(scene,iron,[c,t,d],[c,t+top,d],.022)
         for(const l of bus?[.3,.52,.74,top]:[.47,top])
           L(scene,iron,[a,h+l,b],[c,t+l,d],l===top?.026:bus?.006:.019)
       }
       if(first)EarthMotion.wall(trailSolids,a,b,c,d,Math.min(h,t)-.27,Math.max(h,t)+top,.083)
     }
   }
 }
 // HG 12:04–12:06. The pink warning strip crosses the walk at the
 // last post of the bus guard. Project its shallow relief onto the
 // pavement without introducing a step in the visitor surface.
 function warning(){
   const [x,z]=curb[0],center=z+1.985
   const panel=new T.PlaneGeometry(.61,3.2,4,22),p=panel.attributes.position
   for(let i=0;i<p.count;i++){
     const a=x+p.getX(i),b=center-p.getY(i)
     p.setXYZ(i,a,H(a,b)+.008,b)
   }
   panel.computeVertexNormals()
   add(scene,panel,'#c46567',0,0,0,1,1,1)
   const dots=[],faces=[]
   for(let i=0;i<10;i++)for(let j=0;j<53;j++){
     const a=x+(i-4.5)*.06,b=center+(j-26)*.06,h=H(a,b)+.008,k=dots.length/3
     dots.push(a,h+.008,b)
     for(let side=0;side<6;side++){
       const angle=side*pi/3
       dots.push(a+.014*C(angle),h-.001,b+.014*S(angle))
       faces.push(k,k+1+(side+1)%6,k+1+side)
     }
   }
   const caps=new T.BufferGeometry()
   caps.setAttribute('position',new T.Float32BufferAttribute(dots,3))
   caps.setIndex(faces)
   caps.computeVertexNormals()
   add(scene,caps,'#a84948',0,0,0,1,1,1)
 }
 // Keep the small signs legible at arm's length. Reuse the shared
 // placard renderer at four times its usual pixels per metre.
 function label(x,y,z,w,h,shade,rows,angle){
   if(cpu)return
   const holder=group(scene,x,y,z,angle)
   holder.scale.setScalar(.25)
   placard(holder,0,0,0,4*w,4*h,shade,rows)
 }
 // HG 12:05.7–12:07.2. Two short privacy walls, a low tiled eave and
 // high vents. The rear of the building and the doors are out of sight.
 function restrooms(first){
   const {x,z,roof,angle}=facade,y=H(x,z),g=group(scene,x,y,z,-angle)
   const height=roof-y,trim='#736558'
   Q(g,'#93806a',2.84,.37,-.059,18.74,.89,.132)
   for(const [lo,hi,side] of [[-5.84,-3.89,-1],[4.25,7.48,1]]){
     const u=side<0?lo:hi
     Q(g,'#b49b81',(lo+hi)/2,.89,-1.31,hi-lo,2.09,.18)
     Q(g,'#b49b81',u,.89,-.66,.18,2.09,1.32)
     Q(g,'#c2ad94',(lo+hi)/2,1.963,-1.31,hi-lo+.11,.074,.23)
     if(first){
       EarthMotion.addPackOBB(trailSolids,x,z,angle,lo,hi,1.22,1.4,y-.16,y+2)
       EarthMotion.addPackOBB(trailSolids,x,z,angle,u-.09,u+.09,0,1.33,y-.16,y+2)
     }
   }
   for(const u of [-1.87,3.32]){
     Q(g,trim,u,2.43,-.052,2.43,.57,.12)
     Q(g,'#aa9b86',u,2.43,-.12,2.32,.48,.025)
     for(let i=-5;i<=5;i++)Q(g,'#ddcdad',u+i*.198,2.43,-.143,.023,.48,.022)
   }
   // Keep the existing game label. The film leaves the lettering unclear.
   Q(g,'#504d44',.63,1.99,-.087,1.53,.506,.082)
   if(first)label(x+.63*C(angle)+.137*S(angle),y+1.99,z+.63*S(angle)-.137*C(angle),
     1.49,.46,'#1f5a3c',[['Restrooms',.54,.5,'#fff']],pi-angle)
   const lip=2.96,run=2.06,rise=height-lip+.14
   Q(g,trim,2.86,lip-.07,-run,19.58,.18,.145)
   for(let j=0;j<10;j++){
     const t=(j+.5)/10
     Q(g,j%2?'#867669':'#8b7d72',2.86,lip+(1-t)*rise,-t*run,19.58,.12,Math.hypot(run,rise)*.109)
       .rotation.x=-Math.atan2(rise,run)
   }
 }
 function build(){
   const first=!installed
   installed=true
   restrooms(first)
   warning()
   edge(curb,'bus',first)
   edge(glass,'glass',first)
   edge(east,'glass',first)
   for(const line of [front.slice(0,3),front.slice(3,7),front.slice(7)])edge(line,'rail',first)
   zooBench(21.73,-200.68,0)

   const material=['#b7a18d','#aa9281','#998579','#c5ac95']
   const granite=new T.SphereGeometry(1,13,9),p=granite.attributes.position
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     const k=1+.079*S(4*x+3*z+8*y)+.035*C(13*x+4*y)
     p.setXYZ(i,x*k+y*.113,(Math.sign(y)*Math.abs(y)**.68+.056*C(7*x+5*z)),z*k)
   }
   granite.computeVertexNormals()
   const stone=(x,z,w,h,d,i)=>B(scene,material[i%4],x,H(x,z)+h*.27,z,w,.81*h,d,granite)
   for(const [x,z,w,h,d] of [[13.98,-196.11,.73,.54,.77],[15.62,-196.01,1.16,1.04,.94],
     [17.91,-195.88,1.42,1.18,.99],[25.92,-195.66,1.11,1.33,.72],[29.35,-195.83,.58,1.23,.54],
     [33.72,-195.79,.71,1.39,.61],[37.71,-195.58,.97,1.62,.81],[42.27,-195.32,.92,1.61,.87],
     [46.24,-195.1,.89,1.56,.96]]){
     stone(x,z,w,h,d,Math.floor(x))
     if(first)EarthMotion.wall(trailSolids,x-w*.65,z,x+w*.65,z,H(x,z)-.34,H(x,z)+h,d)
   }
   // Keep the sign attached to the central stone. The transparent pane
   // and the label are standalone meshes and survive a tile rebuild.
   const y=H(33.72,-196.2)
   Q(scene,'#565953',33.72,y+1.29,-196.24,.075,.68,.065)
   Q(scene,'#776f61',33.72,y+1.68,-196.28,.686,.356,.052)
   if(first)label(33.72,y+1.68,-196.312,.67,.34,'#efe9d7',[
     ['Slender-tailed Meerkat',.32,.183,'#322d24'],['Suricata suricatta',.67,.141,'#534636','italic']],pi)

   // The mapped back edge encloses a planted rise. Keep the interior
   // open so the original five actors can move and rotate sentry duty.
   for(let j=2;j<outline.length;j++){
     const [x,z]=outline[j-1],[u,v]=outline[j],n=Math.ceil(Math.hypot(u-x,v-z)/1.72)
     for(let i=0;i<n;i++){
       const t=(i+.5)/n,a=x+(u-x)*t,b=z+(v-z)*t
       if(b< -193.88)continue
       stone(a,b,1.49,1.57+.37*C(a),1.27,i)
     }
   }
   // The existing sentry motor returns a constant height within 1.1 m.
   // Give the weathered rock a level crown and a broken, sloping skirt.
   const mx=31.58,mz=-192.69,my=H(mx,mz)+.23
   const ledge=new T.CylinderGeometry(1.15,1.13,1,31,8),pos=ledge.attributes.position
   for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),z=pos.getZ(i),depth=.5-pos.getY(i)
     const k=1+(.018+.13*depth)*(S(7*x+3*z)+.69*C(12*z+16*depth))
     pos.setXYZ(i,x*k,-depth-(.002+.037*depth)*(x*x+z*z)*(1+.6*S(7*z+5*x)),z*k)
   }
   ledge.computeVertexNormals()
   B(scene,'#9a7757',mx,my,mz,1,1,1,ledge)
   // Two artificial termite mounds in the planted part of the exhibit.
   for(const [a,b] of [[34.64,-189.36],[26.15,-191.47]])for(let j=0;j<7;j++){
     const x=a+.36*S(j*2.4),z=b+.35*C(j*2.4)
     B(scene,j%2?'#b28256':'#986b47',x,H(x,z)+.27,z,.28,.78+.36*C(j),.31,granite)
   }
   const log=(a,b,r)=>L(scene,'#775033',[a[0],H(...a)+r,a[1]],[b[0],H(...b)+r,b[1]],r)
   log([26.68,-191.62],[28.78,-190.05],.151)
   log([27.43,-191.01],[27.1,-190.42],.087)
   for(const [x,z] of [[38.95,-195.72],[40.27,-195.55],[40.82,-195.67],[41.48,-194.94],[25.93,-192.73],
     [28.51,-189.92],[32.09,-189.2],[36.06,-190.03],[42.65,-191.27]]){
     for(let i=0;i<11;i++){
       const a=i*2.4,r=.24+.24*C(i*7.8)
       L(scene,i%2?'#526733':'#699052',[x,H(x,z),z],[x+r*C(a),H(x,z)+.55+.18*S(i*5.6),z+r*S(a)],.061,cone)
     }
   }
   meerkatMob([[mx,mz],[30.45,-194.8],[32.43,-195.04],[34.77,-194.96],[36.04,-194.25]],[mx,my,mz])
 }
 AREA_HOOKS.push([33,-193,build])
 return {connect,paint,foliage}
})()
