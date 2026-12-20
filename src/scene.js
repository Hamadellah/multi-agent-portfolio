import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const palette = [
  '#ffa94d', '#3bd9ec', '#a98bff', '#ff7eb3', '#5ee6b0', '#ffd43b', '#ff8a80', '#7aa8ff',
  '#e4a4ff', '#b2f66b', '#ffbb82', '#76efd7', '#f4a0aa', '#8499ff', '#f9e07d', '#f7a5dd',
  '#82dafb', '#bdda85', '#dbaaff', '#ff8864',
];
const edge = [
  [.04,.25], [.91,.31], [.06,.55], [.94,.49], [.09,.75], [.88,.68], [.04,.84], [.95,.76],
  [.23,.15], [.76,.15], [.35,.19], [.69,.20], [.16,.36], [.83,.42], [.11,.63], [.90,.58],
  [.22,.83], [.77,.83], [.38,.86], [.62,.86],
];
const cursorMarkup = '<svg viewBox="0 0 27 31" width="27" height="31"><path d="M4 2 24 18 15 19 11 28Z" fill="currentColor" stroke="#0e0e10" stroke-width="2.4" stroke-linejoin="round"/><path d="m6 5 14 11" stroke="#fff" stroke-opacity=".32" stroke-width="1.2" stroke-linecap="round"/></svg>';
const stamp = (n) => String(n).padStart(2, '0');

