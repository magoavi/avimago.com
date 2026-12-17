/* avimago.com
   Everything here runs in the browser on made-up sample data. Nothing is stored and nothing
   is sent anywhere.

   The habit cards are web renditions of suprstrk's own design: its colours, sizes, wording
   and its streak rule. Icons are stand-ins from Lucide (ISC licence); the app uses SF Symbols. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* ---------- Dates ---------- */

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const mondayIndex = (d) => (d.getDay() + 6) % 7; // Monday 0 … Sunday 6
  const TODAY = startOfDay(new Date());
  const shortDate = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const number = new Intl.NumberFormat('en-GB');

  /* ---------- Icons ---------- */

  const ICONS = {
    steps: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0"/><path d="M16 17h4"/><path d="M4 13h4"/>',
    sleep: '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>',
    water: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7"/>',
    mind: '<path d="M12 18V5"/><path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"/><path d="M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294"/><path d="M17.996 5.125a4 4 0 0 1 2.526 5.77"/><path d="M18 18a4 4 0 0 0 2-7.465"/><path d="M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517"/><path d="M6 18a4 4 0 0 1-2-7.465"/><path d="M6.004 5.125a4 4 0 0 0-2.526 5.77"/>',
    care: '<path d="M15 11c-2 2-4 2-6 4l-7 7"/><path d="m22 4-7.414 7.414-2-2A2 2 0 0 1 14 6c0-.512.196-1.024.586-1.414A2 2 0 0 1 16 4a2 2 0 0 1 3.262-1.552l2.152 2.138"/>',
    flame: '<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/>',
    pause: '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>'
  };
  const icon = (name, size = 20, stroke = 2.2, filled = false) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

  /* ---------- Habits, as the app's catalogue has them ---------- */

  // name, pillar and goal follow suprstrk's metric catalogue. `run` is the streak up to yesterday;
  // `seq` is how today's value arrives while you watch.
  const HABITS = {
    steps: { name: 'Steps', pillar: 'body', icon: 'steps', goal: 10000, unit: 'steps', run: 13, since: 371, rate: 0.8, seed: 7, count: [8412, 10214], now: 10214 },
    sleep: { name: 'Sleep', pillar: 'body', icon: 'sleep', goal: 7, unit: 'h', run: 20, since: 371, rate: 0.74, seed: 19, seq: [null, 7.5], pending: 'Last night isn\u2019t in Health yet', now: 7.5 },
    water: { name: 'Water', pillar: 'fuel', icon: 'water', goal: 2, unit: 'L', run: 6, since: 118, rate: 0.66, seed: 31, seq: [1.25, 1.5, 1.75, 2], now: 1.5 },
    mindful: { name: 'Mindful minutes', pillar: 'mind', icon: 'mind', goal: 10, unit: 'min', run: 9, since: 160, rate: 0.7, seed: 43, seq: [4, 12], now: 4 },
    brushing: { name: 'Toothbrushing', pillar: 'care', icon: 'care', goal: 2, unit: 'times', run: 31, since: 371, rate: 0.86, seed: 59, seq: [1, 2], now: 1 }
  };

  function formatValue(h, v) {
    if (h.unit === 'h') {
      const minutes = Math.round(v * 60);
      const m = minutes % 60;
      return `${Math.floor(minutes / 60)}h${m ? ` ${m}m` : ''}`;
    }
    if (h.unit === 'L') return String(Math.round(v * 100) / 100);
    return number.format(Math.round(v));
  }
  // "8,412 of 10,000 steps", "6h 45m of 7h", "1.5 of 2 L": the app's own wording.
  function statusLine(h, v) {
    if (v == null) return h.pending || `0 of ${formatValue(h, h.goal)}${h.unit === 'h' ? '' : ` ${h.unit}`}`;
    return `${formatValue(h, v)} of ${formatValue(h, h.goal)}${h.unit === 'h' ? '' : ` ${h.unit}`}`;
  }
  const levelOf = (f) => (f >= 1 ? 4 : f >= 2 / 3 ? 3 : f >= 1 / 3 ? 2 : f > 0 ? 1 : 0);

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // A year of made-up days: met days in a row up to yesterday, two missed days before them,
  // and a believable mix further back. Nothing before the day the habit was added.
  const histories = new Map();
  function historyOf(h) {
    if (histories.has(h)) return histories.get(h);
    const rnd = mulberry32(h.seed);
    const levels = new Uint8Array(372);
    for (let ago = 1; ago < levels.length; ago++) {
      const r = rnd();
      const part = rnd();
      if (ago > h.since) levels[ago] = 0;
      else if (ago <= h.run) levels[ago] = 4;
      else if (ago <= h.run + 2) levels[ago] = levelOf(part * 0.6);
      else levels[ago] = r < h.rate ? 4 : r < h.rate + 0.05 ? 0 : levelOf(part * 0.98);
    }
    const hist = { level: (ago) => (ago < levels.length ? levels[ago] : 0) };
    histories.set(h, hist);
    return hist;
  }

  /* ---------- The streak rule, as suprstrk counts it ----------
     A streak survives one missed day in any seven. After a miss it is on hold until six met
     days in a row; a second miss before that restarts it from the day after the first. */

  function walkStreak(verdicts, repair = 6) {
    let count = 0;
    let hold = null; // null: safe. 0 to repair - 1: met days since the miss still outstanding
    let best = 0;
    let start = -1;
    let miss = -1;
    let kept = [];
    verdicts.forEach((met, i) => {
      if (met) {
        if (count === 0) { start = i; kept = []; }
        count += 1;
        if (hold !== null) hold = hold + 1 === repair ? null : hold + 1;
      } else if (hold !== null) {
        count = hold;
        if (count > 0) { start = miss + 1; kept = [i]; hold = 0; miss = i; }
        else { start = -1; kept = []; hold = null; miss = -1; }
      } else if (count > 0) {
        hold = 0;
        miss = i;
        kept.push(i);
      }
      if (count > best) best = count;
    });
    return { count, hold, best, start, kept: new Set(kept) };
  }

  /* ---------- A habit card ---------- */

  const RING_LENGTH = 2 * Math.PI * 15;

  function makeCard() {
    const el = document.createElement('article');
    el.className = 'ss ss-card';
    el.innerHTML =
      '<div class="ss-row">' +
      '<span class="ss-icon"></span>' +
      '<span class="ss-text"><span class="ss-name"></span><span class="ss-status"></span></span>' +
      '<span class="ss-badge" hidden></span>' +
      '<span class="ss-ring"><svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true">' +
      '<circle class="ss-ring-track" cx="17" cy="17" r="15" fill="none" stroke-width="4"/>' +
      `<circle class="ss-ring-value" cx="17" cy="17" r="15" fill="none" stroke-width="4" stroke-linecap="round" stroke-dasharray="${RING_LENGTH}" stroke-dashoffset="${RING_LENGTH}" transform="rotate(-90 17 17)"/>` +
      '<path class="ss-ring-tick" d="M11.3 17.5l3.8 3.8 7.6-8" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg></span>' +
      '</div>' +
      '<div class="ss-grid"></div>';

    const parts = {
      icon: $('.ss-icon', el), name: $('.ss-name', el), status: $('.ss-status', el), badge: $('.ss-badge', el),
      ring: $('.ss-ring', el), ringValue: $('.ss-ring-value', el), grid: $('.ss-grid', el)
    };
    let habit = null;
    let todayLevel = 0;
    let drawnWidth = 0;

    function drawGrid(force) {
      if (!habit) return;
      const width = Math.floor(parts.grid.getBoundingClientRect().width);
      if (width < 60 || (!force && width === drawnWidth)) return;
      drawnWidth = width;

      const cell = 11, gap = 3, labels = 16, top = 15;
      const room = width - labels;
      const weeks = clamp(Math.floor((room + gap) / (cell + gap)), 6, 53);
      const stepX = weeks > 1 ? (room - cell) / (weeks - 1) : 0; // spread the weeks to span the card exactly
      const stepY = cell + gap;
      const height = top + 7 * stepY - gap + 6; // room for the week marks a weekly habit has, so cards match
      const row = mondayIndex(TODAY);
      const hist = historyOf(habit);
      const out = [`<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${habit.name}: the last ${weeks} weeks, one square a day, today last">`];

      ['M', 'W', 'F'].forEach((letter, i) => {
        out.push(`<text class="ss-glabel" x="5.5" y="${top + i * 2 * stepY + 9}" font-size="9" text-anchor="middle">${letter}</text>`);
      });

      let lastLabel = -99;
      for (let c = 0; c < weeks; c++) {
        const x = labels + c * stepX;
        const weeksBack = weeks - 1 - c;
        for (let r = 0; r < 7; r++) {
          const ago = weeksBack * 7 + (row - r);
          if (ago < 0) continue; // days still to come are not drawn
          const date = addDays(TODAY, -ago);
          if (date.getDate() === 1 && x - lastLabel >= 30 && x <= width - 20) {
            out.push(`<text class="ss-glabel" x="${x.toFixed(2)}" y="9.5" font-size="10">${date.getMonth() === 0 ? date.getFullYear() : MONTHS[date.getMonth()]}</text>`);
            lastLabel = x;
          }
          const level = ago === 0 ? todayLevel : hist.level(ago);
          out.push(`<rect class="ss-cell${level ? ` l${level}` : ''}"${ago === 0 ? ' data-today=""' : ''} x="${x.toFixed(2)}" y="${top + r * stepY}" width="${cell}" height="${cell}" rx="3.08"/>`);
          if (ago === 0) out.push(`<rect class="ss-today${todayLevel === 4 ? ' is-met' : ''}" x="${(x + 0.75).toFixed(2)}" y="${top + r * stepY + 0.75}" width="${cell - 1.5}" height="${cell - 1.5}" rx="2.4"/>`);
        }
      }
      out.push('</svg>');
      parts.grid.innerHTML = out.join('');
    }

    function setHabit(h) {
      habit = h;
      el.dataset.pillar = h.pillar;
      parts.icon.innerHTML = icon(h.icon, 21, 2.2);
      parts.name.textContent = h.name;
      drawnWidth = 0;
    }

    // Everything that depends on how far today has got: the words, the ring, today's square, the streak.
    function setToday(v, live) {
      const fraction = v == null ? 0 : v / habit.goal;
      const met = fraction >= 1;
      parts.status.textContent = statusLine(habit, v);
      parts.ring.classList.toggle('is-live', Boolean(live));
      parts.ring.classList.toggle('is-done', met);
      parts.ringValue.style.strokeDashoffset = String(RING_LENGTH * (1 - clamp(fraction, 0, 1)));
      parts.ringValue.style.opacity = fraction > 0.004 ? '1' : '0';

      const streak = habit.run + (met ? 1 : 0);
      parts.badge.hidden = streak <= 0;
      parts.badge.innerHTML = `${icon('flame', 12, 0, true)}<span>${streak} d</span>`;

      const level = levelOf(fraction);
      if (level !== todayLevel || !$('[data-today]', parts.grid)) {
        todayLevel = level;
        const cellEl = $('[data-today]', parts.grid);
        if (cellEl) {
          cellEl.setAttribute('class', `ss-cell${level ? ` l${level}` : ''}`);
          const outline = $('.ss-today', parts.grid);
          if (outline) outline.classList.toggle('is-met', level === 4);
        } else {
          drawGrid(true);
        }
      }
    }

    if ('ResizeObserver' in window) new ResizeObserver(() => drawGrid(false)).observe(parts.grid);
    else window.addEventListener('resize', () => drawGrid(false));

    return { el, setHabit, setToday, drawGrid };
  }

  /* ---------- Home: one card, and today arriving in it ---------- */

  function initHero(root) {
    const stage = $('[data-card]', root);
    const chips = $$('.chip', root);
    if (!stage) return;
    const card = makeCard();
    stage.appendChild(card.el);
    let run = 0;
    let played = false;

    function select(id, play) {
      const h = HABITS[id];
      if (!h) return;
      const mine = ++run;
      const alive = () => mine === run;
      chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.habit === id)));
      stage.style.setProperty('--tint', `var(--ss-${h.pillar})`);
      card.setHabit(h);

      const first = h.count ? h.count[0] : h.seq[0];
      const last = h.count ? h.count[1] : h.seq[h.seq.length - 1];
      if (!play || reduceMotion.matches) {
        card.setToday(play ? last : first, false);
        card.drawGrid(true);
        return;
      }
      card.setToday(first, false);
      card.drawGrid(true);

      if (h.count) {
        // Steps arrive all day long: count them in.
        const duration = 2600;
        let t0 = null;
        const frame = (now) => {
          if (!alive()) return;
          if (t0 === null) t0 = now;
          const t = clamp((now - t0) / duration, 0, 1);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          card.setToday(first + (last - first) * eased, t < 1);
          if (t < 1) requestAnimationFrame(frame);
        };
        window.setTimeout(() => alive() && requestAnimationFrame(frame), 500);
      } else {
        // Everything else lands in pieces: a glass of water, a session, last night's sleep.
        h.seq.slice(1).forEach((value, i) => {
          window.setTimeout(() => alive() && card.setToday(value, false), 1000 + i * 850);
        });
      }
    }

    chips.forEach((chip) => chip.addEventListener('click', () => { played = true; select(chip.dataset.habit, true); }));

    select('steps', false);
    const begin = () => { if (!played) { played = true; select('steps', true); } };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); window.setTimeout(begin, 900); }
      }, { threshold: 0.6 });
      io.observe(stage);
    } else {
      window.setTimeout(begin, 900);
    }
  }

  /* ---------- suprstrk: the same cards, folded and unfolded ---------- */

  function initDuo(root) {
    const band = root.closest('section') || document;
    const cardsHost = $('.duo-cards', root);
    const toggle = $('.switch input', band);
    const caption = $('.duo-caption', root);
    const date = $('[data-date]', root);
    const tally = $('[data-tally]', root);
    if (!cardsHost) return;

    const ids = ['steps', 'sleep', 'water', 'mindful'];
    const cards = ids.map((id, i) => {
      const card = makeCard();
      card.el.style.viewTransitionName = `duo-card-${i + 1}`;
      card.setHabit(HABITS[id]);
      cardsHost.appendChild(card.el);
      card.setToday(HABITS[id].now, false);
      return card;
    });
    const done = ids.filter((id) => HABITS[id].now / HABITS[id].goal >= 1).length;
    if (date) date.textContent = shortDate.format(TODAY);
    if (tally) tally.textContent = `${done} of ${ids.length} done so far`;

    const redraw = () => cards.forEach((card) => card.drawGrid(false));
    const twoColumnsFit = () => root.getBoundingClientRect().width >= 760;

    function setPose(unfolded, animate) {
      const apply = () => {
        root.dataset.pose = unfolded ? 'unfolded' : 'folded';
        if (toggle) toggle.checked = unfolded;
        if (caption) caption.textContent = unfolded ? 'Inner display: two columns, meeting at the hinge' : 'Outer display: one column';
        redraw();
      };
      if (animate && document.startViewTransition && !reduceMotion.matches) document.startViewTransition(apply);
      else apply();
    }

    if (toggle) toggle.addEventListener('change', () => setPose(toggle.checked, true));

    // Wide enough for the inner display: start unfolded, the cards meeting at the fold.
    let wasWide = twoColumnsFit();
    const fits = (wide) => { if (band.dataset) band.dataset.fits = wide ? 'two' : 'one'; };
    fits(wasWide);
    setPose(wasWide, false);
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        const wide = twoColumnsFit();
        if (wide !== wasWide) { wasWide = wide; fits(wide); setPose(wide, false); }
      }).observe(root);
    }

    // Foldables that say so (the Device Posture and Viewport Segments APIs, where a browser has them on).
    const readout = $('[data-posture]', band);
    if (readout) {
      const report = () => {
        let text = '';
        try {
          const segments = window.viewport && window.viewport.segments ? window.viewport.segments.length : 1;
          const posture = navigator.devicePosture ? navigator.devicePosture.type : '';
          if (posture === 'folded') text = 'Your device says it is partly folded.';
          else if (segments > 1) text = 'Your device reports two screen segments, so the spine of this page sits on its fold.';
        } catch (error) { text = ''; }
        readout.textContent = text;
        readout.hidden = !text;
      };
      report();
      try {
        if (navigator.devicePosture) navigator.devicePosture.addEventListener('change', report);
      } catch (error) { /* nothing to do */ }
      window.addEventListener('resize', report);
    }
  }

  /* ---------- suprstrk: miss a day, see what the streak does ---------- */

  function initLab(root) {
    const list = $('.days', root);
    const badge = $('.ss-badge', root);
    const note = $('.lab-note', root);
    const reset = $('[data-reset]', root);
    if (!list) return;

    const SHOWN = 21;
    const BEFORE = 14; // met days before the ones shown
    const REPAIR = 6;
    const met = new Array(SHOWN).fill(true);
    const buttons = met.map((_, i) => {
      const date = addDays(TODAY, i - SHOWN); // the last one is yesterday
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'day';
      button.dataset.date = shortDate.format(date);
      button.innerHTML = `<span>${date.getDate()}</span>`;
      button.addEventListener('click', () => { met[i] = !met[i]; update(); });
      item.appendChild(button);
      list.appendChild(item);
      return button;
    });

    function update() {
      const result = walkStreak(new Array(BEFORE).fill(true).concat(met), REPAIR);
      const misses = met.filter((m) => !m).length;

      buttons.forEach((button, i) => {
        const at = BEFORE + i;
        const inStreak = result.count > 0 && at >= result.start;
        button.setAttribute('aria-pressed', String(met[i]));
        button.classList.toggle('is-before', met[i] && !inStreak);
        button.classList.toggle('is-kept', !met[i] && result.kept.has(at));
        button.setAttribute('aria-label', `${button.dataset.date}: ${met[i] ? 'met' : result.kept.has(at) ? 'missed, and the streak survived it' : 'missed'}`);
      });

      if (result.count === 0) {
        badge.className = 'ss-badge is-best';
        badge.textContent = `Best ${result.best}`;
      } else if (result.hold !== null) {
        badge.className = 'ss-badge';
        badge.innerHTML = `${icon('pause', 11, 0, true)}<span>${result.count} d \u00b7 ${result.hold}/${REPAIR}</span>`;
      } else {
        badge.className = 'ss-badge';
        badge.innerHTML = `${icon('flame', 12, 0, true)}<span>${result.count} d</span>`;
      }

      const restarted = result.count > 0 && result.start > 0;
      let text;
      if (misses === 0) text = 'Every day met. Tap a day to miss it.';
      else if (result.count === 0) text = 'Two misses in a row leave nothing to protect. The badge shows the best run, never a zero.';
      else if (result.hold !== null && restarted) text = `A second miss inside the week: the streak restarts from the day after the first. On hold again, ${result.hold} of ${REPAIR} clean days done.`;
      else if (result.hold !== null) text = `On hold: ${result.hold} of ${REPAIR} clean days done. Another miss before then restarts the streak.`;
      else if (restarted) text = 'Safe again. The days before the restart no longer count towards this streak.';
      else text = 'Safe. Six clean days have passed since the miss, and the streak kept counting through it.';
      note.textContent = text;
      if (reset) reset.disabled = misses === 0;
    }

    if (reset) reset.addEventListener('click', () => { met.fill(true); update(); buttons[SHOWN - 1].focus(); });
    update();
  }

  /* ---------- Small things ---------- */

  function initCopy(button) {
    const original = button.textContent;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = 'Copied';
      } catch (error) {
        button.textContent = 'Press and hold the address to copy';
      }
      window.setTimeout(() => { button.textContent = original; }, 1800);
    });
  }

  document.documentElement.classList.add('js');
  $$('[data-demo="hero"]').forEach(initHero);
  $$('[data-demo="duo"]').forEach(initDuo);
  $$('[data-demo="lab"]').forEach(initLab);
  $$('[data-copy]').forEach(initCopy);

  // For the tests that keep the rule honest (see README).
  if (typeof window !== 'undefined') window.__avimago = { walkStreak, statusLine, HABITS };
})();
