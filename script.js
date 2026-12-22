'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const on = (el, ev, fn) => el.addEventListener(ev, fn);
const rand = (a, b) => a + Math.random() * (b - a);
const make = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
const svg = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const body = document.body, phone = innerWidth < 700;
const colours = ['#f2c66d', '#ff6b6b', '#6fe0a8', '#7fb6ff'];
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches, opened = false;

function watch(els, enter, leave, threshold = .2) {
  const io = new IntersectionObserver(list => list.forEach(x => x.isIntersecting ? enter(x.target) : leave && leave(x.target)), { threshold });
  els.forEach(e => io.observe(e));
}
function popup(text) { const d = $('#popup'); d.querySelector('p').textContent = text; if (!d.open) d.showModal(); }
on($('#popup .close'), 'click', () => $('#popup').close());

/* Motion toggle and pausing */
function setMotion() { body.classList.toggle('calm', calm); $('#motion').textContent = 'Animation: ' + (calm ? 'off' : 'on'); $('#motion').setAttribute('aria-pressed', calm); }
on($('#motion'), 'click', () => { calm = !calm; setMotion(); });
setMotion();
on(document, 'visibilitychange', () => body.classList.toggle('paused', document.hidden));
watch($$('section'), s => s.classList.remove('paused'), s => s.classList.add('paused'), 0);

/* Canvas: snow, stars, sparkles */
const snow = $('#snow'), sx = snow.getContext('2d'), fx = $('#fx'), px = fx.getContext('2d');
function size() { for (const c of [snow, fx]) { c.width = innerWidth; c.height = innerHeight; } }
on(window, 'resize', size); size();
const flakes = [1, 2, 3].flatMap(layer => Array.from({ length: phone ? 22 : 55 }, () => ({ x: rand(0, 1), y: rand(0, 1), r: layer * .9, v: layer * .0006 })));
const stars = Array.from({ length: phone ? 45 : 100 }, () => ({ x: rand(0, 1), y: rand(0, .7), p: rand(0, 6) }));
let sparks = [], meteors = [], wind = 0, lastY = 0, storm = 0;
snow.style.zIndex = 41;
function burst(x, y, n = 12, colour = '#f2c66d') {
  if (calm) return;
  for (let i = 0; i < n; i++) sparks.push({ x, y, vx: rand(-3, 3), vy: rand(-4, 2), life: 1, c: colour });
}
function frame(t) {
  requestAnimationFrame(frame);
  if (calm || document.hidden) return;
  const w = snow.width, h = snow.height;
  sx.clearRect(0, 0, w, h); px.clearRect(0, 0, w, h);
  sx.fillStyle = '#f8f6f0';
  for (const s of stars) { sx.globalAlpha = .3 + .3 * Math.sin(t / 600 + s.p); sx.fillRect(s.x * w, s.y * h, 2, 2); }
  sx.globalAlpha = .8;
  wind *= .95; storm *= .995;
  for (const f of flakes) {
    f.y = (f.y + f.v * (1 + storm * 6)) % 1;
    f.x = (f.x + (Math.sin(t / 1500 + f.r + f.y * 8) * .3 + wind) * .001 * f.r + 1) % 1;
    sx.beginPath(); sx.arc(f.x * w, f.y * h, f.r, 0, 7); sx.fill();
  }
  if (Math.random() < .003) meteors.push({ x: rand(0, w), y: rand(0, h * .3), life: 1 });
  px.strokeStyle = '#fff4cf'; px.lineWidth = 2;
  meteors = meteors.filter(m => {
    px.globalAlpha = m.life; px.beginPath(); px.moveTo(m.x, m.y); px.lineTo(m.x - 50, m.y - 25); px.stroke();
    m.x += 9; m.y += 4.5; return (m.life -= .02) > 0;
  });
  sparks = sparks.slice(-250).filter(p => {
    px.globalAlpha = p.life; px.fillStyle = p.c; px.fillRect(p.x, p.y, 3, 3);
    p.x += p.vx; p.y += p.vy; p.vy += .06; return (p.life -= .025) > 0;
  });
  px.globalAlpha = 1;
}
requestAnimationFrame(frame);
on(window, 'pointermove', e => burst(e.clientX, e.clientY, 1));
on(document, 'pointerdown', e => {
  burst(e.clientX, e.clientY, 10);
  const b = e.target.closest('button');
  if (!b || calm) return;
  b.animate([{ scale: 1 }, { scale: .95 }, { scale: 1 }], 220);
  if (b.classList.contains('btn')) {
    const r = b.getBoundingClientRect(), dot = make('span', 'ripple');
    dot.style.left = e.clientX - r.left + 'px'; dot.style.top = e.clientY - r.top + 'px';
    b.append(dot); setTimeout(() => dot.remove(), 600);
  }
});

