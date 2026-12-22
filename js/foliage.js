// Geometry for planted areas. Local +Y is up. A unit plant fits within
// a cylinder of radius .5, between -.5 and .5, at every detail level.
// This keeps the footpath / cable clearances independent of viewing angle.
const {cos,sin,PI,sqrt}=Math;
const golden=PI*(3-sqrt(5));
function sequence(seed) {
  return ()=> (seed=seed*16807%2147483647)/2147483647;
}

// The parent owns the texture across trips in and out of the zoo. Keep
// creation lazy and honour the device's existing texture size limit.
export function createPlants(T,resize=canvas=>canvas) {
  let texture;
  return {
    get map(){return texture??=leafAtlas(T,resize);},
    geometry:(kind,detail,seed)=>plantGeometry(T,kind,detail,seed)
  };
}

// Each quadrant holds one small part of a plant, viewed from its upper
// surface. The two broadleaf masks are a dense bough and a lighter sprig.
// A separate random stream means changing the art never moves a tree.
function leafAtlas(T,resize) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const ctx=canvas.getContext('2d'),rand=sequence(1187);
  const greens=['#102c21','#1c402b','#29502c','#436930','#5e8139','#79a142','#9cb84e','#c5d468'];
  function green(n){return greens[Math.min(7,Math.max(0,Math.floor(n)))];}
  function vein(x,y,u,v,w,c){
    ctx.lineWidth=w;
    ctx.strokeStyle=c;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
  }
  function leaf(x,y,a,l,w,c) {
    const u=l*cos(a),v=l*sin(a),dx=-w*sin(a),dy=w*cos(a);
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+.42*u+dx,y+.42*v+dy,x+u,y+v);
    ctx.quadraticCurveTo(x+.62*u-dx,y+.62*v-dy,x,y);
    ctx.fill();
    ctx.fillStyle='rgba(215,235,129,.17)';
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+.42*u+dx,y+.42*v+dy,x+u,y+v);ctx.fill();
  }
  const shoots=[];
  for(let j=0;j<78;j++){
    const a=j*golden+rand()*.34,t=sqrt(rand()),d=t*(167+29*sin(5*a));
    const x=256+d*cos(a),y=258+d*sin(a),light=rand()*3.4+.43+(255-y)/180;
    shoots.push({x,y,a,light});
  }
  for(const {x,y,a,light} of shoots.sort((p,q)=>p.light-q.light)){
    for(let j=0;j<57;j++){
      const angle=a+j*golden+rand()*.36,d=rand()*43;
      const u=x+cos(angle)*d,v=y+sin(angle)*d,len=12+rand()*21;
      if(Math.max(Math.abs(u-256),Math.abs(v-256))+len>251)continue;
      leaf(u,v,angle+rand()*.82,len,6+rand()*9,green(light+rand()*3.9-d/20));
    }
  }
  // A branchlet and its alternating side shoots. Preserve fine negative
  // spaces at the tips so gaps reveal the darker layers below.
  vein(768,501,762,232,9,'#655137');
  vein(762,232,782,54,5,'#67582c');
  for(let j=0;j<13;j++){
    const left=j%2===0?-1:1,t=j/13;
    const x=761+20*Math.max(0,2*t-1),y=430-t*336;
    const dx=left*(112+rand()*95)*(1-t*.69),dy=-54-rand()*98;
    const u=x+dx,v=Math.max(44,y+dy);
    vein(x,y,u,v,5-t*2,'#575133');
    for(let k=0;k<10;k++){
      const s=(k+.4)*.1,a=Math.atan2(v-y,dx)+(k%2?-1:1)*(.27+rand()*.77);
      const b=x+dx*s,c=y+(v-y)*s,l=Math.min(27+rand()*32,c-6,246-Math.abs(b-768));
      const X=b+cos(a)*l*.48,Y=c+sin(a)*l*.5;
      vein(b,c,X,Y,2.7,'#614c28');
      for(let i=0;i<5;i++){
        const angle=a-1.44+i*.7+rand()*.64;
        const length=Math.min(27+rand()*35,Y-5,249-Math.abs(X-768));
        leaf(X,Y,angle,length,10+rand()*14,green(1.4+rand()*3.9+t*1.5+s*.82));
      }
    }
  }
  // Split pinnate frond. The midrib follows the curved spine of the mesh.
  for(let i=0;i<56;i++){
    const t=i/56,w=sin(PI*(.04+.95*t))**.58;
    for(const side of [-1,1]){
      const y=967-i*6.64+rand()*5,len=226*w*(.64+rand()*.36);
      const d=side*len,up=45+(1-w)*32+rand()*17;
      ctx.beginPath();ctx.moveTo(256,y+5);
      ctx.quadraticCurveTo(256+d*.58,y-up*.31,256+d,y-up);
      ctx.quadraticCurveTo(256+d*.46,y-up*.37,256,y-3-rand()*6);
      ctx.fillStyle=green(2+rand()*2.9+t*.97+side*.33);ctx.fill();
      vein(256,y,256+d*.65,y-up*.53,1.6,'rgba(255,250,153,.19)');
    }
  }
  vein(256,1024,256,546,9,'#98904a');
  vein(253,1024,255,534,3,'#b9bb6a');
  // A continuous surface for folded, tapering leaves and small twigs.
  ctx.fillStyle='#406836';ctx.fillRect(512,512,512,512);
  ctx.fillStyle='#65953d';ctx.fillRect(512,512,256,512);
  for(let i=0;i<460;i++){
    const x=512+rand()*512;
    vein(x,1024,x+(768-x)*.07,512,1+rand()*4,
         i%2?'rgba(28,55,18,.12)':'rgba(229,243,139,.1)');
  }
  vein(768,1024,768,512,8,'#8ca850');
  const map=new T.CanvasTexture(resize(canvas));
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

