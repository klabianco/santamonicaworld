// Shared renderer helpers. All detail comes from the existing 256px noise map.
// A sliding window in each direction keeps the periodic box filter O(area).
export function tileBlur(a, n, radius) {
  const tmp = new Float32Array(n*n), out = new Float32Array(n*n);
  const width = 2*radius + 1, area = width*width;
  for (let y=0; y<n; ++y) {
    const row=y*n;
    let v=0;
    for (let i=-radius; i<=radius; ++i) v+=a[row+(i+n)%n];
    for (let x=0; x<n; ++x) {
      tmp[row+x]=v;
      v+=a[row+(x+1+radius)%n]-a[row+(x+n-radius)%n];
    }
  }
  for (let x=0; x<n; ++x) {
    let v=0;
    for (let i=-radius; i<=radius; ++i) v+=tmp[((i+n)%n)*n+x];
    for (let y=0; y<n; ++y) {
      out[y*n+x]=v/area;
      v+=tmp[((y+radius+1)%n)*n+x]-tmp[((y+n-radius)%n)*n+x];
    }
  }
  return out;
}

// Snap the centre of the orthographic light to its own pixel grid. Rounding
// along world axes instead makes edges shimmer when walking diagonally.
export function trackLight(sun, dir, x, y, z, now, enabled) {
  const shadow=sun.shadow, c=shadow.camera, target=sun.target.position;
  const step=(c.right-c.left)/shadow.mapSize.x;
  const h=Math.hypot(dir.x,dir.z);
  if (h>1e-5) {
    const rx=dir.z/h, rz=-dir.x/h, ux=rz*dir.y, uz=-rx*dir.y;
    const right=x*rx+z*rz, up=x*ux+y*h+z*uz;
    const dr=Math.round(right/step)*step-right, du=Math.round(up/step)*step-up;
    x+=dr*rx+du*ux;
    y+=du*h;
    z+=dr*rz+du*uz;
  }
  const data=sun.userData;
  // Keep the light and its depth map together. Animate even while standing
  // still, but don't render the same 2048px map twice during post-processing.
  if (shadow.map && enabled && now<data.shadowAt &&
      Math.abs(x-target.x)+Math.abs(y-target.y)+Math.abs(z-target.z)<step*.5) return;
  target.set(x,y,z);
  sun.position.copy(target).addScaledVector(dir,70);
  shadow.autoUpdate=false;
  shadow.needsUpdate=enabled || !shadow.map;
  data.shadowAt=enabled ? now+80 : 0;
}

// A low frequency patch, with two smaller contact points. No render target or
// depth lookups required on devices where the full sun shadow is switched off.
export function contactShade(T, scene) {
  const n=64, pixels=new Uint8Array(n*n*4);
  for (let i=0; i<n*n; ++i) {
    const x=((i%n)+.5)*2/n-1, z=Math.abs((Math.floor(i/n)+.5)*2/n-1);
    const body=Math.max(0,1-x*x-z*z);
    const feet=Math.max(0,1-9*x*x-34*(z-.21)**2);
    pixels[4*i+3]=Math.round(255*(.47*body**3+.53*feet**2));
  }
  const map=new T.DataTexture(pixels,n,n,T.RGBAFormat);
  map.minFilter=map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,
    toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  const mesh=new T.Mesh(new T.PlaneGeometry(1.26,1.15),mat);
  mesh.name='Foot contact';
  mesh.rotation.set(-Math.PI/2,0,0,'YXZ');
  mesh.visible=false;
  scene.add(mesh);
  return function place(x,y,z,heading,height=0) {
    mesh.visible=Number.isFinite(y) && height<1.6;
    if (!mesh.visible) return;
    const air=Math.max(0,height);
    mesh.position.set(x,y+.018,z);
    mesh.rotation.y=-heading;
    mesh.scale.setScalar(1+air*.42);
    mat.opacity=.54*(1-air/1.6)**2;
  };
}

// Fine grain, broad weathering, vertical grain, and leaf contrast. These are
// uniforms so concrete, timber, plaster and plants share one compiled program.
const surfaces={
  aggregate: [.76,.36,0,0],
  limestone: [.37,.24,0,0],
  render:    [.17,.10,0,0],
  timber:    [.42,.28,1,0],
  terrain:   [.55,.41,0,.24],
  leaves:    [.76,.86,0,1]
};

