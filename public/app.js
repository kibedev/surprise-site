/* ============================================================
   Interações — céu de 26 de outubro
   ============================================================ */

/* ---------- Campo de estrelas (fundo fixo) ---------- */
function starfield(canvas, opts) {
  const ctx = canvas.getContext('2d');
  let w, h, stars = [], shooters = [];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const density = opts.density || 0.00022;

  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.floor(w * h * density);
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.3 + 0.25,
        base: Math.random() * 0.5 + 0.3,
        tw: Math.random() * Math.PI * 2,
        sp: Math.random() * 0.015 + 0.004,
        warm: Math.random() < 0.22
      });
    }
  }

  function spawnShooter() {
    if (opts.shooters === false) return;
    const fromLeft = Math.random() < 0.5;
    shooters.push({
      x: fromLeft ? -40 : w + 40,
      y: Math.random() * h * 0.5,
      vx: (fromLeft ? 1 : -1) * (5 + Math.random() * 4),
      vy: 2 + Math.random() * 1.6,
      life: 0, max: 60 + Math.random() * 30
    });
  }

  let last = 0;
  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      s.tw += s.sp;
      const a = s.base + Math.sin(s.tw) * 0.35;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.warm
        ? `rgba(231,201,143,${Math.max(0, a)})`
        : `rgba(245,238,241,${Math.max(0, a)})`;
      ctx.fill();
    }
    // shooters
    for (let i = shooters.length - 1; i >= 0; i--) {
      const sh = shooters[i];
      sh.x += sh.vx; sh.y += sh.vy; sh.life++;
      const tail = 90;
      const grad = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx / 8 * tail, sh.y - sh.vy / 8 * tail);
      grad.addColorStop(0, 'rgba(255,245,235,0.9)');
      grad.addColorStop(1, 'rgba(231,154,168,0)');
      ctx.strokeStyle = grad; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(sh.x - sh.vx / 8 * tail, sh.y - sh.vy / 8 * tail);
      ctx.stroke();
      if (sh.life > sh.max || sh.x < -60 || sh.x > w + 60) shooters.splice(i, 1);
    }
    if (t - last > (opts.shooterEvery || 4200) && Math.random() < 0.4) {
      spawnShooter(); last = t;
    }
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
}

/* ---------- Star map da seção 26/10 (mais denso, sem cadentes constantes) ---------- */
function starmapField(canvas) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w, h, stars = [];
  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.floor(w * h * 0.0006);
    stars = [];
    for (let i = 0; i < count; i++) {
      // concentrar mais estrelas na diagonal da via láctea
      let x = Math.random() * w, y = Math.random() * h;
      const band = Math.random() < 0.45;
      if (band) {
        const t = Math.random();
        x = w * (0.35 + t * 0.6) + (Math.random() - 0.5) * w * 0.16;
        y = h * (0.85 - t * 0.7) + (Math.random() - 0.5) * h * 0.16;
      }
      stars.push({ x, y, r: Math.random() * (band ? 1.0 : 1.6) + 0.2,
        base: Math.random() * 0.5 + 0.3, tw: Math.random() * 6.28,
        sp: Math.random() * 0.02 + 0.004, warm: Math.random() < 0.3 });
    }
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      s.tw += s.sp;
      const a = s.base + Math.sin(s.tw) * 0.4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.2832);
      ctx.fillStyle = s.warm ? `rgba(255,228,180,${Math.max(0,a)})` : `rgba(245,240,245,${Math.max(0,a)})`;
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
}

/* ---------- Scroll reveal (baseado em scroll + fallback de segurança) ---------- */
function setupReveal() {
  const els = Array.from(document.querySelectorAll('.reveal'));
  const vh = () => window.innerHeight || document.documentElement.clientHeight;

  function check() {
    const limit = vh() * 0.9;
    for (let i = els.length - 1; i >= 0; i--) {
      const r = els[i].getBoundingClientRect();
      if (r.top < limit && r.bottom > 0) {
        els[i].classList.add('in');
        els.splice(i, 1);
      }
    }
  }

  check();
  window.addEventListener('scroll', check, { passive: true });
  window.addEventListener('resize', check);
}

