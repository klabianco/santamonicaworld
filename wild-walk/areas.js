// Areas rebuilt one at a time from photos and OpenStreetMap (see tools/zoo/notes.md).

// Koala Center, Conrad Prebys Australian Outback (opened May 2013): a Queenslander-style house (KPBS, the Zoo)
// with a deep veranda along its two west faces, where OpenStreetMap's footway runs through the building, and koala
// yards outside the veranda rail with forked perches about 12 ft up. Guesses: the roof shape and colors, the
// weatherboard and trim colors, where the yards are, the perch spots, glass on the rail, the number of koalas.
function koalaCenter([p,ridge]){
 const N=p[0],E=p[3],S=p[5],Wc=p[7],cx=(N[0]+E[0]+S[0]+Wc[0])/4,cz=(N[1]+E[1]+S[1]+Wc[1])/4
 const corners=[N,E,S,Wc],low=Math.min(...corners.map(c=>H(...c)),H(cx,cz)),eave=ridge-2.9
 const roof='#7f8f86',roofDark='#5f6d66',board='#efe7cf',trimG='#2f5a3e',post='#f6f3ea',lattice='#e9e2cc'
 const at=(c,f)=>[cx+(c[0]-cx)*f,cz+(c[1]-cz)*f]
 // the roof: a hip (pyramid) of corrugated iron with a short flat-topped lantern, ridges and a gutter line
 const r=Math.max(...corners.map(c=>Math.hypot(c[0]-cx,c[1]-cz)))*1.04,g=group(scene,cx,0,cz,Math.atan2(N[0]-cx,N[1]-cz))
 add(g,new T.ConeGeometry(r,ridge-eave,4,1,false),roof,0,(ridge+eave)/2,0,1,1,1)
 add(g,new T.CylinderGeometry(r*.06,r*.06,.9,4),roofDark,0,ridge+.2,0,1,1,1)
 for(let k=0;k<4;k++){const a=k*Math.PI/2;L(g,roofDark,[Math.sin(a)*r,eave,Math.cos(a)*r],[0,ridge,0],.13)}
 for(let k=0;k<4;k++){const a=k*Math.PI/2,b=a+Math.PI/2;L(g,trimG,[Math.sin(a)*r,eave-.08,Math.cos(a)*r],[Math.sin(b)*r,eave-.08,Math.cos(b)*r],.16)}
 // the house: weatherboard walls with dark green trim and tall sash windows, set back behind the veranda
 const inner=corners.map(c=>at(c,.6))
 for(let k=0;k<4;k++){
   const [x,z]=inner[k],[u,v]=inner[(k+1)%4],len=Math.hypot(u-x,v-z),ang=Math.atan2(u-x,v-z)-Math.PI/2,mx=(x+u)/2,mz=(z+v)/2
   const w=group(scene,mx,0,mz,ang)
   for(let y=low-.5;y<eave-.2;y+=.32)Q(w,y%0.64<.32?board:'#e5dcc1',0,y+.16,0,len,.3,.25)
   Q(w,trimG,0,eave-.35,0,len+.3,.3,.32)
   for(let s=-1;s<=1;s+=.5){const wx=s*len*.36;Q(w,trimG,wx,low+2.6,.14,1.3,2.3,.08);Q(w,'#2e3d3a',wx,low+2.6,.18,1.04,2.02,.04);Q(w,trimG,wx,low+2.6,.2,1.04,.07,.05)}
   EarthMotion.wall(trailSolids,x,z,u,v,low-1,eave)
 }
 // the veranda: white posts with brackets, a lattice valance and a rail with glass on the two west faces
 for(const [A,Z] of [[N,Wc],[Wc,S]]){
   const len=Math.hypot(Z[0]-A[0],Z[1]-A[1]),n=Math.ceil(len/2.9)
   for(let k=0;k<=n;k++){
     const f=k/n,x=A[0]+(Z[0]-A[0])*f,z=A[1]+(Z[1]-A[1])*f,y=H(x,z)
     L(scene,post,[x,y,z],[x,eave,z],.17);EarthMotion.addPackSolid(trailSolids,x,z,.14,y-.5,eave)
     if(k<n){
       const u=A[0]+(Z[0]-A[0])*(k+1)/n,v=A[1]+(Z[1]-A[1])*(k+1)/n,y2=H(u,v),open=(k===0&&A===N)||(k===n-1&&Z===S)
       L(scene,lattice,[x,eave-.45,z],[u,eave-.45,v],.06);L(scene,lattice,[x,eave-.2,z],[u,eave-.2,v],.06)
       for(let j=1;j<8;j++){const t=j/8,px=x+(u-x)*t,pz=z+(v-z)*t;L(scene,lattice,[px,eave-.45,pz],[px,eave-.2,pz],.03)}
       if(!open){
         L(scene,post,[x,y+1.05,z],[u,y2+1.05,v],.09);L(scene,post,[x,y+.15,z],[u,y2+.15,v],.07)
         const gx=(x+u)/2,gz=(z+v)/2,gl=Q(scene,'#bcd9d4',gx,(y+y2)/2+.6,gz,.03,.85,Math.hypot(u-x,v-z)-.2);gl.rotation.y=Math.atan2(u-x,v-z)
         EarthMotion.wall(trailSolids,x,z,u,v,Math.min(y,y2)-.5,Math.max(y,y2)+1.1)
       }
     }
   }
 }
 // the koala yards outside the veranda: pale-barked forked perch trees and a few koalas up in the forks
 const out=(A,Z,f,d)=>{const x=A[0]+(Z[0]-A[0])*f,z=A[1]+(Z[1]-A[1])*f,l=Math.hypot(Z[0]-A[0],Z[1]-A[1]),nx=(Z[1]-A[1])/l,nz=-(Z[0]-A[0])/l,s=(cx-x)*nx+(cz-z)*nz>0?-1:1;return [x+nx*d*s,z+nz*d*s]}
 const perches=[[N,Wc,.3,6,1],[N,Wc,.65,9,1],[N,Wc,.85,5.5,0],[Wc,S,.25,6.5,1],[Wc,S,.55,9.5,1],[Wc,S,.8,5.5,0]]
 perches.forEach(([A,Z,f,d,k],i)=>{
   const [x,z]=out(A,Z,f,d),y=H(x,z),t=group(scene,x,y,z,i*1.7)
   L(t,'#d8d3c6',[0,0,0],[.1,3.1,0],.2);L(t,'#cfc9ba',[.1,3,0],[.9,4.6,.3],.12);L(t,'#cfc9ba',[.1,3,0],[-.6,4.4,-.4],.11);L(t,'#cfc9ba',[.5,3.9,.15],[1.4,4.3,-.5],.1)
   for(const [bx,by,bz] of [[.9,4.75,.3],[-.6,4.55,-.4],[1.4,4.45,-.5]])B(t,'#6f8f6a',bx,by,bz,.55,.4,.55)
   EarthMotion.addPackSolid(trailSolids,x,z,.3,y-.5,y+3)
   if(k)koala(t,.1,3.15,.18,i)
   if(i%3===2){const [hx,hz]=out(A,Z,f+.08,3.2),h=group(scene,hx,H(hx,hz),hz);L(h,'#6d5a44',[0,0,0],[0,1.6,0],.12);for(let j=0;j<5;j++)B(h,j%2?'#7c9a75':'#5f7f5c',Math.sin(j*1.3)*.3,1.6+j*.12,Math.cos(j*1.3)*.3,.4,.35,.4)}
 })
}
function koala(p,x,y,z,i){
 const fur='#8d8a86',pale='#e9e4dc',nose='#1e1b1a',k=group(p,x,y,z,i*.9)
 B(k,fur,0,.18,0,.26,.3,.24);B(k,pale,0,.14,.15,.17,.2,.08)
 const h=group(k,0,.52,.06);B(h,fur,0,0,0,.2,.18,.18)
 for(const s of [-1,1]){B(h,fur,s*.19,.1,-.02,.11,.11,.05);B(h,pale,s*.19,.1,.01,.075,.075,.03);B(h,nose,s*.075,.03,.16,.025)}
 B(h,nose,0,-.03,.17,.055,.075,.05)
 for(const s of [-1,1]){L(k,fur,[s*.18,.3,.08],[s*.08,.18,.3],.07);L(k,fur,[s*.15,.02,.05],[s*.08,-.08,.27],.08)}
}

