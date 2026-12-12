// Kitchen counter and range. Each station retains its own progress while the player walks away.
export function install({THREE,rg,y2,add,box,std,tone,give,canvasTex}){
  const iron=std(0x27262b,.57), silver=std(0xa6aaae,.32,.58), ceramic=std(0xe9f0eb,.35);
  function shape(parent,geometry,material,x,y,z){
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    mesh.userData.noBatch=true;
    parent.add(mesh);
    return mesh;
  }
  function turned(parent,points,material){
    const profile=points.map(([r,h])=>new THREE.Vector2(r,h));
    return shape(parent,new THREE.LatheGeometry(profile,28),material,0,0,0);
  }
  function station(d,h,w){
    const group=new THREE.Group();
    group.position.set(d,y2+h,w);
    rg.add(group);
    return group;
  }
  // The machine faces the aisle from the counter above the dishwasher.
  const brewer=station(13.68,.91,1.27);
  brewer.rotation.y=-Math.PI/2;
  box(brewer,.239,.314,.253,0,.157,-.21,iron);
  box(brewer,.239,.026,.178,0,.013,.005,silver);
  box(brewer,.239,.112,.174,0,.258,.003,iron);
  box(brewer,.233,.049,.008,0,.274,.093,silver);
  const led=new THREE.MeshBasicMaterial({color:0x586167});
  box(brewer,.048,.016,.006,0,.275,.101,led);
  shape(brewer,new THREE.CylinderGeometry(.032,.016,.031,16),silver,0,.187,0);
  const espresso=std(0x4d2817,.28);
  const cup=turned(brewer,[[0,.027],[.034,.027],[.044,.039],[.049,.125],[.045,.125],
    [.04,.042],[0,.042]],ceramic);
  shape(cup,new THREE.TorusGeometry(.027,.007,6,16),ceramic,.055,.078,0);
  const liquid=shape(cup,new THREE.CylinderGeometry(.044,.044,.003,24),espresso,0,.042,0);
  const pour=shape(brewer,new THREE.CylinderGeometry(.004,.003,.13,8),espresso,0,.107,0);
  liquid.visible=pour.visible=false;
  let brew='idle', brewTime=0;
  add({
    save:()=>[brew,brewTime,cup.visible],
    restore(state){
      [brew,brewTime,cup.visible]=state;
      liquid.visible=brew!=='idle';
      pour.visible=brew==='pour';
      led.color.setHex(brew==='idle'?0x586167:brew==='pour'?0xffb646:0x70edaf);
      liquid.position.y=.042+.072*Math.min(1,brewTime/2);
    },
    id:'coffee',d:brewer.position.x,w:brewer.position.z,h:1.09,level:2,reach:1.45,
    label:()=>brew==='idle'?'☕ Brew coffee':brew==='ready'?'☕ Take coffee':'☕ Brewing…',
    go(){
      if(brew==='idle'){
        brew='pour'; brewTime=0;
        cup.visible=liquid.visible=pour.visible=true;
        liquid.position.y=.042;
        led.color.setHex(0xffb646);
        tone(98,.95,'triangle',.045);
        for(let i=0;i<6;i++) tone(340-i*21,.1,'sine',.015,.18+i*.27);
      } else if(brew==='ready'){
        if (give({e:'☕',n:'Fresh coffee',act:'drink',bites:4})===false) return;
        cup.visible=false;
        led.color.setHex(0x586167);
        brew='idle';
        tone(960,.12,'sine',.035);
      }
    },
    tick(dt,near){
      if(brew!=='pour') return;
      brewTime+=dt;
      const t=Math.min(1,brewTime/2);
      liquid.position.y=.042+.072*t;
      pour.scale.y=(.172-liquid.position.y)/.13;
      pour.position.y=(.172+liquid.position.y)/2;
      if(t===1){
        pour.visible=false;
        brew='ready';
        led.color.setHex(0x70edaf);
        if(near) tone(740,.21,'sine',.04);
      }
    }
  });

  // The open top carton sits on a closed one at the end of the peninsula.
  const carton=station(12.925,.91,2.955);
  const paper=std(0xc78d5b,.95), printed=std(0x98412d,.87);
  box(carton,.396,.045,.396,0,.0225,0,printed);
  box(carton,.403,.006,.403,0,.047,0,paper);
  for(const side of [-1,1]){
    box(carton,.006,.043,.4,side*.197,.071,0,printed);
    box(carton,.389,.043,.006,0,.071,side*.197,printed);
    for(const x of [-.05,-.024,.002,.028,.054])
      box(carton,.017,.005,.002,x,.071,side*.201,paper);
  }
  const lid=new THREE.Group();
  lid.position.set(0,.094,.198);
  carton.add(lid);
  box(lid,.404,.006,.402,0,0,-.2,paper);
  box(lid,.405,.002,.402,0,.004,-.2,printed);
  for(const side of [-1,1]) box(lid,.005,.03,.395,side*.203,-.014,-.2,printed);
  box(lid,.405,.03,.006,0,-.014,-.404,printed);
  // Four cut wedges share their geometry and a single baked cheese texture.
  const topping=canvasTex(128,128,(x,w,h)=>{
    x.fillStyle='#f4c164'; x.fillRect(0,0,w,h);
    for(let j=0;j<280;j++){
      x.fillStyle=['#f6df99','#eeac48','#d78237','#ffe5a8'][j%4];
      x.fillRect((j*37)%128,(j*47+j*j)%128,3+j%7,3+j%5);
    }
    for(const [x0,y0] of [[61,74],[31,31],[87,34]]){
      x.fillStyle='#ae3923'; x.beginPath(); x.ellipse(x0,y0,15,11,0,0,Math.PI*2); x.fill();
      x.fillStyle='#e26b3f'; x.fillRect(x0-5,y0,6,3); x.fillRect(x0+4,y0-4,3,3);
    }
  },false);
  const angle=Math.PI/8-.012;
  const wedge=new THREE.CylinderGeometry(.163,.164,.016,12,1,false,-angle,2*angle);
  const cheese=new THREE.MeshStandardMaterial({map:topping,roughness:.6,emissiveMap:topping,emissive:0x666666});
  const uv=wedge.attributes.uv,pos=wedge.attributes.position;
  for(let i=0;i<uv.count;i++) uv.setXY(i,.5+pos.getX(i)/.13,pos.getZ(i)/.164);
  const crust=new THREE.TorusGeometry(.163,.012,6,12,angle*2);
  crust.rotateZ(Math.PI/2-angle); crust.rotateX(Math.PI/2);
  const bread=std(0xbd6b2c,.91);
  const slices=Array.from({length:4},(_,i)=>{
    const piece=shape(carton,wedge,cheese,0,.059,0);
    piece.rotation.y=(i-1.5)*Math.PI/4-Math.PI/2;
    shape(piece,crust,bread,0,.004,0);
    return piece;
  });
  let remaining=slices.length;
  function serve(count){
    remaining=count;
    slices.forEach((slice,i)=>slice.visible=i<remaining);
  }
  lid.rotation.x=.98;
  add({
    id:'pizza',d:carton.position.x,w:carton.position.z,h:1,level:2,reach:1.18,radius:.24,
    available:()=>remaining>0,
    save:()=>[remaining,lid.rotation.x],
    restore:([left,angle])=>{serve(left); lid.rotation.x=angle;},
    label:()=>'🍕 Take a slice',
    go(){
      if(!remaining || give({e:'🍕',n:'Pizza slice',act:'eat',bites:3})===false) return;
      serve(remaining-1);
      tone(524,.09,'triangle',.028);
    },
    tick(dt){
      if(!remaining && lid.rotation.x>0) lid.rotation.x=Math.max(0,lid.rotation.x-dt*2.4);
    }
  });

  const pan=station(12.61,.956,.78);
  turned(pan,[[0,0],[.093,0],[.122,.042],[.116,.042],[.09,.009],[0,.009]],iron);
  box(pan,.032,.017,.18,0,.038,.194,iron).rotation.x=-.095;
  box(pan,.034,.018,.044,0,.032,.118,silver);
  const batter=std(0xffe7a6,.91), toasted=new THREE.Color(0xc97a30);
  const cake=shape(pan,new THREE.CylinderGeometry(.083,.082,.015,32),batter,0,.017,0);
  // The browned underside rotates into view when the player tosses the pancake.
  shape(cake,new THREE.CircleGeometry(.078,32),std(0xa95b25,.93),0,-.0078,0).rotation.x=Math.PI/2;
  cake.visible=false;
  let phase='idle', elapsed=0;
  const prompts={idle:'🥞 Pour batter',cook:'🥞 Cooking…',turn:'🥞 Flip pancake',toss:'🥞 Flipping…',
    finish:'🥞 Browning…',ready:'🥞 Take pancake'};
  function change(next){phase=next; elapsed=0;}
  add({
    save:()=>[phase,elapsed,cake.scale.x,cake.position.y,cake.rotation.x,batter.color.clone()],
    restore(state){
      [phase,elapsed,cake.scale.x,cake.position.y,cake.rotation.x]=state;
      cake.scale.z=cake.scale.x;
      cake.visible=phase!=='idle';
      batter.color.copy(state[5]);
    },
    id:'pancakes',d:12.61,w:.78,h:1,level:2,reach:1.42,
    label:()=>prompts[phase],
    go(){
      if(phase==='idle'){
        change('cook');
        cake.rotation.x=0;
        cake.scale.set(.1,1,.1);
        batter.color.setHex(0xffe7a6);
        cake.visible=true;
        tone(165,.19,'triangle',.044);
      } else if(phase==='turn'){
        change('toss');
        tone(380,.18,'triangle',.04);
      } else if(phase==='ready'){
        if (give({e:'🥞',n:'Golden pancake',act:'eat',bites:3})===false) return;
        cake.visible=false;
        change('idle');
        tone(660,.14,'triangle',.035);
        tone(880,.22,'triangle',.035,.09);
      }
    },
    tick(dt,near){
      if(phase==='idle'||phase==='ready'||phase==='turn') return;
      elapsed+=dt;
      if(phase==='cook'){
        cake.scale.x=cake.scale.z=Math.min(1,.1+elapsed*2.6);
        if(elapsed>=1.6){
          change('turn');
          if(near) tone(523,.18,'sine',.035);
        }
      } else if(phase==='toss'){
        // Ballistic flight with a half turn, landing flat inside the pan.
        const t=Math.min(elapsed,.46);
        cake.rotation.x=Math.PI*t/.46;
        cake.position.y=.017+4.905*t*(.46-t);
        if(t===.46){
          change('finish');
          if(near) tone(160,.13,'triangle',.045);
        }
      } else {
        batter.color.lerp(toasted,1-Math.exp(-dt*2.7));
        if(elapsed>=1){
          change('ready');
          if(near) tone(784,.2,'sine',.035);
        }
      }
    }
  });
}
