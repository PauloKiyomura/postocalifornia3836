/* ==========================================================================
   POSTO CALIFÓRNIA 3836 — MAIN JAVASCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Navbar scroll behavior
  const navbar = document.getElementById('navbar');
  const backToTopBtn = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    if (window.scrollY > 400) {
      backToTopBtn.classList.add('active');
    } else {
      backToTopBtn.classList.remove('active');
    }
  });

  // Mobile menu toggle & click anywhere outside to close
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isExpanded = navMenu.classList.toggle('active');
      mobileToggle.classList.toggle('active', isExpanded);
      mobileToggle.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
    });

    // Close menu when clicking anywhere outside or anywhere on document
    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
        navMenu.classList.remove('active');
        mobileToggle.classList.remove('active');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Close menu when clicking nav links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        mobileToggle.classList.remove('active');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ScrollSpy for Active Links
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 100;
      const sectionId = current.getAttribute('id');
      const navLink = document.querySelector(`.nav-link[href*="${sectionId}"]`);

      if (navLink) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLink.classList.add('active');
        } else {
          navLink.classList.remove('active');
        }
      }
    });
  });

  // Back to top click
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // Form submission feedback & persistence (Clube Califórnia 3836)
  const clubForm = document.getElementById('clubForm');
  if (clubForm) {
    clubForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('clubName');
      const phoneInput = document.getElementById('clubPhone');

      if (nameInput.value && phoneInput.value) {
        const name = nameInput.value.trim();
        const phone = phoneInput.value.trim();
        const timestamp = new Date().toLocaleDateString('pt-BR') + ' às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

        // Save to Members List in localStorage
        try {
          const savedMembers = localStorage.getItem('california3836_registered_members');
          const membersList = savedMembers ? JSON.parse(savedMembers) : [];
          membersList.unshift({ name, phone, date: timestamp });
          localStorage.setItem('california3836_registered_members', JSON.stringify(membersList));
        } catch (err) {}

        showToast(`Obrigado, ${name}! Seu cadastro no Clube Califórnia 3836 foi realizado com sucesso.`);
        clubForm.reset();
      } else {
        showToast('Por favor, preencha todos os campos.', 'error');
      }
    });
  }

  // Price Modal / Inquiry Handler
  const fuelConsultBtns = document.querySelectorAll('.consult-fuel-btn');
  fuelConsultBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const message = "Olá! Gostaria de consultar os preços atualizados dos combustíveis no Posto Califórnia 3836 em Cosmorama-SP.";
      const whatsappUrl = `https://wa.me/5517999999999?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
    });
  });
});

// Toast notification helper
function showToast(message, type = 'success') {
  const existingToast = document.querySelector('.toast-notification');
  if (existingToast) existingToast.remove();

  const toast = document.createElement('div');
  toast.className = `toast-notification ${type}`;
  toast.style.cssText = `
    position: fixed;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%) translateY(100px);
    background: ${type === 'success' ? '#161C2A' : '#7F1D1D'};
    color: #FFFFFF;
    border: 1px solid ${type === 'success' ? '#FFB800' : '#EF4444'};
    padding: 1rem 2rem;
    border-radius: 9999px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    z-index: 3000;
    font-weight: 600;
    font-size: 0.9375rem;
    transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  `;
  toast.innerText = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.transform = 'translateX(-50%) translateY(0)';
  }, 50);

  setTimeout(() => {
    toast.style.transform = 'translateX(-50%) translateY(100px)';
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}
