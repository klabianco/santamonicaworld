// Street-level realism for Santa Monica: leafy crowns in place of smooth
// balls, and glass that shows a room behind it. No textures of its own.

// Turn "a ball of leaves here" into overlapping boughs around a dark heart.
// Calls on the same group and colour are merged, so a tree with six balls is
// two draws however many boughs it takes.
export function leafMaker(T, crown, merge) {
  const mean = new T.Color(0x46692f), golden = Math.PI*(3 - Math.sqrt(5));
  let seed = 0;
  return function leafBlob(group, material, r, x, y, z, sy = 1, sx = 1) {
    if (r < .3) {   // blossom, not foliage
      const c = new T.Mesh(new T.IcosahedronGeometry(r, 1), material);
      c.position.set(x, y, z); c.scale.set(sx, sy, sx); group.add(c); return;
    }
    const hex = material.color.getHex(), store = group.userData.leafy ??= {};
    const boughs = [], one = (R, px, py, pz) => {
      const m = crown(R, 101 + (seed++ % 40)), g = m.geometry;
      g.scale(r > 2 ? 1 : sx, r > 2 ? .85 : sy, r > 2 ? 1 : sx); g.translate(px, py, pz); boughs.push(g); return m.material;
    };
    let leaves;
    if (r <= 2) leaves = one(r, x, y, z);
    else {        // big domes: small boughs all over the surface, so the leaves stay leaf-sized
      const n = Math.min(26, Math.round(3.2*r)), R = Math.max(1.35, r*.4);
      for (let i = 0; i < n; i++) {
        const v = 1 - 1.75*(i + .5)/n, h = Math.sqrt(1 - v*v), a = i*golden + r;
        leaves = one(R*(.85 + .3*((i*7) % 5)/4), x + Math.cos(a)*h*r*.8*sx, y + v*r*.8*sy, z + Math.sin(a)*h*r*.8*sx);
      }
    }
    const heart = new T.IcosahedronGeometry(r*.68, 1); heart.scale(sx, sy, sx); heart.translate(x, y, z);
    const had = store[hex];
    if (had) {
      had.leaves.geometry = merge([had.leaves.geometry, ...boughs]);
      had.heart.geometry = merge([had.heart.geometry, heart]);
      return;
    }
    const c = material.color, k = (a, b) => Math.min(7, .25 + .75*a/b);
    leaves.color.setRGB(k(c.r, mean.r), k(c.g, mean.g), k(c.b, mean.b)).multiplyScalar(.8);
    const dark = new T.MeshStandardMaterial({color:c.clone().multiplyScalar(.22), roughness:1});
    const made = store[hex] = {leaves:new T.Mesh(boughs.length > 1 ? merge(boughs) : boughs[0], leaves), heart:new T.Mesh(heart, dark)};
    group.add(made.heart, made.leaves);
  };
}

function patch(mat, name, vertex, edits) {
  const before = mat.onBeforeCompile, key = mat.customProgramCacheKey();
  mat.onBeforeCompile = function(sh, renderer) {
    before.call(this, sh, renderer);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + vertex[0])
      .replace('#include <project_vertex>', '#include <project_vertex>\n' + vertex[1]);
    for (const [at, code] of edits) sh.fragmentShader = sh.fragmentShader.replace(at, code);
  };
  mat.customProgramCacheKey = () => key + '|' + name;
  return mat;
}

