// The raised Rondavel walk runs beside the lower garden lane. Only the
// turning bay at the top and the separate restroom approach are modeled.
// Footways 1481425056 / 1481425054 and adjacent area 1481425055.
// © OpenStreetMap contributors, ODbL. See docs/zoo/path-rondavel.md.
const ZooRondavel=(()=>{
 const top=89.33,turn=89.20,width=2.46
 const bay=[[145.58,203.13],[148.41,203.50],[149.74,208.48],[146.13,209.42],[145.06,205.64]]
 function connect(data,courts,polygon){
   const ramp=data.paths[153]
   ramp[1]=width
   ramp[2]=true
   // Keep both junctions. Straighten the raised span over the planting
   // strip and meet the upper landing.
   ramp[3][2]=[140.05,205.42]
   ramp[3][3]=[144.83,204.48]
   courts.push(polygon(bay,'concrete'))
 }
 function profile(p){return {id:153,y:[H(...p[0]),87.96,88.68,turn,top]}}
 function grade(){
   // Ground returns on the garden side pass *under* the supports.
   // Leave the lower path 41 and the two Front Street joins untouched.
   for(let x=131;x<=150;x++)for(let z=202;z<=210;z++){
     const i=(z+300)*1001+x+480
     const side=z-206.69+.1964*(x-133.59)
     if(x>=145&&side>=-2.2){
       heights[i]=Math.round(((x===145?turn:top)-.01)*100)
     }else if(side>=-2.1&&side<=2.1){
       const under=x<134?87.81+.033*(x-129.35):87.86+.039*(x-134)
       heights[i]=Math.min(heights[i],Math.round(100*under))
     }
   }
   // Returns beneath the court are distinct from its upper face. The
   // walk stops on the lower side of the threshold, west of the rooms.
   const lower=[87.72,87.69,87.62,87.51,87.35,87.18,87.03,86.87,86.74,86.74]
   for(const [n,h] of lower.entries())for(let z=215;z<=219;z++){
     const i=(z+300)*1001+n+129+480
     heights[i]=Math.round(h*100)
   }
 }
 function bridge(list,face,edges){
   const r=width/2,iron='#404744',timber='#775841',trim='#a49a85'
   function rail([x,h,z],[u,k,v],piers){
     const n=Math.ceil(Math.hypot(u-x,v-z)/1.9)
     const at=(t,dh)=>[x+t*(u-x),h+t*(k-h)+dh,z+t*(v-z)]
     EarthMotion.wall(trailSolids,x,z,u,v,Math.min(h,k)-.18,Math.max(h,k)+1.05,.042)
     L(scene,'#969c94',at(0,1.02),at(1,1.02),.034)
     for(let j=1;j<=6;j++)L(scene,'#626c65',at(0,j*.143),at(1,j*.143),.009,box)
     for(let i=0;i<=n;i++){
       const t=i/n
       L(scene,iron,at(t,-.025),at(t,1.02),.064,box)
       if(piers&&i<n){
         const [a,b,c]=at(t,-.12),base=H(a,c)
         if(b>base)L(scene,timber,[a,base-.1,c],[a,b,c],.17,box)
       }
     }
   }
   for(const {x,z,a,b,y0,y1,index:i} of list){
     function at(t,w,h=0){
       const [dx,dz]=edges[i],[ex,ez]=edges[i+1]
       return [x+a*t+w*(dx+(ex-dx)*t),y0+(y1-y0)*t+h,z+b*t+w*(dz+(ez-dz)*t)]
     }
     face.quad('#c1b8a9',at(0,-r),at(1,-r),at(1,r),at(0,r))
     face.quad(timber,at(0,r,-.21),at(1,r,-.21),at(1,-r,-.21),at(0,-r,-.21))
     for(const w of [-r,r]){
       face.quad(trim,at(0,w),at(0,w,-.21),at(1,w,-.21),at(1,w))
       if(!i||i===list.length-1&&w<0)continue
       rail(at(0,w*.96),at(1,w*.96),true)
       L(scene,timber,at(0,w*.86,-.26),at(1,w*.86,-.26),.154,box)
     }
   }
   face.finish()
   // Leave the inside of the turn open and guard the outside of the
   // upper landing. The two rail ends meet the sloping deck.
   for(let i=1;i<bay.length;i++){
     const [x,z]=bay[i-1],[u,v]=bay[i]
     rail([x,top,z],[u,i===bay.length-1?turn:top,v],false)
   }
   threshold()
 }
 // A shallow sheltered threshold and a slatted privacy screen. Its
 // dimensions and finishes are estimates. No public interior link.
 function threshold(){
   const trim='#a7997d',dark='#3d3932',wood='#735339',green='#254d3f'
   Q(scene,trim,137.43,89.22,216.5,3.65,.22,3.72)
   Q(scene,wood,135.58,89.22,216.5,.10,.25,3.94)
   Q(scene,dark,137.23,87.94,216.5,.17,2.52,3.62)
   for(let i=-7;i<=7;i++)Q(scene,i%2?wood:'#896549',137.10,87.90,216.5+i*.139,.093,2.37,.101)
   Q(scene,green,137.04,88.40,216.50,.058,.35,1.26)
   placard(scene,137.006,88.40,216.50,1.23,.33,green,[['Restrooms',.53,.51,'#fff']],-pi/2)
   EarthMotion.wall(trailSolids,137.10,214.70,137.10,218.30,86.50,89.33,.072)
   for(const z of [214.75,218.25]){
     Q(scene,trim,136.52,87.95,z,1.83,2.55,.17)
     Q(scene,wood,135.66,87.95,z,.185,2.51,.21)
     EarthMotion.wall(trailSolids,135.59,z,137.50,z,86.50,89.33,.10)
   }
   // Retain the high garden bank beside the lower public pavement.
   for(let i=0;i<3;i++){
     const x=132.77+i*1.14,h=88.13+i*.55
     Q(scene,trim,x,(86.80+h)/2,214.73,1.14,h-86.80,.33)
     Q(scene,wood,x,h,214.73,1.14,.09,.37)
   }
 }
 function foliage(cards){
   for(let i=cards.length;i--;){
     const [x,y,z,w,h]=cards[i]
     if(x<130||x>154||z<200||z>214||y-h/2>top+2.45)continue
     const side=z-206.69+.1964*(x-133.59)
     if(x<146&&Math.abs(side)<1.10+w*.38||Math.hypot(x-147.19,z-206.35)<3.29+w*.38)cards.splice(i,1)
   }
   // A narrow planted strip between the garden walk and the supports.
   // Keep the open gap under the ramp visible between the ferns.
   for(const [x,z,w,h] of [
     [136.24,204.62,.68,.58],[136.97,204.26,.76,.60],[137.69,204.06,.78,.44],
     [138.42,203.71,1.03,.77],[139.07,203.64,.84,.49],[140.68,203.1,1.22,.78],
     [141.78,202.92,1.51,1.16],[142.71,202.53,1.15,.61],[143.6,202.21,1.38,.89],
     [144.67,201.93,1.67,1.64],[145.45,202.67,1.16,1.44],[146.26,201.86,1.21,1.52],
     [143.84,207.33,1.77,1.49],[140.8,208,1.67,1.71],[135.22,208.38,1.33,1.39],
     [133.92,208.51,.98,1.03],[134.46,208.62,1.17,.96],[136.87,208.24,1.47,1.34],
     [130.32,214.24,1.26,.71],[131.72,213.99,1.79,1.11],[132.8,214.06,1.32,1.39],
     [134.11,213.98,1.37,1.73],[135.19,213.98,1.26,1.85],[136.31,213.91,1.4,1.52],
     [136.65,219.12,1.62,1.99],[135.16,219.23,1.22,1.38],[132.42,219.01,1.36,.88]
   ]){
     const y=H(x,z)
     cards.push([x,y+h*.41,z,w,h,5],[x+.06,y+h*.29,z-.06,w*.92,h*.79,6])
   }
 }
 return {connect,profile,grade,bridge,foliage}
})()
