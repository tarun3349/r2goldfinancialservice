/* ============================
   PREMIUM JS: Particles, Coin,
   Sparkles, Nav, Form, WhatsApp
   ============================ */

/* ---- Mobile nav toggle ---- */
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
if (burger && navLinks) {
  burger.addEventListener('click', () => navLinks.classList.toggle('active'));
  document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('active')));
}

/* ---- Create full-screen particle canvas (upward drifting, luxury glow) ---- */
(function createCanvasParticles() {
  const canvas = document.createElement('canvas');
  canvas.id = 'particle-canvas';
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '6';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let w = canvas.width = window.innerWidth;
  let h = canvas.height = window.innerHeight;

  // particle count scales by viewport area; reduce heavily on small screens
  const isSmall = window.innerWidth <= 640;
  let COUNT = isSmall ? Math.max(8, Math.round((w * h) / 450000)) : Math.max(28, Math.round((w * h) / 180000));
  const particles = [];

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function init() {
    particles.length = 0;
    // set vertical speed bounds (so particles cross screen in ~4-8s)
    const fps = 60;
    const minSec = 4, maxSec = 8;
    const vyMax = - (h / (fps * minSec));
    const vyMin = - (h / (fps * maxSec));

    for (let i = 0; i < COUNT; i++) {
      // smaller, dimmer particles on mobile
      const r = isSmall ? rand(0.6, 1.6) : rand(0.6, 3.2);
      const alpha = isSmall ? rand(0.05, 0.18) : rand(0.06, 0.32);
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r,
        vx: rand(-0.15, 0.15),
        vy: rand(vyMin, vyMax),
        alpha,
        hue: rand(40, 52)
      });
    }
  }
  init();

  function onResize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    COUNT = Math.max(20, Math.round((w * h) / 180000));
    init();
  }
  window.addEventListener('resize', onResize);

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      // soft radial glow
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(20, p.r * 12));
      g.addColorStop(0, `hsla(${p.hue}, 100%, 65%, ${Math.min(0.95, p.alpha)})`);
      g.addColorStop(0.18, `hsla(${p.hue}, 92%, 58%, ${p.alpha * 0.45})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      const size = Math.max(20, p.r * 14);
      ctx.fillRect(p.x - size/2, p.y - size/2, size, size);

      // small inner spark
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 240, 180, ${Math.min(1, p.alpha * 1.1)})`;
      ctx.arc(p.x, p.y, Math.max(1, p.r * 0.7), 0, Math.PI * 2);
      ctx.fill();
    }
    move();
    requestAnimationFrame(draw);
  }

  function move() {
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -80) p.x = w + 80;
      if (p.x > w + 80) p.x = -80;
      // wrap from top to bottom to maintain continuous flow
      if (p.y < -120) p.y = h + (Math.random() * 80);
      if (p.y > h + 120) p.y = -Math.random() * 80;
    }
  }

  draw();

  // Complementary lightweight DOM particles in #particle-container for extra depth
  (function domParticles() {
    const container = document.getElementById('particle-container');
    if (!container) return;

    // On small screens we reduce or disable frequent DOM particles for perf
    const disableDomParticles = window.innerWidth <= 480;

    function spawn() {
      if (disableDomParticles) return;
      const el = document.createElement('div');
      el.className = 'particle';
      const size = Math.round(rand(isSmall ? 2 : 2, isSmall ? 6 : 8));
      el.style.width = size + 'px';
      el.style.height = size + 'px';
      const left = rand(0, 100);
      el.style.left = left + '%';
      // color/glow
      el.style.background = 'radial-gradient(circle, rgba(255,245,200,0.98), rgba(255,210,100,0.92))';
      el.style.boxShadow = isSmall ? '0 4px 12px rgba(255,200,60,0.12)' : '0 6px 18px rgba(255,200,60,0.18)';
      // duration between 4s and 8s (adjust on mobile)
      const baseMin = isSmall ? 3500 : 4000;
      const baseMax = isSmall ? 6000 : 8000;
      const dur = Math.round(rand(baseMin, baseMax));
      el.style.animation = `particleFloat ${dur}ms linear forwards`;
      el.style.opacity = '0';
      container.appendChild(el);
      // cleanup after animation
      setTimeout(() => { try { el.remove(); } catch(e){} }, dur + 200);
    }

    // spawn steady stream, slower on mobile
    let spawnInterval = setInterval(spawn, isSmall ? 360 : 220);
    // adjust on resize
    window.addEventListener('resize', () => {
      clearInterval(spawnInterval);
      const nowSmall = window.innerWidth <= 640;
      spawnInterval = setInterval(spawn, nowSmall ? 360 : 220);
    });
  })();

})();