/* ---------- Player + autoplay ---------- */
function setupPlayer() {
  const player = document.querySelector('.player');
  if (!player) return;
  const audio = document.getElementById('song');
  const btn = player.querySelector('.play-btn');
  const disc = player.querySelector('.disc');
  const hint = player.querySelector('.hint');
  const iconPlay = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
  const iconPause = '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  if (!audio) { btn.innerHTML = iconPlay; return; }
  audio.volume = 0.6;
  const label = player.querySelector('.meta .eyebrow');

  function uiPlay()  { player.classList.add('playing'); disc.classList.add('spin'); btn.innerHTML = iconPause; if (label) label.textContent = 'Tocando agora'; }
  function uiPause() { player.classList.remove('playing'); disc.classList.remove('spin'); btn.innerHTML = iconPlay; if (label) label.textContent = 'Aperta o play'; }
  uiPause();

  // só toca quando ela apertar o play (sem autoplay)
  btn.addEventListener('click', () => {
    if (audio.paused) { audio.play().catch(() => {}); }
    else { audio.pause(); }
  });
  audio.addEventListener('play', uiPlay);
  audio.addEventListener('pause', uiPause);
}

/* ---------- Cursor estrela / toque ---------- */
function setupTouchEffect() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function spawnTouchRipple(x, y) {
    const ripple = document.createElement('div');
    ripple.className = 'touch-ripple';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    document.body.appendChild(ripple);
    requestAnimationFrame(() => ripple.classList.add('active'));
    setTimeout(() => ripple.remove(), 500);
  }

  if (!reduce) {
    document.addEventListener('touchstart', (e) => {
      for (const touch of Array.from(e.changedTouches)) {
        spawnTouchRipple(touch.clientX, touch.clientY);
      }
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
      for (const touch of Array.from(e.changedTouches)) {
        spawnTouchRipple(touch.clientX, touch.clientY);
      }
    }, { passive: true });
  }
}

function setupStarCursor() {
  const hasTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;
  if (hasTouch) {
    setupTouchEffect();
    return;
  }

  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!fine) return;

  const starSvg = '<svg viewBox="0 0 24 24"><defs><radialGradient id="cg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff7e6"/><stop offset="55%" stop-color="#e7c98f"/><stop offset="100%" stop-color="#e79aa8"/></radialGradient></defs><path fill="url(#cg)" d="M12 0c1 6.5 5.5 11 12 12-6.5 1-11 5.5-12 12-1-6.5-5.5-11-12-12C6.5 11 11 6.5 12 0z"/></svg>';

  const glow = document.createElement('div'); glow.className = 'cursor-glow';
  const star = document.createElement('div'); star.className = 'cursor-star'; star.innerHTML = starSvg;
  document.body.appendChild(glow); document.body.appendChild(star);
  document.documentElement.classList.add('star-cursor');

  let mx = innerWidth / 2, my = innerHeight / 2;   // alvo (mouse)
  let sx = mx, sy = my;                            // estrela (segue suave)
  let lastSpark = 0;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    glow.style.left = mx + 'px'; glow.style.top = my + 'px';
    // rastro de brilhos
    const now = performance.now();
    if (!reduce && now - lastSpark > 55) {
      lastSpark = now;
      spawnSpark(mx, my);
    }
  });

  function spawnSpark(x, y) {
    const s = document.createElement('div'); s.className = 'spark';
    const size = 6 + Math.random() * 8;
    s.style.width = size + 'px'; s.style.height = size + 'px';
    s.style.left = (x + (Math.random() - 0.5) * 16) + 'px';
    s.style.top = (y + (Math.random() - 0.5) * 16) + 'px';
    s.innerHTML = starSvg;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 850);
  }

  function loop() {
    sx += (mx - sx) * 0.22; sy += (my - sy) * 0.22;
    star.style.left = sx + 'px'; star.style.top = sy + 'px';
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // interação com elementos
  const interactive = 'a, button, .play-btn, image-slot, .tl-item, .letter, .stat, .moon-chip, .starmap-card';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactive)) { star.classList.add('hover'); glow.classList.add('hover'); }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactive) && !(e.relatedTarget && e.relatedTarget.closest(interactive))) {
      star.classList.remove('hover'); glow.classList.remove('hover');
    }
  });
  window.addEventListener('mousedown', () => star.classList.add('click'));
  window.addEventListener('mouseup', () => star.classList.remove('click'));

  // some quando sai da janela
  document.addEventListener('mouseleave', () => { star.style.opacity = 0; glow.style.opacity = 0; });
  document.addEventListener('mouseenter', () => { star.style.opacity = 1; glow.style.opacity = 1; });
}

document.addEventListener('DOMContentLoaded', () => {
  starfield(document.getElementById('sky-canvas'), { density: 0.00020 });
  const sm = document.getElementById('starmap-canvas');
  if (sm) starmapField(sm);
  setupReveal();
  setupPlayer();
  setupStarCursor();
});
