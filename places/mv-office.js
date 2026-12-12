// The office monitor faces -d. Paint only on a state change, even while the
// rest of the house is animating. The personal best lasts for this visit.
export function install({THREE,rg,add,tone,canvasTex}){
  const d=6.690, w=4.30, h=1.065;
  let phase='idle', wait=0, started=0, score=0, best=0;
  const width=320, height=176;
  const map=canvasTex(width,height,()=>{},false,true);
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(.518,.286),
    new THREE.MeshBasicMaterial({map,toneMapped:false}));
  screen.position.set(d,h,w);
  screen.rotation.y=-Math.PI/2;
  screen.userData.noBatch=true;
  rg.add(screen);

  function paint(next){
    phase=next;
    const x=map.image.getContext('2d');
    const navy='#091932', mint='#45f4bf';
    const [bg,ink,title,subtitle]={
      idle:[navy,mint,'REFLEX','Tap on green'],
      wait:['#ffc250',navy,'WAIT','Watch for green'],
      tap:[mint,navy,'TAP!','Now'],
      early:['#b72445','#ffffff','EARLY','Try again'],
      result:[navy,mint,score+' ms',score===best?'Personal best':'Best  '+best+' ms']
    }[phase];
    x.fillStyle=bg;
    x.fillRect(0,0,width,height);
    x.fillStyle=ink;
    // Start-line chevrons and a large, high-contrast textual cue.
    for(const side of [-1,1]){
      x.save();
      x.translate(side<0?width:0,0);
      x.scale(side,1);
      for(let i=0;i<3;i++){
        x.globalAlpha=.14+i*.09;
        const u=12*i;
        x.beginPath();
        x.moveTo(u,55); x.lineTo(u+12,79); x.lineTo(u,103);
        x.lineTo(u+6,103); x.lineTo(u+18,79); x.lineTo(u+6,55);
        x.closePath(); x.fill();
      }
      x.restore();
    }
    x.textAlign='center';
    x.textBaseline='middle';
    x.font='900 61px sans-serif';
    x.fillText(title,160,78,216);
    x.font='bold 24px sans-serif';
    x.fillText(subtitle,160,136,290);
    map.needsUpdate=true;
  }
  paint('idle');

  add({
    save:()=>[phase,wait,started,score,best],
    restore(state){[phase,wait,started,score,best]=state; paint(phase);},
    id:'office',d,w,h,level:1,reach:1.95,
    label(){
      if(phase==='wait') return '🟠 Wait for green';
      if(phase==='tap') return '🟢 Tap now!';
      if(phase==='early') return 'Too early · Retry';
      if(phase==='result') return score+' ms · Replay';
      return '🖥 Play Reflex';
    },
    go(){
      if(phase==='wait'){
        paint('early');
        tone(146,.23,'triangle',.055);
      } else if(phase==='tap'){
        // Measure from the actual cue, independent of the capped game dt.
        score=Math.max(1,Math.round(performance.now()-started));
        best=best?Math.min(best,score):score;
        paint('result');
        tone(523,.15,'sine',.06);
        tone(score===best?1046:784,.25,'sine',.045,.09);
      } else {
        wait=1.25+Math.random()*2.25;
        paint('wait');
        tone(330,.11,'triangle',.04);
      }
    },
    tick(dt,near){
      if(!near){
        if(phase!=='idle') paint('idle');
        return;
      }
      if(phase==='wait' && (wait-=dt)<=0){
        paint('tap');
        started=performance.now();
      } else if(phase==='tap' && performance.now()-started>5000){
        paint('idle');
      }
    }
  });
}
