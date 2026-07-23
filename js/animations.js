/* ==========================================================================
   POSTO CALIFÓRNIA 3836 — ANIMATIONS & MULTI-SECTION PARTICLE ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Intersection Observer for Scroll Reveal
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  revealElements.forEach(el => revealObserver.observe(el));

  // 2. Subtle 3D Card Hover Effect
  const tiltCards = document.querySelectorAll('.service-card, .fuel-card, .convenience-img-item');
  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
  });

  // 3. Multi-Section Particle System (Amarelo no Hero/Clube e Amarelo+Verde no Footer)
  const particleCanvases = document.querySelectorAll('.section-particles-canvas');
  
  particleCanvases.forEach(canvas => {
    const ctx = canvas.getContext('2d');
    const theme = canvas.getAttribute('data-particle-theme') || 'gold';
    let particles = [];
    const isMobile = window.innerWidth <= 768;
    const particleCount = isMobile ? 32 : 24;

    function resizeCanvas() {
      const parent = canvas.parentElement;
      canvas.width = parent ? parent.clientWidth : window.innerWidth;
      canvas.height = parent ? parent.clientHeight : window.innerHeight;
    }

    class Particle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + Math.random() * 40;
        this.size = Math.random() * 2.8 + 1;
        this.speedY = Math.random() * 1.0 + 0.3;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.opacity = Math.random() * 0.6 + 0.3;
        this.pulse = Math.random() * 0.05 + 0.01;

        if (theme === 'gold-green') {
          // 50% Amarelo Dourado (#FFB800), 50% Verde Esmeralda (#22C55E / #4ADE80)
          if (Math.random() > 0.5) {
            this.color = Math.random() > 0.3 ? '#FFB800' : '#FFD566';
            this.glowColor = '#FFB800';
          } else {
            this.color = Math.random() > 0.3 ? '#22C55E' : '#4ADE80';
            this.glowColor = '#22C55E';
          }
        } else {
          // Amarelo Dourado Padrão
          this.color = Math.random() > 0.25 ? '#FFB800' : '#FFD566';
          this.glowColor = '#FFB800';
        }
        this.glow = Math.random() * 12 + 4;
      }

      update() {
        this.y -= this.speedY;
        this.x += Math.sin(this.y * 0.01) * 0.4 + this.speedX;
        this.opacity += Math.sin(Date.now() * this.pulse) * 0.004;

        if (this.y < -20) {
          this.reset();
        }
      }

      draw() {
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.shadowBlur = this.glow;
        ctx.shadowColor = this.glowColor;
        ctx.fillStyle = this.color;
        ctx.globalAlpha = Math.max(0.1, Math.min(0.9, this.opacity));
        ctx.fill();
        ctx.restore();
      }
    }

    function initParticles() {
      resizeCanvas();
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        const p = new Particle();
        p.y = Math.random() * canvas.height;
        particles.push(p);
      }
    }

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      requestAnimationFrame(animateParticles);
    }

    window.addEventListener('resize', resizeCanvas);
    initParticles();
    animateParticles();
  });
});
