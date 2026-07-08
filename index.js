/* Little Hands School — Premium JS */
document.addEventListener("DOMContentLoaded",()=>{


(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // -------- Sticky Navbar + Active Links --------
  const navbar = $('.navbar');
  const navLinks = $$('.nav-link');

  const sections = ['home', 'about', 'why', 'gallery', 'testimonials', 'faqs', 'contact']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const setActiveLink = () => {
    const y = window.scrollY;
    const mid = y + window.innerHeight * 0.33;

    let current = sections[0]?.id || 'home';
    for (const s of sections) {
      if (s.offsetTop <= mid) current = s.id;
    }

    navLinks.forEach(a => {
      const id = a.getAttribute('data-nav');
      a.classList.toggle('active', id === current);
    });
  };

  const onScrollNav = () => {
    const scrolled = window.scrollY > 18;
    navbar?.classList.toggle('nav-scrolled', scrolled);
    setActiveLink();

    // Reveal class for elements already measured by observer
  };

  window.addEventListener('scroll', onScrollNav, { passive: true });

  // -------- Mobile Menu --------
 // -------- Mobile Menu --------
const hamburger = $('.hamburger');
const mobileMenu = $('#mobileMenu');

const setExpanded = (expanded) => {
  if (!hamburger || !mobileMenu) return;

  hamburger.setAttribute(
    'aria-expanded',
    expanded ? 'true' : 'false'
  );

  mobileMenu.hidden = !expanded;

  document.body.classList.toggle(
    "menu-open",
    expanded
  );
};


// Hamburger click
hamburger?.addEventListener('click', (e) => {

  e.stopPropagation();

  const isOpen =
    hamburger.getAttribute('aria-expanded') === 'true';

  setExpanded(!isOpen);

});


// Click outside close
document.addEventListener('click',(e)=>{

  if(
    !mobileMenu.hidden &&
    !mobileMenu.contains(e.target) &&
    !hamburger.contains(e.target)
  ){
    setExpanded(false);
  }

});


// Close menu when clicking link
$$('#mobileMenu .mobile-link').forEach(a=>{
  a.addEventListener('click',()=>{
    setExpanded(false);
  });
});


// Escape close
document.addEventListener('keydown',(e)=>{
  if(e.key === "Escape"){
    setExpanded(false);
  }
});


// Mobile browser back button
window.addEventListener('popstate',()=>{

  if(!mobileMenu.hidden){
    setExpanded(false);
  }

});

  // -------- Smooth Scroll (enhanced) --------
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;

    const href = a.getAttribute('href');
    const id = href && href.length > 1 ? href.slice(1) : null;
    const target = id ? document.getElementById(id) : null;
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setExpanded(false);
  });

  // -------- Typing Effect --------
  const typingEl = document.querySelector('[data-typing]');
  if (typingEl) {
    const text = typingEl.textContent.trim();
    typingEl.textContent = '';
    typingEl.setAttribute('aria-label', text);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      typingEl.textContent = text;
    } else {
      let i = 0;
      const tick = () => {
        typingEl.textContent = text.slice(0, i++);
        if (i <= text.length) requestAnimationFrame(tick);
      };
      // Start with a slight delay
      setTimeout(tick, 220);
    }
  }

  // -------- Scroll Reveal --------
  const revealEls = $$('.reveal-up, .reveal-left, .reveal-right');
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-in');
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });

  revealEls.forEach(el => io.observe(el));

  // -------- Counters on Scroll --------
  const counterEls = $$('.stat-value[data-counter], .tile-value[data-counter]');

  const animateCounter = (el) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetRaw = el.getAttribute('data-counter');
    const target = Number(targetRaw);
    const start = Number(el.textContent) || 0;

    if (!Number.isFinite(target)) return;

    if (reduced) {
      el.textContent = targetRaw;
      return;
    }

    const duration = 1200;
    const startTime = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(start + (target - start) * eased);
      el.textContent = value + (targetRaw.includes('+') ? '+' : (targetRaw.includes('1500') && targetRaw.includes('+') ? '+' : ''));
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = targetRaw;
    };

    requestAnimationFrame(tick);
  };

  const counterIO = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterIO.unobserve(entry.target);
      }
    }
  }, { threshold: 0.25 });

  counterEls.forEach(el => counterIO.observe(el));

  // -------- FAQ Accordion (single open) --------
  const faqItems = $$('[data-faq]');
  faqItems.forEach(item => {
    const btn = $('.faq-q', item);
    btn?.addEventListener('click', () => {
      const isOpen = item.getAttribute('data-open') === 'true';

      // close all
      faqItems.forEach(i => i.setAttribute('data-open', 'false'));

      // toggle only selected
      item.setAttribute('data-open', isOpen ? 'false' : 'true');
      btn.setAttribute('aria-expanded', String(!isOpen));

      // Update other buttons aria-expanded
      faqItems.forEach(i => {
        const b = $('.faq-q', i);
        if (!b) return;
        const open = i.getAttribute('data-open') === 'true';
        b.setAttribute('aria-expanded', String(open));
        i.setAttribute('aria-hidden', open ? 'false' : 'true');
      });
    });
  });

  // -------- Testimonials Carousel --------
  const track = $('#carouselTrack');
  const slides = $$('[data-slide]', track);
  const dotsWrap = $('#carouselDots');
  const prevBtn = $('.carousel-btn.prev');
  const nextBtn = $('.carousel-btn.next');

  let currentSlide = 0;
  let timer = null;

  const buildDots = () => {
    if (!dotsWrap || slides.length === 0) return;
    dotsWrap.innerHTML = '';
    slides.forEach((_, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dot';
      b.setAttribute('aria-label', `Go to testimonial ${idx + 1}`);
      b.addEventListener('click', () => goTo(idx, true));
      dotsWrap.appendChild(b);
    });
  };

  const updateDots = () => {
    const dots = $$('.dot', dotsWrap);
    dots.forEach((d, idx) => d.classList.toggle('active', idx === currentSlide));
  };

  const goTo = (idx, userAction = false) => {
    if (!track || slides.length === 0) return;
    currentSlide = (idx + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    updateDots();

    if (userAction) restartAutoplay();
  };

  const next = () => goTo(currentSlide + 1, true);
  const prev = () => goTo(currentSlide - 1, true);

  prevBtn?.addEventListener('click', prev);
  nextBtn?.addEventListener('click', next);

  buildDots();
  updateDots();

  const restartAutoplay = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      currentSlide = (currentSlide + 1) % slides.length;
      track.style.transform = `translateX(-${currentSlide * 100}%)`;
      updateDots();
    }, 5200);
  };

  restartAutoplay();

  // Keyboard control for carousel when focused
  const carouselEl = $('.carousel');
  carouselEl?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });

  // -------- Gallery Filter + Lightbox --------
  const grid = $('#galleryGrid');
  const filterBtns = $$('.filter-btn');
  const lightbox = $('#lightbox');
  const lbImg = $('#lbImg');
  const lbCap = $('#lbCap');
  const lbClose = $('.lb-close');
  const lbPrev = $('.lb-prev');
  const lbNext = $('.lb-next');

  const gItems = $$('figure.g-item', grid);
  const allByIndex = gItems.map((fig) => fig.querySelector('img'));

  let lightboxIndex = 0;
  let visibleItems = gItems;

  const applyFilter = (cat) => {
    filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === cat));

    visibleItems = cat === 'all'
      ? gItems
      : gItems.filter(fig => fig.dataset.cat === cat);

    // CSS columns need actual display changes
    gItems.forEach(fig => {
      const show = cat === 'all' || fig.dataset.cat === cat;
      fig.style.display = show ? 'block' : 'none';
    });
  };

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
  });

  // Lightbox helpers
  const openLightboxByImage = (imgEl) => {
    if (!lightbox || !lbImg) return;

    const index = allByIndex.findIndex(x => x === imgEl);
    if (index < 0) return;

    lightboxIndex = index;
    const fig = gItems[lightboxIndex];

    lbImg.src = imgEl.currentSrc || imgEl.src;
    lbImg.alt = imgEl.alt || 'Gallery image';
    lbCap.textContent = (fig?.querySelector('.g-overlay span')?.textContent || '').trim();

    lightbox.hidden = false;
    // trigger animation via class
    lightbox.style.animation = 'none';
    lightbox.offsetHeight; // reflow
    lightbox.style.animation = 'pop .18s ease both';
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  gItems.forEach((fig) => {
    const img = fig.querySelector('img');
    fig.addEventListener('click', () => openLightboxByImage(img));
    fig.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightboxByImage(img);
      }
    });
  });

  lbClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (lightbox && !lightbox.hidden && e.key === 'Escape') closeLightbox();
  });

  const gotoLightbox = (delta) => {
    // next/prev within all items (premium feel)
    lightboxIndex = (lightboxIndex + delta + allByIndex.length) % allByIndex.length;
    const img = allByIndex[lightboxIndex];
    openLightboxByImage(img);
  };

  lbPrev?.addEventListener('click', () => gotoLightbox(-1));
  lbNext?.addEventListener('click', () => gotoLightbox(1));

  // -------- Form Validation --------
  const form = $('#leadForm');
  const note = $('#formNote');

  const setFieldError = (id, message) => {
    const wrap = $(`[data-err="${id}"]`);
    if (!wrap) return;
    wrap.textContent = message || '';
  };

  const clearErrors = () => {
    ['name', 'phone', 'email', 'subject', 'message'].forEach(k => setFieldError(k, ''));
    if (note) note.textContent = '';
  };

  const validateEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());
  const validatePhone = (v) => {
    const s = String(v).trim();
    // allow +, spaces, digits
    return /^\+?[0-9\s-]{10,}$/.test(s);
  };

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    if (!form) return;

    const data = new FormData(form);
    const name = String(data.get('name') || '');
    const phone = String(data.get('phone') || '');
    const email = String(data.get('email') || '');
    const subject = String(data.get('subject') || '');
    const message = String(data.get('message') || '');

    let ok = true;

    if (name.trim().length < 2) { setFieldError('name', 'Please enter your name.'); ok = false; }
    if (!validatePhone(phone)) { setFieldError('phone', 'Please enter a valid phone number.'); ok = false; }
    if (email && !validateEmail(email)) { setFieldError('email', 'Please enter a valid email address.'); ok = false; }
    if (!subject) { setFieldError('subject', 'Please select a subject.'); ok = false; }
    if (message.trim().length < 10) { setFieldError('message', 'Message should be at least 10 characters.'); ok = false; }

    if (!ok) {
      note && (note.textContent = 'Please fix the highlighted fields and try again.');
      return;
    }

    // Premium UX: show success without backend
    const display = `Thanks ${name.split(' ')[0]}! Your request is ready to send to our admissions team.`;
    note && (note.innerHTML = `<span style="font-weight:900">✅</span> ${display}`);

    // Optionally generate mailto/whatsapp payload
    // Fallback: open WhatsApp with prefilled text
    const msg = encodeURIComponent(
      `Admissions Request\n\nName: ${name}\nPhone: ${phone}\nEmail: ${email}\nSubject: ${subject}\nMessage: ${message}`
    );

    // Use WhatsApp floating number
    window.open(`https://wa.me/923353276275?text=${msg}`, '_blank', 'noopener,noreferrer');

    form.reset();
  });

  // Floating label behavior
  const fields = $$('input, select, textarea', form || document);
  fields.forEach(el => {
    const wrap = el.closest('.field');
    const toggle = () => {
      const filled = (el.value && el.value.trim().length > 0);
      wrap?.classList.toggle('is-filled', filled);
    };
    el.addEventListener('input', toggle);
    el.addEventListener('change', toggle);
    toggle();
    // focus state handled by CSS :focus + label
  });

  // -------- Back To Top + Button --------
  const backToTop = $('#backToTop');
  backToTop?.addEventListener('click', (e) => {
    // smooth-scroll handled by link click handler; keep default
  });

  // -------- Lazy load polish (native exists) --------
  // Ensure images use loading=lazy already

})();

});