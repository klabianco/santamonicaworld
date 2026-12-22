// One astronomical clock for the main world, the pool and the zoo. A local
// hour is optional and only used for a deliberate preview or a test link.
const pacific = 'America/Los_Angeles';
const zones = {kyoto:'Asia/Tokyo', paris:'Europe/Paris', starbase:'America/Chicago'};
const home = {id:'sm', lat:34.0195, lon:-118.4912, tz:pacific};
const wharf = {id:'sf', lat:37.784, lon:-122.402, tz:pacific};
export const zooLocation = {id:'zoo', lat:32.7353, lon:-117.1490, tz:pacific};
const locations = new WeakMap();

export function skyLocation(place, inSF) {
  if (!place?.frame) return inSF ? wharf : home;
  if (!locations.has(place)) locations.set(place, {
    id:place.id, lat:place.frame.lat0, lon:place.frame.lon0, tz:zones[place.id] || pacific
  });
  return locations.get(place);
}

const clocks = new Map();
function localParts(ms, zone) {
  if (!clocks.has(zone)) clocks.set(zone, new Intl.DateTimeFormat('en-US',{
    timeZone:zone, hourCycle:'h23', year:'numeric', month:'numeric', day:'numeric',
    hour:'numeric', minute:'numeric', second:'numeric'
  }));
  const result = {};
  for (const {type,value} of clocks.get(zone).formatToParts(ms)) {
    if (type !== 'literal') result[type] = +value;
  }
  return result;
}

export function skyTime(location, hour, now = Date.now()) {
  if (hour == null || hour === '' || !Number.isFinite(+hour)) return now;
  // Resolve the requested local time on the location's date, even if the
  // browser lives in a different zone or the UTC offset changed that day.
  const {tz} = location, today = localParts(now, tz);
  const clockHour = ((+hour%24)+24)%24;
  const target = Date.UTC(today.year,today.month-1,today.day) + Math.round(clockHour*3600000);
  let instant = target;
  for (let i=0; i<2; ++i) {
    const p = localParts(instant, tz);
    const wall = Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);
    const offset = wall - Math.floor(instant/1000)*1000;
    if (instant === target - offset) break;
    instant = target - offset;
  }
  return instant;
}

const rad = Math.PI/180;
export function sunPosition(G, time) {
  const d = time/86400000 + 2440587.5 - 2451545.0;
  const g = (357.529 + .98560028*d)*rad, q = 280.459 + .98564736*d;
  const L = (q + 1.915*Math.sin(g) + .020*Math.sin(2*g))*rad, e = (23.439 - .00000036*d)*rad;
  const RA = Math.atan2(Math.cos(e)*Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e)*Math.sin(L));
  const gmst = ((18.697374558 + 24.06570982441908*d) % 24 + 24) % 24;
  const H = (gmst*15 + G.lon)*rad - RA, lat = G.lat*rad;
  const alt = Math.asin(Math.sin(lat)*Math.sin(dec) + Math.cos(lat)*Math.cos(dec)*Math.cos(H));
  const az = Math.atan2(-Math.sin(H), Math.tan(dec)*Math.cos(lat) - Math.sin(lat)*Math.cos(H));
  return {alt, az, G}; // Azimuth is clockwise from north.
}

const unit = x => Math.max(0, Math.min(1,x));
export function daylight({alt,az}, hasPhoto) {
  const deg = alt/rad, day = unit((deg+4)/16), night = unit(-(deg+2)/8);
  const golden = unit(1-Math.abs(deg-3)/10);
  // Ease the panorama in over ten degrees of sun elevation. A few minutes'
  // difference between nearby cities should never switch all clouds at once.
  const x = hasPhoto ? unit((deg-4)/10) : 0, photoMix = x*x*(3-2*x);
  const twilight = unit(1 - Math.abs(deg+3)/6);
  const mode = photoMix === 1 ? 'photo' : photoMix ? 'blend' : 'phys';
  return {alt, az, deg, day, night, golden, twilight, mode, photoMix, wantsPhoto:deg>3,
    exposure:.53*(1 + .19*golden + .28*night)};
}