// A shop window: a lit room 4 m wide behind the glass, drawn by following the
// view ray into a box (walls, floor, ceiling lights, shelves), with the
// street's reflection on top. The window's own uv gives its height.
export function roomGlass(mat) {
  mat.defines = {...mat.defines, USE_UV:''};
  return patch(mat, 'room1', ['varying vec3 vRoomP, vRoomN;',
    'vRoomP=(modelMatrix*vec4(transformed,1.)).xyz; vRoomN=mat3(modelMatrix)*objectNormal;'], [
    ['#include <common>', `#include <common>
      varying vec3 vRoomP, vRoomN;
      float roomHash(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5); }`],
    ['#include <color_fragment>', `#include <color_fragment>
      vec3 roomCol=vec3(0.);
      { vec3 N=normalize(vRoomN), V=normalize(vRoomP-cameraPosition);
        if(dot(N,V)>0.) N=-N;
        if(abs(N.y)<.5){
          vec3 A=vec3(N.z,0.,-N.x); float along=dot(vRoomP,A)/4., cell=floor(along);
          vec3 p=vec3(fract(along)*4., .3+vUv.y*2.2, 0.);
          vec3 d=vec3(dot(V,A), V.y, max(.02,-dot(V,N)));
          float id=roomHash(vec2(cell, floor(dot(vRoomP,N)*.5))), deep=4.+3.*id;
          vec3 e=vec3(d.x>0.?4.:0., d.y>0.?3.1:0., deep), t=(e-p)/(abs(d)+1e-4)*sign(d+1e-6);
          float s=min(t.x,min(t.y,t.z)); vec3 q=p+d*s;
          vec3 wall=mix(vec3(.62,.57,.49),vec3(.42,.46,.47),id);
          if(s==t.y) roomCol=d.y>0. ? vec3(.5)+vec3(1.7,1.55,1.3)*step(.86,cos(q.z*2.6))*step(.8,cos((q.x-2.)*1.57)) : vec3(.30,.23,.17)*(.8+.2*step(.5,fract(q.x*2.)));
          else { float u=s==t.z?q.x:q.z; roomCol=wall;
            // most shops: a few shelves of small things, in one family of colours; the rest are bare walls with a picture or a counter
            float row=q.y*2.1, shelf=step(.25,q.y)*step(q.y,2.05)*step(.38,id), goods=roomHash(floor(vec2(u*9.,row))+cell);
            float tall=.35+.5*goods, on=step(fract(row),tall)*step(.12,fract(u*9.))*step(.16,goods);
            vec3 item=mix(vec3(.16+.5*fract(goods*7.3)),mix(vec3(.5,.36,.24),vec3(.28,.36,.44),step(.5,fract(id*9.)))*(.5+fract(goods*13.7)),.55);
            float board=1.-step(.07,fract(row)), fine=1.-smoothstep(9.,30.,distance(vRoomP,cameraPosition));
            vec3 stock=mix(wall*.55,item,on); stock=mix(stock,vec3(.55,.5,.43),board);
            roomCol=mix(wall,mix(wall*.62,stock,fine),shelf);
            float art=step(abs(u-2.),.7)*step(abs(q.y-1.6),.45)*(1.-step(.38,id)); roomCol=mix(roomCol,vec3(.2,.24,.27),art); }
          roomCol*=.26*mix(1.,.4,q.z/deep);
          diffuseColor.rgb=vec3(.02);
        }
      }`],
    ['#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance=roomCol;']
  ]);
}

// The city's generic windows: two panes a cell (the layout of winTex). Each
// window gets its own blinds and darkness, and real glass over it.
export function paneGlass(mat) {
  return patch(mat, 'pane1', ['', ''], [
    ['#include <common>', '#include <common>\nfloat paneK=0.;\nfloat paneHash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }'],
    ['#include <color_fragment>', `#include <color_fragment>
      { vec2 c=fract(vMapUv)*128.; c.y=128.-c.y; float right=step(64.,c.x); c.x-=right*56.;
        vec2 q=(c-vec2(18.,26.))/vec2(34.,50.);
        vec2 aa=fwidth(vMapUv)*3.;
        if(q.x>.04&&q.x<.96&&q.y>.04&&q.y<.96&&abs(q.x-.5)>.045&&abs(q.y-.475)>.03){
          float near=1.-smoothstep(.12,.7,max(aa.x,aa.y));
          vec2 id=floor(vMapUv)*vec2(2.,1.)+vec2(right,0.);
          float h=paneHash(id), blind=step(q.y,h*1.5-.45), slat=.86+.14*step(.35,fract(q.y*16.));
          vec3 inside=mix(vec3(.018,.022,.026),vec3(.05,.045,.036),fract(h*9.));
          vec3 look=mix(inside,vec3(.42,.39,.33)*mix(1.,slat,near),blind*.8);
          diffuseColor.rgb=mix(diffuseColor.rgb,look,.55+.4*near); paneK=near;
        }
      }`],
    ['#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.06,paneK);']
  ]);
}