export function plantGeometry(T,kind,detail,seed=827) {
  const rand=sequence(seed),positions=[],uv=[],normals=[],colors=[],index=[];
  function vertex(p,n,tile,u,v,shade=1) {
    const i=positions.length/3;
    positions.push(p.x,p.y,p.z);
    normals.push(n.x,n.y,n.z);
    uv.push((tile%2+.01+.98*u)*.5,(tile<2 ? .5 : 0)+.005+.49*v);
    colors.push(shade,shade,shade);
    return i;
  }
  if(kind==='tree') branches();
  else if(kind==='palm') fronds();
  else if(kind==='fan') fans();
  else if(kind==='blade') blades();
  else throw new RangeError('Unknown plant kind '+kind);

  // The inner boughs overlap near the trunk. The outer shoots leave
  // it along different bearings, then bend under the weight of the leaves.
  function branches() {
    for(let j=0;j<7;j++){
      const a=j*golden+rand()*.41,y=(j-3)*.291,r=sqrt(1-y*y);
      const axis=new T.Vector3(cos(a)*r,y,sin(a)*r);
      const side=new T.Vector3(-sin(a),0,cos(a));
      side.applyAxisAngle(axis,(rand()-.5)*1.5);
      const up=new T.Vector3().crossVectors(side,axis);
      const depth=.244+rand()*.11,span=.234+rand()*.085,reach=span*(.74+rand()*.34);
      const bend=span*(.39+rand()*.27),shade=.76+rand()*.43;
      const tip=axis.clone().multiplyScalar(depth);
      const hub=vertex(tip,axis,0,.5,.5,shade);
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        const p=axis.clone().multiplyScalar(depth-bend)
          .addScaledVector(side,(2*u-1)*span)
          .addScaledVector(up,(2*v-1)*reach).clampLength(0,.495);
        const normal=p.clone().normalize().lerp(axis,.3).normalize();
        vertex(p,normal,0,u,v,shade*(.66+v*.29));
      }
      for(let i=0;i<4;i++)index.push(hub,hub+1+i,hub+1+(i+1)%4);
    }
    for(let j=0;j<[0,10,29][detail];j++){
      const a=j*golden+rand()*.51,y=sin(j*2.73+rand()*.63)*.9,r=sqrt(1-y*y);
      const axis=new T.Vector3(cos(a)*r,y,sin(a)*r);
      const side=new T.Vector3(-sin(a),0,cos(a));
      side.applyAxisAngle(axis,(rand()-.5)*1.76);
      const up=new T.Vector3().crossVectors(side,axis);
      const start=.13+.07*rand(),reach=.379+rand()*.085,span=.092+rand()*.084;
      const bend=.03+rand()*.042,roll=(rand()-.5)*.068,shade=.7+rand()*.47;
      for(let i=0;i<3;i++){
        const t=i*.5,k=positions.length/3;
        const normal=axis.clone().lerp(up,.37+(t-.5)*.29).normalize();
        for(const s of [-1,0,1]){
          const p=axis.clone().multiplyScalar(start+(reach-start)*t)
            .addScaledVector(side,s*span*(.58+.42*sin(t*PI)))
            .addScaledVector(up,bend*sin(t*PI)+roll*t*s-.038*s*s).clampLength(0,.499);
          vertex(p,normal.clone().addScaledVector(side,.29*s).normalize(),1,(s+1)/2,t,shade*(.41+.65*t));
        }
        if(i)for(let h=k;h<k+2;h++)index.push(h-3,h-2,h,h,h-2,h+1);
      }
      if(detail===2&&j%3===1)leafTips(axis,side,up,start,reach,bend,shade);
    }
  }

  // Pairs of folded leaves stand clear of the outermost shoots. Each
  // joins the curved centre seam and has its own tip, edges and midrib.
  function leafTips(axis,side,up,start,reach,bend,shade){
    for(let j=0;j<4;j++){
      const t=j*.215+.29;
      const base=axis.clone().multiplyScalar(reach-(1-t)*(reach-start)*.5).addScaledVector(up,bend*(1-t));
      const length=.041+.017*sin(j*2.6+axis.x);
      for(const sign of [-1,1]){
        const dir=side.clone().multiplyScalar(sign).addScaledVector(axis,.51+t*.69)
          .addScaledVector(up,.15+.62*cos(j*2.1+sign)).normalize();
        const across=new T.Vector3().crossVectors(dir,up).normalize();
        const mid=base.clone().addScaledVector(dir,length*.52);
        const tip=base.clone().addScaledVector(dir,length).clampLength(0,.499);
        const normal=up.clone().lerp(axis,.41).normalize();
        const k=vertex(base,normal,3,.5,0,shade*.71);
        for(const s of [-1,0,1]){
          const p=mid.clone().addScaledVector(across,s*length*.26).addScaledVector(up,s===0 ? .006 : 0);
          vertex(p,normal.clone().addScaledVector(across,s*.37).normalize(),3,(s+1)/2,.5,shade);
        }
        vertex(tip,normal,3,.5,1,shade*1.13);
        index.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+3);
      }
    }
  }

  // Radiating pinnate fronds with a rolled midrib and hanging tips.
  function fronds(){
    const count=[10,16,23][detail],steps=[2,3,6][detail];
    for(let j=0;j<count;j++){
      const a=j*golden+rand()*.23,age=((j*7)%17)/16;
      const radius=.18+.28*sin(age*2.68)+.032*rand();
      const fall=.46-.86*age-rand()*.049;
      const arch=.1+.15*age+rand()*.048,span=.086+.031*rand();
      const shade=(.8+rand()*.31)*(1.23-.64*age);
      const axis=new T.Vector3(cos(a),0,sin(a)),side=new T.Vector3(-sin(a),0,cos(a));
      for(let i=0;i<=steps;i++){
        const t=i/steps,p=axis.clone().multiplyScalar(radius*t);
        p.y=fall*t+arch*sin(t*PI);
        const normal=axis.clone().multiplyScalar(-fall-PI*arch*cos(PI*t));
        normal.y=radius;normal.normalize();
        const k=positions.length/3;
        for(const s of (detail===2?[-1,0,1]:[-1,1])){
          const v=p.clone().addScaledVector(side,s*span*(.62+.38*sin(PI*t)));
          v.y-=Math.abs(s)*.05*sin(t*PI);
          const norm=normal.clone().addScaledVector(side,s*.5).normalize();
          vertex(v,norm,2,(s+1)/2,t,shade*(.57+.65*t));
        }
        const stride=detail===2?3:2;
        if(i)for(let h=k;h<k+stride-1;h++)index.push(h-stride,h-stride+1,h,h,h-stride+1,h+1);
      }
    }
  }

  // Fan palms have pleated blades on long petioles. Each segment splits
  // near its tip, which droops past the common fold as the frond ages.
  function fans(){
    const count=[13,21,28][detail],ribs=[5,9,12][detail];
    for(let j=0;j<count;j++){
      const age=j/(count-1),a=j*golden+rand()*.28,angle=1.37-2.69*age;
      const radial=new T.Vector3(cos(a),0,sin(a)),side=new T.Vector3(-sin(a),0,cos(a));
      const along=radial.clone().multiplyScalar(cos(angle));
      along.y=sin(angle);
      const normal=new T.Vector3().crossVectors(side,along);
      const hub=along.clone().multiplyScalar(.117+rand()*.087);
      const reach=.215+rand()*.066,shade=1.17-age*.62;
      for(const p of [new T.Vector3(),hub]){
        const k=positions.length/3;
        for(let i=0;i<3;i++){
          const n=side.clone().multiplyScalar(cos(i*2*PI/3)).addScaledVector(normal,sin(i*2*PI/3));
          vertex(p.clone().addScaledVector(n,.009),n,3,.4+i*.1,p===hub?1:0,shade);
        }
        if(p===hub)for(let i=0;i<3;i++){
          const v=k+i,w=k+(i+1)%3;
          index.push(v-3,w-3,v,v,w-3,w);
        }
      }
      const root=vertex(hub,normal,3,.5,0,shade*.64);
      for(let i=0;i<=ribs;i++){
        const t=i/ribs,turn=(t-.5)*2.28;
        const ray=along.clone().multiplyScalar(cos(turn)).addScaledVector(side,sin(turn));
        const p=hub.clone().addScaledVector(ray,reach*.67).addScaledVector(normal,i%2 ? .017 : -.012);
        const k=vertex(p,normal.clone().addScaledVector(side,i%2 ? .36 : -.36).normalize(),3,t,.66,shade);
        if(!i)continue;
        const tip=hub.clone().addScaledVector(ray,reach*(.9+rand()*.1))
          .addScaledVector(side,-.021);
        tip.y-=.018+age*rand()*.073;
        tip.clampLength(0,.498);
        vertex(tip,normal,3,t,1,shade*1.15);
        const prev=i===1?k-1:k-2;
        index.push(root,prev,k,prev,k+1,k);
      }
    }
  }

  // Broad-bladed rosettes. Real ridges and pointed tips give individual
  // leaves a silhouette and an underside even from directly overhead.
  function blades(){
    const count=[10,17,28][detail],steps=[1,2,4][detail];
    for(let j=0;j<count;j++){
      const a=j*golden+rand()*.31,age=((j*7)%19)/18;
      const radius=(.07+.412*age)*(.82+rand()*.18);
      const height=(.97-.74*age)*(.79+rand()*.21);
      const arch=age*(.17+rand()*.14),span=.024+.033*rand(),shade=.6+rand()*.66;
      const dir=new T.Vector3(cos(a),0,sin(a)),side=new T.Vector3(-sin(a),0,cos(a));
      const root=vertex(new T.Vector3(0,-.5,0),dir,3,.5,0,.33);
      for(let i=1;i<=steps;i++){
        const t=i/(steps+1),width=span*sin(t*PI)**.66;
        const mid=dir.clone().multiplyScalar(radius*t);
        mid.y=-.5+height*t+arch*sin(t*PI);
        const norm=dir.clone().multiplyScalar(-height-PI*arch*cos(t*PI));
        norm.y=radius;norm.normalize();
        const k=positions.length/3;
        for(const s of (detail===2?[-1,0,1]:[-1,1])){
          const p=mid.clone().addScaledVector(side,s*width).addScaledVector(norm,Math.abs(s)*width*.52);
          vertex(p,norm.clone().addScaledVector(side,-s*.62).normalize(),3,.5+.5*s,t,shade*(.28+t));
        }
        const stride=detail===2?3:2;
        for(let h=k;h<k+stride-1;h++){
          if(i===1)index.push(root,h,h+1);
          else index.push(h-stride,h-stride+1,h,h,h-stride+1,h+1);
        }
        if(i===steps){
          const tip=dir.clone().multiplyScalar(radius);
          tip.y=-.5+height;
          const last=vertex(tip,norm,3,.5,1,shade*1.3);
          for(let h=k;h<k+stride-1;h++)index.push(h,last,h+1);
        }
      }
    }
  }

  const geo=new T.BufferGeometry();
  for(const [key,values] of Object.entries({position:positions,normal:normals,uv,color:colors})){
    geo.setAttribute(key,new T.Float32BufferAttribute(values,key==='uv'?2:3));
  }
  geo.setIndex(index);
  geo.computeBoundingSphere();
  return geo;
}