export function coat(mat, kind, noise) {
  const values=surfaces[kind];
  if (!values || mat.userData.detail) return mat;
  mat.userData.detail=kind;
  const previous=mat.onBeforeCompile, key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'|surface1';
  mat.onBeforeCompile=function(shader,renderer) {
    previous.call(this,shader,renderer);
    shader.uniforms.uSurfaceNoise={value:noise};
    shader.uniforms.uSurface={value:values};
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSurface;')
      .replace('#include <project_vertex>',`#include <project_vertex>
        vec4 surfacePos=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          surfacePos=instanceMatrix*surfacePos;
        #endif
        vSurface=(modelMatrix*surfacePos).xyz;
        // Keep interpolation local, even 135 km from the origin. All three
        // frequencies repeat exactly across a 128m change of anchor.
        vSurface.xz-=floor(cameraPosition.xz/128.)*128.;`);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec3 vSurface;
        uniform sampler2D uSurfaceNoise;
        uniform vec4 uSurface;`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        // Skew the vertical projection so hedges and curved objects have no
        // UV seams. Both samples use mipmaps, including at grazing angles.
        vec2 plan=vSurface.xz+vSurface.y*vec2(.56,.72);
        vec2 timberUV=vec2((vSurface.x+vSurface.z)*1.875,vSurface.y*.16);
        vec2 grainUV=mix(plan*(86./128.),timberUV,uSurface.z);
        vec3 grain=texture2D(uSurfaceNoise,grainUV).rgb;
        vec3 stain=texture2D(uSurfaceNoise,plan*(11./128.)).rgb;
        float nearby=1.-smoothstep(144.,2500.,dot(vViewPosition,vViewPosition));
        float speck=(grain.r-.5)*nearby;
        float leaf=uSurface.w;
        float patina=(stain.g-.5)*uSurface.y + (grain.g-.5)*leaf*nearby;
        // Break up the lawn in warmer dry patches at two scales.
        float turf=step(.2,leaf)*(1.-step(.5,leaf))*smoothstep(.018,.086,diffuseColor.g-diffuseColor.r);
        float dry=smoothstep(.38,.80,stain.g*.72+grain.r*.28);
        diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.83,.84,.81),vec3(1.09,.96,.78),dry),turf);
        float pits=grain.b*nearby*.075*(1.-uSurface.z);
        diffuseColor.rgb*=max(vec3(.42),1.+speck*uSurface.x+patina-pits+
            leaf*(stain.r-.5)*vec3(.64,.18,-.26));`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor-.16*speck-.09*patina,.18,1.);`);
  };
  return mat;
}

// A shared leaf mask gives a detailed silhouette and cut-out shadows without
// sending thousands of high-poly trees through the renderer. Clusters are
// painted back to front, with less direct light under the branches.
let crownMap;
function crownTexture(T, random) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  const greens=['#243c27','#314e2e','#3d612e','#4b7238','#67853b','#80a248','#9fb458'];
  const clusters=[];
  for (let i=0;i<87;i++) {
    const angle=i*2.4, d=90*Math.sqrt(random());
    const x=128+d*Math.cos(angle), y=123+d*Math.sin(angle)*.95;
    clusters.push({x,y,r:19+random()*15,light:(217-y)/175+random()*.5});
  }
  ctx.strokeStyle='#574431';
  ctx.lineCap='round';
  for (let a=-2;a<=2;a++) {
    ctx.lineWidth=5-Math.abs(a);
    ctx.beginPath(); ctx.moveTo(128,223);
    ctx.quadraticCurveTo(128+6*a,173,128+40*a,130+random()*18);
    ctx.stroke();
  }
  for (const {x,y,r,light} of clusters.sort((a,b)=>a.light-b.light)) {
    for (let j=0;j<72;j++) {
      const a=random()*Math.PI*2, t=Math.sqrt(random());
      const dx=r*t*Math.cos(a), dy=r*t*Math.sin(a)*.88;
      const shade=Math.floor(light*3.25+random()*2.5-dy/13-t);
      ctx.fillStyle=greens[Math.min(6,Math.max(0,shade))];
      ctx.beginPath();
      ctx.ellipse(x+dx,y+dy,2+random()*5,1.7+random()*2,a+random(),0,Math.PI*2);
      ctx.fill();
    }
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

// All vegetation and wavelets share one clock, including across teleports.
export const windTime={value:0};

export function treeCrown(T,radius,random,sun,bloom=0) {
  crownMap ??= crownTexture(T,random);
  // Arc the leaf sprays and calculate normals from the centre of the whole
  // tree. The outer sprays break up the rim when trees are viewed in a row.
  const pos=[],uv=[],normals=[],index=[];
  function spray(a,ox,oy,oz,size,bend) {
    const ca=Math.cos(a),sa=Math.sin(a),base=pos.length/3;
    for(let j=0;j<9;j++){
      const x=j%3-1, y=Math.floor(j/3)-1;
      const z=(.35*(1-x*x)-.31*y*y+.07*y)*bend;
      const X=ox+size*(ca*x-sa*z), Y=oy+size*y, Z=oz+size*(sa*x+ca*z);
      const k=base+j;
      pos.push(radius*X,radius*Y,radius*Z);
      normals.push(X,.78+Y*.63,Z);
      uv.push(.5+.5*x,.5+.5*y);
      if (x<1 && y<1) index.push(k,k+1,k+3,k+1,k+4,k+3);
    }
  }
  for(let i=0;i<3;i++) spray(i*Math.PI/3,0,.07*i,0,1.1-.08*i,i===1?-1:1);
  for(let i=0;i<4;i++){
    const a=i*1.571+.38, side=.72+.08*Math.sin(13*a);
    spray(a+1.57,Math.cos(a)*side,Math.sin(5*a)*.39,Math.sin(a)*side,.47,1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);
  const mat=new T.MeshLambertMaterial({map:crownMap,side:T.DoubleSide,alphaTest:.42});
  mat.userData.canopy=true;
  mat.customProgramCacheKey=()=>'canopy2';
  mat.onBeforeCompile=sh=>{
    sh.uniforms.uBreeze=windTime;
    sh.uniforms.uRay={value:sun};
    sh.uniforms.uBloom={value:bloom};
    sh.vertexShader='uniform float uBreeze; varying float vTwig;\n'+sh.vertexShader
      .replace('#include <project_vertex>',`
        vec3 anchor=modelMatrix[3].xyz;
        #ifdef USE_INSTANCING
          anchor=(modelMatrix*instanceMatrix[3]).xyz;
        #endif
        float phase=dot(mod(anchor.xz,128.),vec2(.31,.17));
        vTwig=fract(phase*4.137);
        float flow=sin(uBreeze*1.18+phase+position.y*.48);
        transformed.xz+=vec2(.032,.014)*(flow+.3*sin(phase+uBreeze*2.4+position.x))*uv.y;
        #include <project_vertex>`);
    sh.fragmentShader='uniform vec3 uRay; uniform float uBloom; varying float vTwig;\n'+sh.fragmentShader
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal *= faceDirection;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        float cluster=uBloom*smoothstep(.10,.32,diffuseColor.g);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.g*vec3(1.59,.94,2.83),cluster);
        diffuseColor.rgb*=mix(vec3(.81,.91,.92),vec3(1.26,1.10,.85),vTwig);`)
      .replace('#include <opaque_fragment>',`
        vec3 ray=mat3(viewMatrix)*uRay;
        float transmit=pow(max(0.,dot(-normalize(vViewPosition),ray)),3.);
        #if NUM_DIR_LIGHTS > 0
          outgoingLight+=diffuseColor.rgb*directionalLights[0].color*vec3(.61,.50,.25)*transmit;
        #endif
        #include <opaque_fragment>`);
  };
  return new T.Mesh(geo,mat);
}

