/* ============================================
   WESTWOOD PLUMBING — Script
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ===== IMAGE FALLBACK =====
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      img.style.display = 'none';
    });
  });

  // ===== SWIPER SLIDER =====
  const servicesSwiper = new Swiper('.services-swiper', {
    slidesPerView: 1,
    spaceBetween: 0,
    loop: true,
    speed: 600,
    autoHeight: true,
    pagination: {
      el: '.services-pagination',
      clickable: true,
    },
    navigation: {
      prevEl: '.slider-prev',
      nextEl: '.slider-next',
    },
    autoplay: {
      delay: 5000,
      disableOnInteraction: false,
    },
  });


  // ===== COUNTER ANIMATION =====
  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const isDecimal = el.dataset.decimal === 'true';
    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;

      if (isDecimal) {
        el.textContent = current.toFixed(1);
      } else {
        el.textContent = Math.floor(current).toLocaleString();
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        if (isDecimal) {
          el.textContent = target.toFixed(1);
        } else {
          el.textContent = target.toLocaleString();
        }
      }
    }

    requestAnimationFrame(update);
  }

  // Observe stat counters
  const counterEls = document.querySelectorAll('.stat-card__number[data-target]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counterEls.forEach(el => counterObserver.observe(el));


  // ===== SCROLL REVEAL =====
  const revealElements = document.querySelectorAll(
    '.value-card, .testimonial-card, .stat-card, .service-card, .section-header, .hero__badge, .hero__title, .hero__subtitle, .hero__actions, .hero__image, .cta__inner'
  );

  revealElements.forEach(el => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings
        const parent = entry.target.parentElement;
        const siblings = parent ? Array.from(parent.querySelectorAll('.reveal')) : [];
        const index = siblings.indexOf(entry.target);
        const delay = index >= 0 ? index * 80 : 0;

        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);

        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealElements.forEach(el => revealObserver.observe(el));


  // ===== NAVBAR SCROLL EFFECT =====
  const navbar = document.querySelector('.navbar-main');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;

    if (currentScroll > 60) {
      navbar.style.boxShadow = 'var(--shadow-md)';
    } else {
      navbar.style.boxShadow = 'none';
    }

    lastScroll = currentScroll;
  }, { passive: true });


  // ===== SMOOTH ANCHOR LINKS =====
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 100;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  // ===== MOBILE MENU TOGGLE =====
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const navMenu = document.querySelector('.navbar_menu');
  const navCta = document.querySelector('.navbar_cta');

  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const isOpen = navMenu.style.display === 'flex';
      navMenu.style.display = isOpen ? 'none' : 'flex';
      navMenu.style.flexDirection = 'column';
      navMenu.style.position = 'absolute';
      navMenu.style.top = '72px';
      navMenu.style.left = '0';
      navMenu.style.right = '0';
      navMenu.style.background = 'white';
      navMenu.style.padding = isOpen ? '0' : '1.5rem';
      navMenu.style.borderBottom = isOpen ? 'none' : '1px solid var(--color-border)';
      navMenu.style.gap = '1rem';
      navMenu.style.boxShadow = isOpen ? 'none' : 'var(--shadow-md)';
    });
  }


  // ===== N8N LEAD FORM SUBMISSION =====
  // -------------------------------------------------------
  //  HOW TO SET UP:
  //  1. In n8n, swap the Form Trigger for a Webhook node (POST)
  //     OR keep the Form Trigger and use its webhook URL
  //  2. Copy the Production Webhook URL
  //  3. Paste it below replacing YOUR_N8N_WEBHOOK_URL
  //  4. Activate the workflow in n8n
  // -------------------------------------------------------
  const N8N_WEBHOOK_URL = 'http://localhost:5678/webhook-test/plumbing-lead';

  const submitBtn = document.getElementById('submit-lead');
  if (submitBtn) {
    submitBtn.addEventListener('click', async () => {
      // Gather form data — field names match n8n workflow
      const Name = document.getElementById('name').value.trim();
      const Email = document.getElementById('email').value.trim();
      const Company = document.getElementById('company').value.trim();
      const Service = document.getElementById('service').value;
      const Message = document.getElementById('message').value.trim();

      // Basic validation
      if (!Name || !Email || !Service || !Message) {
        alert('Please fill in all required fields.');
        return;
      }

      const payload = {
        Name,
        Email,
        Company,
        Service,
        Message,
        submittedAt: new Date().toISOString(),
        source: window.location.href,
      };

      // Show loading state
      submitBtn.classList.add('btn--loading');
      submitBtn.textContent = 'Submitting...';

      try {
        await fetch(N8N_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        // Log to console for testing
        console.log('Lead submitted:', payload);

        // Show success
        document.getElementById('lead-form-fields').style.display = 'none';
        document.getElementById('form-success').style.display = 'block';

      } catch (err) {
        console.error('Form submission error:', err);
        alert('Something went wrong. Please call us directly or try again.');
        submitBtn.classList.remove('btn--loading');
        submitBtn.textContent = 'Submit Request';
      }
    });
  }

});
