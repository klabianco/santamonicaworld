// Earthskip — Interactive Musical Instruments (Digital Piano, Acoustic Guitar & Ukulele)
// Self-contained ES module: zero external dependencies, Web Audio synthesis with living-room
// impulse reverb, full 88-key 3D ivory/ebony keyboard bed with runtime keybed alignment,
// articulated 3D pianist hands, 3D left-hand fretting + right-hand strumming/plucking on
// guitar & ukulele, vibrating 3D strings, and sleek dark-glass HUD.

export function installInstruments(THREE, group, room, api, {home=false}={}) {
  const y2 = room?.y2 || 2.63;
  const std = api?.std || ((c, r = 0.72, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }));
  const invMat = new THREE.Matrix4();
  const tmpFwd = new THREE.Vector3();

  function worldPt(x, y, z) {
    return group.localToWorld(new THREE.Vector3(x, y, z));
  }

  function localForward(heading) {
    group.updateWorldMatrix(true, false);
    invMat.copy(group.matrixWorld).invert();
    return tmpFwd.set(Math.cos(heading), 0, Math.sin(heading)).transformDirection(invMat);
  }

  // Track everything we add or hide in the 3D scene for spotless dispose()
  const addedObjects = [];
  const ownedGeos = [];
  const ownedMats = [];
  const restoredOnDispose = [];
  function trackGeo(g) { ownedGeos.push(g); return g; }
  function trackMat(m) { ownedMats.push(m); return m; }
  function addToParent(parent, obj) {
    obj.userData.noBatch = true;
    obj.traverse(ch => { ch.userData.noBatch = true; });
    parent.add(obj);
    addedObjects.push({ parent, obj });
    return obj;
  }

  // =========================================================================
  // 1. WEB AUDIO SYNTHESIS ENGINE
  //    Lazy AudioContext, subtle living-room reverb, realistic multi-partial
  //    piano with inharmonicity & damper release, and exact-pitch Karplus-Strong
  //    acoustic guitar (steel) & ukulele (nylon) plucked strings.
  // =========================================================================
  let audioCtx = null;
  let dryBus = null;
  let wetBus = null;
  const pluckBufferCache = new Map();
  const activePianoVoices = new Map(); // midi -> { release() }

  function buildRoomImpulse(ctx) {
    const dur = 0.48;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, 3.1);
        const white = Math.random() * 2 - 1;
        lp += (white - lp) * (0.28 - 0.14 * t);
        data[i] = lp * env * 0.65;
      }
      // Distinct wooden-room early reflections (12 ms, 23 ms, 37 ms)
      const taps = ch === 0 ? [[0.012, 0.32], [0.024, 0.21], [0.039, 0.14]] : [[0.014, 0.30], [0.027, 0.20], [0.043, 0.13]];
      for (const [sec, amp] of taps) {
        const idx = Math.floor(sec * ctx.sampleRate);
        if (idx < len) data[idx] += amp;
      }
    }
    return buf;
  }

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();

      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -13;
      comp.knee.value = 18;
      comp.ratio.value = 3.8;
      comp.attack.value = 0.003;
      comp.release.value = 0.15;

      const masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.84;
      comp.connect(masterGain);
      masterGain.connect(audioCtx.destination);

      dryBus = audioCtx.createGain();
      dryBus.gain.value = 0.92;
      dryBus.connect(comp);

      // Subtle living-room wooden acoustics (parallel wet bus)
      try {
        const conv = audioCtx.createConvolver();
        conv.buffer = buildRoomImpulse(audioCtx);
        const wetFilter = audioCtx.createBiquadFilter();
        wetFilter.type = 'lowpass';
        wetFilter.frequency.value = 3600;
        wetBus = audioCtx.createGain();
        wetBus.gain.value = 0.20;
        wetBus.connect(conv).connect(wetFilter).connect(comp);
      } catch (_) {
        wetBus = null;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function playPianoAudio(midi, velocity = 0.85, sustained = false) {
    const ctx = ensureAudio();
    if (!ctx || !dryBus) return;
    const now = ctx.currentTime;
    const freq = midiToFreq(midi);
    // Natural acoustic piano decay: bass rings rich & long (~2.7 s), high treble crisp (~0.85 s)
    const decay = Math.max(0.82, Math.min(2.75, 2.75 - (midi - 36) * 0.033));
    const vel = Math.max(0.25, Math.min(1, velocity));

    // Gently fade previous voice on the same key to prevent voice pileup
    const prevVoice = activePianoVoices.get(midi);
    if (prevVoice) prevVoice.release(0.06);

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(0.25 * vel, now + 0.005);
    voiceGain.gain.exponentialRampToValueAtTime(0.135 * vel, now + 0.14);
    voiceGain.gain.exponentialRampToValueAtTime(0.0004, now + decay);

    // Warm soundboard body warmth + hammer brightness envelope
    const bodyEq = ctx.createBiquadFilter();
    bodyEq.type = 'peaking';
    bodyEq.frequency.value = 250;
    bodyEq.Q.value = 1.1;
    bodyEq.gain.value = midi < 66 ? 2.8 : 1.4;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.72;
    const peakCut = Math.min(9800, freq * (6.2 + vel * 2.6));
    const tailCut = Math.min(2500, freq * 2.3);
    filter.frequency.setValueAtTime(peakCut, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(300, tailCut), now + decay * 0.62);

    filter.connect(bodyEq).connect(voiceGain);
    voiceGain.connect(dryBus);
    if (wetBus) voiceGain.connect(wetBus);

    // Real-piano string stiffness inharmonicity: f_n = n * f * sqrt(1 + B * n^2)
    const B = midi < 54 ? 0.00014 : 0.00024;
    const partialFreq = n => freq * n * Math.sqrt(1 + B * n * n);

    const oscs = [];
    // Fundamental unison pair (warm triangle + slight-detuned sine for chorus bloom)
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    const g1 = ctx.createGain();
    g1.gain.value = 0.68;
    osc1.connect(g1).connect(filter);
    oscs.push(osc1);

    const osc1b = ctx.createOscillator();
    osc1b.type = 'sine';
    osc1b.frequency.setValueAtTime(freq, now);
    osc1b.detune.setValueAtTime(0.85, now);
    const g1b = ctx.createGain();
    g1b.gain.value = 0.42;
    osc1b.connect(g1b).connect(filter);
    oscs.push(osc1b);

    // 2nd harmonic (rich octave body)
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(partialFreq(2), now);
    osc2.detune.setValueAtTime(-0.9, now);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.34 * vel, now);
    g2.gain.exponentialRampToValueAtTime(0.0005, now + decay * 0.74);
    osc2.connect(g2).connect(filter);
    oscs.push(osc2);

    // 3rd harmonic (warm wooden bell presence)
    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(partialFreq(3), now);
    osc3.detune.setValueAtTime(1.2, now);
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.15 * vel, now);
    g3.gain.exponentialRampToValueAtTime(0.0004, now + decay * 0.46);
    osc3.connect(g3).connect(filter);
    oscs.push(osc3);

    // 4th harmonic bloom on bass & middle register
    if (midi < 82) {
      const osc4 = ctx.createOscillator();
      osc4.type = 'sine';
      osc4.frequency.setValueAtTime(partialFreq(4), now);
      const g4 = ctx.createGain();
      g4.gain.setValueAtTime((midi < 68 ? 0.08 : 0.035) * vel, now);
      g4.gain.exponentialRampToValueAtTime(0.0003, now + Math.min(0.38, decay * 0.30));
      osc4.connect(g4).connect(filter);
      oscs.push(osc4);
    }

    // 5th harmonic shimmer on lower keys
    if (midi < 66) {
      const osc5 = ctx.createOscillator();
      osc5.type = 'sine';
      osc5.frequency.setValueAtTime(partialFreq(5), now);
      const g5 = ctx.createGain();
      g5.gain.setValueAtTime(0.045 * vel, now);
      g5.gain.exponentialRampToValueAtTime(0.0003, now + 0.24);
      osc5.connect(g5).connect(filter);
      oscs.push(osc5);
    }

    // Soft felt-hammer strike transient
    const clickLen = Math.floor(ctx.sampleRate * 0.020);
    const clickBuf = ctx.createBuffer(1, clickLen, ctx.sampleRate);
    const cData = clickBuf.getChannelData(0);
    for (let i = 0; i < clickLen; i++) {
      const env = Math.pow(1 - i / clickLen, 3.4);
      cData[i] = (Math.random() * 2 - 1) * env;
    }
    const clickSrc = ctx.createBufferSource();
    clickSrc.buffer = clickBuf;
    const clickBp = ctx.createBiquadFilter();
    clickBp.type = 'bandpass';
    clickBp.frequency.value = Math.min(3400, Math.max(950, freq * 3.2));
    clickBp.Q.value = 1.5;
    const clickGain = ctx.createGain();
    clickGain.gain.value = 0.085 * vel;
    clickSrc.connect(clickBp).connect(clickGain).connect(dryBus);

    const stopAt = now + decay + 0.05;
    for (const osc of oscs) {
      osc.start(now);
      osc.stop(stopAt);
    }
    clickSrc.start(now);

    let released = false;
    const voice = {
      startTime: now,
      sustained,
      release(tailSec = 0.28) {
        if (released || !audioCtx) return;
        released = true;
        try {
          const t = audioCtx.currentTime;
          // Ensure brief taps still bloom musically before damping
          const minRing = sustained ? 0.08 : 0.42;
          const startRel = Math.max(t, now + minRing);
          voiceGain.gain.cancelScheduledValues(startRel);
          voiceGain.gain.setTargetAtTime(0.0001, startRel, tailSec * 0.34);
          const endAt = Math.min(stopAt, startRel + tailSec + 0.06);
          for (const osc of oscs) {
            try { osc.stop(endAt); } catch (_) {}
          }
        } catch (_) {}
      },
    };
    activePianoVoices.set(midi, voice);

    osc1.onended = () => {
      if (activePianoVoices.get(midi) === voice) activePianoVoices.delete(midi);
      try {
        voiceGain.disconnect();
        bodyEq.disconnect();
        filter.disconnect();
        clickGain.disconnect();
      } catch (_) {}
    };
  }

  // Exact-pitch Karplus-Strong plucked string buffer (cached per instrument + midi)
  function getPluckBuffer(ctx, midi, isUkulele) {
    const key = (isUkulele ? 'u:' : 'g:') + midi;
    const cached = pluckBufferCache.get(key);
    if (cached && cached.buf.sampleRate === ctx.sampleRate) return cached;

    const sr = ctx.sampleRate;
    const freq = midiToFreq(midi);
    const dur = isUkulele ? 1.45 : Math.max(1.55, Math.min(2.85, 2.80 - (midi - 40) * 0.034));
    const total = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, total, sr);
    const out = buf.getChannelData(0);

    const period = Math.max(2, Math.round(sr / freq));
    const rateCorrection = (period * freq) / sr; // 0.00 cents pitch accuracy!
    const ring = new Float32Array(period);

    // Shaped initial excitation: nylon ukulele (softer/warmer) vs steel acoustic guitar (crisper)
    let lp = 0;
    const pickSmooth = isUkulele ? 0.36 : 0.56;
    for (let i = 0; i < period; i++) {
      const white = Math.random() * 2 - 1;
      lp += (white - lp) * pickSmooth;
      const tri = 1 - Math.abs((i / period) * 2 - 1) * 2;
      ring[i] = lp * (isUkulele ? 0.62 : 0.78) + tri * (isUkulele ? 0.38 : 0.22);
    }
    // Pluck-position comb filter (~1/5th along string over soundhole for authentic woody harmonics)
    const pluckOff = Math.max(1, Math.round(period * (isUkulele ? 0.22 : 0.18)));
    const shaped = new Float32Array(period);
    for (let i = 0; i < period; i++) {
      shaped[i] = ring[i] - 0.42 * ring[(i + pluckOff) % period];
    }
    // Remove DC offset
    let mean = 0;
    for (let i = 0; i < period; i++) mean += shaped[i];
    mean /= period;
    for (let i = 0; i < period; i++) ring[i] = shaped[i] - mean;

    // Karplus-Strong waveguide with string-gauge & wooden-bridge damping
    const damp = isUkulele ? 0.9928 : (midi < 50 ? 0.9972 : midi < 58 ? 0.9960 : 0.9948);
    const blend = isUkulele ? 0.56 : 0.44;
    let idx = 0;
    let prev = ring[period - 1];
    for (let i = 0; i < total; i++) {
      const cur = ring[idx];
      const next = (cur * (1 - blend) + prev * blend) * damp;
      ring[idx] = next;
      prev = cur;
      let env = 1;
      if (i < 85) env = i / 85;
      else if (i > total - 2400) env = Math.max(0, (total - i) / 2400);
      out[i] = next * env;
      if (++idx >= period) idx = 0;
    }

    if (pluckBufferCache.size > 80) pluckBufferCache.clear();
    const entry = { buf, rateCorrection };
    pluckBufferCache.set(key, entry);
    return entry;
  }

  function playStringAudio(midi, velocity = 0.85, delaySec = 0, isUkulele = false) {
    const ctx = ensureAudio();
    if (!ctx || !dryBus) return;
    const when = ctx.currentTime + Math.max(0, delaySec);
    const { buf, rateCorrection } = getPluckBuffer(ctx, midi, isUkulele);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(rateCorrection, when);

    // Acoustic wooden body resonance EQ (dreadnought spruce vs parlor/ukulele koa)
    const bodyLow = ctx.createBiquadFilter();
    bodyLow.type = 'peaking';
    bodyLow.frequency.value = isUkulele ? 395 : 178;
    bodyLow.Q.value = 1.45;
    bodyLow.gain.value = isUkulele ? 4.2 : 5.2;

    const air = ctx.createBiquadFilter();
    air.type = 'lowpass';
    air.frequency.value = isUkulele ? 4800 : 5400;

    const gain = ctx.createGain();
    gain.gain.value = (isUkulele ? 0.50 : 0.58) * Math.max(0.3, Math.min(1, velocity));

    src.connect(bodyLow).connect(air).connect(gain);
    gain.connect(dryBus);
    if (wetBus) gain.connect(wetBus);
    src.start(when);
    src.onended = () => {
      try {
        src.disconnect();
        bodyLow.disconnect();
        air.disconnect();
        gain.disconnect();
      } catch (_) {}
    };
  }

  // =========================================================================
  // 2. SHARED 3D ANATOMY & GEOMETRY HELPERS
  // =========================================================================
  const skinMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xe6ba98,
    emissive: new THREE.Color(0x3a281d),
    emissiveIntensity: 0.24,
    roughness: 0.58,
    metalness: 0.02,
  }));
  const nailMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xf7e3d4,
    emissive: new THREE.Color(0x3b2f28),
    emissiveIntensity: 0.20,
    roughness: 0.34,
    metalness: 0.04,
  }));
  const cuffMat = trackMat(std(0x283244, 0.78, 0.08));

  function measureBoxInSpace(targetObj, spaceObj) {
    spaceObj.updateMatrixWorld(true);
    targetObj.updateMatrixWorld(true);
    const invSpace = new THREE.Matrix4().copy(spaceObj.matrixWorld).invert();
    const box = new THREE.Box3();
    const tmp = new THREE.Box3();
    const mat = new THREE.Matrix4();
    targetObj.traverse(ch => {
      if (!ch.isMesh || !ch.geometry) return;
      if (!ch.geometry.boundingBox) ch.geometry.computeBoundingBox();
      tmp.copy(ch.geometry.boundingBox);
      mat.multiplyMatrices(invSpace, ch.matrixWorld);
      tmp.applyMatrix4(mat);
      box.union(tmp);
    });
    return box;
  }

  function colorLum(mat) {
    const c = mat?.color;
    return c ? (c.r * 0.3 + c.g * 0.6 + c.b * 0.1) : 0.5;
  }

  const _segDir = new THREE.Vector3();
  const _segUp = new THREE.Vector3(0, 1, 0);
  function orientSegment(mesh, a, b, baseLen) {
    _segDir.subVectors(b, a);
    const len = Math.max(0.002, _segDir.length());
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.scale.set(1, len / baseLen, 1);
    mesh.quaternion.setFromUnitVectors(_segUp, _segDir.divideScalar(len));
  }

  // =========================================================================
  // 3. DIGITAL PIANO — FULL 88-KEY 3D IVORY/EBONY KEYBOARD + ARTICULATED HANDS
  //    Dynamically detects the exact digital piano keybed in `group` (with
  //    Finisterra's exact living-room digital piano fallback at y2 + 0.745),
  //    places all 52 ivory white keys & 36 raised ebony black keys cleanly proud
  //    of the keybed with crisp contrast from above, real bass-left/treble-right
  //    layout, smooth rear-hinged physical key depression, and uncrossed 3D hands!
  // =========================================================================
  // Real piano key horizontal offsets within each octave (C=0..B=11)
  const PC_WHITE_OFFSET = [0, 0.43, 1, 1.57, 2, 3, 3.41, 4, 4.50, 5, 5.59, 6];
  const BLACK_PCS = new Set([1, 3, 6, 8, 10]);
  const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

  function isBlackMidi(midi) {
    return BLACK_PCS.has(((midi % 12) + 12) % 12);
  }
  function midiName(midi) {
    const oct = Math.floor(midi / 12) - 1;
    return NOTE_NAMES[((midi % 12) + 12) % 12] + oct;
  }
  function whitePos(midi) {
    const oct = Math.floor(midi / 12);
    const pc = ((midi % 12) + 12) % 12;
    return oct * 7 + PC_WHITE_OFFSET[pc] - 12; // A0 (21) = 0, C8 (108) = 51
  }

  // Keyboard mapping: relative semitone offsets (0..17) from active baseMidi (default C4=60)
  const PIANO_CODE_OFFSET = {
    KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4,
    KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9,
    KeyU: 10, KeyJ: 11, KeyK: 12, KeyO: 13, KeyL: 14,
    KeyP: 15, Semicolon: 16, Quote: 17,
  };
  const OFFSET_TO_KEYCAP = {
    0: 'A', 1: 'W', 2: 'S', 3: 'E', 4: 'D',
    5: 'F', 6: 'T', 7: 'G', 8: 'Y', 9: 'H',
    10: 'U', 11: 'J', 12: 'K', 13: 'O', 14: 'L',
    15: 'P', 16: ';', 17: "'",
  };

  function detectPianoSpecs() {
    const specs = [];
    const seenObjs = new Set();

    // 3a. Generalized discovery for any explicitly named piano in any Earthskip room
    group.traverse(o => {
      if (seenObjs.has(o)) return;
      const isNamedPiano = o.userData?.instrument === 'piano'
        || /(?:^|[-_])(piano|keyboard)(?:$|[-_0-9])/i.test(o.name || '');
      if (!isNamedPiano || /interactive-rig|chair|bench/i.test(o.name || '')) return;
      const box = measureBoxInSpace(o, group);
      if (box.isEmpty()) return;
      const sz = box.getSize(new THREE.Vector3());
      const ctr = box.getCenter(new THREE.Vector3());
      if (Math.max(sz.x, sz.z) < 0.7) return;
      seenObjs.add(o);
      const longAlongX = sz.x >= sz.z;
      const span = Math.min(1.42, (longAlongX ? sz.x : sz.z) - 0.06);
      const keyDepth = 0.142;
      // A standalone keyboard slab already sits on a stand. Use its real top,
      // not the full height of an upright digital piano.
      const keybedY = sz.y < 0.3 ? box.max.y : Math.max(box.min.y + 0.65, Math.min(box.max.y, box.min.y + 0.82));
      const level = ctr.y > y2 - 0.5 ? 2 : 1;
      specs.push({
        id: o.name || ('piano-' + specs.length),
        title: 'Digital Piano',
        centerD: ctr.x,
        centerW: ctr.z,
        rootX: longAlongX ? ctr.x : (box.min.x + keyDepth + 0.008),
        rootZ: longAlongX ? (box.min.z + keyDepth + 0.008) : ctr.z,
        keybedY,
        keyBackZ: longAlongX ? (box.min.z + keyDepth + 0.008) : ctr.z,
        keyFrontZ: longAlongX ? (box.min.z + 0.008) : ctr.z,
        span,
        keyDepth,
        yaw: longAlongX ? 0 : Math.PI / 2,
        level,
        hiddenMeshes: [],
      });
    });

    // 3b. Finisterra Living Room Digital Piano runtime slab detection (exact y2 + 0.745 / mv-room match)
    if (home && !specs.length) {
      let dMin = 4.15, dMax = 5.32;
      let keybedY = y2 + 0.745;
      let keyFrontZ = 5.555, keyBackZ = 5.697;
      const brightSlabs = [];
      const darkSlabs = [];
      const hiddenMeshes = [];

      group.updateMatrixWorld(true);
      const invG = new THREE.Matrix4().copy(group.matrixWorld).invert();
      const tmpBox = new THREE.Box3();
      const tmpMat = new THREE.Matrix4();
      const tmpSz = new THREE.Vector3();
      const tmpCtr = new THREE.Vector3();

      group.traverse(m => {
        if (!m.isMesh || !m.visible || m.isInstancedMesh || !m.geometry) return;
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        tmpMat.multiplyMatrices(invG, m.matrixWorld);
        tmpBox.copy(m.geometry.boundingBox).applyMatrix4(tmpMat);
        tmpBox.getSize(tmpSz);
        tmpBox.getCenter(tmpCtr);

        if (tmpCtr.x < 3.92 || tmpCtr.x > 5.58) return;
        if (tmpCtr.z < 5.38 || tmpCtr.z > 6.02) return;
        if (tmpCtr.y < y2 + 0.56 || tmpCtr.y > y2 + 0.96) return;

        // Horizontal piano chassis or white keybed strip
        if (tmpSz.x >= 0.85 && tmpSz.x <= 1.56 && tmpSz.z >= 0.05 && tmpSz.z <= 0.48 && tmpSz.y <= 0.26) {
          const lum = colorLum(m.material);
          const item = { mesh: m, box: tmpBox.clone(), sz: tmpSz.clone(), ctr: tmpCtr.clone(), lum };
          if (lum > 0.50 && tmpSz.z <= 0.24) brightSlabs.push(item);
          else if (tmpSz.z >= 0.12) darkSlabs.push(item);
        }
      });

      if (brightSlabs.length) {
        brightSlabs.sort((a, b) => b.sz.x - a.sz.x);
        const kb = brightSlabs[0];
        dMin = kb.box.min.x;
        dMax = kb.box.max.x;
        keyFrontZ = kb.box.min.z;
        keyBackZ = Math.max(kb.box.max.z, keyFrontZ + 0.136);
        // If static white strip is thin (<=18 mm), replace it cleanly at its base so keys sit flush on chassis & proud on top;
        // otherwise stack cleanly proud on top of its upper surface with zero gap or Z-fighting.
        if (kb.sz.y <= 0.018) {
          keybedY = kb.box.min.y;
          kb.mesh.visible = false;
          kb.mesh.userData.noBatch = true;
          hiddenMeshes.push(kb.mesh);
        } else {
          keybedY = kb.box.max.y;
        }
      } else if (darkSlabs.length) {
        // Choose the front-most main keybed chassis slab (avoiding taller rear control ledge)
        darkSlabs.sort((a, b) => a.box.min.z - b.box.min.z);
        const main = darkSlabs.find(s => s.sz.z >= 0.18) || darkSlabs[0];
        dMin = main.box.min.x + 0.032;
        dMax = main.box.max.x - 0.032;
        keyFrontZ = main.box.min.z + 0.008;
        keyBackZ = keyFrontZ + 0.142;
        keybedY = main.box.max.y;
        // Respect a raised rear control deck if present
        const rear = darkSlabs.find(s => s !== main && s.box.min.z > keyFrontZ + 0.09 && s.box.max.y > main.box.max.y + 0.014);
        if (rear) keyBackZ = Math.min(keyBackZ, rear.box.min.z - 0.002);
      }

      // Sanity-clamp to realistic digital piano proportions in the Finisterra living room
      const span = Math.max(1.04, Math.min(1.36, dMax - dMin));
      const centerD = Math.max(4.45, Math.min(5.05, (dMin + dMax) * 0.5));
      const keyDepth = Math.max(0.125, Math.min(0.152, keyBackZ - keyFrontZ));
      keyFrontZ = Math.max(5.46, Math.min(5.65, keyFrontZ));
      keyBackZ = keyFrontZ + keyDepth;
      keybedY = Math.max(y2 + 0.68, Math.min(y2 + 0.84, keybedY));

      // Hide any small static black-key boxes or instanced static keys overlapping our 3D keybed
      group.traverse(m => {
        if (!m.isMesh || !m.visible || !m.geometry || hiddenMeshes.includes(m)) return;
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        tmpMat.multiplyMatrices(invG, m.matrixWorld);
        tmpBox.copy(m.geometry.boundingBox).applyMatrix4(tmpMat);
        tmpBox.getSize(tmpSz);
        tmpBox.getCenter(tmpCtr);
        const inKeyX = tmpCtr.x >= centerD - span * 0.52 && tmpCtr.x <= centerD + span * 0.52;
        const inKeyZ = tmpCtr.z >= keyFrontZ - 0.025 && tmpCtr.z <= keyBackZ + 0.025;
        const inKeyY = tmpBox.min.y >= keybedY - 0.022 && tmpBox.max.y <= keybedY + 0.048;
        if (inKeyX && inKeyZ && inKeyY && tmpSz.y <= 0.045 && (tmpSz.x <= 0.045 || m.isInstancedMesh)) {
          m.visible = false;
          m.userData.noBatch = true;
          hiddenMeshes.push(m);
        }
      });

      for (const hm of hiddenMeshes) {
        restoredOnDispose.push(() => { hm.visible = true; });
      }

      specs.push({
        id: 'play-piano',
        title: 'Digital Piano',
        centerD,
        centerW: keyFrontZ + keyDepth * 0.5,
        rootX: centerD,
        rootZ: keyBackZ,
        keybedY,
        keyFrontZ,
        keyBackZ,
        span,
        keyDepth,
        yaw: 0,
        level: 2,
        hiddenMeshes,
      });
    }

    return specs;
  }

  // Shared hand geometries for articulated 3D pianist hands
  const palmGeo = trackGeo(new THREE.BoxGeometry(0.078, 0.019, 0.064));
  const wristGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.028, 0.056, 10));
  const cuffGeo = trackGeo(new THREE.CylinderGeometry(0.031, 0.035, 0.048, 10));
  const knuckleGeo = trackGeo(new THREE.SphereGeometry(0.0074, 8, 6));
  const tipGeo = trackGeo(new THREE.SphereGeometry(0.0062, 8, 6));

  function buildArticulatedPianoHand(side) {
    // side = -1 (Left hand), +1 (Right hand).
    // Hand root gets rotation.y = Math.PI in pianoRoot space:
    //   local +Z -> -Z (back toward pianist/chair), local -Z -> +Z (forward onto keys),
    //   local +X -> -X (toward pianist's RIGHT / treble), local -X -> +X (toward pianist's LEFT / bass).
    const root = new THREE.Group();
    const palm = new THREE.Mesh(palmGeo, skinMat);
    palm.position.set(0, 0, 0.018);
    palm.castShadow = true;
    root.add(palm);

    const wrist = new THREE.Mesh(wristGeo, skinMat);
    wrist.rotation.x = Math.PI / 2;
    wrist.position.set(0, 0.004, 0.064);
    root.add(wrist);

    const cuff = new THREE.Mesh(cuffGeo, cuffMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0.006, 0.100);
    root.add(cuff);

    // 5 fingers: 0 = thumb, 1 = index, 2 = middle, 3 = ring, 4 = pinky
    // Spread across ~8 cm naturally matching 5 adjacent piano keys (~2.25 cm pitch)
    const specs = [
      { fx: -0.040 * side, fz: -0.004, l1: 0.025, l2: 0.021, r: 0.0072, splay: -0.18 * side, restPitch: -0.20 },
      { fx: -0.020 * side, fz: -0.012, l1: 0.033, l2: 0.024, r: 0.0060, splay: -0.04 * side, restPitch: -0.25 },
      { fx:  0.000 * side, fz: -0.015, l1: 0.037, l2: 0.026, r: 0.0062, splay:  0.00,        restPitch: -0.26 },
      { fx:  0.020 * side, fz: -0.012, l1: 0.034, l2: 0.024, r: 0.0058, splay:  0.04 * side, restPitch: -0.25 },
      { fx:  0.038 * side, fz: -0.008, l1: 0.027, l2: 0.020, r: 0.0052, splay:  0.10 * side, restPitch: -0.23 },
    ];

    const fingers = [];
    const fingerX = [];
    for (const sp of specs) {
      const knPivot = new THREE.Group();
      knPivot.position.set(sp.fx, 0.001, sp.fz);
      knPivot.rotation.y = sp.splay;
      knPivot.rotation.x = sp.restPitch;
      root.add(knPivot);

      const knSphere = new THREE.Mesh(knuckleGeo, skinMat);
      knPivot.add(knSphere);

      const p1Geo = trackGeo(new THREE.CylinderGeometry(sp.r * 0.92, sp.r, sp.l1, 8));
      const seg1 = new THREE.Mesh(p1Geo, skinMat);
      seg1.rotation.x = Math.PI / 2;
      seg1.position.set(0, 0, -sp.l1 * 0.5);
      seg1.castShadow = true;
      knPivot.add(seg1);

      const midPivot = new THREE.Group();
      midPivot.position.set(0, 0, -sp.l1);
      midPivot.rotation.x = -0.44;
      knPivot.add(midPivot);

      const p2Geo = trackGeo(new THREE.CylinderGeometry(sp.r * 0.78, sp.r * 0.90, sp.l2, 8));
      const seg2 = new THREE.Mesh(p2Geo, skinMat);
      seg2.rotation.x = Math.PI / 2;
      seg2.position.set(0, 0, -sp.l2 * 0.5);
      midPivot.add(seg2);

      const tip = new THREE.Mesh(tipGeo, nailMat);
      tip.position.set(0, -0.001, -sp.l2);
      midPivot.add(tip);

      fingers.push({
        knPivot, midPivot,
        restPitch: sp.restPitch,
        strike: 0,
        targetStrike: 0,
        holdTimer: 0,
        heldMidi: null,
      });
      fingerX.push(sp.fx);
    }

    root.rotation.y = Math.PI;
    root.visible = false;
    return {
      side, root, fingers, fingerX,
      x: 0, targetX: 0,
      y: 0.064, targetY: 0.064,
      z: -0.165, targetZ: -0.165,
      dip: 0,
      activeTimer: 0,
    };
  }

  // Materials for the crisp 3D 88-key ivory & ebony keyboard bed (bright from above, ambient-aware)
  const keyBedBaseMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x0b0d12,
    roughness: 0.78,
    metalness: 0.08,
  }));
  const redFeltMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x9b1d23,
    emissive: new THREE.Color(0x3f0a0e),
    emissiveIntensity: 0.28,
    roughness: 0.92,
  }));
  // White/Black InstancedMesh materials use white base color so instanceColor drives crisp ivory/ebony + amber press tint
  const whiteKeysInstMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xded7c5),
    emissiveIntensity: 0.44,
    roughness: 0.24,
    metalness: 0.02,
  }));
  const blackKeysInstMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0x090b10),
    emissiveIntensity: 0.14,
    roughness: 0.28,
    metalness: 0.08,
  }));
  const blackCapsInstMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0x232834),
    emissiveIntensity: 0.28,
    roughness: 0.20,
    metalness: 0.10,
  }));

  const COL_IVORY = new THREE.Color(0xfbf8f0);
  const COL_IVORY_PRESS = new THREE.Color(0xffd773);
  const COL_EBONY = new THREE.Color(0x161922);
  const COL_EBONY_PRESS = new THREE.Color(0xf29a29);
  const COL_EBONY_CAP = new THREE.Color(0x2c3240);
  const COL_EBONY_CAP_PRESS = new THREE.Color(0xffc35b);
  const _tmpCol = new THREE.Color();
  const _tmpMat4 = new THREE.Matrix4();
  const _hingeMat = new THREE.Matrix4();
  const _rotMat = new THREE.Matrix4();
  const _offMat = new THREE.Matrix4();

  function createPianoInstrument(spec) {
    const pianoRoot = new THREE.Group();
    pianoRoot.name = spec.id + '-interactive-rig';
    pianoRoot.position.set(spec.rootX ?? spec.centerD, spec.keybedY, spec.rootZ ?? spec.keyBackZ);
    pianoRoot.rotation.y = spec.yaw;
    addToParent(group, pianoRoot);

    const span = spec.span;
    const keyDepth = spec.keyDepth;
    const keyW = span / 52; // 52 white keys (A0..C8)
    const whiteH = 0.015;
    const whiteTopY = 0.003 + whiteH; // +0.018 proud of keybedY
    const blackLen = keyDepth * 0.61;
    const blackH = 0.014;
    const blackTopY = whiteTopY + 0.012; // +0.030 (12 mm proud above white keys)

    // Bass (A0) is at +X (pianist's LEFT), Treble (C8) is at -X (pianist's RIGHT)
    function keyLocalX(midi) {
      return span * 0.5 - (whitePos(midi) + 0.5) * keyW;
    }

    // 1. Dark keybed channel plate under key seams + classic crimson felt backstrip
    const channelMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(span + 0.012, 0.004, keyDepth + 0.008)),
      keyBedBaseMat
    );
    channelMesh.position.set(0, 0.002, -keyDepth * 0.5);
    pianoRoot.add(channelMesh);

    const feltMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(span + 0.006, 0.006, 0.006)),
      redFeltMat
    );
    feltMesh.position.set(0, whiteTopY + 0.002, 0.002);
    pianoRoot.add(feltMesh);

    // 2. Full 88-key 3D Ivory & Ebony keyboard (2+1 InstancedMeshes = 3 draw calls total!)
    const whiteGeo = trackGeo(new THREE.BoxGeometry(keyW * 0.89, whiteH, keyDepth));
    const blackGeo = trackGeo(new THREE.BoxGeometry(keyW * 0.58, blackH, blackLen));
    const blackCapGeo = trackGeo(new THREE.BoxGeometry(keyW * 0.46, 0.0022, blackLen * 0.90));

    const whiteInst = new THREE.InstancedMesh(whiteGeo, whiteKeysInstMat, 52);
    const blackInst = new THREE.InstancedMesh(blackGeo, blackKeysInstMat, 36);
    const blackCapInst = new THREE.InstancedMesh(blackCapGeo, blackCapsInstMat, 36);
    whiteInst.castShadow = whiteInst.receiveShadow = true;
    blackInst.castShadow = blackInst.receiveShadow = true;
    whiteInst.frustumCulled = blackInst.frustumCulled = blackCapInst.frustumCulled = false;
    pianoRoot.add(whiteInst, blackInst, blackCapInst);

    const keyStates = new Map();
    let wIdx = 0, bIdx = 0;

    function writeKeyMatrix(ks) {
      const ang = -ks.depress * (ks.black ? 0.088 : 0.078);
      const dropY = -ks.depress * 0.0012;
      _hingeMat.makeTranslation(ks.lx, ks.hingeY + dropY, 0);
      _rotMat.makeRotationX(ang);
      _offMat.makeTranslation(0, 0, -ks.len * 0.5);
      _tmpMat4.multiplyMatrices(_hingeMat, _rotMat).multiply(_offMat);

      if (!ks.black) {
        whiteInst.setMatrixAt(ks.instIdx, _tmpMat4);
        _tmpCol.copy(COL_IVORY).lerp(COL_IVORY_PRESS, ks.glow * 0.88);
        whiteInst.setColorAt(ks.instIdx, _tmpCol);
      } else {
        blackInst.setMatrixAt(ks.instIdx, _tmpMat4);
        _tmpCol.copy(COL_EBONY).lerp(COL_EBONY_PRESS, ks.glow * 0.92);
        blackInst.setColorAt(ks.instIdx, _tmpCol);

        // Raised satin bevel top cap moving identically with the black key
        _offMat.makeTranslation(0, blackH * 0.5 + 0.0008, -ks.len * 0.47);
        _tmpMat4.multiplyMatrices(_hingeMat, _rotMat).multiply(_offMat);
        blackCapInst.setMatrixAt(ks.instIdx, _tmpMat4);
        _tmpCol.copy(COL_EBONY_CAP).lerp(COL_EBONY_CAP_PRESS, ks.glow * 0.95);
        blackCapInst.setColorAt(ks.instIdx, _tmpCol);
      }
    }

    for (let midi = 21; midi <= 108; midi++) {
      const black = isBlackMidi(midi);
      const lx = keyLocalX(midi);
      const ks = {
        midi,
        black,
        lx,
        len: black ? blackLen : keyDepth,
        hingeY: black ? (blackTopY - blackH * 0.5) : (whiteTopY - whiteH * 0.5),
        instIdx: black ? bIdx++ : wIdx++,
        depress: 0,
        glow: 0,
        held: false,
        dirty: false,
      };
      keyStates.set(midi, ks);
      writeKeyMatrix(ks);
    }
    whiteInst.instanceMatrix.needsUpdate = true;
    whiteInst.instanceColor.needsUpdate = true;
    blackInst.instanceMatrix.needsUpdate = true;
    blackInst.instanceColor.needsUpdate = true;
    blackCapInst.instanceMatrix.needsUpdate = true;
    blackCapInst.instanceColor.needsUpdate = true;

    // 3. Subtle warm amber glow overlay pool for pressed keys (zero per-frame allocations)
    const glowWhiteGeo = trackGeo(new THREE.BoxGeometry(keyW * 0.87, 0.0026, keyDepth * 0.96));
    const glowBlackGeo = trackGeo(new THREE.BoxGeometry(keyW * 0.54, 0.0026, blackLen * 0.94));
    const glowPool = [];
    for (let i = 0; i < 12; i++) {
      const mat = trackMat(new THREE.MeshBasicMaterial({
        color: 0xffb340,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }));
      const pivot = new THREE.Group();
      pivot.visible = false;
      const wMesh = new THREE.Mesh(glowWhiteGeo, mat);
      wMesh.position.set(0, whiteH * 0.5 + 0.0014, -keyDepth * 0.5);
      const bMesh = new THREE.Mesh(glowBlackGeo, mat);
      bMesh.position.set(0, blackH * 0.5 + 0.0024, -blackLen * 0.5);
      pivot.add(wMesh, bMesh);
      pianoRoot.add(pivot);
      glowPool.push({ pivot, wMesh, bMesh, mat });
    }

    // 4. Articulated 3D Left & Right Pianist Hands reaching cleanly FROM the chair (-Z) onto keys (+Z)
    const palmWhiteY = whiteTopY + 0.049;
    const palmBlackY = whiteTopY + 0.060;
    const handWhiteZ = -keyDepth - 0.025;
    const handBlackZ = -blackLen - 0.033;

    const leftHand = buildArticulatedPianoHand(-1);
    const rightHand = buildArticulatedPianoHand(1);
    pianoRoot.add(leftHand.root, rightHand.root);

    const inst = {
      id: spec.id,
      kind: 'piano',
      title: spec.title,
      spec,
      pianoRoot,
      whiteInst,
      blackInst,
      blackCapInst,
      keyStates,
      glowPool,
      leftHand,
      rightHand,
      whiteTopY,
      palmWhiteY,
      palmBlackY,
      handWhiteZ,
      handBlackZ,
      baseMidi: 60, // Default playable window C4 (60) .. C6 (84); shiftable C2..C7
      keyLocalX,
      writeKeyMatrix,
      resetHandRestPos() {
        const lRest = keyLocalX(this.baseMidi + 2);  // D of lower octave (pianist's LEFT, +X)
        const rRest = keyLocalX(this.baseMidi + 12); // C of upper octave (pianist's RIGHT, -X)
        this.leftHand.targetX = lRest;
        this.leftHand.targetY = palmWhiteY;
        this.leftHand.targetZ = handWhiteZ;
        this.rightHand.targetX = rRest;
        this.rightHand.targetY = palmWhiteY;
        this.rightHand.targetZ = handWhiteZ;
      },
      getPoint() {
        return worldPt(spec.centerD, spec.keybedY + whiteTopY + 0.04, spec.centerW);
      },
      strikeNote(midi, velocity = 0.88, sustained = false) {
        if (midi < 21 || midi > 108) return;
        playPianoAudio(midi, velocity, sustained);

        const ks = keyStates.get(midi);
        if (ks) {
          ks.glow = 1.0;
          ks.depress = 1.0;
          ks.dirty = true;
          if (sustained) ks.held = true;
        }

        // Split cleanly between left hand (bass, +X) and right hand (treble, -X) — NEVER crossed!
        const lx = keyLocalX(midi);
        const black = isBlackMidi(midi);
        const splitMidi = this.baseMidi + 6; // F#4 splits C4..F4 (left) and F#4..C6 (right)
        const isLeft = midi < splitMidi;
        const hand = isLeft ? this.leftHand : this.rightHand;

        let fIdx;
        if (isLeft) {
          const relW = Math.round(whitePos(midi) - whitePos(this.baseMidi));
          fIdx = Math.max(0, Math.min(4, 4 - relW));
          if (black) fIdx = Math.max(1, Math.min(3, fIdx));
        } else {
          const relW = Math.round(whitePos(midi) - whitePos(splitMidi));
          fIdx = ((relW % 5) + 5) % 5;
          if (black) fIdx = Math.max(1, Math.min(3, fIdx));
        }

        // Because hand.root.rotation.y = Math.PI, finger fIdx sits at hand.x - fingerX[fIdx]
        hand.targetX = lx + hand.fingerX[fIdx];
        hand.targetY = black ? palmBlackY : palmWhiteY;
        hand.targetZ = black ? handBlackZ : handWhiteZ;
        hand.dip = 1.0;
        hand.activeTimer = 3.2;

        const finger = hand.fingers[fIdx];
        finger.targetStrike = 1.0;
        finger.holdTimer = sustained ? 99 : 0.22;
        finger.heldMidi = sustained ? midi : null;

        recordPlayedLabel(midiName(midi));
      },
      releaseNote(midi) {
        const ks = keyStates.get(midi);
        if (ks) ks.held = false;
        const v = activePianoVoices.get(midi);
        if (v) v.release(0.28);
        for (const hand of [this.leftHand, this.rightHand]) {
          for (const f of hand.fingers) {
            if (f.heldMidi === midi) {
              f.heldMidi = null;
              f.holdTimer = 0.04;
            }
          }
        }
      },
    };

    inst.resetHandRestPos();
    leftHand.x = leftHand.targetX;
    leftHand.y = leftHand.targetY;
    leftHand.z = leftHand.targetZ;
    rightHand.x = rightHand.targetX;
    rightHand.y = rightHand.targetY;
    rightHand.z = rightHand.targetZ;
    leftHand.root.position.set(leftHand.x, leftHand.y, leftHand.z);
    rightHand.root.position.set(rightHand.x, rightHand.y, rightHand.z);

    return inst;
  }

  const pianoInstruments = detectPianoSpecs().map(createPianoInstrument);

  // =========================================================================
  // 4. ACOUSTIC GUITAR ('mv-guitar') & PRIMARY BEDROOM UKULELE ('bedroom-ukulele')
  //    3D Left-Hand Fretting (accurate C/G/Am/F/D/Em fingerings on frets 1..4)
  //    + 3D Right-Hand Strumming/Plucking + Vibrating 3D Strings & Fret Wires
  // =========================================================================
  const GUITAR_STRINGS = [
    { idx: 0, key: '1', name: 'Low E',  short: 'E2', midi: 40, gauge: 0.0023, color: 0xd89f5a },
    { idx: 1, key: '2', name: 'A',      short: 'A2', midi: 45, gauge: 0.0020, color: 0xdfb06e },
    { idx: 2, key: '3', name: 'D',      short: 'D3', midi: 50, gauge: 0.0017, color: 0xe6be82 },
    { idx: 3, key: '4', name: 'G',      short: 'G3', midi: 55, gauge: 0.0014, color: 0xebd0a2 },
    { idx: 4, key: '5', name: 'B',      short: 'B3', midi: 59, gauge: 0.0011, color: 0xe5e7eb },
    { idx: 5, key: '6', name: 'High E', short: 'E4', midi: 64, gauge: 0.0009, color: 0xf8fafc },
  ];

  const GUITAR_CHORDS = [
    {
      name: 'C', key: 'Q', code: 'KeyQ', tab: 'x32010',
      notes: [null, 48, 52, 55, 60, 64],
      fingers: [{ f: 1, s: 4, fret: 1 }, { f: 2, s: 2, fret: 2 }, { f: 3, s: 1, fret: 3 }],
    },
    {
      name: 'G', key: 'W', code: 'KeyW', tab: '320003',
      notes: [43, 47, 50, 55, 59, 67],
      fingers: [{ f: 1, s: 1, fret: 2 }, { f: 2, s: 0, fret: 3 }, { f: 3, s: 5, fret: 3 }],
    },
    {
      name: 'Am', key: 'E', code: 'KeyE', tab: 'x02210',
      notes: [null, 45, 52, 57, 60, 64],
      fingers: [{ f: 1, s: 4, fret: 1 }, { f: 2, s: 2, fret: 2 }, { f: 3, s: 3, fret: 2 }],
    },
    {
      name: 'F', key: 'R', code: 'KeyR', tab: '133211',
      notes: [41, 48, 53, 57, 60, 65],
      fingers: [{ f: 1, s: 0, fret: 1 }, { f: 2, s: 3, fret: 2 }, { f: 3, s: 1, fret: 3 }, { f: 4, s: 2, fret: 3 }],
    },
    {
      name: 'D', key: 'T', code: 'KeyT', tab: 'xx0232',
      notes: [null, null, 50, 57, 62, 66],
      fingers: [{ f: 1, s: 3, fret: 2 }, { f: 2, s: 5, fret: 2 }, { f: 3, s: 4, fret: 3 }],
    },
    {
      name: 'Em', key: 'Y', code: 'KeyY', tab: '022000',
      notes: [40, 47, 52, 55, 59, 64],
      fingers: [{ f: 2, s: 1, fret: 2 }, { f: 3, s: 2, fret: 2 }],
    },
  ];

  const UKULELE_STRINGS = [
    { idx: 0, key: '1', name: 'G', short: 'G4', midi: 67, gauge: 0.0013, color: 0xf1ece2 },
    { idx: 1, key: '2', name: 'C', short: 'C4', midi: 60, gauge: 0.0017, color: 0xe8e0d2 },
    { idx: 2, key: '3', name: 'E', short: 'E4', midi: 64, gauge: 0.0014, color: 0xf0eae0 },
    { idx: 3, key: '4', name: 'A', short: 'A4', midi: 69, gauge: 0.0011, color: 0xfaf7f2 },
  ];

  const UKULELE_CHORDS = [
    {
      name: 'C', key: 'Q', code: 'KeyQ', tab: '0003',
      notes: [67, 60, 64, 72],
      fingers: [{ f: 3, s: 3, fret: 3 }],
    },
    {
      name: 'G', key: 'W', code: 'KeyW', tab: '0232',
      notes: [67, 62, 67, 71],
      fingers: [{ f: 1, s: 1, fret: 2 }, { f: 2, s: 3, fret: 2 }, { f: 3, s: 2, fret: 3 }],
    },
    {
      name: 'Am', key: 'E', code: 'KeyE', tab: '2000',
      notes: [69, 60, 64, 69],
      fingers: [{ f: 2, s: 0, fret: 2 }],
    },
    {
      name: 'F', key: 'R', code: 'KeyR', tab: '2010',
      notes: [69, 60, 65, 69],
      fingers: [{ f: 1, s: 2, fret: 1 }, { f: 2, s: 0, fret: 2 }],
    },
    {
      name: 'D', key: 'T', code: 'KeyT', tab: '2220',
      notes: [69, 62, 66, 69],
      fingers: [{ f: 1, s: 0, fret: 2 }, { f: 2, s: 1, fret: 2 }, { f: 3, s: 2, fret: 2 }],
    },
    {
      name: 'Em', key: 'Y', code: 'KeyY', tab: '0432',
      notes: [67, 64, 67, 71],
      fingers: [{ f: 1, s: 3, fret: 2 }, { f: 2, s: 2, fret: 3 }, { f: 3, s: 1, fret: 4 }],
    },
  ];

  const fretWireMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xd7dde6,
    emissive: new THREE.Color(0x282c34),
    emissiveIntensity: 0.25,
    roughness: 0.28,
    metalness: 0.78,
  }));

  function buildStrummingHand(isUkulele) {
    const root = new THREE.Group();
    const sc = isUkulele ? 0.78 : 1.0;
    root.scale.setScalar(sc);

    const palm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.054, 0.022)), skinMat);
    palm.castShadow = true;
    root.add(palm);

    const wrist = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.026, 0.056, 8)), skinMat);
    wrist.rotation.z = Math.PI / 2;
    wrist.position.set(0.056, 0.008, 0.008);
    root.add(wrist);

    const sleeve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.029, 0.032, 0.045, 8)), cuffMat);
    sleeve.rotation.z = Math.PI / 2;
    sleeve.position.set(0.092, 0.010, 0.010);
    root.add(sleeve);

    // Warm amber guitar pick (guitar) or soft thumb-strum posture (ukulele)
    if (!isUkulele) {
      const pickMat = trackMat(new THREE.MeshStandardMaterial({
        color: 0xffa738,
        emissive: new THREE.Color(0xd96b00),
        emissiveIntensity: 0.45,
        roughness: 0.24,
      }));
      const pick = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.012, 0.022, 3)), pickMat);
      pick.rotation.x = -Math.PI / 2;
      pick.position.set(-0.028, -0.016, -0.020);
      root.add(pick);
    }

    const fGeo = trackGeo(new THREE.CylinderGeometry(0.0054, 0.0064, 0.034, 7));
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(fGeo, skinMat);
      f.rotation.x = Math.PI / 2.3;
      f.position.set(-0.024 + i * 0.014, -0.022 + i * 0.004, -0.012);
      root.add(f);
    }
    const thumb = new THREE.Mesh(fGeo, skinMat);
    thumb.rotation.set(Math.PI / 3, 0, Math.PI / 4);
    thumb.position.set(-0.020, 0.012, -0.015);
    root.add(thumb);
    return root;
  }

  // Articulated 3D Left Fretting Hand gripping the neck & pressing exact chord frets
  function buildFrettingHand(isUkulele, strSpread) {
    const root = new THREE.Group();
    const sc = isUkulele ? 0.78 : 1.0;
    const neckHalfW = strSpread * 0.5 + 0.008;

    // Palm & wrist angled along the -X (left) side of the guitar/ukulele neck
    const palm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022 * sc, 0.068 * sc, 0.056 * sc)), skinMat);
    palm.position.set(-neckHalfW - 0.026 * sc, -0.006 * sc, -0.008 * sc);
    palm.rotation.set(0.14, 0.18, 0.16);
    palm.castShadow = true;
    root.add(palm);

    const wrist = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.021 * sc, 0.025 * sc, 0.056 * sc, 8)), skinMat);
    wrist.rotation.z = Math.PI / 2 + 0.35;
    wrist.position.set(-neckHalfW - 0.060 * sc, -0.024 * sc, -0.016 * sc);
    root.add(wrist);

    const sleeve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028 * sc, 0.031 * sc, 0.044 * sc, 8)), cuffMat);
    sleeve.rotation.z = Math.PI / 2 + 0.35;
    sleeve.position.set(-neckHalfW - 0.098 * sc, -0.038 * sc, -0.020 * sc);
    root.add(sleeve);

    // Thumb braced behind the neck (-Z)
    const thumb = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.0065 * sc, 0.0076 * sc, 0.044 * sc, 7)), skinMat);
    thumb.rotation.set(0.1, 0, -Math.PI / 2.2);
    thumb.position.set(-0.004, 0.014 * sc, -0.036 * sc);
    root.add(thumb);

    // 4 articulated fretting fingers (1 = index, 2 = middle, 3 = ring, 4 = pinky)
    const segLenBase = 0.032;
    const fSeg1Geo = trackGeo(new THREE.CylinderGeometry(0.0054 * sc, 0.0062 * sc, segLenBase, 7));
    const fSeg2Geo = trackGeo(new THREE.CylinderGeometry(0.0046 * sc, 0.0054 * sc, segLenBase, 7));
    const fJointGeo = trackGeo(new THREE.SphereGeometry(0.0060 * sc, 7, 6));
    const fTipGeo = trackGeo(new THREE.SphereGeometry(0.0054 * sc, 7, 6));

    const fretDotMat = trackMat(new THREE.MeshBasicMaterial({
      color: 0xffc04d,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    }));
    const fretDotGeo = trackGeo(new THREE.CircleGeometry(0.0062 * sc, 12));

    const fingers = [];
    for (let fNum = 1; fNum <= 4; fNum++) {
      const idx = fNum - 1;
      const knY = (0.024 - idx * 0.017) * sc;
      const knuckle = new THREE.Vector3(-neckHalfW - 0.012 * sc, knY, 0.010 * sc);
      const idleTip = new THREE.Vector3(-neckHalfW * 0.25 + idx * 0.006 * sc, knY + 0.004 * sc, 0.030 * sc);

      const seg1 = new THREE.Mesh(fSeg1Geo, skinMat);
      const seg2 = new THREE.Mesh(fSeg2Geo, skinMat);
      const knMesh = new THREE.Mesh(fJointGeo, skinMat);
      const midMesh = new THREE.Mesh(fJointGeo, skinMat);
      const tipMesh = new THREE.Mesh(fTipGeo, nailMat);
      const dotMesh = new THREE.Mesh(fretDotGeo, fretDotMat);
      dotMesh.visible = false;

      knMesh.position.copy(knuckle);
      root.add(knMesh, seg1, midMesh, seg2, tipMesh, dotMesh);

      fingers.push({
        fNum,
        knuckle,
        idleTip,
        curTip: idleTip.clone(),
        targetTip: idleTip.clone(),
        pressed: false,
        seg1, seg2, midMesh, tipMesh, dotMesh,
        segLenBase,
      });
    }

    root.visible = false;
    return {
      root,
      fingers,
      sc,
      y: 0,
      targetY: 0,
    };
  }

  const _fMid = new THREE.Vector3();
  function updateFrettingHandPose(fh, dt) {
    const k = Math.min(1, dt * 16);
    fh.y += (fh.targetY - fh.y) * k;
    fh.root.position.y = fh.y;

    for (const f of fh.fingers) {
      f.curTip.lerp(f.targetTip, Math.min(1, dt * 20));
      // Natural arched knuckle -> mid-joint -> fingertip curve over the fretboard (+Z)
      _fMid.copy(f.knuckle).lerp(f.curTip, 0.52);
      _fMid.z = Math.max(f.knuckle.z, f.curTip.z) + (f.pressed ? 0.024 : 0.016) * fh.sc;
      _fMid.y += 0.005 * fh.sc;

      f.midMesh.position.copy(_fMid);
      f.tipMesh.position.copy(f.curTip);
      orientSegment(f.seg1, f.knuckle, _fMid, f.segLenBase);
      orientSegment(f.seg2, _fMid, f.curTip, f.segLenBase);

      f.dotMesh.visible = f.pressed;
      if (f.pressed) {
        f.dotMesh.position.set(f.curTip.x, f.curTip.y, 0.0035);
      }
    }
  }

  function createStringInstrument(opts) {
    const { id, title, icon, obj, fallbackPos, isUkulele, strings, chords } = opts;
    let d = fallbackPos.x, y = fallbackPos.y, w = fallbackPos.z;
    let level = y > y2 - 0.5 ? 2 : 1;

    const rig = new THREE.Group();
    rig.name = id + '-interactive-rig';

    let strLen = isUkulele ? 0.34 : 0.62;
    let strSpread = isUkulele ? 0.034 : 0.056;
    let frontZ = isUkulele ? 0.044 : 0.072;
    let soundholeY = isUkulele ? -0.05 : -0.10;
    let nutY = soundholeY + strLen * 0.68;
    let bridgeY = soundholeY - strLen * 0.32;

    if (obj) {
      const grpBox = measureBoxInSpace(obj, group);
      if (!grpBox.isEmpty()) {
        const grpCenter = grpBox.getCenter(new THREE.Vector3());
        d = grpCenter.x;
        y = grpCenter.y;
        w = grpCenter.z;
        level = y > y2 - 0.5 ? 2 : 1;
      }

      const locBox = measureBoxInSpace(obj, obj);
      if (!locBox.isEmpty()) {
        const sz = locBox.getSize(new THREE.Vector3());
        const ctr = locBox.getCenter(new THREE.Vector3());

        // Inspect child meshes for a dark circular soundhole to find exact front face
        let holePos = null;
        obj.traverse(ch => {
          if (!ch.isMesh || !ch.geometry || holePos) return;
          const lum = colorLum(ch.material);
          const t = ch.geometry.type;
          if (lum < 0.24 && (t === 'CircleGeometry' || t === 'CylinderGeometry')) {
            const p = ch.geometry.parameters || {};
            const rad = p.radius ?? p.radiusTop ?? 0;
            if (rad >= 0.018 && rad <= 0.095) {
              const mb = measureBoxInSpace(ch, obj);
              if (!mb.isEmpty()) holePos = mb.getCenter(new THREE.Vector3());
            }
          }
        });

        const lyingFlat = sz.y < sz.x * 0.65 && sz.y < sz.z * 0.65;
        if (lyingFlat) {
          const longAlongX = sz.x >= sz.z;
          const longLen = longAlongX ? sz.x : sz.z;
          const bodyWidth = longAlongX ? sz.z : sz.x;
          strLen = Math.max(0.22, Math.min(0.72, longLen * 0.62));
          strSpread = Math.max(0.024, Math.min(0.062, bodyWidth * 0.16));
          frontZ = sz.y * 0.5 + 0.012;
          soundholeY = -longLen * 0.10;
          nutY = longLen * 0.34;
          bridgeY = nutY - strLen;
          rig.position.copy(ctr);
          rig.rotation.set(-Math.PI / 2, 0, longAlongX ? -Math.PI / 2 : 0);
        } else {
          // Upright or leaning on stand: Y is long neck axis; thinner of X/Z is front/back
          const faceAlongX = sz.x < sz.z;
          const bodyWidth = faceAlongX ? sz.z : sz.x;
          const bodyDepth = faceAlongX ? sz.x : sz.z;
          strLen = Math.max(0.24, Math.min(0.74, sz.y * 0.62));
          strSpread = Math.max(0.026, Math.min(0.064, bodyWidth * 0.16));
          frontZ = bodyDepth * 0.5 + 0.012;

          let frontSign = 1;
          if (holePos) {
            const delta = faceAlongX ? (holePos.x - ctr.x) : (holePos.z - ctr.z);
            if (Math.abs(delta) > 0.005) frontSign = Math.sign(delta);
            soundholeY = holePos.y - ctr.y;
          } else {
            const testPlus = new THREE.Vector3(faceAlongX ? 0.3 : 0, 0, faceAlongX ? 0 : 0.3).add(ctr);
            const testMinus = new THREE.Vector3(faceAlongX ? -0.3 : 0, 0, faceAlongX ? 0 : -0.3).add(ctr);
            group.updateMatrixWorld(true);
            obj.updateMatrixWorld(true);
            const invG = new THREE.Matrix4().copy(group.matrixWorld).invert();
            const mRel = new THREE.Matrix4().multiplyMatrices(invG, obj.matrixWorld);
            testPlus.applyMatrix4(mRel);
            testMinus.applyMatrix4(mRel);
            const roomFocus = new THREE.Vector3(4.5, y, 4.5);
            frontSign = testPlus.distanceTo(roomFocus) <= testMinus.distanceTo(roomFocus) ? 1 : -1;
            soundholeY = -sz.y * 0.10;
          }
          nutY = sz.y * 0.34;
          bridgeY = nutY - strLen;

          rig.position.copy(ctr);
          if (faceAlongX) {
            rig.rotation.y = frontSign > 0 ? Math.PI / 2 : -Math.PI / 2;
          } else {
            rig.rotation.y = frontSign > 0 ? 0 : Math.PI;
          }
        }
        addToParent(obj, rig);
      } else {
        rig.position.set(d, y + 0.45, w);
        addToParent(group, rig);
      }
    } else {
      rig.position.set(d, y + 0.45, w);
      rig.rotation.y = Math.PI * 0.78;
      addToParent(group, rig);
    }

    const strMidY = (nutY + bridgeY) * 0.5;
    function stringX(idx) {
      const n = strings.length;
      const u = n > 1 ? (idx / (n - 1) - 0.5) : 0;
      return u * strSpread;
    }
    // 12-TET logarithmic fret wire Y coordinate on neck (fret 0 = nut, 1..5 down neck)
    function fretWireY(n) {
      return nutY - strLen * (1 - Math.pow(2, -n / 12));
    }
    function fretPressY(n) {
      return 0.5 * (fretWireY(Math.max(0, n - 1)) + fretWireY(n));
    }

    // Crisp metallic nut + upper 5 fret wires for clear 3D visual fretting alignment
    const fretBarGeo = trackGeo(new THREE.BoxGeometry(strSpread + 0.012, 0.0022, 0.0025));
    for (let f = 0; f <= 5; f++) {
      const bar = new THREE.Mesh(fretBarGeo, fretWireMat);
      bar.position.set(0, fretWireY(f), frontZ + 0.001);
      rig.add(bar);
    }

    // Subtle warm soundhole glow halo when strummed
    const haloMat = trackMat(new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }));
    const halo = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(isUkulele ? 0.025 : 0.044, isUkulele ? 0.035 : 0.060, 24)),
      haloMat
    );
    halo.position.set(0, soundholeY, frontZ - 0.001);
    rig.add(halo);

    // Individual 3D glowing vibrating strings spanning bridge to nut
    const stringMeshes = [];
    const n = strings.length;
    for (let i = 0; i < n; i++) {
      const s = strings[i];
      const sx = stringX(i);
      const sMat = trackMat(new THREE.MeshStandardMaterial({
        color: s.color,
        emissive: new THREE.Color(0xff9b26),
        emissiveIntensity: 0,
        roughness: 0.25,
        metalness: isUkulele ? 0.15 : 0.68,
      }));
      const sMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(s.gauge, s.gauge, strLen, 6)), sMat);
      sMesh.position.set(sx, strMidY, frontZ + 0.0038);
      rig.add(sMesh);
      stringMeshes.push({
        mesh: sMesh,
        mat: sMat,
        baseX: sx,
        baseZ: frontZ + 0.0038,
        vib: 0,
        phase: i * 1.37,
        oscSpeed: 64 + i * 11, // higher gauge strings shimmer faster
        oscAmp: (isUkulele ? 0.0052 : 0.0068) * (1 - i * 0.07),
      });
    }

    // 3D Right Strumming/Plucking Hand hovering in front of soundhole
    const strumHand = buildStrummingHand(isUkulele);
    strumHand.position.set(0, soundholeY, frontZ + 0.046);
    rig.add(strumHand);

    // 3D Left Fretting Hand gripping the upper neck (frets 1..4)
    const fretHand = buildFrettingHand(isUkulele, strSpread);
    const defaultFretY = fretPressY(2);
    fretHand.y = defaultFretY;
    fretHand.targetY = defaultFretY;
    fretHand.root.position.set(0, defaultFretY, frontZ);
    updateFrettingHandPose(fretHand, 1.0);
    rig.add(fretHand.root);

    const inst = {
      id,
      kind: isUkulele ? 'ukulele' : 'guitar',
      title,
      icon,
      isUkulele,
      d, y, w, level,
      strings,
      chords,
      rig,
      halo,
      haloMat,
      haloGlow: 0,
      stringMeshes,
      strumHand,
      fretHand,
      strSpread,
      soundholeY,
      frontZ,
      defaultFretY,
      activeChordIdx: -1,
      strumDir: 1,
      handX: 0,
      handSweepT: 0,
      handSweepDur: 0.18,
      handSweepFrom: -0.05,
      handSweepTo: 0.05,
      activeTimer: 0,
      timers: [],
      applyChordFingering(chordIdx) {
        const chord = chordIdx >= 0 ? this.chords[chordIdx] : null;
        if (!chord || !chord.fingers?.length) {
          fretHand.targetY = defaultFretY;
          for (const f of fretHand.fingers) {
            f.pressed = false;
            f.targetTip.copy(f.idleTip);
          }
          return;
        }
        // Center left hand smoothly at the chord's average fret position
        let sumY = 0;
        for (const cf of chord.fingers) sumY += fretPressY(cf.fret);
        const avgY = sumY / chord.fingers.length;
        fretHand.targetY = avgY;

        for (const f of fretHand.fingers) {
          const match = chord.fingers.find(cf => cf.f === f.fNum);
          if (match) {
            f.pressed = true;
            f.targetTip.set(stringX(match.s), fretPressY(match.fret) - avgY, 0.0055);
          } else {
            f.pressed = false;
            f.targetTip.copy(f.idleTip);
          }
        }
      },
      getPoint() {
        return worldPt(this.d, this.y + (isUkulele ? 0.25 : 0.45), this.w);
      },
      pluckString(strIdx, midiOverride = null, delaySec = 0, vel = 0.88) {
        const s = this.strings[strIdx];
        if (!s) return;
        const midi = midiOverride ?? s.midi;
        playStringAudio(midi, vel, delaySec, this.isUkulele);
        this.activeTimer = 2.6;

        const fireVisual = () => {
          const sm = this.stringMeshes[strIdx];
          if (sm) sm.vib = 1.0;
          this.haloGlow = Math.max(this.haloGlow, 0.55);
          if (delaySec === 0) {
            const sx = stringX(strIdx);
            this.handSweepFrom = sx - 0.017;
            this.handSweepTo = sx + 0.017;
            this.handSweepDur = 0.11;
            this.handSweepT = 0.001;
            recordPlayedLabel(`${s.name} (${midiName(midi)})`);
          }
          flashHudString(strIdx);
        };

        if (delaySec > 0) {
          const tid = setTimeout(fireVisual, Math.round(delaySec * 1000));
          this.timers.push(tid);
        } else {
          fireVisual();
        }
      },
      strumChord(chordIdx) {
        const chord = chordIdx >= 0 ? this.chords[chordIdx] : null;
        this.activeChordIdx = chord ? chordIdx : -1;
        this.applyChordFingering(this.activeChordIdx);

        const notes = chord ? chord.notes : this.strings.map(s => s.midi);
        const down = this.strumDir > 0;
        this.strumDir *= -1;
        this.activeTimer = 2.8;

        const order = [];
        for (let i = 0; i < this.strings.length; i++) {
          const idx = down ? i : (this.strings.length - 1 - i);
          if (notes[idx] != null) order.push({ idx, midi: notes[idx] });
        }

        const stepSec = this.isUkulele ? 0.024 : 0.022;
        order.forEach((item, k) => {
          const vel = 0.82 + (k / Math.max(1, order.length)) * 0.16;
          this.pluckString(item.idx, item.midi, k * stepSec, vel);
        });

        // Smooth 3D right-hand sweep across soundhole & strings
        const half = this.strSpread * 0.85 + 0.025;
        this.handSweepFrom = down ? -half : half;
        this.handSweepTo = down ? half : -half;
        this.handSweepDur = Math.max(0.14, order.length * stepSec + 0.07);
        this.handSweepT = 0.001;
        this.haloGlow = 1.0;

        recordPlayedLabel(chord ? `${chord.name} · ${chord.tab}` : 'Open Strum');
        updateHudActiveChord(this.activeChordIdx);
      },
    };
    return inst;
  }

  // Discover Acoustic Guitar, Primary Bedroom Ukulele, and any other guitar/ukulele in Earthskip
  const stringInstruments = [];
  const boundStringObjs = new Set();

  const guitarObj = group.getObjectByName('mv-guitar');
  if (guitarObj) boundStringObjs.add(guitarObj);
  if (home || guitarObj) stringInstruments.push(createStringInstrument({
    id: 'mv-guitar',
    title: 'Acoustic Guitar',
    icon: '🎸',
    obj: guitarObj,
    fallbackPos: new THREE.Vector3(2.56, y2 + 0.245, 5.53),
    isUkulele: false,
    strings: GUITAR_STRINGS,
    chords: GUITAR_CHORDS,
  }));

  const ukuleleObj = group.getObjectByName('bedroom-ukulele');
  if (ukuleleObj) {
    boundStringObjs.add(ukuleleObj);
    stringInstruments.push(createStringInstrument({
      id: 'bedroom-ukulele',
      title: 'Bedroom Ukulele',
      icon: '🎸',
      obj: ukuleleObj,
      fallbackPos: new THREE.Vector3(2.56, y2 + 0.45, 5.53),
      isUkulele: true,
      strings: UKULELE_STRINGS,
      chords: UKULELE_CHORDS,
    }));
  }

  // Generalized discovery for any additional named guitar/ukulele in other rooms
  group.traverse(o => {
    if (boundStringObjs.has(o)) return;
    if (/interactive-rig/i.test(o.name || '')) return;
    const isUke = o.userData?.instrument === 'ukulele' || /(?:^|[-_])ukulele(?:$|[-_0-9])/i.test(o.name || '');
    const isGtr = !isUke && (o.userData?.instrument === 'guitar' || /(?:^|[-_])guitar(?:$|[-_0-9])/i.test(o.name || ''));
    if (!isUke && !isGtr) return;
    boundStringObjs.add(o);
    stringInstruments.push(createStringInstrument({
      id: o.name || ((isUke ? 'ukulele-' : 'guitar-') + stringInstruments.length),
      title: isUke ? 'Ukulele' : 'Acoustic Guitar',
      icon: '🎸',
      obj: o,
      fallbackPos: new THREE.Vector3(2.56, y2 + 0.35, 5.53),
      isUkulele: isUke,
      strings: isUke ? UKULELE_STRINGS : GUITAR_STRINGS,
      chords: isUke ? UKULELE_CHORDS : GUITAR_CHORDS,
    }));
  });

  // =========================================================================
  // 5. SLEEK DARK-GLASS BOTTOM OVERLAY HUD (#instrumentHud)
  // =========================================================================
  let hudEl = null;
  let styleEl = null;
  let readoutEl = null;
  let activeMode = null; // null | pianoInstrument | stringInstrument
  const heldKeyCodes = new Map(); // e.code -> midi
  const hudPianoEls = new Map();
  const hudStringEls = [];
  const hudChordEls = [];
  let pointerDownOnKeys = false;
  let pointerDownOnStrings = false;
  let lastGlissMidi = null;
  let lastGlissStr = -1;

  function ensureStyles() {
    if (styleEl && document.head.contains(styleEl)) return;
    styleEl = document.createElement('style');
    styleEl.id = 'instrumentHudStyle';
    styleEl.textContent = `
      #instrumentHud {
        position: fixed;
        left: 50%;
        bottom: max(12px, env(safe-area-inset-bottom, 12px));
        transform: translateX(-50%);
        z-index: 950;
        box-sizing: border-box;
        width: min(96vw, 760px);
        background: rgba(11, 15, 24, 0.86);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        border: 1px solid rgba(255, 206, 128, 0.24);
        border-radius: 18px;
        box-shadow: 0 20px 54px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.08);
        color: #f4f1ea;
        font-family: 'Nunito', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        padding: 10px 14px 12px;
        user-select: none;
        -webkit-user-select: none;
        touch-action: none;
        animation: instHudRise 0.18s ease-out;
      }
      @keyframes instHudRise {
        from { opacity: 0; transform: translate(-50%, 16px) scale(0.98); }
        to   { opacity: 1; transform: translate(-50%, 0) scale(1); }
      }
      #instrumentHud .ih-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 9px;
      }
      #instrumentHud .ih-title {
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 14px;
        font-weight: 800;
        letter-spacing: 0.01em;
        color: #fff8eb;
      }
      #instrumentHud .ih-pill {
        font-size: 11px;
        font-weight: 800;
        padding: 3px 9px;
        border-radius: 999px;
        background: rgba(255, 174, 66, 0.16);
        border: 1px solid rgba(255, 184, 77, 0.36);
        color: #ffd080;
        min-width: 56px;
        text-align: center;
      }
      #instrumentHud .ih-oct {
        display: inline-flex;
        align-items: center;
        gap: 3px;
      }
      #instrumentHud .ih-octbtn {
        appearance: none;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.08);
        color: #f5efe4;
        font-family: inherit;
        font-size: 11px;
        font-weight: 800;
        padding: 3px 7px;
        border-radius: 7px;
        cursor: pointer;
      }
      #instrumentHud .ih-octbtn:hover {
        background: rgba(255, 184, 77, 0.22);
        border-color: rgba(255, 190, 92, 0.45);
      }
      #instrumentHud .ih-hint {
        font-size: 11px;
        color: rgba(235, 238, 245, 0.62);
        margin-left: auto;
        white-space: nowrap;
      }
      #instrumentHud .ih-close {
        appearance: none;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(255, 255, 255, 0.08);
        color: #f8fafc;
        font-family: inherit;
        font-size: 12px;
        font-weight: 800;
        padding: 5px 11px;
        border-radius: 10px;
        cursor: pointer;
        transition: background 0.12s, border-color 0.12s, transform 0.08s;
      }
      #instrumentHud .ih-close:hover {
        background: rgba(255, 105, 97, 0.24);
        border-color: rgba(255, 140, 130, 0.5);
      }
      #instrumentHud .ih-close:active { transform: scale(0.96); }

      /* Piano 2-Octave Keyboard */
      #instrumentHud .ih-piano {
        position: relative;
        height: 126px;
        display: flex;
        gap: 2px;
        padding: 3px;
        border-radius: 11px;
        background: rgba(0, 0, 0, 0.42);
      }
      #instrumentHud .ih-wkey, #instrumentHud .ih-bkey {
        box-sizing: border-box;
        min-width: 0;
        padding: 0;
      }
      #instrumentHud .ih-wkey {
        position: relative;
        flex: 1;
        height: 100%;
        border: none;
        border-radius: 0 0 7px 7px;
        background: linear-gradient(180deg, #fbf9f4 0%, #ede7dc 86%, #dad1c2 100%);
        box-shadow: inset 0 -3px 0 rgba(0,0,0,0.12), 0 2px 4px rgba(0,0,0,0.35);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
        padding-bottom: 6px;
        gap: 2px;
        cursor: pointer;
        transition: transform 0.05s, background 0.08s, box-shadow 0.08s;
      }
      #instrumentHud .ih-wkey .ih-knote {
        font-size: 10px;
        font-weight: 800;
        color: #4b5563;
        line-height: 1;
      }
      #instrumentHud .ih-wkey .ih-kcap {
        font-size: 10px;
        font-weight: 900;
        color: #1f2937;
        background: rgba(15, 23, 42, 0.09);
        border: 1px solid rgba(15, 23, 42, 0.15);
        border-radius: 4px;
        padding: 1px 4px;
        min-width: 15px;
        text-align: center;
        line-height: 1.15;
      }
      #instrumentHud .ih-wkey.active {
        transform: translateY(2px);
        background: linear-gradient(180deg, #ffe29e 0%, #f5a623 100%);
        box-shadow: 0 0 18px rgba(255, 168, 45, 0.65), inset 0 1px 4px rgba(0,0,0,0.2);
      }
      #instrumentHud .ih-wkey.active .ih-knote,
      #instrumentHud .ih-wkey.active .ih-kcap {
        color: #2c1600;
        border-color: rgba(44, 22, 0, 0.25);
      }

      #instrumentHud .ih-bkey {
        position: absolute;
        top: 3px;
        height: 61%;
        z-index: 4;
        border: none;
        border-radius: 0 0 6px 6px;
        background: linear-gradient(180deg, #2d3340 0%, #141821 75%, #0c0e14 100%);
        box-shadow: 0 4px 8px rgba(0,0,0,0.62), inset 0 -2px 0 rgba(255,255,255,0.08);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
        padding-bottom: 5px;
        gap: 2px;
        cursor: pointer;
        transform: translateX(-50%);
        transition: transform 0.05s, background 0.08s, box-shadow 0.08s;
      }
      #instrumentHud .ih-bkey .ih-knote {
        font-size: 8.5px;
        font-weight: 700;
        color: rgba(255,255,255,0.62);
        line-height: 1;
      }
      #instrumentHud .ih-bkey .ih-kcap {
        font-size: 9px;
        font-weight: 900;
        color: #ffd588;
        background: rgba(255, 255, 255, 0.11);
        border-radius: 3px;
        padding: 1px 3px;
        line-height: 1.1;
      }
      #instrumentHud .ih-bkey.active {
        transform: translateX(-50%) translateY(2px);
        background: linear-gradient(180deg, #ffb84d 0%, #e07b00 100%);
        box-shadow: 0 0 18px rgba(255, 160, 30, 0.78);
      }
      #instrumentHud .ih-bkey.active .ih-knote,
      #instrumentHud .ih-bkey.active .ih-kcap {
        color: #200e00;
        background: rgba(255,255,255,0.28);
      }

      /* Guitar / Ukulele Chords + Strings */
      #instrumentHud .ih-chords {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 9px;
      }
      #instrumentHud .ih-cbtn {
        flex: 1 1 60px;
        appearance: none;
        border: 1px solid rgba(255, 255, 255, 0.15);
        background: rgba(255, 255, 255, 0.07);
        color: #fff6e6;
        border-radius: 10px;
        padding: 7px 8px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        cursor: pointer;
        transition: background 0.1s, border-color 0.1s, transform 0.07s, box-shadow 0.1s;
      }
      #instrumentHud .ih-cbtn .ih-ckey {
        font-size: 10px;
        font-weight: 800;
        padding: 1px 5px;
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.12);
        color: #ffd388;
      }
      #instrumentHud .ih-cbtn:hover {
        background: rgba(255, 184, 77, 0.18);
        border-color: rgba(255, 190, 92, 0.42);
      }
      #instrumentHud .ih-cbtn.selected,
      #instrumentHud .ih-cbtn:active {
        background: rgba(255, 168, 48, 0.28);
        border-color: rgba(255, 190, 92, 0.78);
        box-shadow: 0 0 14px rgba(255, 165, 45, 0.34);
        transform: translateY(1px);
      }
      #instrumentHud .ih-strum {
        flex: 1.5 1 118px;
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.38), rgba(217, 119, 6, 0.42));
        border-color: rgba(255, 200, 105, 0.58);
        color: #fffaf0;
      }
      #instrumentHud .ih-strum:hover {
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.56), rgba(217, 119, 6, 0.56));
      }

      #instrumentHud .ih-strings {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 7px 10px;
        border-radius: 12px;
        background: linear-gradient(90deg, rgba(45, 30, 18, 0.65), rgba(28, 20, 14, 0.85), rgba(45, 30, 18, 0.65));
        border: 1px solid rgba(255, 204, 130, 0.14);
      }
      #instrumentHud .ih-srow {
        display: flex;
        align-items: center;
        gap: 10px;
        height: 22px;
        cursor: pointer;
        padding: 0 4px;
        border-radius: 6px;
        transition: background 0.08s;
      }
      #instrumentHud .ih-srow:hover {
        background: rgba(255, 200, 120, 0.09);
      }
      #instrumentHud .ih-sbadge {
        display: inline-flex;
        align-items: center;
        justify-content: space-between;
        width: 72px;
        flex-shrink: 0;
        font-size: 11px;
        font-weight: 800;
        color: #f3e8d2;
      }
      #instrumentHud .ih-skey {
        font-size: 10px;
        font-weight: 900;
        padding: 1px 5px;
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.12);
        color: #ffd388;
      }
      #instrumentHud .ih-swire {
        flex: 1;
        border-radius: 999px;
        background: linear-gradient(90deg, #c99b5b, #f3ddb4, #c99b5b);
        box-shadow: 0 1px 3px rgba(0,0,0,0.6);
        transition: transform 0.06s, box-shadow 0.08s, filter 0.08s;
      }
      #instrumentHud .ih-srow.plucked .ih-swire {
        filter: brightness(1.55);
        box-shadow: 0 0 12px rgba(255, 184, 65, 0.92);
        animation: ihStrVib 0.24s ease-out;
      }
      @keyframes ihStrVib {
        0%   { transform: translateY(-2.5px) scaleY(1.4); }
        25%  { transform: translateY(2.2px) scaleY(1.25); }
        50%  { transform: translateY(-1.5px) scaleY(1.15); }
        75%  { transform: translateY(1.0px); }
        100% { transform: translateY(0); }
      }
      @media (max-width: 600px) {
        #instrumentHud { padding: 8px 9px 10px; }
        #instrumentHud .ih-hint { display: none; }
        #instrumentHud .ih-title { flex-wrap: wrap; min-width: 0; gap: 4px; }
        #instrumentHud .ih-close { flex: none; }
        #instrumentHud .ih-octbtn, #instrumentHud .ih-close { min-height: 36px; }
        #instrumentHud .ih-piano { height: 110px; }
        #instrumentHud .ih-bkey .ih-knote,
        #instrumentHud .ih-wkey .ih-kcap,
        #instrumentHud .ih-bkey .ih-kcap { display: none; }
      }
    `;
    document.head.appendChild(styleEl);
  }

  function recordPlayedLabel(text) {
    if (readoutEl) readoutEl.textContent = text;
  }

  function flashHudString(idx) {
    const row = hudStringEls[idx];
    if (!row) return;
    row.classList.remove('plucked');
    void row.offsetWidth;
    row.classList.add('plucked');
    clearTimeout(row._pt);
    row._pt = setTimeout(() => row.classList.remove('plucked'), 260);
  }

  function updateHudActiveChord(idx) {
    hudChordEls.forEach((btn, i) => {
      btn.classList.toggle('selected', i === idx);
    });
  }

  function releaseAllHeldPianoKeys() {
    if (activeMode?.kind === 'piano') {
      for (const midi of heldKeyCodes.values()) activeMode.releaseNote(midi);
    }
    heldKeyCodes.clear();
    for (const el of hudPianoEls.values()) el.classList.remove('active');
  }

  function closeHud() {
    if (!activeMode && !hudEl) return;
    releaseAllHeldPianoKeys();
    if (activeMode?.timers) {
      for (const tid of activeMode.timers) clearTimeout(tid);
      activeMode.timers.length = 0;
    }
    activeMode = null;
    pointerDownOnKeys = false;
    pointerDownOnStrings = false;
    lastGlissMidi = null;
    lastGlissStr = -1;
    hudPianoEls.clear();
    hudStringEls.length = 0;
    hudChordEls.length = 0;
    if (hudEl) {
      hudEl.remove();
      hudEl = null;
      readoutEl = null;
    }
    unlisten();
    window.WORLD_INSTRUMENT_OPEN = false;
  }

  function buildPianoKeysDom(kbd, piano) {
    kbd.innerHTML = '';
    hudPianoEls.clear();

    const keys = [];
    for (let off = 0; off <= 24; off++) {
      const m = piano.baseMidi + off;
      if (m > 108) break;
      keys.push({
        midi: m,
        name: midiName(m),
        black: isBlackMidi(m),
        keycap: OFFSET_TO_KEYCAP[off] || '',
      });
    }

    const whites = keys.filter(k => !k.black);
    const whiteCount = whites.length;
    const whiteIndexByMidi = new Map();

    whites.forEach((k, idx) => {
      whiteIndexByMidi.set(k.midi, idx);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ih-wkey';
      btn.dataset.midi = String(k.midi);
      btn.innerHTML = `<span class="ih-knote">${k.name}</span>${k.keycap ? `<span class="ih-kcap">${k.keycap}</span>` : ''}`;
      kbd.appendChild(btn);
      hudPianoEls.set(k.midi, btn);
    });

    const blacks = keys.filter(k => k.black);
    const blackWidthPct = (100 / whiteCount) * 0.64;
    for (const k of blacks) {
      const prevWhiteIdx = whiteIndexByMidi.get(k.midi - 1);
      if (prevWhiteIdx == null) continue;
      const leftPct = ((prevWhiteIdx + 1) / whiteCount) * 100;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ih-bkey';
      btn.style.left = leftPct.toFixed(4) + '%';
      btn.style.width = blackWidthPct.toFixed(4) + '%';
      btn.dataset.midi = String(k.midi);
      btn.innerHTML = `<span class="ih-knote">${k.name}</span>${k.keycap ? `<span class="ih-kcap">${k.keycap}</span>` : ''}`;
      kbd.appendChild(btn);
      hudPianoEls.set(k.midi, btn);
    }
  }

  function openPianoHud(piano) {
    closeHud();
    ensureStyles();
    ensureAudio();
    activeMode = piano;
    listen();
    window.WORLD_INSTRUMENT_OPEN = true;
    piano.resetHandRestPos();

    hudEl = document.createElement('div');
    hudEl.id = 'instrumentHud';
    hudEl.setAttribute('role', 'dialog');
    hudEl.setAttribute('aria-label', piano.title);

    const rangeLabel = () => `${midiName(piano.baseMidi)} – ${midiName(Math.min(108, piano.baseMidi + 24))}`;
    const bar = document.createElement('div');
    bar.className = 'ih-bar';
    bar.innerHTML = `
      <div class="ih-title">
        <span>🎹</span><span>${piano.title}</span>
        <span class="ih-pill" id="ihReadout">${rangeLabel()}</span>
        <span class="ih-oct">
          <button type="button" class="ih-octbtn" id="ihOctDown" title="Octave down (Z)">Oct −</button>
          <button type="button" class="ih-octbtn" id="ihOctUp" title="Octave up (X)">Oct +</button>
        </span>
      </div>
      <div class="ih-hint">Keys A–' or click / slide · Z/X octaves · Esc close</div>
      <button type="button" class="ih-close">✕ Close</button>
    `;
    bar.querySelector('.ih-close').addEventListener('click', closeHud);
    readoutEl = bar.querySelector('#ihReadout');
    hudEl.appendChild(bar);

    const kbd = document.createElement('div');
    kbd.className = 'ih-piano';
    buildPianoKeysDom(kbd, piano);

    const shiftOctave = delta => {
      const next = Math.max(36, Math.min(84, piano.baseMidi + delta * 12));
      if (next === piano.baseMidi) return;
      releaseAllHeldPianoKeys();
      piano.baseMidi = next;
      piano.resetHandRestPos();
      buildPianoKeysDom(kbd, piano);
      recordPlayedLabel(rangeLabel());
    };
    piano._shiftOctave = shiftOctave;
    bar.querySelector('#ihOctDown').addEventListener('click', () => shiftOctave(-1));
    bar.querySelector('#ihOctUp').addEventListener('click', () => shiftOctave(1));

    function triggerKeyEl(el) {
      const midi = Number(el?.dataset?.midi);
      if (!Number.isFinite(midi)) return;
      el.classList.add('active');
      clearTimeout(el._rt);
      el._rt = setTimeout(() => el.classList.remove('active'), 240);
      piano.strikeNote(midi, 0.9, false);
    }

    kbd.addEventListener('pointerdown', e => {
      const btn = e.target.closest('button[data-midi]');
      if (!btn) return;
      e.preventDefault();
      pointerDownOnKeys = true;
      lastGlissMidi = Number(btn.dataset.midi);
      triggerKeyEl(btn);
    });
    kbd.addEventListener('pointermove', e => {
      if (!pointerDownOnKeys) return;
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const btn = target?.closest?.('#instrumentHud button[data-midi]');
      if (!btn) return;
      const midi = Number(btn.dataset.midi);
      if (midi !== lastGlissMidi) {
        lastGlissMidi = midi;
        triggerKeyEl(btn);
      }
    });

    hudEl.appendChild(kbd);
    document.body.appendChild(hudEl);
  }

  function openStringHud(inst) {
    closeHud();
    ensureStyles();
    ensureAudio();
    activeMode = inst;
    listen();
    window.WORLD_INSTRUMENT_OPEN = true;
    inst.applyChordFingering(inst.activeChordIdx);

    hudEl = document.createElement('div');
    hudEl.id = 'instrumentHud';
    hudEl.setAttribute('role', 'dialog');
    hudEl.setAttribute('aria-label', inst.title);

    const bar = document.createElement('div');
    bar.className = 'ih-bar';
    bar.innerHTML = `
      <div class="ih-title"><span>${inst.icon}</span><span>${inst.title}</span><span class="ih-pill" id="ihReadout">Ready</span></div>
      <div class="ih-hint">1–${inst.strings.length} pluck · Q–Y chords · 0 open · Space strum · Esc close</div>
      <button type="button" class="ih-close">✕ Close</button>
    `;
    bar.querySelector('.ih-close').addEventListener('click', closeHud);
    readoutEl = bar.querySelector('#ihReadout');
    hudEl.appendChild(bar);

    // Chords + Strum All [Space] row
    const chordsRow = document.createElement('div');
    chordsRow.className = 'ih-chords';
    inst.chords.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ih-cbtn' + (inst.activeChordIdx === idx ? ' selected' : '');
      btn.innerHTML = `<span>${ch.name}</span><span class="ih-ckey">${ch.key}</span>`;
      btn.addEventListener('pointerdown', e => {
        e.preventDefault();
        inst.strumChord(idx);
      });
      chordsRow.appendChild(btn);
      hudChordEls.push(btn);
    });

    const strumBtn = document.createElement('button');
    strumBtn.type = 'button';
    strumBtn.className = 'ih-cbtn ih-strum';
    strumBtn.innerHTML = `<span>Strum All</span><span class="ih-ckey">Space</span>`;
    strumBtn.addEventListener('pointerdown', e => {
      e.preventDefault();
      inst.strumChord(inst.activeChordIdx);
    });
    chordsRow.appendChild(strumBtn);
    hudEl.appendChild(chordsRow);

    // Individual pluckable strings
    const strWrap = document.createElement('div');
    strWrap.className = 'ih-strings';
    inst.strings.forEach((s, idx) => {
      const row = document.createElement('div');
      row.className = 'ih-srow';
      row.dataset.sidx = String(idx);
      const thickPx = (inst.isUkulele ? (2.6 - idx * 0.25) : (3.6 - idx * 0.42)).toFixed(1);
      const tint = '#' + s.color.toString(16).padStart(6, '0');
      row.innerHTML = `
        <span class="ih-sbadge"><span class="ih-skey">${s.key}</span><span>${s.name}</span></span>
        <span class="ih-swire" style="height:${thickPx}px;background:linear-gradient(90deg, ${tint}aa, ${tint}, ${tint}aa)"></span>
      `;
      strWrap.appendChild(row);
      hudStringEls.push(row);
    });

    strWrap.addEventListener('pointerdown', e => {
      const row = e.target.closest('.ih-srow[data-sidx]');
      if (!row) return;
      e.preventDefault();
      pointerDownOnStrings = true;
      const idx = Number(row.dataset.sidx);
      lastGlissStr = idx;
      const chord = inst.activeChordIdx >= 0 ? inst.chords[inst.activeChordIdx] : null;
      const midi = chord?.notes?.[idx] ?? inst.strings[idx].midi;
      inst.pluckString(idx, midi, 0, 0.9);
    });
    strWrap.addEventListener('pointermove', e => {
      if (!pointerDownOnStrings) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const row = el?.closest?.('#instrumentHud .ih-srow[data-sidx]');
      if (!row) return;
      const idx = Number(row.dataset.sidx);
      if (idx !== lastGlissStr) {
        lastGlissStr = idx;
        const chord = inst.activeChordIdx >= 0 ? inst.chords[inst.activeChordIdx] : null;
        const midi = chord?.notes?.[idx] ?? inst.strings[idx].midi;
        inst.pluckString(idx, midi, 0, 0.86);
      }
    });

    hudEl.appendChild(strWrap);
    document.body.appendChild(hudEl);
  }

  // =========================================================================
  // 6. GLOBAL CAPTURE-PHASE KEYBOARD & POINTER HANDLERS
  // =========================================================================
  function onKeyDown(e) {
    if (!activeMode) return;
    if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;

    if (e.code === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      closeHud();
      return;
    }

    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (activeMode.kind === 'piano') {
      const piano = activeMode;
      if (e.code === 'KeyZ' || e.code === 'KeyX') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) piano._shiftOctave?.(e.code === 'KeyZ' ? -1 : 1);
        return;
      }
      const off = PIANO_CODE_OFFSET[e.code];
      if (off != null) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.repeat || heldKeyCodes.has(e.code)) return;
        const midi = piano.baseMidi + off;
        if (midi > 108) return;
        heldKeyCodes.set(e.code, midi);
        const el = hudPianoEls.get(midi);
        if (el) el.classList.add('active');
        piano.strikeNote(midi, 0.9, true);
        return;
      }
      // Block movement keys while actively playing piano
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      return;
    }

    // Acoustic Guitar or Ukulele mode
    const inst = activeMode;
    if (e.code === 'Space') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) inst.strumChord(inst.activeChordIdx);
      return;
    }

    if (e.code === 'Digit0') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) inst.strumChord(-1);
      return;
    }

    if (e.code.startsWith('Digit')) {
      const digit = Number(e.code.slice(5));
      if (digit >= 1 && digit <= inst.strings.length) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) {
          const idx = digit - 1;
          const chord = inst.activeChordIdx >= 0 ? inst.chords[inst.activeChordIdx] : null;
          const midi = chord?.notes?.[idx] ?? inst.strings[idx].midi;
          inst.pluckString(idx, midi, 0, 0.9);
        }
        return;
      }
    }

    const chordIdx = inst.chords.findIndex(c => c.code === e.code);
    if (chordIdx >= 0) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) inst.strumChord(chordIdx);
      return;
    }

    // Suppress WASD so playing chords doesn't walk the avatar away
    if (['KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }

  function onKeyUp(e) {
    if (!activeMode || activeMode.kind !== 'piano') return;
    const midi = heldKeyCodes.get(e.code);
    if (midi != null) {
      e.preventDefault();
      e.stopImmediatePropagation();
      heldKeyCodes.delete(e.code);
      activeMode.releaseNote(midi);
      const el = hudPianoEls.get(midi);
      if (el) el.classList.remove('active');
    }
  }

  function onPointerUp() {
    pointerDownOnKeys = false;
    pointerDownOnStrings = false;
    lastGlissMidi = null;
    lastGlissStr = -1;
  }

  function onBlur() {
    releaseAllHeldPianoKeys();
    pointerDownOnKeys = false;
    pointerDownOnStrings = false;
    lastGlissMidi = null;
    lastGlissStr = -1;
  }

  function unlisten(){
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('keyup', onKeyUp, true);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    window.removeEventListener('blur', onBlur);
  }
  function listen(){
    api?.stopWalking?.();
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('blur', onBlur);
  }

  // =========================================================================
  // 7. INTERACTION SELECTION & PER-FRAME 3D ANIMATION TICK
  // =========================================================================
  function select(d, w, level, heading, ray) {
    if (activeMode) return null;
    const fwd = localForward(heading);

    let best = null;
    let bestDist = Infinity;

    // 7a. Digital Piano(s)
    for (const piano of pianoInstruments) {
      if (level !== piano.spec.level) continue;
      const dx = piano.spec.centerD - d;
      const dz = piano.spec.centerW - w;
      const dist = Math.hypot(dx, dz);
      if (dist > 1.50) continue;
      const pt = piano.getPoint();
      const facing = dist < 0.001 ? 1 : (dx * fwd.x + dz * fwd.z) / dist;
      const ok = ray ? (ray.distanceSqToPoint(pt) < 0.72 * 0.72) : (facing > 0.18 || dist < 0.85);
      if (ok && dist < bestDist) {
        bestDist = dist;
        best = {
          id: piano.id,
          point: pt,
          label: () => '🎹 Play piano (interactive keys)',
          go() { openPianoHud(piano); },
        };
      }
    }

    // 7b. Acoustic Guitar ('mv-guitar') & Ukulele ('bedroom-ukulele')
    for (const inst of stringInstruments) {
      if (level !== inst.level) continue;
      const dx = inst.d - d;
      const dz = inst.w - w;
      const dist = Math.hypot(dx, dz);
      if (dist > 1.48) continue;
      const pt = inst.getPoint();
      const facing = dist < 0.001 ? 1 : (dx * fwd.x + dz * fwd.z) / dist;
      const ok = ray ? (ray.distanceSqToPoint(pt) < 0.65 * 0.65) : (facing > 0.18 || dist < 0.85);
      if (ok && dist < bestDist) {
        bestDist = dist;
        best = {
          id: 'play-' + inst.id,
          point: pt,
          label: () => inst.isUkulele ? '🎸 Play ukulele (strings & chords)' : '🎸 Play guitar (strings & chords)',
          go() { openStringHud(inst); },
        };
      }
    }

    return best;
  }

  let clock = 0;

  function updatePianoHand(hand, dt, visible) {
    hand.root.visible = visible;
    if (!visible) return;

    const kPos = Math.min(1, dt * 18);
    hand.x += (hand.targetX - hand.x) * kPos;
    hand.y += (hand.targetY - hand.y) * kPos;
    hand.z += (hand.targetZ - hand.z) * kPos;
    hand.dip = Math.max(0, hand.dip - dt * 6.5);
    if (hand.activeTimer > 0) hand.activeTimer = Math.max(0, hand.activeTimer - dt);

    const idleFloat = Math.sin(clock * 2.5 + (hand.side < 0 ? 0 : 1.4)) * 0.0025;
    const dipY = -hand.dip * 0.0065;
    hand.root.position.set(hand.x, hand.y + idleFloat + dipY, hand.z);
    hand.root.rotation.x = -hand.dip * 0.065;

    for (const f of hand.fingers) {
      if (f.holdTimer > 0 && f.heldMidi == null) {
        f.holdTimer -= dt;
        if (f.holdTimer <= 0) f.targetStrike = 0;
      } else if (f.heldMidi != null) {
        hand.activeTimer = Math.max(hand.activeTimer, 1.5);
      }
      const speed = f.targetStrike > f.strike ? 36 : 14;
      f.strike += (f.targetStrike - f.strike) * Math.min(1, dt * speed);
      f.knPivot.rotation.x = f.restPitch - f.strike * 0.42;
      f.midPivot.rotation.x = -0.44 - f.strike * 0.14;
    }
  }

  function tick(dt, d, w, level) {
    if (!dt) return;
    clock += dt;

    // Auto-close overlay if player walks well away or changes floor
    if (activeMode?.kind === 'piano') {
      const sp = activeMode.spec;
      if (level !== sp.level || Math.hypot(sp.centerD - d, sp.centerW - w) > 2.65) closeHud();
    } else if (activeMode && typeof activeMode === 'object') {
      if (level !== activeMode.level || Math.hypot(activeMode.d - d, activeMode.w - w) > 2.65) closeHud();
    }

    // Scale bounced indoor emissive on keys & hands smoothly with day/night indoor lighting
    const amb = home ? window.WORLD_INDOOR_AMBIENT ?? 1.0 : 1;
    const envScale = Math.max(0.08, Math.min(1.0, amb));
    whiteKeysInstMat.emissiveIntensity = 0.44 * envScale;
    blackKeysInstMat.emissiveIntensity = 0.14 * envScale;
    blackCapsInstMat.emissiveIntensity = 0.28 * envScale;
    redFeltMat.emissiveIntensity = 0.28 * envScale;
    skinMat.emissiveIntensity = 0.24 * envScale;
    nailMat.emissiveIntensity = 0.20 * envScale;

    // Animate Digital Piano(s): 3D key depression, subtle press highlight, & articulated hands
    for (const piano of pianoInstruments) {
      let dirtyWhite = false;
      let dirtyBlack = false;
      let glowIdx = 0;

      for (const ks of piano.keyStates.values()) {
        if (!ks.dirty && ks.depress === 0 && ks.glow === 0) continue;

        if (!ks.held) {
          ks.depress = Math.max(0, ks.depress - dt * 8.0);
          ks.glow = Math.max(0, ks.glow - dt * 2.8);
        }
        piano.writeKeyMatrix(ks);
        if (ks.black) dirtyBlack = true;
        else dirtyWhite = true;

        if (ks.glow > 0.02 && glowIdx < piano.glowPool.length) {
          const gp = piano.glowPool[glowIdx++];
          gp.pivot.visible = true;
          gp.wMesh.visible = !ks.black;
          gp.bMesh.visible = ks.black;
          gp.pivot.position.set(ks.lx, ks.hingeY - ks.depress * 0.0012, 0);
          gp.pivot.rotation.x = -ks.depress * (ks.black ? 0.088 : 0.078);
          gp.mat.opacity = Math.min(0.68, ks.glow * 0.65);
        }

        if (ks.depress === 0 && ks.glow === 0 && !ks.held) {
          ks.dirty = false;
        }
      }
      for (let i = glowIdx; i < piano.glowPool.length; i++) {
        piano.glowPool[i].pivot.visible = false;
      }

      if (dirtyWhite) {
        piano.whiteInst.instanceMatrix.needsUpdate = true;
        piano.whiteInst.instanceColor.needsUpdate = true;
      }
      if (dirtyBlack) {
        piano.blackInst.instanceMatrix.needsUpdate = true;
        piano.blackInst.instanceColor.needsUpdate = true;
        piano.blackCapInst.instanceMatrix.needsUpdate = true;
        piano.blackCapInst.instanceColor.needsUpdate = true;
      }

      const showHands = activeMode === piano || piano.leftHand.activeTimer > 0 || piano.rightHand.activeTimer > 0;
      updatePianoHand(piano.leftHand, dt, showHands);
      updatePianoHand(piano.rightHand, dt, showHands);
    }

    // Animate Acoustic Guitar & Bedroom Ukulele: vibrating strings, left fretting hand, right strumming hand
    for (const inst of stringInstruments) {
      let anyVib = false;
      for (const sm of inst.stringMeshes) {
        if (sm.vib > 0.004) {
          anyVib = true;
          sm.vib = Math.max(0, sm.vib - dt * (inst.isUkulele ? 1.55 : 1.25));
          const osc = Math.sin(clock * sm.oscSpeed + sm.phase) * sm.oscAmp * sm.vib;
          sm.mesh.position.x = sm.baseX + osc;
          sm.mesh.position.z = sm.baseZ + Math.abs(osc) * 0.38;
          sm.mat.emissiveIntensity = 1.75 * sm.vib;
        } else if (sm.vib !== 0) {
          sm.vib = 0;
          sm.mesh.position.x = sm.baseX;
          sm.mesh.position.z = sm.baseZ;
          sm.mat.emissiveIntensity = 0;
        }
      }

      if (inst.haloGlow > 0.004) {
        inst.haloGlow = Math.max(0, inst.haloGlow - dt * 2.1);
        inst.haloMat.opacity = inst.haloGlow * 0.58;
        const s = 1 + (1 - inst.haloGlow) * 0.28;
        inst.halo.scale.set(s, s, 1);
      } else if (inst.haloMat.opacity !== 0) {
        inst.haloGlow = 0;
        inst.haloMat.opacity = 0;
      }

      if (inst.activeTimer > 0) inst.activeTimer = Math.max(0, inst.activeTimer - dt);
      const showHands = activeMode === inst || inst.handSweepT > 0 || anyVib || inst.activeTimer > 0;

      // 3D Left Fretting Hand
      inst.fretHand.root.visible = showHands;
      if (showHands) {
        updateFrettingHandPose(inst.fretHand, dt);
      }

      // 3D Right Strumming / Plucking Hand
      inst.strumHand.visible = showHands;
      if (showHands) {
        if (inst.handSweepT > 0) {
          inst.handSweepT += dt;
          const t = Math.min(1, inst.handSweepT / inst.handSweepDur);
          const ease = t * t * (3 - 2 * t);
          inst.handX = inst.handSweepFrom + (inst.handSweepTo - inst.handSweepFrom) * ease;
          const arcZ = Math.sin(t * Math.PI) * 0.016;
          inst.strumHand.position.set(
            inst.handX,
            inst.soundholeY - Math.sin(t * Math.PI) * 0.014,
            inst.frontZ + 0.044 - arcZ
          );
          inst.strumHand.rotation.z = (inst.handSweepTo > inst.handSweepFrom ? -1 : 1) * Math.sin(t * Math.PI) * 0.34;
          if (t >= 1) inst.handSweepT = 0;
        } else {
          inst.handX += (0 - inst.handX) * Math.min(1, dt * 6);
          const bob = Math.sin(clock * 2.8) * 0.0038;
          inst.strumHand.position.set(inst.handX, inst.soundholeY + bob, inst.frontZ + 0.050);
          inst.strumHand.rotation.z *= Math.max(0, 1 - dt * 8);
        }
      }
    }
  }

  function dispose() {
    closeHud();
    if (styleEl) {
      styleEl.remove();
      styleEl = null;
    }
    for (const inst of stringInstruments) {
      for (const tid of inst.timers) clearTimeout(tid);
      inst.timers.length = 0;
    }
    for (const restore of restoredOnDispose) {
      try { restore(); } catch (_) {}
    }
    restoredOnDispose.length = 0;
    for (const { parent, obj } of addedObjects) {
      parent?.remove(obj);
    }
    addedObjects.length = 0;
    for (const g of ownedGeos) {
      try { g.dispose(); } catch (_) {}
    }
    ownedGeos.length = 0;
    for (const m of ownedMats) {
      try { m.dispose(); } catch (_) {}
    }
    ownedMats.length = 0;
    pluckBufferCache.clear();
    activePianoVoices.clear();
    if (audioCtx) {
      try { audioCtx.close(); } catch (_) {}
      audioCtx = null;
      dryBus = null;
      wetBus = null;
    }
  }

  // For a dedicated instrument already selected by a public fixture, the
  // caller owns reach and visibility. Never choose between multiple rigs.
  function play(){
    if (activeMode || window.WORLD_INSTRUMENT_OPEN || pianoInstruments.length + stringInstruments.length !== 1) return false;
    if (pianoInstruments.length) openPianoHud(pianoInstruments[0]);
    else openStringHud(stringInstruments[0]);
    return true;
  }
  return { select, tick, dispose, play, close: closeHud, get active(){return !!activeMode;} };
}