/* Lights, progress, parallax */
for (let i = 0; i < (phone ? 14 : 36); i++) { const b = make('b', ''); b.style.setProperty('--c', colours[i % 4]); b.style.animationDelay = -rand(0, 2) + 's'; $('#lights').append(b); }
on(window, 'scroll', () => {
  const y = scrollY;
  wind = Math.max(-3, Math.min(3, (y - lastY) / 15)); lastY = y;
  $('#progress').style.setProperty('--p', y / Math.max(1, document.documentElement.scrollHeight - innerHeight));
  if (!calm && y < innerHeight) {
    $('#moon').style.translate = `0 ${y * .3}px`;
    $$('.cloud').forEach(c => c.style.translate = `0 ${y * .2}px`);
    $('.village').style.translate = `0 ${y * .08}px`;
  }
});

/* Letter-by-letter headings */
function letters(el) {
  if (el.dataset.done) return;
  el.dataset.done = 1;
  const text = el.textContent; let n = 0;
  el.setAttribute('aria-label', text); el.textContent = '';
  text.split(' ').forEach(word => {
    const group = make('b', ''); group.style.cssText = 'font-weight:inherit;white-space:nowrap';
    for (const ch of word) { const s = make('span', '', ch); s.style.animationDelay = `${n++ * .07}s, ${n * .07}s`; group.append(s); }
    el.append(group, ' ');
  });
}

/* Music: the YouTube song, through the official player */
let player, ready = false, playing = false;
const music = $('#music');
const fail = () => { $('#yt').hidden = false; };
music.hidden = false; music.style.visibility = 'hidden';
window.onYouTubeIframeAPIReady = () => {
  player = new YT.Player('player', {
    width: 200, height: 200, videoId: 'a74dKvGEZJI',
    playerVars: { loop: 1, playlist: 'a74dKvGEZJI', playsinline: 1, rel: 0, controls: 0 },
    events: {
      onReady: () => { ready = true; if (opened) startMusic(); },
      onStateChange: e => { playing = e.data === 1; $('#play').textContent = playing ? 'Pause' : 'Play'; },
      onError: fail
    }
  });
};
const api = make('script', ''); api.src = 'https://www.youtube.com/iframe_api'; api.onerror = fail; document.head.append(api);
setTimeout(() => { if (!ready) fail(); }, 8000);
function startMusic() {
  player.setVolume(0); player.playVideo();
  let v = 0;
  const fade = setInterval(() => { v = Math.min(v + 3, +$('#vol').value); player.setVolume(v); if (v >= +$('#vol').value) clearInterval(fade); }, 150);
}
on($('#play'), 'click', () => { if (ready) playing ? player.pauseVideo() : player.playVideo(); else fail(); });
on($('#vol'), 'input', e => ready && player.setVolume(+e.target.value));
setInterval(() => {
  if (!playing || calm || document.hidden) return;
  const n = make('span', 'note', Math.random() < .5 ? '♪' : '♫'); n.style.left = rand(10, 90) + '%';
  music.append(n); setTimeout(() => n.remove(), 2000);
}, 900);

/* Gate */
on($('#open'), 'click', () => {
  if (opened) return;
  opened = true;
  const gate = $('#gate');
  music.style.visibility = 'visible';
  if (ready) startMusic();
  gate.classList.add('opening');
  setTimeout(() => { gate.classList.add('opened'); burst(innerWidth / 2, innerHeight / 2, 120); }, 750);
  setTimeout(() => $('#flash').style.opacity = 1, 1400);
  setTimeout(() => {
    gate.hidden = true; body.classList.remove('locked'); snow.style.zIndex = 15;
    $('#flash').style.opacity = 0;
    if (!calm) $('main').animate([{ clipPath: 'circle(0% at 50% 50vh)' }, { clipPath: 'circle(150% at 50% 50vh)' }], { duration: 1200, easing: 'ease-in' });
    watch($$('.letters'), letters);
    if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 1300);
  }, 2100);
});

