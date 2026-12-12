// Kitchen counter and range. Each station retains its own progress while the player walks away.
export function install({THREE,rg,y2,add,box,std,tone,give}){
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
  // This housing fits over the existing appliance on the left side of the worktop.
  const brewer=station(11.50,.91,.72);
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
    id:'coffee',d:11.50,w:.72,h:1.09,level:2,reach:1.45,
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