// Elephant Odyssey's elephant yard (opened 2009), from the Zoo's opening photo: "utilitrees" (a tall column under a
// round spoked steel shade canopy with a planter on top, for shade, heat and enrichment), big tan boulders, log piles,
// a pale fallen trunk and a sand beach into the pool. Guesses: how many of each and where, sizes, the third elephant.
// Open yards with no trees in them (the elephant yard is bare dirt and sand in the photos).
function clearOfTrees(x,z){return z>-25&&z<150&&x<-150&&inside(x,z,data.rails[0][1])}
function elephantOdyssey(){
 const yard=data.rails[0][1],pool=data.water[6]
 const ok=(x,z)=>inside(x,z,yard)&&!inside(x,z,pool[0])
 const stone='#a99d8c',steel='#c9c7bf',steelDark='#8f8e88',rock=['#cdb08a','#c3a57f','#d6bb96']
 for(const [x,z] of [[-190,62],[-178,101]]){
   if(!ok(x,z))continue
   const y=H(x,z),g=group(scene,x,y,z)
   add(g,new T.CylinderGeometry(.75,.9,6.6,14),stone,0,3.3,0,1,1,1)
   add(g,new T.CylinderGeometry(1.35,.8,.7,14),steelDark,0,6.75,0,1,1,1)
   add(g,new T.CylinderGeometry(2.9,2.9,.12,28),steel,0,5.6,0,1,1,1)
   add(g,new T.CylinderGeometry(4.7,4.7,.1,32),steel,0,7.35,0,1,1,1)
   add(g,new T.CylinderGeometry(4.75,4.75,.32,32,1,true),steelDark,0,7.3,0,1,1,1)
   for(let k=0;k<14;k++){const a=k*Math.PI*2/14;L(g,steelDark,[Math.sin(a)*1.2,7.05,Math.cos(a)*1.2],[Math.sin(a)*4.6,7.25,Math.cos(a)*4.6],.07)}
   add(g,new T.CylinderGeometry(.9,.75,.6,12),stone,0,7.7,0,1,1,1);B(g,'#5f7f45',0,8.15,0,.85,.5,.85)
   EarthMotion.addPackSolid(trailSolids,x,z,.9,y-.5,y+6.6)
 }
 // boulders
 for(const [x,z,s,a] of [[-200,70,1.6,.3],[-206,52,1.3,1.2],[-182,117,1.8,2],[-171,111,1.2,.7],[-195,104,1.1,2.6],[-188,40,1.5,1.9],[-175,72,1.25,.4]]){
   if(!ok(x,z))continue
   const y=H(x,z),g=group(scene,x,y,z,a)
   B(g,rock[0],0,.55*s,0,1.5*s,.95*s,1.1*s,round);B(g,rock[1],.9*s,.4*s,.3*s,.9*s,.7*s,.8*s,round);B(g,rock[2],-.7*s,.3*s,-.4*s,.7*s,.5*s,.65*s,round)
   EarthMotion.addPackSolid(trailSolids,x,z,1.4*s,y-.5,y+1.4*s)
 }
 // log piles and a pale fallen trunk with two stub branches
 for(const [x,z,a] of [[-196,92,.4],[-181,50,1.9]]){
   if(!ok(x,z))continue
   const y=H(x,z),g=group(scene,x,y,z,a)
   for(let k=0;k<7;k++){const row=k<4?0:k<6?1:2,off=(k-(row===0?1.5:row===1?4.5:6))*.42;L(g,k%2?'#6e5236':'#7d5d3d',[off,.22+row*.36,-1.3],[off+.1,.22+row*.36,1.3],.2)}
 }
 { const [x,z,u,v]=[-172,58,-181,47];if(ok(x,z)&&ok(u,v)){const y=H(x,z),w=H(u,v);L(scene,'#d9d2c2',[x,y+.35,z],[u,w+.3,v],.32);L(scene,'#d0c8b7',[x-2.6,y+.4,z-3.1],[x-3.6,y+2.2,z-2.4],.13);L(scene,'#d0c8b7',[x-5.5,y+.4,z-6.6],[x-6.8,y+.9,z-8.4],.11)} }
 // a sand beach where the yard meets the pool
 const beach=new T.Shape([[-201,119],[-183,118],[-170,124],[-174,130],[-186,128],[-200,126]].map(([x,z])=>new T.Vector2(x,-z))),bg=new T.ShapeGeometry(beach)
 bg.rotateX(-Math.PI/2);add(scene,bg,'#d8c49d',0,pool[1]+.06,0,1,1,1)
 // a third elephant wading in the pool
 { const x=-191,z=131.5;if(inside(x,z,pool[0])){const g=group(scene,0,pool[1]-1.05,0);animal(g,2,x,z,.95,2.2)} }
}
