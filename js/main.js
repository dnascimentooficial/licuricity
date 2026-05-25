/* =============================================
   LICURI CITY — main.js v2.0
   ============================================= */

(function () {

  // ── Progress bar ──────────────────────────────
  const progressBar = document.getElementById('progressBar');

  // ── Header ────────────────────────────────────
  const header = document.getElementById('header');

  // ── Scroll reveal ─────────────────────────────
  const revealEls = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -48px 0px' });

  revealEls.forEach(el => revealObs.observe(el));

  // ── Active nav link on scroll ──────────────────
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function setActiveLink() {
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 90;
      if (window.scrollY >= top) current = sec.getAttribute('id');
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }

  // ── Parallax on photo sections ────────────────
  const parallaxSections = document.querySelectorAll('.section-break, .section-cta');

  function updateParallax() {
    const viewH = window.innerHeight;
    parallaxSections.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > viewH) return;
      const progress = (viewH - rect.top) / (viewH + rect.height);
      const shift = (progress - 0.5) * 50;
      el.style.backgroundPositionY = `calc(50% + ${shift}px)`;
    });
  }

  // ── Scroll handler (throttled via rAF) ─────────
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const docH = document.documentElement.scrollHeight - window.innerHeight;

        if (progressBar) progressBar.style.transform = `scaleX(${scrollY / docH})`;
        if (header)     header.classList.toggle('scrolled', scrollY > 20);

        setActiveLink();
        updateParallax();

        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // ── Smooth scroll for anchors ──────────────────
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 76;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
      navMobile.classList.remove('open');
      navToggle.classList.remove('open');
    });
  });

  // ── Mobile menu ────────────────────────────────
  const navToggle = document.getElementById('navToggle');
  const navMobile = document.getElementById('navMobile');

  if (navToggle && navMobile) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('open');
      navMobile.classList.toggle('open');
    });
  }

  // ── Slider ─────────────────────────────────────
  const track         = document.getElementById('sliderTrack');
  const dotsContainer = document.getElementById('sliderDots');
  const prevBtn       = document.getElementById('sliderPrev');
  const nextBtn       = document.getElementById('sliderNext');

  if (track) {
    const slides = track.querySelectorAll('.slide');
    let current  = 0;
    let autoPlay = null;

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Slide ' + (i + 1));
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    });

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${current * 100}%)`;

      dotsContainer.querySelectorAll('.slider-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === current);
      });

      // Animate content of incoming slide
      const content = slides[current].querySelector('.slide-content');
      if (content) {
        content.classList.remove('slide-animate-in');
        void content.offsetWidth; // force reflow
        content.classList.add('slide-animate-in');
      }
    }

    prevBtn?.addEventListener('click', () => { clearAuto(); goTo(current - 1); startAuto(); });
    nextBtn?.addEventListener('click', () => { clearAuto(); goTo(current + 1); startAuto(); });

    function startAuto() { autoPlay = setInterval(() => goTo(current + 1), 5000); }
    function clearAuto()  { clearInterval(autoPlay); }

    startAuto();

    track.closest('.slider-wrapper')?.addEventListener('mouseenter', clearAuto);
    track.closest('.slider-wrapper')?.addEventListener('mouseleave', startAuto);

    let touchStartX = 0;
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend',   e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) { clearAuto(); goTo(diff > 0 ? current + 1 : current - 1); startAuto(); }
    });
  }

  // ── Animated counters for dim-num ─────────────
  const dimNums = document.querySelectorAll('.dim-num');

  function animateCounter(el) {
    const target = parseInt(el.textContent, 10);
    if (isNaN(target)) return;
    const duration = 750;
    const start    = performance.now();

    (function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.round(eased * target).toString().padStart(2, '0');
      if (progress < 1) requestAnimationFrame(tick);
    })(start);
  }

  const counterObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  dimNums.forEach(el => counterObs.observe(el));

  // ── Card tilt (dimensions) ─────────────────────
  document.querySelectorAll('.dim-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const { left, top, width, height } = card.getBoundingClientRect();
      const x = ((e.clientX - left) / width  - 0.5) * 8;
      const y = ((e.clientY - top)  / height - 0.5) * 8;
      card.style.transform  = `translateY(-4px) rotateX(${-y}deg) rotateY(${x}deg)`;
      card.style.transition = 'transform 0.1s ease, border-color 0.25s, box-shadow 0.25s, background-size 0.45s ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.4s ease, border-color 0.25s, box-shadow 0.25s, background-size 0.45s ease';
    });
  });

  // ── Magnetic buttons ───────────────────────────
  document.querySelectorAll('.btn-primary, .btn-cta-white').forEach(btn => {
    btn.addEventListener('mousemove', function (e) {
      const rect = this.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width  / 2) * 0.18;
      const y = (e.clientY - rect.top  - rect.height / 2) * 0.18;
      this.style.transform  = `translate(${x}px, ${y - 2}px)`;
      this.style.transition = 'transform 0.1s ease';
    });
    btn.addEventListener('mouseleave', function () {
      this.style.transform  = '';
      this.style.transition = 'transform 0.55s cubic-bezier(0.34,1.56,0.64,1), background .2s, box-shadow .2s';
    });
  });

  // ── Custom cursor ──────────────────────────────
  const cursorDot  = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');

  if (cursorDot && cursorRing && window.matchMedia('(pointer: fine)').matches) {
    let mouseX = -100, mouseY = -100;
    let ringX  = -100, ringY  = -100;

    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top  = mouseY + 'px';
    });

    // Ring follows with smooth lerp
    (function animateRing() {
      ringX += (mouseX - ringX) * 0.13;
      ringY += (mouseY - ringY) * 0.13;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top  = ringY + 'px';
      requestAnimationFrame(animateRing);
    })();

    // Hover expand
    document.querySelectorAll(
      'a, button, .dim-card, .app-card, .article-card, .mockup-frame, [role="button"]'
    ).forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovering'));
    });

    // Dark/light section detection
    const darkIds = new Set(['inicio', 'sistema', 'slider', 'contato']);
    document.addEventListener('mousemove', e => {
      const el      = document.elementFromPoint(e.clientX, e.clientY);
      const section = el?.closest('section[id]');
      const isDark  = section && (
        darkIds.has(section.id) ||
        section.classList.contains('section-break') ||
        section.classList.contains('section-slider') ||
        section.classList.contains('section-cta')
      );
      cursorDot.classList.toggle('on-dark',  !!isDark);
      cursorRing.classList.toggle('on-dark', !!isDark);
    });
  }

  // ── Keyboard accessibility for slider ──────────
  document.addEventListener('keydown', e => {
    if (!track) return;
    if (e.key === 'ArrowLeft')  prevBtn?.click();
    if (e.key === 'ArrowRight') nextBtn?.click();
  });

})();