// Reuse the same sky shader, panorama and star geometry. Different camera
// clipping planes and scene lifetimes only require separate transforms.
export function createWorldSky(T, Sky, random) {
  const dome = new Sky(), shader = dome.material, u = shader.uniforms;
  u.turbidity.value = 3.5;
  u.rayleigh.value = 1.1;
  u.mieCoefficient.value = .004;
  u.mieDirectionalG.value = .86;
  // At night the atmospheric shader alone leaves a permanent dusk glow.
  // Fade to the same horizon and zenith used for the surface reflections.
  u.photoMix = {value:0};
  u.skyPhoto = {value:null};
  u.twilight = {value:0};
  u.duskRim = {value:new T.Color(.36,.30,.38)};
  u.duskTop = {value:new T.Color(.03,.075,.18)};
  u.nightAmount = {value:0};
  u.nightRim = {value:new T.Color(.035,.057,.11)};
  u.nightTop = {value:new T.Color(.0025,.010,.040)};
  shader.fragmentShader = `uniform float nightAmount, twilight, photoMix;
    uniform vec3 nightRim, nightTop, duskRim, duskTop;
    uniform sampler2D skyPhoto;
    ` + shader.fragmentShader.replace('#include <tonemapping_fragment>', `
      float lowSky = exp(-6.0 * max(0.0, direction.y));
      float sunward = pow(max(0.0, dot(direction, vSunDirection)), 4.0);
      vec3 rim = duskRim + sunward * vec3(.88,.11,-.22);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(duskTop,rim,lowSky), twilight);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(nightTop,nightRim,lowSky), nightAmount);
      if (photoMix > 0.0) {
        vec2 mapUV = vec2(atan(direction.z,direction.x)*.15915494, asin(clamp(direction.y,-1.,1.))*.31830989) + .5;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, texture2D(skyPhoto,mapUV).rgb, photoMix);
      }
      #include <tonemapping_fragment>`);
  const points = [], colors = [];
  for (let i=0; i<900; ++i) {
    const a = random()*2*Math.PI, y = 1-random()*.95, h = Math.sqrt(1-y*y);
    points.push(Math.cos(a)*h, y, Math.sin(a)*h);
    const c = (.14 + .86*random()**3)*unit(y*6);
    colors.push(.91*c,.95*c,c);
  }
  const stars = new T.BufferGeometry();
  stars.setAttribute('position',new T.Float32BufferAttribute(points,3));
  stars.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const starMaterial = new T.PointsMaterial({vertexColors:true, size:1.8,
    sizeAttenuation:false, transparent:true, opacity:0, fog:false, depthWrite:false});
  const north = new T.Vector3(0,0,-1), east = new T.Vector3(1,0,0);
  const light = new T.Vector3().setFromSphericalCoords(1,52*rad,150*rad), solar = u.sunPosition.value;
  solar.copy(light);
  const horizon = new T.Color(0xa9cfe6), top = new T.Color(0x2f74cc);
  let state, background = null;

  function set(sun, photo, photoHorizon, N=north, E=east) {
    state = daylight(sun, !!photo);
    const {alt,az,day,night,golden,twilight,mode,photoMix} = state;
    const dir = (v,el,bearing) => v.copy(N).multiplyScalar(Math.cos(bearing)*Math.cos(el))
      .addScaledVector(E,Math.sin(bearing)*Math.cos(el)).setY(Math.sin(el)).normalize();
    dir(solar,alt,az);
    // Approximate moonlight on the opposite side, kept above the horizon.
    if (night>.5) dir(light,.75,az+Math.PI);
    else light.copy(solar).setY(Math.max(.06,solar.y)).normalize();
    u.twilight.value = twilight;
    u.nightAmount.value = night;
    u.photoMix.value = photoMix;
    u.skyPhoto.value = photoMix ? photo : null;
    starMaterial.opacity = .9*night;
    background = mode === 'photo' ? photo : null;
    horizon.setRGB((.66+.29*golden)*day,(.81-.19*golden)*day,(.9-.45*golden)*day)
      .lerp(u.duskRim.value,twilight).lerp(u.nightRim.value,night);
    if (photoHorizon) horizon.lerp(photoHorizon,photoMix);
    top.setRGB((.18+.24*golden)*day,(.45-.17*golden)*day,(.80-.46*golden)*day)
      .lerp(u.duskTop.value,twilight).lerp(u.nightTop.value,night);
    return state;
  }

  function attach(scene, reflections = false) {
    const sky = scene.userData.sky = new T.Mesh(dome.geometry,shader);
    sky.scale.setScalar(3500);
    sky.frustumCulled = false;
    scene.add(sky);
    if (reflections) return;
    const layer = scene.userData.stars = new T.Points(stars,starMaterial);
    layer.visible = false;
    layer.frustumCulled = false;
    scene.add(layer);
  }

  function follow(scene, camera, underwater = false) {
    const {sky,stars} = scene.userData;
    scene.background = underwater ? scene.fog.color : background;
    sky.visible = !underwater && !background;
    stars.visible = !underwater && starMaterial.opacity > .045;
    if (sky.visible) sky.position.copy(camera.position);
    if (stars.visible) {
      stars.position.copy(camera.position);
      stars.scale.setScalar(camera.far*.98);
    }
  }

  // The zoo's scenery uses untonemapped colors. Render the sky first with
  // world exposure, without changing the animals, signs, or shadow settings.
  const backdrop = new T.Scene();
  attach(backdrop);
  function drawBehind(renderer, scene, camera) {
    follow(backdrop,camera);
    const {toneMapping,toneMappingExposure,autoClear} = renderer;
    try {
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = state.exposure;
      renderer.autoClear = true;
      renderer.render(backdrop,camera);
      renderer.toneMapping = toneMapping;
      renderer.toneMappingExposure = toneMappingExposure;
      renderer.autoClear = false;
      renderer.render(scene,camera);
    } finally {
      renderer.toneMapping = toneMapping;
      renderer.toneMappingExposure = toneMappingExposure;
      renderer.autoClear = autoClear;
    }
  }

  // The surface shaders read the same live values as the dome, including
  // partial cloud cover at the edges of the day and an absent panorama.
  const waterUniforms = {uSkyHor:{value:horizon}, uSkyTop:{value:top},
    uSkyMap:u.skyPhoto, uSkyMix:u.photoMix};
  return {attach, set, follow, drawBehind, light, solar, horizon, top, waterUniforms,
    get state(){ return state; }};
}