/* Card entrances */
function rise(els) {
  watch(els, el => {
    if (el.dataset.seen) return;
    el.dataset.seen = 1;
    if (!calm) el.animate([{ opacity: 0, translate: '0 40px', rotate: '-4deg' }, { opacity: 1, translate: '0 0', rotate: '0deg' }], { duration: 700, delay: els.indexOf(el) % 3 * 150, fill: 'backwards' });
  });
}

/* Envelope */
const message = 'My dear friend,\nWelcome. This little journey is my gift to you. Scroll slowly, tap anything that glows, and remember the child born in Bethlehem.\nMerry Christmas!';
let typing;
on($('#envelope'), 'click', () => {
  if ($('#envelope').classList.contains('open')) return;
  $('#envelope').classList.add('open');
  setTimeout(() => {
    $('#letter .paper').hidden = false;
    let i = 0;
    typing = setInterval(() => { $('#typed').textContent = message.slice(0, ++i); if (i >= message.length) clearInterval(typing); }, 40);
  }, 800);
});
on($('#showall'), 'click', () => { clearInterval(typing); $('#typed').textContent = message; });

/* Nativity journey */
const chapters = $$('.chapter');
const show = i => chapters.forEach((c, n) => c.classList.toggle('on', n === i));
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.create({ trigger: '#journey', start: 'top top', end: '+=3000', pin: true, onUpdate: s => show(Math.min(4, Math.floor(s.progress * 5))) });
} else {
  let at = 0; on($('.stage'), 'click', () => show(at = (at + 1) % 5));
}

/* Verses */
$$('.flip').forEach(card => {
  const verse = card.textContent, ref = card.dataset.ref;
  card.textContent = '';
  const back = make('span', 'back', verse); back.append(make('cite', '', ref + ' (KJV)'));
  card.append(make('span', 'front script', ref), back);
  on(card, 'click', () => card.classList.toggle('on'));
});
rise($$('.flip'));

/* Tree */
let pick = '●', set = 0;
[['●', 'Ornament'], ['🔔', 'Bell'], ['🍬', 'Candy'], ['⭐', 'Star']].forEach(([icon, name], i) => {
  const b = make('button', 'btn small', `${icon} ${name}`);
  b.setAttribute('aria-pressed', !i);
  on(b, 'click', () => { pick = icon; $$('#picker button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#picker').append(b);
});
function hang(x, y) {
  y = Math.max(80, Math.min(325, y));
  const half = (y - 35) * .38;
  x = Math.max(150 - half, Math.min(150 + half, x));
  const place = svg('g', { transform: `translate(${x} ${y})` }), swing = svg('g', {});
  const item = svg('text', { 'text-anchor': 'middle', 'font-size': pick === '●' ? 32 : 24, fill: colours[$('#hung').childElementCount % 4] });
  item.textContent = pick;
  swing.append(item); place.append(swing); $('#hung').append(place);
}
on($('#bigtree'), 'click', e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform($('#bigtree').getScreenCTM().inverse()); hang(p.x, p.y); });
on($('#bigtree'), 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hang(rand(60, 240), rand(100, 320)); } });
for (let row = 0; row < 5; row++) for (let i = 0; i < row + 2; i++) {
  const y = 105 + row * 52, half = (y - 45) * .3;
  $('#bulbs').append(svg('circle', { cx: 150 - half + i * half * 2 / (row + 1), cy: y + (i % 2) * 10, r: 4 }));
}
const paint = () => $$('#bulbs circle').forEach((c, i) => c.style.setProperty('--c', colours[(i + set) % 4]));
paint();
const rays = svg('path', { d: 'M150 0v8M118 12l8 6M182 12l-8 6M112 40h10M188 40h-10', stroke: '#f2c66d', 'stroke-width': 3, visibility: 'hidden' });
$('#bigtree').append(rays);
const light = state => { $('#decorate').classList.toggle('lit', state); rays.setAttribute('visibility', state ? 'visible' : 'hidden'); };
on($('#lightup'), 'click', () => light(true));
on($('#colours'), 'click', () => { set++; paint(); light(true); });
on($('#reset'), 'click', () => { $('#hung').textContent = ''; light(false); });

