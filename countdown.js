'use strict';
/* Christmas countdown lock. The site opens at 12:00 AM on 25 December 2026 (visitor's local time). */
(() => {
  const query = new URLSearchParams(location.search);
  if (query.has('peek')) return; // your private way in: index.html?peek
  const test = Number(query.get('test')); // index.html?test=10 ends after 10 seconds
  const target = test ? Date.now() + test * 1000 : new Date(2026, 11, 25, 0, 0, 0).getTime();
  if (Date.now() >= target) return;

  const style = document.createElement('style');
  style.textContent = `
  #wait{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:1.3rem;padding:2.5rem 1rem 5rem;overflow-y:auto;text-align:center;background:radial-gradient(circle at 50% 45%,#31205c,#0b1630 70%);transition:opacity 1.2s}
  #wait h2{font-size:clamp(2.4rem,9vw,4.8rem)}
  #clock{display:grid;grid-template-columns:repeat(4,1fr);gap:.6rem;width:min(100%,560px)}
  #clock div{padding:.8rem .2rem;width:auto}
  #clock b{display:block;font:500 clamp(1.7rem,8vw,3.4rem) Poppins,sans-serif;color:#f2c66d;text-shadow:0 0 18px #f2c66daa;font-variant-numeric:tabular-nums}
  #clock small{font:500 .7rem Poppins,sans-serif}
  .wreath{font-size:3.2rem;animation:bob 3s ease-in-out infinite}`;
  document.head.append(style);

  const screen = document.createElement('div');
  screen.id = 'wait';
  screen.innerHTML = `<div class="wreath" aria-hidden="true">🎄</div>
    <h2 class="script">Christmas is coming</h2>
    <p>Your gift opens when the clock strikes midnight on 25 December.</p>
    <div id="clock" role="timer">${['Days', 'Hours', 'Minutes', 'Seconds'].map(n => `<div class="card"><b>00</b><small>${n}</small></div>`).join('')}</div>
    <button id="carol" class="btn">Play waiting music</button>`;
  document.body.append(screen);
  const behind = [document.querySelector('#gate'), document.querySelector('main')];
  behind.forEach(el => el.inert = true);

  /* Soft music box: "Silent Night" */
  const tune = [[67,1.5],[69,.5],[67,1],[64,3],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3],
    [69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3],[69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3],
    [74,2],[74,1],[77,1.5],[74,.5],[71,1],[72,3],[76,3],[72,1.5],[67,.5],[64,1],[67,1.5],[65,.5],[62,1],[60,6]];
  const bass = [48,48,48,48,43,43,48,48,41,41,48,48,41,41,48,48,43,43,48,48,48,43,48,48];
  const button = screen.querySelector('#carol');
  let audio, master, timer, note = 0, beat = 0, next = 0;
  function tone(midi, at, length, level) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + .03);
    g.gain.exponentialRampToValueAtTime(.001, at + length + .8);
    o.connect(g).connect(master); o.start(at); o.stop(at + length + .9);
  }
  function schedule() {
    while (next < audio.currentTime + 1.5) {
      const [midi, beats] = tune[note], length = beats * .6;
      tone(midi, next, length, .2);
      tone(midi + 12, next, length * .5, .04);
      for (let b = Math.ceil(beat / 3) * 3; b < beat + beats; b += 3) {
        const root = bass[b / 3 % bass.length];
        [root, root + 7, root + 12].forEach((n, i) => tone(n, next + (b - beat + i) * .6, 1.2, .07));
      }
      next += length; beat = (beat + beats) % 72; note = (note + 1) % tune.length;
    }
  }
  button.addEventListener('click', () => {
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      master = audio.createGain(); master.connect(audio.destination);
      next = audio.currentTime + .1; schedule(); timer = setInterval(schedule, 300);
    } else if (audio.state === 'running') {
      audio.suspend(); button.textContent = 'Play waiting music'; return;
    }
    audio.resume(); button.textContent = 'Pause music';
  });

  const digits = screen.querySelectorAll('#clock b');
  let ticker;
  function tick() {
    const left = Math.max(0, Math.ceil((target - Date.now()) / 1000));
    [left / 86400, left / 3600 % 24, left / 60 % 60, left % 60].forEach((v, i) => digits[i].textContent = String(Math.floor(v)).padStart(2, '0'));
    if (left) return;
    clearInterval(ticker);
    if (audio) {
      master.gain.setTargetAtTime(0, audio.currentTime, .6);
      setTimeout(() => { clearInterval(timer); audio.close(); }, 2500);
    }
    screen.style.opacity = 0; screen.style.pointerEvents = 'none';
    behind.forEach(el => el.inert = false);
    burst(innerWidth / 2, innerHeight / 2, 150);
    setTimeout(() => screen.remove(), 1300);
  }
  ticker = setInterval(tick, 250);
  tick();
})();
