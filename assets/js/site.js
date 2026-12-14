(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // A small, generative cartography field: contour lines bend around the pointer.
  const canvas = document.getElementById('fieldCanvas');
  const field = document.getElementById('portraitField');
  const fieldButton = document.getElementById('fieldControl');
  if (canvas && field) {
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0, dpr = 1, raf = 0, fieldMode = false;
    let pointer = { x: .5, y: .5, active: false };
    let tick = 0;
    const palette = ['rgba(23,49,47,.31)', 'rgba(214,106,76,.56)', 'rgba(23,49,47,.17)'];

    function resize() {
      const rect = field.getBoundingClientRect();
      width = rect.width; height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (raf) cancelAnimationFrame(raf);
      draw(reduceMotion);
    }

    function draw(staticFrame = false) {
      if (!ctx || !width || !height) return;
      ctx.clearRect(0, 0, width, height);
      const cx = width * (.5 + (pointer.x - .5) * (pointer.active ? .14 : .025));
      const cy = height * (.5 + (pointer.y - .5) * (pointer.active ? .12 : .02));
      const minDim = Math.min(width, height);
      const count = fieldMode ? 18 : 13;
      const speed = reduceMotion || staticFrame ? 0 : (fieldMode ? .010 : .003);
      const t = tick * speed;

      for (let ring = 0; ring < count; ring++) {
        const base = minDim * (.16 + ring * (fieldMode ? .026 : .033));
        ctx.beginPath();
        for (let step = 0; step <= 180; step++) {
          const a = (step / 180) * Math.PI * 2;
          const wave = Math.sin(a * 3 + ring * .52 + t) * minDim * .018
            + Math.cos(a * 5 - ring * .31 - t * .8) * minDim * .011
            + Math.sin(a * 7 + ring * .18 + t * .45) * minDim * .006;
          const dx = Math.cos(a), dy = Math.sin(a);
          const px = cx + dx * (base + wave) + Math.sin(a * 2 + t) * minDim * .014;
          const py = cy + dy * (base * .72 + wave) + Math.cos(a * 3 - t) * minDim * .012;
          if (step === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = palette[ring % palette.length];
        ctx.globalAlpha = fieldMode ? .95 : .75;
        ctx.lineWidth = ring % 4 === 0 ? 1.05 : .65;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Discrete survey points: sparse on purpose, not a starfield.
      const nodes = [
        [.12,.18], [.83,.16], [.9,.42], [.08,.72], [.22,.88], [.77,.84],
        [.35,.12], [.64,.91], [.48,.08], [.95,.68]
      ];
      nodes.forEach(([nx, ny], index) => {
        const x = nx * width + Math.sin(t * 1.2 + index) * 4;
        const y = ny * height + Math.cos(t + index * .7) * 4;
        const radius = fieldMode ? 2.2 : 1.5;
        ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = index % 3 === 0 ? '#d66a4c' : '#17312f'; ctx.fill();
        if (fieldMode && index % 2 === 0) {
          ctx.beginPath(); ctx.arc(x, y, 8 + Math.sin(t + index) * 2, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(214,106,76,.38)'; ctx.lineWidth = .65; ctx.stroke();
        }
      });
      if (!reduceMotion && !staticFrame) { tick += 1; raf = requestAnimationFrame(() => draw(false)); }
    }

    field.addEventListener('pointermove', (event) => {
      const rect = field.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width;
      pointer.y = (event.clientY - rect.top) / rect.height;
      pointer.active = true;
    });
    field.addEventListener('pointerleave', () => { pointer.active = false; });
    if (fieldButton) {
      fieldButton.addEventListener('click', () => {
        fieldMode = !fieldMode;
        fieldButton.setAttribute('aria-pressed', String(fieldMode));
        fieldButton.innerHTML = `<span class="control-dot"></span> ${fieldMode ? 'EXIT FIELD MODE' : 'ENTER FIELD MODE'}`;
        if (reduceMotion) draw(true);
      });
    }
    const observer = new ResizeObserver(resize);
    observer.observe(field);
    resize();
  }

  // Project index filters — keep the content in place, reveal only matching records.
  const filters = document.querySelectorAll('.filter-button');
  const projects = document.querySelectorAll('.project-row');
  filters.forEach((button) => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filters.forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    projects.forEach((project) => {
      project.hidden = filter !== 'all' && project.dataset.category !== filter;
    });
  }));

  // Mobile navigation.
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // The reading line and active section marker act as a quiet navigation instrument.
  const readingLine = document.querySelector('.reading-line span');
  const navLinks = [...document.querySelectorAll('.main-nav a[data-nav]')];
  const sections = navLinks.map((link) => document.getElementById(link.dataset.nav)).filter(Boolean);
  let scrollQueued = false;
  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (readingLine) readingLine.style.width = `${maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0}%`;
      let activeId = '';
      sections.forEach((section) => { if (section.getBoundingClientRect().top < window.innerHeight * .42) activeId = section.id; });
      navLinks.forEach((link) => link.classList.toggle('active', link.dataset.nav === activeId));
      scrollQueued = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Soft entrance for records; reduced-motion users see the full page immediately.
  const revealTargets = document.querySelectorAll('.profile-layout, .principle-strip, .work-heading, .project-row, .method-layout, .record-entry, .credential-boundary, .contact-heading');
  if ('IntersectionObserver' in window && !reduceMotion) {
    revealTargets.forEach((element, index) => {
      element.classList.add('reveal');
      if (element.classList.contains('project-row')) element.style.setProperty('--delay', `${(index % 4) * 55}ms`);
    });
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -35px 0px' });
    revealTargets.forEach((element) => revealObserver.observe(element));
  }
})();