/* Advent */
let lit = 0;
[['Hope', '#6b3fa0', 'Hope: God keeps His promises.'], ['Peace', '#6b3fa0', 'Peace: may your heart rest tonight.'], ['Christ', '#f8f6f0', 'Christ: the Light of the world is born.'], ['Joy', '#d45d87', 'Joy: good tidings for all people.'], ['Love', '#6b3fa0', 'Love: God so loved the world.']].forEach(([name, c, text]) => {
  const b = make('button', 'candle'); b.style.setProperty('--c', c); b.setAttribute('aria-label', name + ' candle');
  b.append(make('small', '', name));
  on(b, 'click', () => {
    $('#candlemsg').textContent = text;
    if (b.classList.contains('on')) return;
    b.classList.add('on');
    $('#advent').style.setProperty('--lit', ++lit);
    const r = b.getBoundingClientRect(); burst(r.left + 24, r.top + 20, 20, '#ff9f43');
    if (lit === 5) { burst(innerWidth / 2, innerHeight / 2, 150); $('#candlemsg').textContent = 'All five are shining. Unto us a child is born!'; }
  });
  $('#candles').append(b);
});

/* Gifts */
const blessings = ['May the Lord bless you and keep you.', 'May peace fill your home.', 'May joy find you every morning.', 'May your hope never fade.', 'May you always feel loved.', 'May your family be safe and close.', 'May God give you strength for each day.', 'May your kindness return to you.', 'May His light guide your new year.'];
const moves = [{ rotate: '360deg' }, { scale: 1.3 }, { translate: '0 -30px' }];
let found = 0;
blessings.forEach((text, i) => {
  const b = make('button', 'present'); b.style.setProperty('--c', ['#8b1e2d', '#0f4d3a', '#6b3fa0'][(i + Math.floor(i / 3)) % 3]); b.setAttribute('aria-label', 'Gift ' + (i + 1));
  on(b, 'click', () => {
    if (!b.classList.contains('done')) { b.classList.add('done'); $('#count').textContent = ++found; }
    if (!calm) b.animate([{}, moves[i % 3], {}], 600);
    setTimeout(() => popup(text), calm ? 0 : 600);
  });
  $('#boxes').append(b);
});
rise($$('.present'));

/* Snow globe */
const globe = $('#glass'), gc = $('#globesnow'), gx = gc.getContext('2d');
gc.width = gc.height = 300;
const bits = Array.from({ length: phone ? 70 : 140 }, () => ({ x: rand(0, 300), y: rand(0, 300), vx: 0, vy: 0 }));
let inView = false, hold;
watch([globe], () => inView = true, () => inView = false);
function swirl(power) {
  bits.forEach(b => { b.vx += rand(-power, power); b.vy += rand(-power, power / 3); });
  globe.classList.remove('swirl'); void globe.offsetWidth; globe.classList.add('swirl');
}
(function snowGlobe() {
  requestAnimationFrame(snowGlobe);
  if (!inView || calm) return;
  gx.clearRect(0, 0, 300, 300); gx.fillStyle = '#fff';
  for (const b of bits) {
    b.vx *= .97; b.vy = b.vy * .97 + .025;
    b.x = (b.x + b.vx + 300) % 300; b.y = (b.y + b.vy + 300) % 300;
    gx.fillRect(b.x, b.y, 3, 3);
  }
})();
on(globe, 'pointerdown', () => { hold = setTimeout(() => { swirl(14); popup('Secret message: you are a gift to the people around you.'); }, 900); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => on(globe, ev, () => clearTimeout(hold)));
on(globe, 'click', () => swirl(6));
on(globe, 'pointermove', e => { if (e.buttons) bits.forEach(b => b.vx += e.movementX * .03); });
on(globe, 'contextmenu', e => e.preventDefault());

/* Lanterns */
on($('#wishform'), 'submit', e => {
  e.preventDefault();
  const text = $('#wish').value.trim();
  if (!text) return;
  const l = make('div', 'lantern', text); l.style.left = `calc(${rand(0, 100)}% - ${rand(0, 90)}px)`;
  l.style.left = `max(0px, min(calc(100% - 90px), ${rand(10, 80)}%))`;
  $('#skylane').append(l); $('#wish').value = '';
  setTimeout(() => {
    l.remove();
    const s = make('span', '', '✦'); s.style.cssText = `position:absolute;color:#f2c66d;left:${rand(5, 90)}%;top:${rand(0, 40)}%`;
    $('#skylane').append(s);
  }, 9000);
});

/* Quiz */
// each row: question, correct answer, two wrong answers
const quiz = [
  ['Which angel visited Mary?', 'Gabriel', 'Michael', 'Raphael'],
  ['Where was Jesus born?', 'Bethlehem', 'Nazareth', 'Jerusalem'],
  ['Where was the baby laid?', 'In a manger', 'In a cradle', 'On a throne'],
  ['Who first heard the news from an angel in the fields?', 'Shepherds', 'Fishermen', 'Soldiers'],
  ['What did the Wise Men follow?', 'A star', 'A river', 'A map'],
  ['Which gifts did they bring?', 'Gold, frankincense and myrrh', 'Silver, silk and spice', 'Bread, oil and wine'],
  ['Who was king in Judea then?', 'Herod', 'David', 'Solomon'],
  ['What does Emmanuel mean?', 'God with us', 'Prince of Peace', 'The Lord saves']
];
let q = 0, score = 0;
function ask() {
  const box = $('#quizbox'); box.textContent = '';
  if (q === quiz.length) {
    box.append(make('p', '', `You got ${score} of ${q}. Wonderful! The best part of the story is that it is for you.`));
    const again = make('button', 'btn', 'Play again'); on(again, 'click', () => { q = score = 0; ask(); }); box.append(again); return;
  }
  const [question, right, ...wrong] = quiz[q];
  const note = make('p', '');
  box.append(make('p', '', `${q + 1}. ${question}`));
  let done = false;
  [right, ...wrong].sort(() => Math.random() - .5).forEach(a => {
    const b = make('button', 'btn', a);
    on(b, 'click', () => {
      if (done) return;
      done = true;
      if (a === right) { score++; note.textContent = 'Yes, well done!'; for (let i = 0; i < 6; i++) burst(rand(0, innerWidth), rand(0, 200), 8); }
      else note.textContent = `Good try. The answer is: ${right}.`;
      setTimeout(() => { q++; ask(); }, 1800);
    });
    box.append(b);
  });
  box.append(note);
}
ask();

/* Heart letter */
watch([$('.scrollpaper')], el => {
  if (!calm && !el.dataset.seen) el.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], 1500);
  el.dataset.seen = 1;
  el.querySelectorAll('p').forEach((p, i) => setTimeout(() => p.classList.add('on'), calm ? 0 : i * 800));
});

