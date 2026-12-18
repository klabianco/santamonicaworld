// Earthskip — Interactive Musical Instruments (Digital Piano, Acoustic Guitar & Ukulele)
// Self-contained ES module: zero external dependencies, Web Audio synthesis,
// articulated 3D hands & fingers, vibrating 3D strings, and sleek dark-glass HUD.

export function installInstruments(THREE, group, room, api) {
  const y2 = room?.y2 || 2.63;
  const std = api?.std || ((c, r = 0.72, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }));
  const invMat = new THREE.Matrix4();
  const tmpFwd = new THREE.Vector3();

  function worldPt(x, y, z) {
    group.updateMatrixWorld(true);
    return group.localToWorld(new THREE.Vector3(x, y, z));
  }

  function localForward(heading) {
    group.updateMatrixWorld(true);
    invMat.copy(group.matrixWorld).invert();
    return tmpFwd.set(Math.cos(heading), 0, Math.sin(heading)).transformDirection(invMat);
  }

  // Track everything we add to the 3D scene for spotless dispose()
  const addedObjects = [];
  const ownedGeos = [];
  const ownedMats = [];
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
  // 1. WEB AUDIO SYNTHESIS ENGINE (Lazy AudioContext, Piano + Karplus-Strong Strings)
  // =========================================================================
  let audioCtx = null;
  let masterOut = null;
  const pluckBufferCache = new Map();

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.16;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.78;
      comp.connect(gain);
      gain.connect(audioCtx.destination);
      masterOut = comp;
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function playPianoAudio(midi, velocity = 0.85) {
    const ctx = ensureAudio();
    if (!ctx || !masterOut) return;
    const now = ctx.currentTime;
    const freq = midiToFreq(midi);
    // Natural decay: bass rings longer (~2.2 s), treble decays crisply (~0.95 s)
    const decay = Math.max(0.85, Math.min(2.35, 2.35 - (midi - 48) * 0.036));
    const vel = Math.max(0.25, Math.min(1, velocity));

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(0.24 * vel, now + 0.006);
    voiceGain.gain.exponentialRampToValueAtTime(0.11 * vel, now + 0.16);
    voiceGain.gain.exponentialRampToValueAtTime(0.0004, now + decay);

    // Warm resonant lowpass filter that opens on strike and mellows naturally
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.8;
    const peakCut = Math.min(9200, freq * 7.5);
    const tailCut = Math.min(2400, freq * 2.4);
    filter.frequency.setValueAtTime(peakCut, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, tailCut), now + decay * 0.65);

    filter.connect(voiceGain);
    voiceGain.connect(masterOut);

    // Fundamental (warm triangle + pure sine blend)
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    const g1 = ctx.createGain();
    g1.gain.value = 0.72;
    osc1.connect(g1).connect(filter);

    const osc1s = ctx.createOscillator();
    osc1s.type = 'sine';
    osc1s.frequency.setValueAtTime(freq, now);
    const g1s = ctx.createGain();
    g1s.gain.value = 0.36;
    osc1s.connect(g1s).connect(filter);

    // 2nd harmonic (slight chorus detune for acoustic/electric piano richness)
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    osc2.detune.setValueAtTime(1.1, now);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.32 * vel, now);
    g2.gain.exponentialRampToValueAtTime(0.0005, now + decay * 0.72);
    osc2.connect(g2).connect(filter);

    // 3rd harmonic (bell-like warmth that fades faster than fundamental)
    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, now);
    osc3.detune.setValueAtTime(-1.4, now);
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.14 * vel, now);
    g3.gain.exponentialRampToValueAtTime(0.0004, now + decay * 0.42);
    osc3.connect(g3).connect(filter);

    // Subtle 4th harmonic bloom on lower/mid keys
    const osc4 = ctx.createOscillator();
    osc4.type = 'sine';
    osc4.frequency.setValueAtTime(freq * 4, now);
    const g4 = ctx.createGain();
    g4.gain.setValueAtTime((midi < 76 ? 0.065 : 0.02) * vel, now);
    g4.gain.exponentialRampToValueAtTime(0.0003, now + Math.min(0.28, decay * 0.25));
    osc4.connect(g4).connect(filter);

    // Soft percussive felt-hammer transient click
    const clickLen = Math.floor(ctx.sampleRate * 0.022);
    const clickBuf = ctx.createBuffer(1, clickLen, ctx.sampleRate);
    const cData = clickBuf.getChannelData(0);
    for (let i = 0; i < clickLen; i++) {
      const env = Math.pow(1 - i / clickLen, 3.2);
      cData[i] = (Math.random() * 2 - 1) * env;
    }
    const clickSrc = ctx.createBufferSource();
    clickSrc.buffer = clickBuf;
    const clickBp = ctx.createBiquadFilter();
    clickBp.type = 'bandpass';
    clickBp.frequency.value = Math.min(3200, Math.max(1100, freq * 3.4));
    clickBp.Q.value = 1.6;
    const clickGain = ctx.createGain();
    clickGain.gain.value = 0.09 * vel;
    clickSrc.connect(clickBp).connect(clickGain).connect(masterOut);

    const stopAt = now + decay + 0.04;
    for (const osc of [osc1, osc1s, osc2, osc3, osc4]) {
      osc.start(now);
      osc.stop(stopAt);
    }
    clickSrc.start(now);
    osc1.onended = () => {
      try {
        voiceGain.disconnect();
        filter.disconnect();
        clickGain.disconnect();
      } catch (_) {}
    };
  }

  // Warm Karplus-Strong plucked string buffer (cached per instrument + midi)
  function getPluckBuffer(ctx, midi, isUkulele) {
    const key = (isUkulele ? 'u:' : 'g:') + midi;
    const cached = pluckBufferCache.get(key);
    if (cached && cached.sampleRate === ctx.sampleRate) return cached;

    const sr = ctx.sampleRate;
    const freq = midiToFreq(midi);
    const dur = isUkulele ? 1.35 : Math.max(1.45, Math.min(2.6, 2.55 - (midi - 40) * 0.032));
    const total = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, total, sr);
    const out = buf.getChannelData(0);

    const period = Math.max(2, Math.round(sr / freq));
    const ring = new Float32Array(period);
    // Warm shaped burst (filtered noise + soft triangle pick profile)
    let lp = 0;
    const pickSmooth = isUkulele ? 0.55 : 0.42;
    for (let i = 0; i < period; i++) {
      const white = Math.random() * 2 - 1;
      lp += (white - lp) * pickSmooth;
      const tri = 1 - Math.abs((i / period) * 2 - 1) * 2;
      ring[i] = lp * 0.72 + tri * 0.28;
    }
    // Remove DC offset from initial burst
    let mean = 0;
    for (let i = 0; i < period; i++) mean += ring[i];
    mean /= period;
    for (let i = 0; i < period; i++) ring[i] -= mean;

    // Karplus-Strong feedback loop with warm wooden damping
    const damp = isUkulele ? 0.9925 : (midi < 50 ? 0.9968 : 0.9952);
    const blend = isUkulele ? 0.54 : 0.48;
    let idx = 0;
    let prev = ring[period - 1];
    for (let i = 0; i < total; i++) {
      const cur = ring[idx];
      const next = (cur * (1 - blend) + prev * blend) * damp;
      ring[idx] = next;
      prev = cur;
      // Gentle attack smoothing for first 2.5 ms + smooth tail fade
      let env = 1;
      if (i < 110) env = i / 110;
      else if (i > total - 2200) env = Math.max(0, (total - i) / 2200);
      out[i] = next * env;
      if (++idx >= period) idx = 0;
    }

    if (pluckBufferCache.size > 64) pluckBufferCache.clear();
    pluckBufferCache.set(key, buf);
    return buf;
  }

  function playStringAudio(midi, velocity = 0.85, delaySec = 0, isUkulele = false) {
    const ctx = ensureAudio();
    if (!ctx || !masterOut) return;
    const when = ctx.currentTime + Math.max(0, delaySec);
    const buf = getPluckBuffer(ctx, midi, isUkulele);
    const src = ctx.createBufferSource();
    src.buffer = buf;

    // Acoustic wooden body warmthEQ
    const body = ctx.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = isUkulele ? 390 : 185;
    body.Q.value = 1.4;
    body.gain.value = isUkulele ? 3.5 : 5.0;

    const air = ctx.createBiquadFilter();
    air.type = 'lowpass';
    air.frequency.value = isUkulele ? 5200 : 4200;

    const gain = ctx.createGain();
    gain.gain.value = (isUkulele ? 0.46 : 0.56) * Math.max(0.3, Math.min(1, velocity));

    src.connect(body).connect(air).connect(gain).connect(masterOut);
    src.start(when);
    src.onended = () => {
      try {
        src.disconnect();
        body.disconnect();
        air.disconnect();
        gain.disconnect();
      } catch (_) {}
    };
  }

  // =========================================================================
  // 2. DIGITAL PIANO (d = 4.735, w = 5.66, y = y2 + 0.80, d ∈ [4.15, 5.32])
  // =========================================================================
  const PIANO_D = 4.735;
  const PIANO_W = 5.66;
  const PIANO_Y = y2 + 0.80;
  const PIANO_D_MIN = 4.15;
  const PIANO_D_MAX = 5.32;
  const PIANO_KEY_W = (PIANO_D_MAX - PIANO_D_MIN) / 52; // 88 keys: A0 (21) to C8 (108)
  const PC_WHITE_OFFSET = [0, 0.5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6];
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
  function keyD(midi) {
    return PIANO_D_MIN + (whitePos(midi) + 0.5) * PIANO_KEY_W;
  }

  // 2-octave playable keyboard: C4 (60) through C6 (84)
  const PIANO_KEYS = [];
  const PIANO_KEYMAP = {
    KeyA: 60, KeyW: 61, KeyS: 62, KeyE: 63, KeyD: 64,
    KeyF: 65, KeyT: 66, KeyG: 67, KeyY: 68, KeyH: 69,
    KeyU: 70, KeyJ: 71, KeyK: 72, KeyO: 73, KeyL: 74,
    KeyP: 75, Semicolon: 76, Quote: 77,
  };
  const MIDI_TO_KEYCAP = {
    60: 'A', 61: 'W', 62: 'S', 63: 'E', 64: 'D',
    65: 'F', 66: 'T', 67: 'G', 68: 'Y', 69: 'H',
    70: 'U', 71: 'J', 72: 'K', 73: 'O', 74: 'L',
    75: 'P', 76: ';', 77: "'",
  };
  for (let m = 60; m <= 84; m++) {
    PIANO_KEYS.push({
      midi: m,
      name: midiName(m),
      black: isBlackMidi(m),
      keycap: MIDI_TO_KEYCAP[m] || '',
      d: keyD(m),
    });
  }

  // 3D Glowing Amber Key Depression Highlights on the Digital Piano
  const pianoRig = new THREE.Group();
  pianoRig.name = 'piano-interactive-rig';
  addToParent(group, pianoRig);

  const whiteKeyGeo = trackGeo(new THREE.BoxGeometry(PIANO_KEY_W * 0.90, 0.014, 0.118));
  const blackKeyGeo = trackGeo(new THREE.BoxGeometry(PIANO_KEY_W * 0.62, 0.017, 0.072));
  const pianoKeyStates = new Map();

  for (const k of PIANO_KEYS) {
    const mat = trackMat(new THREE.MeshStandardMaterial({
      color: k.black ? 0xffa833 : 0xffcf6e,
      emissive: new THREE.Color(0xff9218),
      emissiveIntensity: 1.35,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.95,
    }));
    const pivot = new THREE.Group();
    const baseY = k.black ? PIANO_Y + 0.016 : PIANO_Y + 0.007;
    const pivotZ = k.black ? PIANO_W - 0.056 : PIANO_W - 0.058;
    pivot.position.set(k.d, baseY, pivotZ);
    const mesh = new THREE.Mesh(k.black ? blackKeyGeo : whiteKeyGeo, mat);
    mesh.position.set(0, 0, k.black ? 0.036 : 0.059);
    pivot.add(mesh);
    pivot.visible = false;
    pianoRig.add(pivot);
    pianoKeyStates.set(k.midi, {
      pivot, mesh, mat, baseY,
      glow: 0,
      depress: 0,
      held: false,
    });
  }

  // Articulated 3D Left & Right Hands with 5 Fingers each above the piano keys (z = 5.62..5.74, y = y2 + 0.84)
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6ba98, roughness: 0.60, metalness: 0.02 }));
  const nailMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf6dfd0, roughness: 0.35, metalness: 0.05 }));
  const cuffMat = trackMat(std(0x283244, 0.78, 0.08));

  const palmGeo = trackGeo(new THREE.BoxGeometry(0.076, 0.019, 0.064));
  const wristGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.028, 0.052, 10));
  const cuffGeo = trackGeo(new THREE.CylinderGeometry(0.031, 0.034, 0.044, 10));
  const knuckleGeo = trackGeo(new THREE.SphereGeometry(0.0075, 8, 6));
  const tipGeo = trackGeo(new THREE.SphereGeometry(0.0062, 8, 6));

  function buildArticulatedHand(side) {
    // side = -1 (Left hand: thumb on +X, pinky on -X), +1 (Right hand: thumb on -X, pinky on +X)
    const root = new THREE.Group();
    const palm = new THREE.Mesh(palmGeo, skinMat);
    palm.position.set(0, 0, 0.018);
    palm.castShadow = true;
    root.add(palm);

    // Wrist & sleek dark sleeve cuff extending back toward pianist (+Z)
    const wrist = new THREE.Mesh(wristGeo, skinMat);
    wrist.rotation.x = Math.PI / 2;
    wrist.position.set(0, 0.004, 0.062);
    root.add(wrist);

    const cuff = new THREE.Mesh(cuffGeo, cuffMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0.006, 0.095);
    root.add(cuff);

    // 5 fingers: 0 = thumb, 1 = index, 2 = middle, 3 = ring, 4 = pinky
    const specs = [
      { fx: -0.036 * side, fz:  0.004, l1: 0.024, l2: 0.020, r: 0.0072, splay: -0.22 * side, restPitch: -0.22 }, // thumb
      { fx: -0.018 * side, fz: -0.012, l1: 0.032, l2: 0.024, r: 0.0060, splay: -0.05 * side, restPitch: -0.26 }, // index
      { fx:  0.000 * side, fz: -0.014, l1: 0.036, l2: 0.026, r: 0.0062, splay:  0.00,        restPitch: -0.27 }, // middle
      { fx:  0.018 * side, fz: -0.012, l1: 0.033, l2: 0.024, r: 0.0058, splay:  0.05 * side, restPitch: -0.26 }, // ring
      { fx:  0.034 * side, fz: -0.008, l1: 0.026, l2: 0.020, r: 0.0052, splay:  0.11 * side, restPitch: -0.24 }, // pinky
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
      midPivot.rotation.x = -0.44; // natural curved pianist arch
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
      });
      fingerX.push(sp.fx);
    }

    return {
      side, root, fingers, fingerX,
      x: side < 0 ? keyD(61) : keyD(68),
      targetX: side < 0 ? keyD(61) : keyD(68),
      z: 5.565,
      targetZ: 5.565,
      dip: 0,
      activeTimer: 0,
    };
  }

  const leftHand = buildArticulatedHand(-1);
  const rightHand = buildArticulatedHand(1);
  // Orient wrists toward the pianist/chair (-Z) so all 5 fingertips reach forward onto the keys (+Z)
  leftHand.root.rotation.y = Math.PI;
  rightHand.root.rotation.y = Math.PI;
  leftHand.root.position.set(leftHand.x, y2 + 0.842, leftHand.z);
  rightHand.root.position.set(rightHand.x, y2 + 0.842, rightHand.z);
  leftHand.root.visible = false;
  rightHand.root.visible = false;
  pianoRig.add(leftHand.root);
  pianoRig.add(rightHand.root);

  function strikePianoNote(midi, velocity = 0.88) {
    playPianoAudio(midi, velocity);

    // 1. Highlight & depress exact 3D key
    const ks = pianoKeyStates.get(midi);
    if (ks) {
      ks.glow = 1.0;
      ks.depress = 1.0;
      ks.pivot.visible = true;
    }

    // 2. Slide left (midi < 64) or right (midi >= 64) hand & dip exact finger 0..4
    const kd = keyD(midi);
    const black = isBlackMidi(midi);
    const isLeft = midi < 64;
    const hand = isLeft ? leftHand : rightHand;

    let fIdx;
    if (isLeft) {
      // Bass notes: D#4 (63)->0 thumb, D4 (62)->1 index, C#4 (61)->2 middle, C4 (60)->3 ring, lower->4 pinky
      fIdx = Math.max(0, Math.min(4, 63 - midi));
      if (black && fIdx === 0) fIdx = 1;
    } else {
      // Treble notes: scale-aware finger offset 0..4 across C4..C6
      const rel = Math.round(whitePos(midi) - whitePos(64));
      fIdx = ((rel % 5) + 5) % 5;
      if (black) fIdx = Math.max(1, Math.min(3, fIdx));
    }

    hand.targetX = kd + hand.fingerX[fIdx];
    hand.targetZ = black ? 5.595 : 5.565;
    hand.dip = 1.0;
    hand.activeTimer = 2.8;

    const finger = hand.fingers[fIdx];
    finger.targetStrike = 1.0;
    finger.holdTimer = 0.20;

    // Update live HUD readout
    recordPlayedLabel(midiName(midi));
  }

  function releasePianoNote(midi) {
    const ks = pianoKeyStates.get(midi);
    if (ks) ks.held = false;
  }

  // =========================================================================
  // 3. ACOUSTIC GUITAR ('mv-guitar') & UKULELE ('bedroom-ukulele')
  // =========================================================================
  const GUITAR_STRINGS = [
    { idx: 0, key: '1', name: 'Low E', short: 'E2', midi: 40, gauge: 0.0024, color: 0xd9a05b },
    { idx: 1, key: '2', name: 'A',     short: 'A2', midi: 45, gauge: 0.0021, color: 0xdfb06e },
    { idx: 2, key: '3', name: 'D',     short: 'D3', midi: 50, gauge: 0.0018, color: 0xe6be82 },
    { idx: 3, key: '4', name: 'G',     short: 'G3', midi: 55, gauge: 0.0015, color: 0xebd0a2 },
    { idx: 4, key: '5', name: 'B',     short: 'B3', midi: 59, gauge: 0.0012, color: 0xe5e7eb },
    { idx: 5, key: '6', name: 'High E',short: 'E4', midi: 64, gauge: 0.0010, color: 0xf8fafc },
  ];

  const GUITAR_CHORDS = [
    { name: 'C',  key: 'Q', code: 'KeyQ', notes: [null, 48, 52, 55, 60, 64] },
    { name: 'G',  key: 'W', code: 'KeyW', notes: [43, 47, 50, 55, 59, 67] },
    { name: 'Am', key: 'E', code: 'KeyE', notes: [null, 45, 52, 57, 60, 64] },
    { name: 'F',  key: 'R', code: 'KeyR', notes: [41, 48, 53, 57, 60, 65] },
    { name: 'D',  key: 'T', code: 'KeyT', notes: [null, null, 50, 57, 62, 66] },
    { name: 'Em', key: 'Y', code: 'KeyY', notes: [40, 47, 52, 55, 59, 64] },
  ];

  const UKULELE_STRINGS = [
    { idx: 0, key: '1', name: 'G', short: 'G4', midi: 67, gauge: 0.0014, color: 0xf1ece2 },
    { idx: 1, key: '2', name: 'C', short: 'C4', midi: 60, gauge: 0.0018, color: 0xe8e0d2 },
    { idx: 2, key: '3', name: 'E', short: 'E4', midi: 64, gauge: 0.0015, color: 0xf0eae0 },
    { idx: 3, key: '4', name: 'A', short: 'A4', midi: 69, gauge: 0.0012, color: 0xfaf7f2 },
  ];

  const UKULELE_CHORDS = [
    { name: 'C',  key: 'Q', code: 'KeyQ', notes: [67, 60, 64, 72] },
    { name: 'G',  key: 'W', code: 'KeyW', notes: [67, 62, 67, 71] },
    { name: 'Am', key: 'E', code: 'KeyE', notes: [69, 60, 64, 69] },
    { name: 'F',  key: 'R', code: 'KeyR', notes: [69, 60, 65, 69] },
    { name: 'D',  key: 'T', code: 'KeyT', notes: [69, 62, 66, 69] },
    { name: 'Em', key: 'Y', code: 'KeyY', notes: [67, 64, 67, 71] },
  ];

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

  function buildStrummingHand() {
    const root = new THREE.Group();
    const palm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.056, 0.022)), skinMat);
    root.add(palm);

    const wrist = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.026, 0.056, 8)), skinMat);
    wrist.rotation.z = Math.PI / 2;
    wrist.position.set(0.056, 0.008, 0.008);
    root.add(wrist);

    const sleeve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.029, 0.032, 0.045, 8)), cuffMat);
    sleeve.rotation.z = Math.PI / 2;
    sleeve.position.set(0.092, 0.010, 0.010);
    root.add(sleeve);

    // 4 curled fingers + thumb pinching a warm amber guitar pick!
    const pickMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xffa738,
      emissive: new THREE.Color(0xd96b00),
      emissiveIntensity: 0.45,
      roughness: 0.25,
    }));
    const pick = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.012, 0.022, 3)), pickMat);
    pick.rotation.x = -Math.PI / 2;
    pick.position.set(-0.028, -0.016, -0.020);
    root.add(pick);

    const fGeo = trackGeo(new THREE.CylinderGeometry(0.0055, 0.0065, 0.034, 7));
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(fGeo, skinMat);
      f.rotation.x = Math.PI / 2.3;
      f.position.set(-0.024 + i * 0.014, -0.022 + i * 0.004, -0.012);
      root.add(f);
    }
    const thumb = new THREE.Mesh(fGeo, skinMat);
    thumb.rotation.set(Math.PI / 3, 0, Math.PI / 4);
    thumb.position.set(-0.020, 0.012, -0.014);
    root.add(thumb);
    return root;
  }

  function createStringInstrument(opts) {
    const { id, title, icon, obj, fallbackPos, isUkulele, strings, chords } = opts;
    let d = fallbackPos.x, y = fallbackPos.y, w = fallbackPos.z;
    let level = y > y2 - 0.5 ? 2 : 1;

    // Attach 3D vibrating strings + strumming hand rig aligned directly with the 3D object
    const rig = new THREE.Group();
    rig.name = id + '-interactive-rig';

    let strLen = isUkulele ? 0.34 : 0.62;
    let strSpread = isUkulele ? 0.034 : 0.056;
    let frontZ = isUkulele ? 0.044 : 0.072;
    let soundholeY = isUkulele ? -0.05 : -0.10;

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
          const col = ch.material?.color;
          const lum = col ? (col.r * 0.3 + col.g * 0.6 + col.b * 0.1) : 1;
          const t = ch.geometry.type;
          if (lum < 0.24 && (t === 'CircleGeometry' || t === 'CylinderGeometry')) {
            const p = ch.geometry.parameters || {};
            const rad = p.radius ?? p.radiusTop ?? 0;
            if (rad >= 0.02 && rad <= 0.09) {
              const mb = measureBoxInSpace(ch, obj);
              if (!mb.isEmpty()) holePos = mb.getCenter(new THREE.Vector3());
            }
          }
        });

        // Determine orientation in obj local space
        const lyingFlat = sz.y < sz.x * 0.65 && sz.y < sz.z * 0.65;
        if (lyingFlat) {
          const longAlongX = sz.x >= sz.z;
          const longLen = longAlongX ? sz.x : sz.z;
          const bodyWidth = longAlongX ? sz.z : sz.x;
          strLen = Math.max(0.22, Math.min(0.72, longLen * 0.64));
          strSpread = Math.max(0.024, Math.min(0.064, bodyWidth * 0.16));
          frontZ = sz.y * 0.5 + 0.012;
          soundholeY = -longLen * 0.10;
          rig.position.copy(ctr);
          rig.rotation.set(-Math.PI / 2, 0, longAlongX ? -Math.PI / 2 : 0);
        } else {
          // Upright or leaning on stand: Y is long neck axis; thinner of X/Z is front/back
          const faceAlongX = sz.x < sz.z;
          const bodyWidth = faceAlongX ? sz.z : sz.x;
          const bodyDepth = faceAlongX ? sz.x : sz.z;
          strLen = Math.max(0.24, Math.min(0.76, sz.y * 0.64));
          strSpread = Math.max(0.026, Math.min(0.068, bodyWidth * 0.16));
          frontZ = bodyDepth * 0.5 + 0.012;

          // Determine outward front normal sign (+1 or -1)
          let frontSign = 1;
          if (holePos) {
            const delta = faceAlongX ? (holePos.x - ctr.x) : (holePos.z - ctr.z);
            if (Math.abs(delta) > 0.005) frontSign = Math.sign(delta);
            soundholeY = holePos.y - ctr.y;
          } else {
            // Point toward center of room (d≈4.5, w≈4.5) in group space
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

    // Subtle warm soundhole glow halo when strummed
    const haloMat = trackMat(new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }));
    const halo = new THREE.Mesh(trackGeo(new THREE.RingGeometry(isUkulele ? 0.026 : 0.044, isUkulele ? 0.036 : 0.060, 24)), haloMat);
    halo.position.set(0, soundholeY, frontZ - 0.002);
    rig.add(halo);

    // Individual 3D glowing vibrating strings
    const stringMeshes = [];
    const n = strings.length;
    for (let i = 0; i < n; i++) {
      const s = strings[i];
      const u = n > 1 ? (i / (n - 1) - 0.5) : 0;
      const sx = u * strSpread;
      const sMat = trackMat(new THREE.MeshStandardMaterial({
        color: s.color,
        emissive: new THREE.Color(0xff9b26),
        emissiveIntensity: 0,
        roughness: 0.25,
        metalness: 0.65,
      }));
      const sMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(s.gauge, s.gauge, strLen, 6)), sMat);
      sMesh.position.set(sx, soundholeY + strLen * 0.16, frontZ + 0.003);
      rig.add(sMesh);
      stringMeshes.push({
        mesh: sMesh,
        mat: sMat,
        baseX: sx,
        baseZ: frontZ + 0.003,
        vib: 0,
        phase: i * 1.37,
      });
    }

    // 3D Strumming Hand hovering in front of soundhole
    const strumHand = buildStrummingHand();
    strumHand.position.set(0, soundholeY, frontZ + 0.048);
    strumHand.visible = false;
    rig.add(strumHand);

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
      strSpread,
      soundholeY,
      frontZ,
      activeChordIdx: -1,
      strumDir: 1,
      handX: 0,
      handSweepT: 0,
      handSweepDur: 0.18,
      handSweepFrom: -0.05,
      handSweepTo: 0.05,
      timers: [],
      getPoint() {
        return worldPt(this.d, this.y + (isUkulele ? 0.25 : 0.45), this.w);
      },
      pluckString(strIdx, midiOverride = null, delaySec = 0, vel = 0.88) {
        const s = this.strings[strIdx];
        if (!s) return;
        const midi = midiOverride ?? s.midi;
        playStringAudio(midi, vel, delaySec, this.isUkulele);

        const fireVisual = () => {
          const sm = this.stringMeshes[strIdx];
          if (sm) sm.vib = 1.0;
          this.haloGlow = Math.max(this.haloGlow, 0.55);
          if (delaySec === 0) {
            // Single pluck: flick strumming hand right at that string
            const u = this.strings.length > 1 ? (strIdx / (this.strings.length - 1) - 0.5) : 0;
            const sx = u * this.strSpread;
            this.handSweepFrom = sx - 0.018;
            this.handSweepTo = sx + 0.018;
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
        if (chordIdx >= 0) this.activeChordIdx = chordIdx;
        const notes = chord ? chord.notes : this.strings.map(s => s.midi);
        const down = this.strumDir > 0;
        this.strumDir *= -1;

        const order = [];
        for (let i = 0; i < this.strings.length; i++) {
          const idx = down ? i : (this.strings.length - 1 - i);
          if (notes[idx] != null) order.push({ idx, midi: notes[idx] });
        }

        const stepSec = this.isUkulele ? 0.026 : 0.024;
        order.forEach((item, k) => {
          const vel = 0.82 + (k / Math.max(1, order.length)) * 0.16;
          this.pluckString(item.idx, item.midi, k * stepSec, vel);
        });

        // Dramatic 3D strumming hand sweep across the soundhole & strings!
        const half = this.strSpread * 0.85 + 0.026;
        this.handSweepFrom = down ? -half : half;
        this.handSweepTo = down ? half : -half;
        this.handSweepDur = Math.max(0.14, order.length * stepSec + 0.07);
        this.handSweepT = 0.001;
        this.haloGlow = 1.0;

        recordPlayedLabel(chord ? `${chord.name} Chord` : 'Open Strum');
        updateHudActiveChord(this.activeChordIdx);
      },
    };
    return inst;
  }

  const stringInstruments = [];
  const guitarObj = group.getObjectByName('mv-guitar');
  stringInstruments.push(createStringInstrument({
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

  // =========================================================================
  // 4. SLEEK DARK-GLASS BOTTOM OVERLAY HUD (#instrumentHud)
  // =========================================================================
  let hudEl = null;
  let styleEl = null;
  let readoutEl = null;
  let activeMode = null; // null | 'piano' | stringInstrument object
  const heldKeyCodes = new Set();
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
        gap: 10px;
        margin-bottom: 9px;
      }
      #instrumentHud .ih-title {
        display: flex;
        align-items: center;
        gap: 8px;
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
        min-width: 52px;
        text-align: center;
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
        height: 128px;
        display: flex;
        gap: 2px;
        padding: 3px;
        border-radius: 11px;
        background: rgba(0, 0, 0, 0.42);
      }
      #instrumentHud .ih-wkey {
        position: relative;
        flex: 1;
        height: 100%;
        border: none;
        border-radius: 0 0 7px 7px;
        background: linear-gradient(180deg, #f9f7f2 0%, #eae4d8 86%, #d8cfc0 100%);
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
        flex: 1 1 64px;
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
        gap: 6px;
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
        flex: 1.6 1 124px;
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
        #instrumentHud .ih-piano { height: 112px; }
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

  function closeHud() {
    if (!activeMode && !hudEl) return;
    if (activeMode && typeof activeMode === 'object' && activeMode.timers) {
      for (const tid of activeMode.timers) clearTimeout(tid);
      activeMode.timers.length = 0;
    }
    activeMode = null;
    heldKeyCodes.clear();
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
    window.WORLD_INSTRUMENT_OPEN = false;
  }

  function openPianoHud() {
    closeHud();
    ensureStyles();
    ensureAudio();
    activeMode = 'piano';
    window.WORLD_INSTRUMENT_OPEN = true;

    hudEl = document.createElement('div');
    hudEl.id = 'instrumentHud';
    hudEl.setAttribute('role', 'dialog');
    hudEl.setAttribute('aria-label', 'Digital Piano');

    const bar = document.createElement('div');
    bar.className = 'ih-bar';
    bar.innerHTML = `
      <div class="ih-title"><span>🎹</span><span>Digital Piano</span><span class="ih-pill" id="ihReadout">C4 – C6</span></div>
      <div class="ih-hint">Keys A–; or click / slide · Esc to close</div>
      <button type="button" class="ih-close">✕ Close</button>
    `;
    bar.querySelector('.ih-close').addEventListener('click', closeHud);
    readoutEl = bar.querySelector('#ihReadout');
    hudEl.appendChild(bar);

    const kbd = document.createElement('div');
    kbd.className = 'ih-piano';

    const whites = PIANO_KEYS.filter(k => !k.black);
    const whiteCount = whites.length; // 15 white keys (C4..C6)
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

    const blacks = PIANO_KEYS.filter(k => k.black);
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

    function triggerKeyEl(el) {
      const midi = Number(el?.dataset?.midi);
      if (!Number.isFinite(midi)) return;
      el.classList.add('active');
      clearTimeout(el._rt);
      el._rt = setTimeout(() => el.classList.remove('active'), 240);
      strikePianoNote(midi, 0.9);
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
    window.WORLD_INSTRUMENT_OPEN = true;

    hudEl = document.createElement('div');
    hudEl.id = 'instrumentHud';
    hudEl.setAttribute('role', 'dialog');
    hudEl.setAttribute('aria-label', inst.title);

    const bar = document.createElement('div');
    bar.className = 'ih-bar';
    bar.innerHTML = `
      <div class="ih-title"><span>${inst.icon}</span><span>${inst.title}</span><span class="ih-pill" id="ihReadout">Ready</span></div>
      <div class="ih-hint">1–${inst.strings.length} pluck · Q–Y chords · Space strum · Esc close</div>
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
  // 5. GLOBAL CAPTURE-PHASE KEYBOARD & POINTER HANDLERS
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

    if (activeMode === 'piano') {
      const midi = PIANO_KEYMAP[e.code];
      if (midi != null) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.repeat || heldKeyCodes.has(e.code)) return;
        heldKeyCodes.add(e.code);
        const ks = pianoKeyStates.get(midi);
        if (ks) ks.held = true;
        const el = hudPianoEls.get(midi);
        if (el) el.classList.add('active');
        strikePianoNote(midi, 0.9);
        return;
      }
      // Block WASD / Space movement keys while actively seated at the keyboard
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

    // Digits 1..6 pluck individual strings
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

    // Q W E R T Y strum chords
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
    if (!activeMode) return;
    if (activeMode === 'piano') {
      const midi = PIANO_KEYMAP[e.code];
      if (midi != null) {
        e.preventDefault();
        e.stopImmediatePropagation();
        heldKeyCodes.delete(e.code);
        releasePianoNote(midi);
        const el = hudPianoEls.get(midi);
        if (el) el.classList.remove('active');
      }
    }
  }

  function onPointerUp() {
    pointerDownOnKeys = false;
    pointerDownOnStrings = false;
    lastGlissMidi = null;
    lastGlissStr = -1;
  }

  function onBlur() {
    heldKeyCodes.clear();
    pointerDownOnKeys = false;
    pointerDownOnStrings = false;
    for (const ks of pianoKeyStates.values()) ks.held = false;
    for (const el of hudPianoEls.values()) el.classList.remove('active');
  }

  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('blur', onBlur);

  // =========================================================================
  // 6. INTERACTION SELECTION & PER-FRAME 3D ANIMATION TICK
  // =========================================================================
  function select(d, w, level, heading, ray) {
    if (activeMode) return null;
    const fwd = localForward(heading);

    let best = null;
    let bestDist = Infinity;

    // 6a. Digital Piano (level 2, within 1.45 m of d = 4.735, w = 5.66)
    if (level === 2) {
      const dx = PIANO_D - d;
      const dz = PIANO_W - w;
      const dist = Math.hypot(dx, dz);
      if (dist <= 1.45) {
        const pt = worldPt(PIANO_D, PIANO_Y + 0.04, PIANO_W);
        const facing = dist < 0.001 ? 1 : (dx * fwd.x + dz * fwd.z) / dist;
        const ok = ray ? (ray.distanceSqToPoint(pt) < 0.72 * 0.72) : (facing > 0.18 || dist < 0.85);
        if (ok && dist < bestDist) {
          bestDist = dist;
          best = {
            id: 'play-piano',
            point: pt,
            label: () => '🎹 Play piano (interactive keys)',
            go() { openPianoHud(); },
          };
        }
      }
    }

    // 6b. Acoustic Guitar ('mv-guitar') & Ukulele ('bedroom-ukulele')
    for (const inst of stringInstruments) {
      if (level !== inst.level) continue;
      const dx = inst.d - d;
      const dz = inst.w - w;
      const dist = Math.hypot(dx, dz);
      if (dist > 1.45) continue;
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
    hand.z += (hand.targetZ - hand.z) * kPos;
    hand.dip = Math.max(0, hand.dip - dt * 6.5);
    if (hand.activeTimer > 0) hand.activeTimer = Math.max(0, hand.activeTimer - dt);

    const idleFloat = Math.sin(clock * 2.6 + (hand.side < 0 ? 0 : 1.4)) * 0.003;
    const dipY = -hand.dip * 0.007;
    hand.root.position.set(hand.x, y2 + 0.842 + idleFloat + dipY, hand.z);
    hand.root.rotation.x = -hand.dip * 0.07;

    for (const f of hand.fingers) {
      if (f.holdTimer > 0) {
        f.holdTimer -= dt;
        if (f.holdTimer <= 0) f.targetStrike = 0;
      }
      const speed = f.targetStrike > f.strike ? 34 : 14;
      f.strike += (f.targetStrike - f.strike) * Math.min(1, dt * speed);
      f.knPivot.rotation.x = f.restPitch - f.strike * 0.44;
      f.midPivot.rotation.x = -0.44 - f.strike * 0.14;
    }
  }

  function tick(dt, d, w, level) {
    if (!dt) return;
    clock += dt;

    // Auto-close overlay if player walks well away or changes floor
    if (activeMode === 'piano') {
      if (level !== 2 || Math.hypot(PIANO_D - d, PIANO_W - w) > 2.6) closeHud();
    } else if (activeMode && typeof activeMode === 'object') {
      if (level !== activeMode.level || Math.hypot(activeMode.d - d, activeMode.w - w) > 2.6) closeHud();
    }

    // Animate 3D piano key depression & warm amber glow
    for (const ks of pianoKeyStates.values()) {
      if (!ks.pivot.visible) continue;
      if (!ks.held) {
        ks.depress = Math.max(0, ks.depress - dt * 7.5);
        ks.glow = Math.max(0, ks.glow - dt * 2.6);
      }
      ks.pivot.position.y = ks.baseY - ks.depress * 0.008;
      ks.pivot.rotation.x = ks.depress * 0.095;
      ks.mat.emissiveIntensity = 1.45 * ks.glow;
      ks.mat.opacity = Math.min(0.96, ks.glow * 1.15);
      if (ks.glow <= 0.01 && !ks.held) {
        ks.glow = 0;
        ks.depress = 0;
        ks.pivot.visible = false;
      }
    }

    // Animate 3D Left & Right articulated piano hands
    const showPianoHands = activeMode === 'piano' || leftHand.activeTimer > 0 || rightHand.activeTimer > 0;
    updatePianoHand(leftHand, dt, showPianoHands);
    updatePianoHand(rightHand, dt, showPianoHands);

    // Animate 3D guitar / ukulele vibrating strings & strumming hand
    for (const inst of stringInstruments) {
      let anyVib = false;
      for (const sm of inst.stringMeshes) {
        if (sm.vib > 0.004) {
          anyVib = true;
          sm.vib = Math.max(0, sm.vib - dt * 1.35);
          const osc = Math.sin(clock * 78 + sm.phase) * 0.0065 * sm.vib;
          sm.mesh.position.x = sm.baseX + osc;
          sm.mesh.position.z = sm.baseZ + Math.abs(osc) * 0.4;
          sm.mat.emissiveIntensity = 1.85 * sm.vib;
        } else if (sm.vib !== 0) {
          sm.vib = 0;
          sm.mesh.position.x = sm.baseX;
          sm.mesh.position.z = sm.baseZ;
          sm.mat.emissiveIntensity = 0;
        }
      }

      if (inst.haloGlow > 0.004) {
        inst.haloGlow = Math.max(0, inst.haloGlow - dt * 2.1);
        inst.haloMat.opacity = inst.haloGlow * 0.62;
        const s = 1 + (1 - inst.haloGlow) * 0.28;
        inst.halo.scale.set(s, s, 1);
      } else if (inst.haloMat.opacity !== 0) {
        inst.haloGlow = 0;
        inst.haloMat.opacity = 0;
      }

      const showHand = activeMode === inst || inst.handSweepT > 0 || anyVib;
      inst.strumHand.visible = showHand;
      if (showHand) {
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
          // Gentle hovering ready pose over the soundhole
          inst.handX += (0 - inst.handX) * Math.min(1, dt * 6);
          const bob = Math.sin(clock * 2.8) * 0.004;
          inst.strumHand.position.set(inst.handX, inst.soundholeY + bob, inst.frontZ + 0.052);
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
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('keyup', onKeyUp, true);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    window.removeEventListener('blur', onBlur);
    window.WORLD_INSTRUMENT_OPEN = false;

    for (const inst of stringInstruments) {
      for (const tid of inst.timers) clearTimeout(tid);
      inst.timers.length = 0;
    }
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
    if (audioCtx) {
      try { audioCtx.close(); } catch (_) {}
      audioCtx = null;
      masterOut = null;
    }
  }

  return { select, tick, dispose };
}
