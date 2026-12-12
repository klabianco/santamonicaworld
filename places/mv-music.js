// Natural-key piano voicings and playable open-position guitar shapes.
// Guitar strings run low E to high E. Missing bass strings stay muted.
const chords = [
  { name:'Cmaj7', piano:[48,60,64,67,71], guitar:[48,52,55,59,64] },
  { name:'Am7',   piano:[45,60,64,67,69], guitar:[45,52,55,60,64] },
  { name:'Fmaj7', piano:[41,57,60,64,69], guitar:[53,57,60,64] },
  { name:'G6',    piano:[43,59,62,64,67], guitar:[43,47,50,55,59,64] }
];
const hz = midi => 440 * 2 ** ((midi - 69)/12);

export function install({THREE,rg,y2,add,box,tone,banner}){
  // Match the physical keyboard, A0 on the left and C8 on the right.
  const keyWidth = (5.32 - 4.15)/52;
  const keys = chords[0].piano.map(() => {
    const light = new THREE.MeshBasicMaterial({color:0xffb13d, transparent:true, depthWrite:false});
    const key = box(rg,keyWidth*.91,.024,.145,0,y2+.792,5.73,light);
    key.visible = false;
    return key;
  });
  const notes = [0,2,4,5,7,9,11];
  const keyD = midi => 5.32-keyWidth*(2.5 + (Math.floor(midi/12)-2)*7 + notes.indexOf(midi%12));

  // One line mesh for all six strings. The bridge and nut stay fixed as
  // the middle of each string vibrates and the amber highlight dies away.
  const segments = 12, count = 6*segments*2;
  const xyz = new THREE.BufferAttribute(new Float32Array(count*3),3);
  const rgb = new THREE.BufferAttribute(new Float32Array(count*3),3);
  const strings = new THREE.BufferGeometry();
  strings.setAttribute('position',xyz);
  strings.setAttribute('color',rgb);
  const wire = new THREE.LineSegments(strings,new THREE.LineBasicMaterial({vertexColors:true}));
  const guitar=rg.getObjectByName('mv-guitar');
  guitar.add(wire);
  function vibrate(t,first) {
    for(let i=0; i<6; i++){
      const age = t-(i-first)*.027;
      const glow = i<first || age<0 ? 0 : Math.exp(-age*5);
      // An older running session can restore an unplayed chord with age
      // Infinity. Its strings are straight, and sin(Infinity) is NaN.
      const bend = glow>0 ? glow*.003*Math.sin(age*(59+i*7)) : 0;
      for(let j=0; j<segments*2; j++){
        const k=i*segments*2+j, u=Math.ceil(j/2)/segments;
        xyz.setXYZ(k,(i-2.5)*(.01-.0024*u)+bend*Math.sin(u*Math.PI),.81*u,-.004);
        rgb.setXYZ(k,.53+.47*glow,.42+.34*glow,.25-.20*glow);
      }
    }
    xyz.needsUpdate = rgb.needsUpdate = true;
  }
  vibrate(0,6);

  function instrument(id,d,w){
    const piano = id==='piano';
    let index=0, age=1.5, first=0, coached=false;
    function animate(){
      if(!piano) return vibrate(age,first);
      keys.forEach((key,i)=>{
        const elapsed=age-i*.069;
        key.visible=elapsed>=0 && elapsed<.57;
        if(key.visible) key.material.opacity=Math.exp(-elapsed*5);
      });
    }
    add({
      save:()=>[index,age,first,coached],
      restore(state){
        [index,age,first,coached]=state;
        age=Math.min(age,1.5);
        index%=chords.length;
        if(piano){
          const chord=chords[(index+chords.length-1)%chords.length];
          chord.piano.forEach((midi,i)=>keys[i].position.x=keyD(midi));
        }
        animate();
      },
      id,d,w,h:piano ? .80 : .51,radius:piano ? .27 : .21,level:2,reach:1.22,
      label:()=> (piano?'🎹 Play piano · ':'🎸 Strum guitar · ')+chords[index].name,
      go(){
        if(age<.16) return;
        const chord=chords[index], pitches=chord[id];
        age=0;
        first=6-pitches.length;
        pitches.forEach((midi,i)=>{
          const f=hz(midi);
          if(piano){
            keys[i].position.x=keyD(midi);
            tone(f,1.65,'sine',.048,i*.069);
            tone(f*2,.43,'triangle',.013,i*.069);
          } else {
            tone(f,.96,'triangle',.041,i*.027);
            tone(f*3,.19,'sine',.011,i*.027);
          }
        });
        animate();
        index=(index+1)%chords.length;
        if(!coached){
          coached=true;
          banner(piano?'Piano · '+chord.name:'Acoustic guitar · '+chord.name,
            'Play again for the next chord. Set your own rhythm.');
        }
      },
      tick(dt,near){
        if(!near) coached=false;
        if(age>=1.5) return;
        age+=dt;
        animate();
      }
    });
  }
  instrument('piano',4.735,5.66);
  instrument('guitar',guitar.position.x,guitar.position.z);
}