/* Finale */
const fw = $('#fireworks'), f = fw.getContext('2d');
let dots = [], shells = [], finale = false, start = 0;
function setup() {
  const w = fw.width = fw.clientWidth, h = fw.height = fw.clientHeight;
  const off = document.createElement('canvas'); off.width = w; off.height = h;
  const o = off.getContext('2d');
  o.textAlign = 'center'; o.font = `${Math.min(w / 4.5, 130)}px "Great Vibes", cursive`;
  o.fillText('Merry', w / 2, h * .42); o.fillText('Christmas', w / 2, h * .72);
  const data = o.getImageData(0, 0, w, h).data; dots = [];
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) if (data[(y * w + x) * 4 + 3] > 128) dots.push({ x: rand(0, w), y: rand(0, h), tx: x, ty: y });
}
function show2(t) {
  if (!finale) return;
  requestAnimationFrame(show2);
  f.clearRect(0, 0, fw.width, fw.height);
  f.fillStyle = '#fff4cf';
  for (const d of dots) {
    if (calm) { d.x = d.tx; d.y = d.ty; } else { d.x += (d.tx - d.x) * .025; d.y += (d.ty - d.y) * .025; }
    f.fillRect(d.x, d.y, 2.4, 2.4);
  }
  if (calm) return;
  if (t - start > 900) {
    start = t;
    const x = rand(40, fw.width - 40), y = rand(30, fw.height * .6), c = colours[Math.floor(rand(0, 4))];
    for (let i = 0; i < 36; i++) shells.push({ x, y, vx: Math.cos(i / 36 * 6.28) * 2, vy: Math.sin(i / 36 * 6.28) * 2, life: 1, c });
  }
  shells = shells.filter(s => {
    f.globalAlpha = s.life; f.fillStyle = s.c; f.fillRect(s.x, s.y, 3, 3);
    s.x += s.vx; s.y += s.vy; s.vy += .02; return (s.life -= .015) > 0;
  });
  f.globalAlpha = 1;
}
watch([$('#finale')], () => {
  if (finale) return;
  finale = true; storm = 0; flakes.forEach(x => x.v *= .5); setup(); requestAnimationFrame(show2);
}, () => { if (finale) { finale = false; flakes.forEach(x => x.v *= 2); } });
on($('#send'), 'click', () => { storm = 1; });
on($('#replay'), 'click', () => { history.scrollRestoration = 'manual'; scrollTo(0, 0); location.reload(); });

