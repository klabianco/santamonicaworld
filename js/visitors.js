// Anonymous milestone totals. Only the counter names leave the browser.
// Each marker holds the most recent UTC date or Monday, never an identifier.
export function visitorMetrics({ store, emit, clock = Date.now, locks }) {
  const dayMS = 86400000;
  const marked = new Set();
  let today = -1, monday, place, lastX, lastY, walked = 0, intent = false;
  let active = 0, playing = false, sinceInput = Infinity;
  function date() {
    const day = Math.floor(clock() / dayMS);
    if (today !== day) {
      today = day;
      monday = day - ((day + 3) % 7);
      marked.clear();
    }
  }
  function mark(metric) {
    if (!store || marked.has(metric)) return;
    marked.add(metric);
    for (const [prefix, period] of [['ed_', today], ['ew_', monday]]) {
      const key = prefix + metric;
      try {
        const prior = store.getItem('smw.' + key);
        if (prior !== null && Number(prior) >= period) continue;
        store.setItem('smw.' + key, String(period));
        emit(key);
        if (prior !== null && metric === 'play') emit(prefix + 'return_play');
      } catch { /* Private browsing may deny storage. Skip unique estimates. */ }
    }
  }
  function count(metric, area) {
    date();
    if (marked.has(metric) && (!area || marked.has(area + '_' + metric))) return;
    const record = () => {
      date();
      mark('open');
      mark(metric);
      if (metric === 'play' && area !== 'home') mark('public_play');
      if (area) {
        mark(area + '_open');
        mark(area + '_' + metric);
      }
    };
    // Serialize simultaneous tabs on browsers that support Web Locks.
    try {
      if (locks) { locks.request('smw.visits', record).catch(record); return; }
    } catch {}
    record();
  }
  function reset() {
    place = undefined;
    walked = active = 0;
    intent = playing = false;
    sinceInput = Infinity;
  }
  function step(area, dt, x, y, held) {
    if (area !== place) {
      reset();
      place = area;
      lastX = x; lastY = y;
      count('ready', area);
    }
    const distance = Math.hypot(x - lastX, y - lastY);
    lastX = x; lastY = y;
    if (!intent) return;
    sinceInput = held ? 0 : sinceInput + dt;
    if (sinceInput > 15) return;
    // Ignore teleports, saved positions and spawn corrections.
    if (held && distance > 0 && distance < 1 + 90 * dt) walked += distance;
    if (walked < 1.5) return;
    if (!playing) { playing = true; count('play', area); }
    const prev = active;
    active += dt;
    if (prev < 60 && active >= 60) count('minute', area);
    if (prev < 300 && active >= 300) count('five', area);
  }
  function input() {
    if (!place) return;
    if (!intent) count('input', place);
    intent = true;
    sinceInput = 0;
  }
  function zoo(event) {
    if (event === 'open') { reset(); count('open','zoo'); }
    if (event === 'ready') count('ready','zoo');
    if (event === 'input') { intent = true; count('input','zoo'); }
    if (event === 'move' && intent) { playing = true; count('play','zoo'); }
    if (event === 'exhibit' && playing) count('exhibit','zoo');
    if (event === 'active' && playing) {
      active += 5;
      if (active === 60) count('minute','zoo');
      if (active === 300) count('five','zoo');
    }
  }
  return {count, step, input, reset, zoo};
}
