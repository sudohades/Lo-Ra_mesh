/* ============================================================
   main.js — Navigation, Scroll, Animations, Interactions
   MeshLink Pitch Deck
============================================================ */

// ──────────────────────────────────────────
// PROGRESS BAR
// ──────────────────────────────────────────
function initProgressBar() {
  const bar = document.getElementById('nav-progress-bar');
  if (!bar) return;

  function update() {
    const scrollTop = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? (scrollTop / docH) * 100 : 0;
    bar.style.width = pct + '%';
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}

// ──────────────────────────────────────────
// ACTIVE NAV DOTS
// ──────────────────────────────────────────
function initNavDots() {
  const dots = Array.from(document.querySelectorAll('.nav-dot'));
  const sections = dots.map(d => document.querySelector(d.getAttribute('href')));

  function update() {
    const mid = window.scrollY + window.innerHeight / 2;
    let active = 0;
    sections.forEach((sec, i) => {
      if (sec && sec.offsetTop <= mid) active = i;
    });
    dots.forEach((d, i) => d.classList.toggle('active', i === active));
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}

// ──────────────────────────────────────────
// SCROLL-IN ANIMATIONS
// ──────────────────────────────────────────
function initScrollAnimations() {
  const els = document.querySelectorAll('[data-animate]');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.getAttribute('data-delay') || '0', 10);
        setTimeout(() => el.classList.add('in-view'), delay);
        io.unobserve(el);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => io.observe(el));
}

// ──────────────────────────────────────────
// SECTION HEADER PARALLAX (subtle)
// ──────────────────────────────────────────
function initParallax() {
  const headers = document.querySelectorAll('.section-header');
  function update() {
    headers.forEach(h => {
      const rect = h.closest('.section').getBoundingClientRect();
      const offset = rect.top * 0.04;
      h.style.transform = `translateY(${offset}px)`;
    });
  }
  window.addEventListener('scroll', update, { passive: true });
}

// ──────────────────────────────────────────
// FOOTER DATE
// ──────────────────────────────────────────
function setFooterDate() {
  const el = document.getElementById('footer-date');
  if (!el) return;
  const d = new Date();
  el.textContent = d.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
}

// ──────────────────────────────────────────
// SMOOTH SCROLL FOR NAV LINKS
// ──────────────────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 60;
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

// ──────────────────────────────────────────
// PACKET TICKER — live data simulation in hero meta
// Shows a brief "packet received" flash
// ──────────────────────────────────────────
function initPacketTicker() {
  const metaItems = document.querySelectorAll('.meta-value');
  if (!metaItems.length) return;

  const nodes = ['FARM-07', 'HEALTH-02', 'WATER-11', 'EDGE-04', 'NODE-09'];
  const types = ['soil_reading', 'health_record', 'pump_status', 'alert', 'heartbeat'];
  let idx = 0;

  setInterval(() => {
    // Briefly flash the last meta item with a "packet" status
    const target = metaItems[metaItems.length - 1];
    const prev = target.textContent;
    target.style.color = 'var(--amber)';
    target.style.transition = 'color 0.3s';
    target.textContent = nodes[idx % nodes.length];
    setTimeout(() => {
      target.textContent = 'Self-Healing Mesh';
      target.style.color = '';
    }, 900);
    idx++;
  }, 4500);
}

// ──────────────────────────────────────────
// HOVER CARD DEPTH EFFECT
// ──────────────────────────────────────────
function initCardDepth() {
  document.querySelectorAll('.card, .usecase, .hw-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `
        translateY(-4px)
        rotateX(${y * -5}deg)
        rotateY(${x * 5}deg)
      `;
      card.style.transition = 'transform 0.05s linear';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s ease';
    });
  });
}

// ──────────────────────────────────────────
// KEYBOARD NAVIGATION — arrow keys between sections
// ──────────────────────────────────────────
function initKeyboardNav() {
  const sections = Array.from(document.querySelectorAll('.section, #hero'));
  const navH = 64;

  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      const curr = sections.findIndex(s => {
        const rect = s.getBoundingClientRect();
        return rect.top > -10 && rect.top < window.innerHeight * 0.5;
      });
      const next = sections[Math.min(curr + 1, sections.length - 1)];
      if (next) {
        const top = next.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      const curr = sections.findIndex(s => {
        const rect = s.getBoundingClientRect();
        return rect.top >= -50;
      });
      const prev = sections[Math.max(curr - 1, 0)];
      if (prev) {
        const top = prev.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  });
}

// ──────────────────────────────────────────
// SECTION NUMBER COUNTER ANIMATION
// ──────────────────────────────────────────
function initSectionReveal() {
  const sectionHeaders = document.querySelectorAll('.section-header');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'none';
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  sectionHeaders.forEach(h => {
    h.style.opacity = '0';
    h.style.transform = 'translateX(-20px)';
    h.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    io.observe(h);
  });
}

// ──────────────────────────────────────────
// CODE BLOCK COPY BUTTON
// ──────────────────────────────────────────
function initCopyButtons() {
  document.querySelectorAll('.code-block').forEach(block => {
    const wrap = block.parentElement;
    const btn = document.createElement('button');
    btn.textContent = 'Copy';
    btn.style.cssText = `
      position:absolute; top:0.6rem; right:0.6rem;
      background: rgba(245,166,35,0.15);
      border: 1px solid rgba(245,166,35,0.3);
      color: #f5a623;
      font-family: var(--font-mono, monospace);
      font-size: 0.65rem;
      padding: 0.2rem 0.5rem;
      border-radius: 3px;
      cursor:pointer;
      letter-spacing:0.05em;
    `;
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(block.textContent.trim()).then(() => {
        btn.textContent = 'Copied!';
        btn.style.color = '#3ddc84';
        setTimeout(() => { btn.textContent = 'Copy'; btn.style.color = '#f5a623'; }, 1500);
      });
    });

    if (getComputedStyle(wrap).position === 'static') {
      wrap.style.position = 'relative';
    }
    wrap.appendChild(btn);
  });
}

// ──────────────────────────────────────────
// HERO ENTRY ANIMATION
// ──────────────────────────────────────────
function initHeroEntry() {
  const els = [
    '.hero-eyebrow',
    '.hero-title',
    '.hero-subtitle',
    '.hero-meta',
    '.hero-cta',
  ];
  els.forEach((sel, i) => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    }, 200 + i * 130);
  });
}

// ──────────────────────────────────────────
// INIT ALL
// ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initProgressBar();
  initNavDots();
  initScrollAnimations();
  initParallax();
  setFooterDate();
  initSmoothScroll();
  // initPacketTicker(); // Disabled: packet animation doesn't fit technical documentation focus
  initCardDepth();
  initKeyboardNav();
  initSectionReveal();
  initCopyButtons();
  initHeroEntry();
});