// River and lake polygons follow the surveyed elevations. Perturb only their
// optical normals so shore edges and the physical water level remain fixed.
export function stillWater(T,color,map,sun,horizon,zenith){
  const mat=new T.MeshStandardMaterial({color,roughness:.24,metalness:.07,side:T.DoubleSide});
  mat.customProgramCacheKey=()=>'inland-water1';
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uFlowTime:windTime,uRippleMap:{value:map},
      uSunDir:{value:sun},uHaze:{value:horizon},uZenith:{value:zenith}});
    sh.vertexShader='varying vec2 vFlow;\n'+sh.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vFlow=(modelMatrix*vec4(transformed,1.)).xz-floor(cameraPosition.xz/128.)*128.;`);
    sh.fragmentShader=`varying vec2 vFlow;
      uniform vec3 uSunDir, uHaze, uZenith;
      uniform float uFlowTime;
      uniform sampler2D uRippleMap;\n`+sh.fragmentShader
      .replace('#include <normal_fragment_maps>',`
        vec2 a=texture2D(uRippleMap,vFlow*vec2(11.,21.)/128.+uFlowTime*vec2(.012,.017)).xy;
        vec2 b=texture2D(uRippleMap,vFlow.yx*vec2(29.,13.)/128.-uFlowTime*vec2(.024,.013)).xy;
        vec2 ripple=(a+b-1.)*mix(.26,.05,smoothstep(20.,140.,length(vViewPosition)));
        normal=mat3(viewMatrix)*normalize(vec3(ripple.x,1.,ripple.y));`)
      .replace('#include <opaque_fragment>',`
        vec3 V=normalize(vViewPosition);
        vec3 R=reflect(-V,normal)*mat3(viewMatrix);
        float fres=pow(1.-clamp(dot(V,normal),0.,1.),4.);
        vec3 sky=mix(uHaze,uZenith,smoothstep(0.,.68,R.y));
        float glint=pow(max(dot(R,uSunDir),0.),720.);
        outgoingLight=mix(outgoingLight,sky,.045+.72*fres);
        outgoingLight+=vec3(1.,.84,.61)*glint*min(1.,uZenith.b*3.)*3.;
        #include <opaque_fragment>`);
  };
  return mat;
}