/* ---- Scroll reveal using IntersectionObserver ---- */
(function scrollReveal() {
  const threshold = (window.innerWidth <= 640) ? 0.08 : 0.12;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold });

  // target common blocks for reveal; ensure classes include 'reveal' for style hooks
  const targets = document.querySelectorAll('section, .service-card, .location-card, .badge, .trust-badge, .service-card, .contact-card');
  targets.forEach(el => {
    // don't interfere with elements already visible
    if (!el.classList.contains('reveal')) el.classList.add('reveal');
    io.observe(el);
  });
})();

/* ---- Hero coin spawn (subtle animated coins) ---- */
(function heroCoins() {
  const hero = document.querySelector('.hero-visual');
  if (!hero) return;
  function spawnCoin() {
    const wrap = document.createElement('div');
    wrap.className = 'coin-wrap';
    wrap.style.left = (10 + Math.random() * 70) + '%';
    wrap.style.top = (10 + Math.random() * 70) + '%';
    wrap.style.opacity = 0;
    const coin = document.createElement('div');
    coin.className = 'coin';
    coin.innerHTML = '<div class="inner">₹</div>';
    wrap.appendChild(coin);
    hero.appendChild(wrap);
    wrap.animate([
      { transform: 'translateY(12px) scale(.85)', opacity: 0 },
      { transform: 'translateY(-36px) scale(1)', opacity: 1 },
      { transform: 'translateY(-110px) scale(.7)', opacity: 0 }
    ], { duration: 4200 + Math.random() * 1300, easing: 'cubic-bezier(.2,.8,.2,1)' });
    setTimeout(() => wrap.remove(), 5200);
  }
  // spawn occasionally
  setInterval(spawnCoin, 2300);
})();

/* ---- sparkle burst on click (decorative) ---- */
(function sparkleBurst() {
  document.addEventListener('click', (e) => {
    const count = 6;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('div');
      s.style.position = 'fixed';
      s.style.left = (e.clientX + (Math.random() * 40 - 20)) + 'px';
      s.style.top = (e.clientY + (Math.random() * 40 - 20)) + 'px';
      s.style.width = s.style.height = (6 + Math.random() * 8) + 'px';
      s.style.borderRadius = '50%';
      s.style.background = 'radial-gradient(circle, rgba(255,255,255,1), rgba(255,238,160,0.95))';
      s.style.boxShadow = '0 6px 18px rgba(255,200,50,0.18)';
      s.style.opacity = 1;
      s.style.zIndex = 3000;
      document.body.appendChild(s);
      const dx = (Math.random() * 120 - 60);
      const dy = (Math.random() * -140 - 40);
      s.animate([
        { transform: `translate(0px,0px) scale(1)`, opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: 0 }
      ], { duration: 900 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.2,1)' });
      setTimeout(() => s.remove(), 1600);
    }
  });
})();

/* ---- Form handler (client-side simulation) ---- */
const form = document.getElementById('inquiryForm');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = document.getElementById('formMsg');
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    if (!name) { msg.style.color = 'salmon'; msg.textContent = 'Please enter your name'; form.name.focus(); return; }
    if (!phone || phone.replace(/\D/g, '').length < 7) { msg.style.color = 'salmon'; msg.textContent = 'Valid phone is required'; form.phone.focus(); return; }
    msg.style.color = '#b7f0b7';
    msg.textContent = '✔ Your inquiry has been submitted — Thank you! We will contact you shortly.';
    form.reset();
    setTimeout(() => msg.textContent = '', 4500);
  });
}

/* ---- WhatsApp floating CTA ---- */
(function createWhatsApp() {
  if (document.querySelector('.whatsapp-float')) return;
  const a = document.createElement('a');
  a.className = 'whatsapp-float';
  const waNumber = '918825502993'; // change if necessary (country code included)
  const text = encodeURIComponent('Hello Rate 2 Gold Finance! I need assistance.');
  a.href = `https://wa.me/${waNumber}?text=${text}`;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.innerHTML = `<span class="icon">💬</span><span class="label">WhatsApp</span>`;
  document.body.appendChild(a);
})();

/* ---- hero fade tweak on scroll ---- */
(function heroOpacity() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const op = Math.max(0.6, 1 - y / 1400);
    hero.style.opacity = op.toString();
  });
})();
