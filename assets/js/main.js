/**
 * Portfolio JavaScript
 * Author: Gowtam Krishnan Garapati
 * 
 * Modules:
 * 1. Navigation
 * 2. Scroll Effects
 * 3. Animations
 * 4. Utilities
 */

(function() {
  'use strict';

  /* ==========================================================================
     DOM Elements
     ========================================================================== */
  
  const DOM = {
    nav: document.querySelector('.nav'),
    navMenu: document.querySelector('.nav__menu'),
    navHamburger: document.querySelector('.nav__hamburger'),
    navLinks: document.querySelectorAll('.nav__link'),
    revealElements: document.querySelectorAll('.reveal'),
    statNumbers: document.querySelectorAll('.stat__number'),
    gradientOrbs: document.querySelectorAll('.gradient-orb')
  };

  /* ==========================================================================
     1. Navigation Module
     ========================================================================== */
  
  const Navigation = {
    init() {
      this.bindEvents();
    },

    bindEvents() {
      // Hamburger menu toggle
      if (DOM.navHamburger) {
        DOM.navHamburger.addEventListener('click', () => this.toggleMenu());
      }

      // Close menu on link click
      DOM.navLinks.forEach(link => {
        link.addEventListener('click', () => this.closeMenu());
      });

      // Scroll effect for navbar
      window.addEventListener('scroll', () => this.handleScroll());
    },

    toggleMenu() {
      DOM.navMenu.classList.toggle('nav__menu--active');
      DOM.navHamburger.classList.toggle('nav__hamburger--active');
      document.body.style.overflow = DOM.navMenu.classList.contains('nav__menu--active') ? 'hidden' : '';
    },

    closeMenu() {
      DOM.navMenu.classList.remove('nav__menu--active');
      DOM.navHamburger.classList.remove('nav__hamburger--active');
      document.body.style.overflow = '';
    },

    handleScroll() {
      if (window.scrollY > 100) {
        DOM.nav.classList.add('nav--scrolled');
      } else {
        DOM.nav.classList.remove('nav--scrolled');
      }
    }
  };

  /* ==========================================================================
     2. Scroll Effects Module
     ========================================================================== */
  
  const ScrollEffects = {
    statsAnimated: false,

    init() {
      this.bindEvents();
      this.revealOnScroll();
      this.animateStats();
    },

    bindEvents() {
      window.addEventListener('scroll', () => {
        this.revealOnScroll();
        this.animateStats();
      });
    },

    revealOnScroll() {
      const windowHeight = window.innerHeight;
      const revealPoint = 150;

      DOM.revealElements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;

        if (elementTop < windowHeight - revealPoint) {
          element.classList.add('reveal--active');
        }
      });
    },

    animateStats() {
      if (this.statsAnimated || DOM.statNumbers.length === 0) return;

      const statsSection = document.querySelector('.about__stats');
      if (!statsSection) return;

      const sectionTop = statsSection.getBoundingClientRect().top;
      const windowHeight = window.innerHeight;

      if (sectionTop < windowHeight - 100) {
        this.statsAnimated = true;
        
        DOM.statNumbers.forEach(stat => {
          const target = parseInt(stat.textContent);
          this.countUp(stat, target);
        });
      }
    },

    countUp(element, target) {
      let current = 0;
      const increment = target / 50;
      const duration = 30;

      const timer = setInterval(() => {
        current += increment;
        
        if (current >= target) {
          element.textContent = target + '+';
          clearInterval(timer);
        } else {
          element.textContent = Math.floor(current) + '+';
        }
      }, duration);
    }
  };

  /* ==========================================================================
     3. Animations Module
     ========================================================================== */
  
  const Animations = {
    init() {
      this.initParallaxOrbs();
    },

    initParallaxOrbs() {
      document.addEventListener('mousemove', (e) => {
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;

        DOM.gradientOrbs.forEach((orb, index) => {
          const speed = (index + 1) * 20;
          orb.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
        });
      });
    }
  };

  /* ==========================================================================
     3b. Hero Dot-Matrix Disperse Portrait
     ========================================================================== */

  const PixelPortrait = {
    canvas: null,
    ctx: null,
    particles: null,
    mouse: { x: -9999, y: -9999, active: false },
    raf: null,
    size: 420,
    imageSrc: 'assets/img/hero-face-clean.png',
    time: 0,
    frameBuf: null,

    init() {
      this.canvas = document.getElementById('hero-pixel-canvas');
      if (!this.canvas) return;

      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.bindEvents();
      this.loadImage();
    },

    bindEvents() {
      const onMove = (clientX, clientY) => {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = (clientX - rect.left) * (this.canvas.width / rect.width);
        this.mouse.y = (clientY - rect.top) * (this.canvas.height / rect.height);
        this.mouse.active = true;
      };

      this.canvas.addEventListener('pointermove', (e) => onMove(e.clientX, e.clientY));
      this.canvas.addEventListener('pointerleave', () => {
        this.mouse.active = false;
        this.mouse.x = -9999;
        this.mouse.y = -9999;
      });
      this.canvas.addEventListener('pointerdown', (e) => onMove(e.clientX, e.clientY));
    },

    loadImage() {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => this.build(img);
      img.onerror = () => {
        const fallback = new Image();
        fallback.onload = () => this.build(fallback);
        fallback.src = 'assets/img/hero-face-source.jpg';
      };
      img.src = this.imageSrc;
    },

    build(img) {
      const size = this.size;
      this.canvas.width = size;
      this.canvas.height = size;
      this.frameBuf = this.ctx.createImageData(size, size);

      // Sample from clean face — cyan pixels alone form the portrait
      const gap = 3;
      const cols = Math.floor(size / gap);
      const rows = Math.floor(size / gap);

      const sample = document.createElement('canvas');
      sample.width = cols;
      sample.height = rows;
      const sctx = sample.getContext('2d', { willReadFrequently: true });

      const srcRatio = img.width / img.height;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;

      if (srcRatio > 1) {
        sw = img.height;
        sx = (img.width - sw) / 2;
      } else if (srcRatio < 1) {
        sh = img.width;
        sy = (img.height - sh) * 0.08;
      }

      sctx.fillStyle = '#071018';
      sctx.fillRect(0, 0, cols, rows);
      sctx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
      const data = sctx.getImageData(0, 0, cols, rows).data;

      const max = cols * rows;
      const homeX = new Float32Array(max);
      const homeY = new Float32Array(max);
      const x = new Float32Array(max);
      const y = new Float32Array(max);
      const vx = new Float32Array(max);
      const vy = new Float32Array(max);
      const pr = new Uint8Array(max);
      const pg = new Uint8Array(max);
      const pb = new Uint8Array(max);
      const dot = new Uint8Array(max);
      let n = 0;

      const offsetX = (size - cols * gap) / 2 + gap / 2;
      const offsetY = (size - rows * gap) / 2 + gap / 2;
      const cell = gap - 1;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = (row * cols + col) * 4;
          if (data[i + 3] < 40) continue;

          const sr = data[i];
          const sg = data[i + 1];
          const sb = data[i + 2];
          const luma = (0.299 * sr + 0.587 * sg + 0.114 * sb) / 255;

          // Drop near-black background
          if (luma < 0.06) continue;

          // Pure hologram pixel palette only (no skin / shirt colors)
          const t = Math.pow(Math.min(1, Math.max(0, luma)), 0.85);
          const r = (20 + t * 40) | 0;
          const g = (80 + t * 175) | 0;
          const b = (70 + t * 140) | 0;

          const hx = offsetX + col * gap;
          const hy = offsetY + row * gap;

          homeX[n] = hx;
          homeY[n] = hy;
          x[n] = hx;
          y[n] = hy;
          vx[n] = 0;
          vy[n] = 0;
          pr[n] = r;
          pg[n] = g;
          pb[n] = b;
          dot[n] = t > 0.55 ? cell : Math.max(2, cell - 1);
          n++;
        }
      }

      this.particles = { homeX, homeY, x, y, vx, vy, pr, pg, pb, dot, n };
      this.start();
    },

    start() {
      if (this.raf) cancelAnimationFrame(this.raf);
      const tick = (ts) => {
        this.time = ts * 0.001;
        this.update();
        this.draw();
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    },

    update() {
      const p = this.particles;
      if (!p) return;

      const mx = this.mouse.x;
      const my = this.mouse.y;
      const active = this.mouse.active;
      const radius = 70;
      const radiusSq = radius * radius;
      const force = 10;
      const ease = 0.14;
      const friction = 0.8;

      for (let i = 0; i < p.n; i++) {
        if (active) {
          const dx = p.x[i] - mx;
          const dy = p.y[i] - my;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq && distSq > 0.25) {
            const dist = Math.sqrt(distSq);
            const strength = (1 - dist / radius) * force;
            p.vx[i] += (dx / dist) * strength;
            p.vy[i] += (dy / dist) * strength;
          }
        }

        p.vx[i] += (p.homeX[i] - p.x[i]) * ease;
        p.vy[i] += (p.homeY[i] - p.y[i]) * ease;
        p.vx[i] *= friction;
        p.vy[i] *= friction;
        p.x[i] += p.vx[i];
        p.y[i] += p.vy[i];
      }
    },

    draw() {
      const p = this.particles;
      const buf = this.frameBuf;
      if (!p || !buf) return;

      const size = this.size;
      const data = buf.data;
      const bob = Math.sin(this.time * 1.4) * 2;

      const view = new Uint32Array(data.buffer);
      view.fill(0xff181007);

      for (let i = 0; i < p.n; i++) {
        const px = (p.x[i] + 0.5) | 0;
        const py = (p.y[i] + bob + 0.5) | 0;
        const d = p.dot[i];
        const r = p.pr[i];
        const g = p.pg[i];
        const b = p.pb[i];
        const color = (255 << 24) | (b << 16) | (g << 8) | r;

        for (let oy = 0; oy < d; oy++) {
          const yy = py + oy;
          if (yy < 0 || yy >= size) continue;
          const row = yy * size;
          for (let ox = 0; ox < d; ox++) {
            const xx = px + ox;
            if (xx < 0 || xx >= size) continue;
            view[row + xx] = color;
          }
        }
      }

      const scanY = ((this.time * 55) % (size + 30)) | 0;
      for (let y = scanY; y < scanY + 10 && y < size; y++) {
        if (y < 0) continue;
        const row = y * size;
        for (let x = 0; x < size; x++) {
          const idx = (row + x) << 2;
          data[idx] = data[idx] + 18 > 255 ? 255 : data[idx] + 18;
          data[idx + 1] = data[idx + 1] + 28 > 255 ? 255 : data[idx + 1] + 28;
          data[idx + 2] = data[idx + 2] + 22 > 255 ? 255 : data[idx + 2] + 22;
        }
      }

      this.ctx.putImageData(buf, 0, 0);
    }
  };

  /* ==========================================================================
     4. Utilities Module
     ========================================================================== */
  
  const Utilities = {
    init() {
      this.initSmoothScroll();
    },

    initSmoothScroll() {
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
          e.preventDefault();
          
          const targetId = this.getAttribute('href');
          const target = document.querySelector(targetId);
          
          if (target) {
            target.scrollIntoView({
              behavior: 'smooth'
            });
          }
        });
      });
    }
  };

  /* ==========================================================================
     Initialize App
     ========================================================================== */
  
  const App = {
    init() {
      document.addEventListener('DOMContentLoaded', () => {
        Navigation.init();
        ScrollEffects.init();
        Animations.init();
        PixelPortrait.init();
        Utilities.init();
      });
    }
  };

  // Start the application
  App.init();

})();