export function createScene(root) {
  const query = (selector) => root.querySelector(selector);
  const all = (selector) => Array.from(root.querySelectorAll(selector));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = all('[data-scene]');
  const layers = all('[data-layer]');
  const overlay = query('.agent-layer');
  const buildState = query('[data-build-state]');
  const agentCount = query('[data-agent-count]');
  const layerCount = query('[data-layer-count]');
  const progress = query('[data-progress]');
  const filmButton = query('[data-film]');
  const filmLabel = query('[data-film-label]');
  const announcement = query('[data-mode-status]');
  const links = all('.navigation a');
  const compare = query('[data-compare]');
  const slider = compare.querySelector('input');
  const events = new AbortController();
  const done = new Set();
  const working = new Map();
  let queue = [];
  let cursors = [];
  let driver = null;
  let triggers = [];
  let waveCall;
  let merge;
  let sweep;
  let hasCompared = false;
  let live = false;
  let film = false;
  let filmNeedsStart = new URLSearchParams(location.search).has('film');
  let filmPosition = 0;
  let filmHold = 0;
  let lastFilmScene;
  let scrollFrame = 0;
  let previousTime = 0;
  let replayFocus;

  function listen(target, type, handler, options = {}) {
    target.addEventListener(type, handler, { ...options, signal: events.signal });
  }

  function rest(cursor, index, duration = .7) {
    const [x, y] = edge[index];
    const left = gsap.utils.clamp(10, innerWidth - 35, innerWidth * x);
    const top = gsap.utils.clamp(70, innerHeight - 80, innerHeight * y);
    gsap.to(cursor, { x: left, y: top, scale: 1, opacity: innerWidth <= 600 ? .60 : .78, duration, ease: 'power2.out', overwrite: 'auto' });
  }

  function spawn() {
    overlay.replaceChildren();
    cursors = palette.map((color, index) => {
      const item = document.createElement('div');
      item.className = 'agent';
      item.style.color = color;
      item.innerHTML = cursorMarkup + `<span>A${stamp(index + 1)}</span>`;
      overlay.append(item);
      rest(item, index, 0);
      return item;
    });
  }

  function paint() {
    buildState.textContent = live ? 'LIVE' : 'BUILDING';
    agentCount.textContent = live ? '1' : String(cursors.length);
    layerCount.textContent = `${stamp(done.size)} / ${stamp(layers.length)}`;
    progress.value = Math.round(done.size / layers.length * 100);
    root.classList.toggle('is-live', live);
  }

  function mark(layer) {
    if (done.has(layer)) return;
    done.add(layer);
    layer.removeAttribute('data-await');
    paint();
    if (done.size === layers.length) finish();
  }

  function finish(immediate = false) {
    if (live || merge) return;
    const last = cursors[0];
    const turnLive = () => {
      live = true;
      if (last) {
        last.style.color = '#fff';
        last.classList.add('merged');
        gsap.set(cursors.slice(1), { opacity: 0 });
        rest(last, 1, .8);
      }
      paint();
      if (film && atEnd()) stopFilm('Film complete.');
    };
    if (immediate || !last) { turnLive(); return; }
    merge = gsap.timeline({ onComplete: turnLive });
    merge.to(cursors, { x: innerWidth / 2 - 14, y: innerHeight / 2 - 16, opacity: 1, scale: 1.16, ease: 'power3.inOut', duration: .75, stagger: .012 })
      .to(cursors.slice(1), { opacity: 0, scale: .1, duration: .18 }, '>-0.04')
      .to(last, { color: '#fff', scale: 1.35, duration: .22 }, '<');
  }

  function typeText(timeline, target, at, cleanups) {
    const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) texts.push(walker.currentNode);
    const letters = [];
    for (const text of texts) {
      const unit = document.createElement('span');
      const spoken = document.createElement('span');
      const visual = document.createElement('span');
      spoken.className = 'sr-only';
      spoken.textContent = text.nodeValue;
      visual.setAttribute('aria-hidden', 'true');
      for (const character of text.nodeValue) {
        if (/\s/u.test(character)) { visual.append(character); continue; }
        const letter = document.createElement('span');
        letter.textContent = character;
        visual.append(letter);
        letters.push(letter);
      }
      unit.append(spoken, visual);
      text.replaceWith(unit);
      cleanups.push(() => unit.replaceWith(text));
    }
    if (letters.length) {
      gsap.set(letters, { opacity: 0 });
      timeline.set(letters, { opacity: 1, stagger: Math.min(.026, .72 / letters.length) }, at);
    }
  }

  function animate(layer, assigned) {
    const box = layer.getBoundingClientRect();
    if (box.bottom < 58 || !box.width) { mark(layer); return; }
    const marker = document.createElement('span');
    const size = document.createElement('span');
    marker.className = 'measure';
    marker.setAttribute('aria-hidden', 'true');
    size.textContent = `${Math.round(box.width)} × ${Math.round(box.height)}`;
    marker.append(size);
    layer.append(marker);
    const cleanups = [() => marker.remove()];
    const lead = assigned[0];
    const timeline = gsap.timeline({
      onComplete: () => {
        cleanups.forEach((restore) => restore());
        working.delete(layer);
        if (done.size + 1 < layers.length) assigned.forEach((index) => rest(cursors[index], index));
        mark(layer);
      },
    });
    working.set(layer, { timeline, cleanups });
    assigned.forEach((index, i) => {
      const x = i ? box.left + box.width * (i % 2 ? .82 : .20) : box.left + 12;
      const y = box.top + (i ? Math.min(96, box.height * .55) + 14 * i : 8);
      timeline.to(cursors[index], {
        x: gsap.utils.clamp(7, innerWidth - 35, x),
        y: gsap.utils.clamp(55, innerHeight - 79, y),
        opacity: 1, scale: 1.03, duration: .48 + i * .045, ease: 'power3.inOut', overwrite: 'auto',
      }, i * .026);
    });
    timeline.fromTo(marker, { opacity: 0, clipPath: 'inset(0 100% 70% 0)' }, { opacity: 1, clipPath: 'inset(0 -1px -24px 0)', duration: .28 }, .32);
    timeline.call(() => layer.removeAttribute('data-await'), [], .43);
    timeline.fromTo(layer, { opacity: .42 }, { opacity: 1, duration: .36, clearProps: 'opacity' }, .43);
    if (layer.classList.contains('poster-word')) {
      timeline.fromTo(layer, { clipPath: 'inset(0 0 100% 0)', filter: 'brightness(1.4)' }, { clipPath: 'inset(0 0 0% 0)', filter: 'brightness(1)', duration: .56, clearProps: 'clipPath,filter' }, .43);
      timeline.to(layer, { opacity: .85, duration: .055, yoyo: true, repeat: 3, clearProps: 'opacity' }, 1);
    }
    layer.querySelectorAll('[data-type]').forEach((item, index) => typeText(timeline, item, .53 + index * .18, cleanups));
    layer.querySelectorAll('[data-count]').forEach((item) => {
      const value = +item.dataset.count;
      const count = { current: 0 };
      const original = item.textContent;
      cleanups.push(() => { item.textContent = original; });
      timeline.to(count, { current: value, duration: .52, snap: { current: 1 }, onUpdate: () => { item.textContent = stamp(count.current); } }, .49);
    });
    if (layer === compare && !hasCompared) autoCompare();
    timeline.to(marker, { opacity: 0, duration: .24 }, 1.17);
    timeline.to(cursors[lead], { scale: .88, duration: .19 }, 1.12);
  }

  function flush() {
    waveCall = undefined;
    const group = queue.splice(0);
    group.sort((a, b) => layers.indexOf(a) - layers.indexOf(b));
    const used = new Set();
    working.forEach(({ assigned }) => assigned?.forEach((index) => used.add(index)));
    const available = cursors.map((_, index) => index).filter((index) => !used.has(index));
    for (const layer of group) {
      if (done.has(layer) || working.has(layer)) continue;
      if (!available.length) { queue.push(layer); continue; }
      const width = layer.getBoundingClientRect().width;
      const count = Math.min(group.length > 5 ? 2 : width > 700 ? 4 : width > 300 ? 3 : 2, available.length);
      const assigned = available.splice(0, count);
      animate(layer, assigned);
      if (working.has(layer)) working.get(layer).assigned = assigned;
    }
    if (queue.length) waveCall = gsap.delayedCall(.28, flush);
  }

  function schedule(layer) {
    if (done.has(layer) || working.has(layer) || queue.includes(layer)) return;
    if (layer.hidden || layer.getBoundingClientRect().bottom < 58) { mark(layer); return; }
    queue.push(layer);
    if (!waveCall) waveCall = gsap.delayedCall(.07, flush);
  }

  function autoCompare() {
    hasCompared = true;
    const split = { value: +slider.value };
    const draw = () => updateCompare(Math.round(split.value));
    sweep = gsap.timeline().to(split, { value: 17, duration: .52, onUpdate: draw }, .18)
      .to(split, { value: 81, duration: .84, ease: 'power2.inOut', onUpdate: draw })
      .to(split, { value: 50, duration: .54, onUpdate: draw });
  }

  function updateCompare(value) {
    slider.value = String(value);
    slider.setAttribute('aria-valuetext', `${value}% draft, ${100 - value}% live`);
    compare.style.setProperty('--compare', `${value}%`);
  }

  function updateNavigation() {
    let best = links[0];
    const line = innerHeight * .38;
    links.forEach((link) => {
      const target = document.getElementById(link.hash.slice(1));
      if (target && target.getBoundingClientRect().top <= line) best = link;
    });
    links.forEach((link) => {
      if (link === best) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function scan() {
    scrollFrame = 0;
    updateNavigation();
    if (motion.matches) return;
    for (const layer of layers) {
      if (done.has(layer) || working.has(layer) || queue.includes(layer) || layer.hidden) continue;
      const rect = layer.getBoundingClientRect();
      if (rect.bottom < 56) mark(layer);
      else if ((rect.top <= innerHeight * .90 || (scrollY < 10 && layer.closest('#home'))) && rect.width) schedule(layer);
    }
    if (atEnd()) layers.filter((layer) => layer.hidden).forEach(mark);
  }

  function frameScan() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(scan);
  }

  function atEnd() {
    return window.scrollY >= document.documentElement.scrollHeight - innerHeight - 5;
  }

  function startFilm() {
    if (motion.matches || film) return;
    film = true;
    lastFilmScene = undefined;
    filmPosition = scrollY;
    filmHold = 0;
    previousTime = 0;
    driver?.scrollTo(scrollY, { immediate: true, force: true });
    driver?.stop();
    root.classList.add('film-active');
    filmButton.setAttribute('aria-pressed', 'true');
    filmLabel.textContent = 'Exit film';
    announcement.textContent = 'Film mode on. Press F or Escape to exit.';
  }

  function stopFilm(message = 'Film mode off.') {
    filmNeedsStart = false;
    if (!film) return;
    film = false;
    driver?.start();
    root.classList.remove('film-active');
    filmButton.setAttribute('aria-pressed', 'false');
    filmLabel.textContent = 'Film';
    announcement.textContent = message;
  }

  function tick(time) {
    driver?.raf(time * 1000);
    if (filmNeedsStart && layers.filter((layer) => layer.closest('#home')).every((layer) => done.has(layer))) startFilm();
    if (film) {
      const delta = previousTime ? Math.min(time - previousTime, .05) : 0;
      if (atEnd()) {
        if (live) stopFilm('Film complete.');
      } else {
        const current = scenes.find((scene) => scene.getBoundingClientRect().bottom > innerHeight * .42);
        if (current && current !== lastFilmScene) {
          lastFilmScene = current;
          filmHold = time + (current.id === 'home' ? .65 : 1.05);
        }
        if (time > filmHold) {
          filmPosition += delta * (innerWidth < 650 ? 230 : 260);
          driver.scrollTo(Math.min(filmPosition, driver.limit), { immediate: true, force: true });
        }
      }
    }
    previousTime = time;
  }

  function clear() {
    waveCall?.kill();
    waveCall = undefined;
    sweep?.kill();
    sweep = undefined;
    merge?.kill();
    merge = undefined;
    queue = [];
    working.forEach(({ timeline, cleanups }, layer) => {
      timeline.kill();
      cleanups.forEach((restore) => restore());
      gsap.set(layer, { clearProps: 'opacity,clipPath,filter' });
    });
    working.clear();
    gsap.killTweensOf(cursors);
    overlay.replaceChildren();
    cursors = [];
    triggers.forEach((trigger) => trigger.kill());
    triggers = [];
    driver?.destroy();
    driver = null;
  }

  function initialize() {
    stopFilm();
    clear();
    live = false;
    done.clear();
    hasCompared = false;
    updateCompare(50);
    const reduced = motion.matches;
    filmButton.disabled = reduced;
    filmButton.title = reduced ? 'Film mode is off when reduced motion is enabled' : 'Film mode (F)';
    if (reduced) {
      layers.forEach((layer) => { layer.removeAttribute('data-await'); done.add(layer); });
      finish(true);
      return;
    }
    layers.forEach((layer) => layer.setAttribute('data-await', ''));
    driver = new Lenis({ duration: .88, anchors: false, autoResize: true, allowNestedScroll: true });
    driver.on('scroll', () => { ScrollTrigger.update(); frameScan(); });
    spawn();
    triggers = scenes.map((scene) => ScrollTrigger.create({ trigger: scene, start: 'top 90%', onEnter: frameScan, onEnterBack: frameScan }));
    paint();
    scan();
  }

  function jumpToHash(hash, immediate = false) {
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    if (driver) driver.scrollTo(hash === '#home' ? 0 : target, { immediate, force: true });
    else target.scrollIntoView({ block: 'start' });
    frameScan();
  }

  function replay(button) {
    stopFilm();
    replayFocus = button?.closest('.site-footer') ? query('.build-bar [data-replay]') : button;
    if (location.hash !== '#home') history.replaceState(null, '', '#home');
    window.scrollTo({ top: 0, behavior: 'instant' });
    updateCompare(50);
    initialize();
    if (replayFocus) replayFocus.focus({ preventScroll: true });
    announcement.textContent = motion.matches ? 'Portfolio reset. Animation is off.' : 'Replaying the build.';
  }

  listen(root, 'click', (event) => {
    const button = event.target.closest('[data-replay],[data-film]');
    if (button?.matches('[data-replay]')) { replay(button); return; }
    if (button?.matches('[data-film]')) {
      if (film) stopFilm();
      else { if (atEnd()) replay(); startFilm(); }
      return;
    }
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!document.getElementById(link.hash.slice(1))) return;
    stopFilm();
    if (link.classList.contains('skip-link')) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    jumpToHash(link.hash);
    const target = document.getElementById(link.hash.slice(1));
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
  listen(window, 'hashchange', () => { stopFilm(); jumpToHash(location.hash || '#home', true); });
  listen(window, 'scroll', frameScan, { passive: true });
  listen(window, 'resize', () => {
    if (live && cursors[0]) rest(cursors[0], 1, 0);
    else if (!merge) cursors.forEach((cursor, index) => {
      if (![...working.values()].some(({ assigned }) => assigned?.includes(index))) rest(cursor, index, .3);
    });
    frameScan();
  });
  listen(window, 'keydown', (event) => {
    if (event.key === 'Escape' && film) { stopFilm(); return; }
    if (event.target.closest?.('input, textarea, select, [contenteditable], dialog') || event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key.toLowerCase() === 'f' && !motion.matches) {
      event.preventDefault();
      if (film) stopFilm();
      else { if (atEnd()) replay(); startFilm(); }
    } else if (film && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) stopFilm();
  });
  listen(window, 'wheel', () => { if (film) stopFilm(); }, { passive: true, capture: true });
  listen(window, 'touchstart', (event) => { if (film && !event.target.closest('[data-film]')) stopFilm(); }, { passive: true, capture: true });
  listen(compare, 'compare-manual', () => { hasCompared = true; sweep?.kill(); });
  listen(motion, 'change', initialize);
  const observer = new MutationObserver(frameScan);
  observer.observe(query('.project-grid'), { subtree: true, attributes: true, attributeFilter: ['hidden'] });

  const auto = filmNeedsStart;
  initialize();
  filmNeedsStart = auto && !motion.matches;
  if (location.hash && !filmNeedsStart) jumpToHash(location.hash, true);
  else if (filmNeedsStart) window.scrollTo({ top: 0, behavior: 'instant' });
  gsap.ticker.add(tick);
  return () => {
    events.abort();
    observer.disconnect();
    clear();
    gsap.ticker.remove(tick);
    cancelAnimationFrame(scrollFrame);
  };
}