/* Secrets */
let taps = 0;
on($('#bethlehem'), 'click', () => {
  if (++taps < 5) return;
  taps = 0;
  if (!calm) for (let i = 0; i < 25; i++) meteors.push({ x: rand(-innerWidth / 2, innerWidth), y: rand(-200, innerHeight / 2), life: 1 });
  setTimeout(() => popup('Hidden blessing: may the star that led them lead you home.'), 1500);
});
on($('#moon'), 'click', () => { const s = $('#sleigh'); s.classList.remove('fast'); void s.offsetWidth; s.classList.add('fast'); });

/* A fuller winter village, drawn to fit any screen width */
function village() {
  const v = $('.village');
  if (!v.clientHeight) return;
  const W = Math.round(200 * v.clientWidth / v.clientHeight);
  v.setAttribute('viewBox', `0 0 ${W} 200`);
  const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><use href="#tree" width="40" height="70"/><path fill="#f8f6f0" d="M20 0l8 14-8-4-8 4z"/></g>`;
  const house = (x, y, c) => `<g transform="translate(${x} ${y})"><path fill="${c}" d="M4 28h52v34H4z"/><path fill="#4a1a28" d="M-4 30L30 2l34 28z"/><path fill="#f8f6f0" d="M-4 30L30 2l34 28-8 1-26-20L4 31z"/><path fill="#f8f6f0" d="M42 6h8v14l-8-7z"/><g class="windows" fill="#ffc35c" style="filter:drop-shadow(0 0 5px #ff9f43)"><path d="M11 36h12v12H11zM38 36h12v12H38z"/></g><path fill="#3b2112" d="M25 46h11v16H25z"/><g fill="#f8f6f033"><circle class="drift" cx="47" cy="-4" r="4"/><circle class="drift" cx="52" cy="-16" r="6"/></g></g>`;
  let art = `<path fill="#33477d" d="M0 120Q${W * .2} 60 ${W * .45} 112T${W} 90V200H0z"/>`;
  for (let x = 5; x < W; x += 34) art += pine(x, 92 + Math.sin(x) * 8, .55);
  art += `<path fill="#aebbe0" d="M0 150Q${W * .3} 118 ${W * .6} 148T${W} 135V200H0z"/>`;
  const c = W / 2 - 25;
  art += `<g transform="translate(${c} 62)"><path fill="#7b5b8f" d="M0 50h50v48H0zM15 20h20v30H15z"/><path fill="#f8f6f0" d="M12 22L25-2l13 24zM-4 52L25 34l29 18z"/><path stroke="#f2c66d" stroke-width="2" d="M25-2v-14M20-11h10"/><path class="windows" fill="#ffc35c" d="M19 98V74q6-10 12 0v24zM8 62h7v14H8zM35 62h7v14h-7z"/></g>`;
  const colors = ['#9c2b3d', '#1d6a50', '#2f5590'];
  for (let i = 0, x = 35; x < W - 70; i++, x += 105) if (Math.abs(x + 30 - W / 2) > 70) art += house(x, 98 + (i % 2) * 12, colors[i % 3]);
  art += `<path fill="#f8f6f0" d="M0 176Q${W * .25} 152 ${W * .5} 172T${W} 168V200H0z"/>` + pine(2, 112, 1.1) + pine(W - 48, 105, 1.2);
  v.innerHTML = art;
}
village();
on(window, 'resize', village);

/* If song.mp3 is in the folder, play it and drop the YouTube box */
const mp3 = new Audio('song.mp3');
mp3.loop = true;
mp3.addEventListener('loadedmetadata', () => {
  window.onYouTubeIframeAPIReady = null;
  if (player) player.destroy();
  ready = false; player = null;
  $('#player')?.remove();
  $('#yt').style.display = 'none';
  music.style.width = '130px';
  const button = $('#play').cloneNode(true);
  $('#play').replaceWith(button);
  startMusic = () => { mp3.volume = $('#vol').value / 100; mp3.play().catch(() => {}); };
  on(button, 'click', () => mp3.paused ? startMusic() : mp3.pause());
  on($('#vol'), 'input', () => mp3.volume = $('#vol').value / 100);
  on(mp3, 'play', () => { playing = true; button.textContent = 'Pause'; });
  on(mp3, 'pause', () => { playing = false; button.textContent = 'Play'; });
  if (opened) startMusic();
}, { once: true });