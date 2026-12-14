(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile navigation
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#primary-nav');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
    }));
  }

  // Pixel reconstruction: a low-resolution mosaic dissolves tile-by-tile
  // to reveal the original portrait beneath it. No external library needed.
  const image = document.querySelector('.portrait-frame img');
  const canvas = document.querySelector('.portrait-pixel-canvas');
  const replayButton = document.querySelector('.portrait-replay');
  const pixelStatus = document.querySelector('.pixel-status');
  const frame = document.querySelector('.portrait-frame');
  let animationFrame = 0;
  let resizeObserver;

  if (image && canvas && frame) {
    const ctx = canvas.getContext('2d', { alpha: true });
    const source = document.createElement('canvas');
    const sourceCtx = source.getContext('2d');
    let cells = [];
    let width = 0;
    let height = 0;
    let startedAt = 0;
    const revealDuration = 1850;
    const tileFade = 310;

    const seeded = (n) => {
      const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    const setStatus = (progress) => {
      if (!pixelStatus) return;
      const value = Math.round(progress * 100).toString().padStart(3, '0');
      pixelStatus.textContent = progress >= 1 ? 'IMAGE RECONSTRUCTION / COMPLETE' : `PIXEL RECONSTRUCTION / ${value}%`;
    };

    const prepareCanvas = () => {
      const rect = frame.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // A 30-column source image is enough to create visible, crisp pixel blocks.
      const columns = 30;
      const rows = Math.ceil(columns * height / width);
      source.width = columns;
      source.height = rows;
      sourceCtx.clearRect(0, 0, columns, rows);
      // Match the portrait's CSS object-fit: cover and object-position: 50% 15%.
      const imageAspect = image.naturalWidth / image.naturalHeight;
      const boxAspect = width / height;
      let sx = 0; let sy = 0; let sw = image.naturalWidth; let sh = image.naturalHeight;
      if (imageAspect > boxAspect) {
        sw = image.naturalHeight * boxAspect;
        sx = (image.naturalWidth - sw) * 0.5;
      } else if (imageAspect < boxAspect) {
        sh = image.naturalWidth / boxAspect;
        sy = (image.naturalHeight - sh) * 0.15;
      }
      sourceCtx.drawImage(image, sx, sy, sw, sh, 0, 0, columns, rows);

      const order = Array.from({ length: columns * rows }, (_, i) => i)
        .sort((a, b) => seeded(a + 1) - seeded(b + 1));
      const rank = new Array(order.length);
      order.forEach((index, i) => { rank[index] = i; });
      cells = [];
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          const index = y * columns + x;
          cells.push({
            sx: x, sy: y,
            x: x * width / columns,
            y: y * height / rows,
            w: width / columns + 0.6,
            h: height / rows + 0.6,
            delay: rank[index] / order.length * (revealDuration - tileFade)
          });
        }
      }
    };

    const draw = (now) => {
      const elapsed = now - startedAt;
      ctx.clearRect(0, 0, width, height);
      let progress = 0;
      ctx.imageSmoothingEnabled = false;
      for (const cell of cells) {
        const local = Math.max(0, Math.min(1, (elapsed - cell.delay) / tileFade));
        progress += local;
        if (local >= 1) continue;
        ctx.globalAlpha = 1 - (local * local * (3 - 2 * local));
        ctx.drawImage(source, cell.sx, cell.sy, 1, 1, cell.x, cell.y, cell.w, cell.h);
      }
      ctx.globalAlpha = 1;
      setStatus(cells.length ? progress / cells.length : 1);
      if (elapsed < revealDuration + tileFade) {
        animationFrame = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, width, height);
        canvas.classList.add('is-finished');
        setStatus(1);
      }
    };

    const playReveal = () => {
      cancelAnimationFrame(animationFrame);
      prepareCanvas();
      if (reduceMotion) {
        ctx.clearRect(0, 0, width, height);
        setStatus(1);
        return;
      }
      canvas.classList.remove('is-finished');
      canvas.classList.add('is-revealing');
      startedAt = performance.now();
      setStatus(0);
      animationFrame = requestAnimationFrame(draw);
    };

    const startWhenReady = () => {
      if (!image.naturalWidth) return;
      playReveal();
    };
    if (image.complete && image.naturalWidth) startWhenReady();
    else image.addEventListener('load', startWhenReady, { once: true });

    replayButton?.addEventListener('click', playReveal);
    let firstResizeNotification = true;
    resizeObserver = new ResizeObserver(() => {
      if (firstResizeNotification) { firstResizeNotification = false; return; }
      if (!image.naturalWidth) return;
      cancelAnimationFrame(animationFrame);
      prepareCanvas();
      ctx.clearRect(0, 0, width, height);
      canvas.classList.add('is-finished');
      setStatus(1);
    });
    resizeObserver.observe(frame);
  }

  // Project category filters
  const filters = document.querySelectorAll('.project-filter');
  const cards = document.querySelectorAll('.project-card[data-category]');
  filters.forEach((button) => button.addEventListener('click', () => {
    const selected = button.dataset.filter;
    filters.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    cards.forEach((card) => {
      const show = selected === 'all' || card.dataset.category === selected;
      card.hidden = !show;
    });
  }));

  // Gentle pointer tilt on the portrait and project cards (desktop pointers only).
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canHover && !reduceMotion) {
    const tiltTargets = [...document.querySelectorAll('.portrait-frame, .project-card')];
    tiltTargets.forEach((target) => {
      target.addEventListener('pointermove', (event) => {
        const rect = target.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const limit = target.classList.contains('portrait-frame') ? 4 : 2.5;
        target.style.transform = `perspective(900px) rotateX(${(0.5 - py) * limit}deg) rotateY(${(px - 0.5) * limit}deg) translateY(-2px)`;
      });
      target.addEventListener('pointerleave', () => { target.style.transform = ''; });
    });
  }

  // Reveal sections as they enter the viewport.
  if ('IntersectionObserver' in window && !reduceMotion) {
    document.body.classList.add('has-reveal-motion');
    const revealTargets = document.querySelectorAll('.section, .timeline-item, .project-card, .skill-group, .credential-card');
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          instance.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealTargets.forEach((target) => {
      target.classList.add('reveal-target');
      observer.observe(target);
    });
  }

  const year = document.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