// A short fringe in the verge draws the transition from grass to gravel.
// Each sample gives the foot of a tuft. The taper and wind are vertex work.
export function grassBorder(T,random,points){
  const pos=[],colors=[];
  for(let i=0;i<8;i++){
    const a=random()*6.28, x=random()*.12-.06, z=random()*.12-.06;
    const w=.006+random()*.009, dx=Math.cos(a)*w,dz=Math.sin(a)*w;
    pos.push(x-dx,-.02,z-dz,x+dx,-.02,z+dz,x-dz*2,.046+.062*random(),z+dx*2);
    colors.push(.095,.21,.052,.12,.24,.058,.39,.55,.16);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  mat.customProgramCacheKey=()=>'verge1';
  mat.onBeforeCompile=sh=>{
    sh.uniforms.uWind=windTime;
    sh.vertexShader='uniform float uWind;\n'+sh.vertexShader.replace('#include <project_vertex>',`
      vec2 base=instanceMatrix[3].xz;
      float nearby=1.-smoothstep(11.,32.,distance(cameraPosition.xz,base));
      float gust=sin(uWind*1.72+dot(mod(base,32.),vec2(.45,.8)));
      transformed.x+=.23*max(position.y,0.)*gust;
      transformed.y=mix(-.044,transformed.y,nearby);
      #include <project_vertex>`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal *= faceDirection;');
  };
  const mesh=new T.InstancedMesh(geo,mat,points.length);
  const m=new T.Matrix4();
  points.forEach(([x,y,z],i)=>mesh.setMatrixAt(i,m.makeRotationY(random()*6.28).setPosition(x,y,z)));
  mesh.receiveShadow=true;
  mesh.userData.noCollide=true;
  return mesh;
}

// Sample the depth already drawn by RenderPass, in OutputPass. Opposite
// slopes of inverse depth cancel on a plane. At an inside corner the two
// slopes point towards the eye, indicating a loss of ambient light.
// No normal buffer, second scene draw or temporal history is required.
export function contactOutput(T,composer,output,camera){
  const mat=output.material, sample='gl_FragColor = texture2D( tDiffuse, vUv );';
  if(!mat.fragmentShader.includes(sample)) return;
  // The last pass goes directly to the canvas. Keep the colour/depth pair
  // together across frames instead of alternating the two bloom targets.
  output.needsSwap=false;
  for(const rt of [composer.readBuffer,composer.writeBuffer]){
    rt.depthTexture=new T.DepthTexture(rt.width,rt.height,T.UnsignedIntType);
  }
  const texel=new T.Vector2(), projection=new T.Vector4();
  Object.assign(mat.uniforms,{uSceneDepth:{value:null},uTexel:{value:texel},uCamera:{value:projection}});
  mat.fragmentShader=mat.fragmentShader.replace('void main() {',`
    uniform highp sampler2D uSceneDepth;
    uniform vec2 uTexel;
    uniform vec4 uCamera; // near, 1 - near/far, focal length in pixels, enabled
    float crease(vec2 delta, float z, float dz, float r) {
      vec2 pair=vec2(texture2D(uSceneDepth,vUv+delta).x,texture2D(uSceneDepth,vUv-delta).x);
      vec2 h=(vec2(z)-pair)*dz;
      // Reject depth jumps onto unrelated objects. Use both directions for
      // this test so a steep but planar floor cannot produce a dark band.
      float range=1.-smoothstep(.045,clamp(6.*r,.16,.58),max(abs(h.x),abs(h.y)));
      vec2 slope=h*inversesqrt(h*h+vec2(r*r));
      return max(0.,slope.x+slope.y-.055)*range;
    }
    float contact(){
      float z=texture2D(uSceneDepth,vUv).x;
      float d=uCamera.x/(1.-z*uCamera.y);
      if(d>38. || uCamera.w<.5) return 1.;
      float dz=d*d*uCamera.y/uCamera.x;
      float scale=d/uCamera.z;
      // Rotate opposite pairs per pixel. Fixed offsets would leave copies
      // of each silhouette on nearby walls. Keep the pattern time-invariant.
      float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      float angle=seed*3.141593;
      vec2 axis=vec2(cos(angle),sin(angle));
      float px=clamp(.105/scale,2.4,13.);
      float shade=0.;
      for(int i=0;i<6;i++){
        float fraction=(float(i)+fract(seed*7.43))*(1./6.);
        float stepPx=max(1.2,px*(.07+1.26*fraction*fraction));
        shade+=crease(axis*uTexel*stepPx,z,dz,stepPx*scale);
        axis=mat2(.36236,.93204,-.93204,.36236)*axis;
      }
      return 1.-min(.39,.079*shade)*(1.-smoothstep(14.,38.,d));
    }
    // Resolve diagonal one-pixel edges left by the single-sample bloom
    // buffer. Preserve flat areas and crisp horizontal/vertical trim.
    vec3 edgeColour(vec3 c){
      vec2 a=uTexel*.55,b=vec2(a.x,-a.y);
      vec3 nw=texture2D(tDiffuse,vUv-a).rgb, ne=texture2D(tDiffuse,vUv+b).rgb;
      vec3 sw=texture2D(tDiffuse,vUv-b).rgb, se=texture2D(tDiffuse,vUv+a).rgb;
      vec3 l=vec3(.213,.715,.072);
      vec2 g=abs(vec2(dot(ne+se-nw-sw,l),dot(sw+se-nw-ne,l)));
      float weight=smoothstep(.034,.23,min(g.x,g.y)/(.22+dot(c,l)));
      return mix(c,.25*(nw+ne+sw+se),.64*weight);
    }
    void main() {`).replace(sample,sample+'\n gl_FragColor.rgb=edgeColour(gl_FragColor.rgb)*contact();');
  const render=output.render.bind(output);
  output.render=(renderer,write,read,...args)=>{
    mat.uniforms.uSceneDepth.value=read.depthTexture;
    texel.set(1/read.width,1/read.height);
    projection.set(camera.near,1-camera.near/camera.far,
      .5*read.height*camera.projectionMatrix.elements[5],output.contact && read.depthTexture ? 1 : 0);
    render(renderer,write,read,...args);
  };
}
