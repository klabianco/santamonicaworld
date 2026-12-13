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
  render:    [.33,.15,0,0],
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

export function treeCrown(T,radius,random) {
  crownMap ??= crownTexture(T,random);
  // Three bowed, interleaved sprays of leaves. The centre folds keep the
  // canopy dimensional from high angles. All share one instanced material.
  const pos=[],uv=[],normals=[],index=[];
  for (let i=0;i<3;i++) {
    const a=i*Math.PI/3, ca=Math.cos(a), sa=Math.sin(a);
    for (let j=0;j<9;j++) {
      const x=j%3-1, y=Math.floor(j/3)-1;
      const z=(.35*(1-x*x)-.31*y*y+.07*y)*(i===1 ? -1:1);
      const r=radius*(1.19-.08*i), offset=i*9+j;
      pos.push(r*(ca*x-sa*z),r*(y+.055*i),r*(sa*x+ca*z));
      normals.push(ca*x*.54, .78+.2*y,sa*x*.54);
      uv.push(.5+.5*x,.5+.5*y);
      if (x<1 && y<1) index.push(offset,offset+1,offset+3,offset+1,offset+4,offset+3);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);
  const mat=new T.MeshLambertMaterial({map:crownMap,side:T.DoubleSide,alphaTest:.4});
  mat.userData.canopy=true;
  // The two sides of each spray receive light as a volume of translucent leaves.
  mat.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal *= faceDirection;');
  };
  return new T.Mesh(geo,mat);
}
