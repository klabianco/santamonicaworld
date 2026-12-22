// Open garden gates on Front Street. The restaurant called Lagoon
// Terrace is a separate place. See docs/zoo/path-gates.md.
const ZooGates=(()=>{
 const gates=[
   {id:24,x:134.40,z:173.32,a:Math.atan2(-.9326,.3609),pond:1,across:.031,out:.372,post:1.278},
   {id:41,x:134.20,z:203.30,a:Math.atan2(-.952,.306),pond:-1,across:0,out:0,post:1.227}
 ]
 const timber='#50402d',edge='#372a20',wood='#b7a47b',bronze='#4c4537'
 // The two planes are pitched along the walk. The ridge is across it.
 function roof(g){
   const rise=.487,run=1.04,factor=Math.hypot(1,rise)
   for(const s of [-1,1]){
     const wing=group(g,0,2.65,0)
     wing.rotation.x=s*Math.atan(rise)
     const span=run*factor
     Q(wing,'#755940',0,-.044,s*span*.5,3.54,.085,span)
     for(let i=-5;i<=5;i++)Q(wing,timber,.317*i,-.105,s*span*.47,.075,.074,span*.928)
     // Narrow shingle courses with staggered joins.
     for(let j=0;j<6;j++){
       const z=s*span*(j+.5)/6
       Q(wing,j%2?'#655949':'#5e5041',0,.002,z,3.58,.052,span/6-.004)
       Q(wing,'#352c26',0,-.002,z+s*span/12,3.59,.043,.015)
       if(!cpu)for(let k=-4;k<=3;k++)
         Q(wing,edge,(k+.64*(j%2))*.39,.029,z,.009,.007,span/6)
     }
     for(const x of [-1.775,1.775])Q(wing,timber,x,-.043,s*span*.5,.076,.132,span+.03)
   }
   Q(g,'#4e3e32',0,2.671,0,3.662,.092,.163)
   Q(g,timber,0,2.275,0,2.79,.193,.205)
 }
 function door(g,x,base,angle){
   const side=Math.sign(x),h=1.767
   Q(g,timber,x,1.06,0,.177,2.68,.196)
   Q(g,edge,x,2.204,0,.164,.131,1.16)
   Q(g,bronze,x,base+.058,0,.199,.242,.215)
   // Leaves folded back toward the garden. The top grille is open.
   const leaf=group(g,x,base+.057,-.105,angle)
   for(const z of [-.052,-1.06])Q(leaf,wood,0,h/2,z,.077,h,.104)
   for(const y of [.054,1.254,h-.053])Q(leaf,wood,0,y,-.555,.075,.105,1.026)
   for(let i=0;i<7;i++){
     Q(leaf,i%2?'#a79570':'#ae9c76',0,.646,-.169-i*.128,.044,1.103,.125)
     if(i%2===0)Q(leaf,bronze,0,1.48,-.169-i*.128,.036,.364,.033)
   }
   for(const y of [.231,1.233])Q(leaf,bronze,-side*.041,y,-.057,.024,.155,.074)
 }
 function bamboo(g,side,base){
   const strip=group(g,0,base,0)
   // A short retaining course at the pond-side jamb. The rest of the
   // planting, lights and retaining edge belong to the adjacent path.
   for(let k=0;k<3;k++)for(let j=0;j<2;j++)
     Q(strip,['#716653','#938571','#867962'][(k+j)%3],(1.48+j*.321)*side,k*.119-.049,.049,.316,.114,.251)
   Q(strip,'#b9ab90',1.639*side,.272,.051,.674,.073,.294)
   const greens=['#557634','#64873e','#808f3b','#3e5729']
   // Keep stalks outside the shingles, which reach 1.81 m from center.
   const blade=new T.OctahedronGeometry(1)
   for(let i=0;i<18;i++){
     const x=side*(1.881+.056*S(i*2.61)),z=-.353+.228*C(4*i)
     const d=side*(1.893+.039*S(12*i)),h=2.63+1.59*(.5+.5*C(2.713*i))
     L(strip,['#ae8134','#ac9743','#806f35'][i%3],[x,-.18,z],[d,h,z-.06],.017+.003*(i%3))
     if(cpu)continue
     for(let k=1;k<=6;k++){
       const t=k*.16,u=x+(d-x)*t,v=z-.06*t
       B(strip,'#685a2b',u,t*h,v,.024,.024,.024,rod)
       if(k>2&&t*h<2.45)continue
       for(const s of [-1,1])for(let j=0;j<3;j++){
         const turn=.873*i+.62*j+2.261*k,r=.169+.061*S(i+k+j)
         B(strip,greens[(i+k+j+s+2)%4],u+s*r*S(turn),t*h+.042,v+s*r*C(turn),.048,r+.109,.023,blade)
           .rotation.set(s*(1.28+.25*S(i+k)),turn,.14*C(i+j),'YXZ')
       }
     }
   }
 }
 function dedication(g,base){
   // The filmed stone stands left of the gate. Only the place name
   // is unambiguous in the 2024 footage.
   const stone=group(g,-2.51,base,.03,.16)
   B(stone,'#817363',0,.379,0,.766,.727,.504,new T.IcosahedronGeometry(1,1)).rotation.z=-.17
   const panel=group(stone,0,.648,.456)
   panel.rotation.x=-.166
   Q(panel,'#c6b8a4',0,0,0,.727,.408,.041)
   Q(panel,'#583c32',0,0,.019,.694,.374,.019)
   placard(panel,0,0,.035,.654,.219,null,[['TERRACE LAGOON',.51,.347,'#f1ddbc']])
 }
 function build(gate){
   const {x,z,a,pond,id,across,out,post}=gate,y=H(x,z)
   const canopy=group(scene,x,y,z,a),g=group(canopy,across,0,out)
   const point=(u,v)=>[x+C(a)*(u+across)+S(a)*(v+out),z-S(a)*(u+across)+C(a)*(v+out)]
   const height=(u,v)=>H(...point(u,v))-y
   const contact=(left,right,back,front,top)=>{
     // EarthMotion's local second axis points opposite Three's +Z.
     if(!gate.fixed)EarthMotion.addPackOBB(trailSolids,...point(0,0),-a,left,right,-front,-back,y-.29,y+top)
   }
   roof(canopy)
   for(const s of [-1,1]){
     // The north walk turns under the eave. Its pond-side leaf follows
     // the turn. Use the actual hinge and leaf tip for the contact too.
     const mid=s*post,angle=id===24&&s>0?-.395:0
     const tip=[mid-1.112*S(angle),-.105-1.112*C(angle)]
     const base=Math.max(height(mid,0),height(...tip))
     door(g,mid,base,angle)
     contact(mid-.093,mid+.093,-.105,.104,2.45)
     if(!gate.fixed)EarthMotion.wall(trailSolids,...point(mid,-.105),...point(...tip),y-.13,y+base+1.824,.041)
   }
   bamboo(g,pond,height(1.637*pond,-.21))
   contact(pond*1.638-.339,pond*1.638+.339,-.096,.196,.31)
   contact(pond*1.88-.083,pond*1.88+.083,-.63,-.102,2.42)
   // Only the southern street-facing title is legible in the footage.
   if(id===41){
     Q(g,'#8c4731',0,2.10,.134,2.214,.168,.053)
     placard(g,0,2.10,.162,2.167,.146,'#2f2d25',[
       ['Welcome to the Terrace Lagoon',.515,.695,'#f1deb3','normal']
     ])
     dedication(g,height(-2.51,.03))
     contact(-3.22,-1.92,-.425,.574,1.11)
   }
   gate.fixed=true
 }
 for(const gate of gates)AREA_HOOKS.push([gate.x,gate.z,()=>build(gate)])
 return {gates}
})()
