(() => {
  'use strict';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Body loaded (drives hero entrance) ----------
  requestAnimationFrame(() => {
    document.body.classList.add('is-loaded');
  });

  // ---------- Header on scroll + Scroll progress (rAF-throttled, cached layout) ----------
  const header = $('#site-header');
  const progressFill = $('.scroll-progress-fill');

  // Cache scrollMax — só recalcula em resize ou mutações grandes
  let scrollMax = 1;
  let isScrolled = false;
  let rafScheduled = false;

  const recalcScrollMax = () => {
    scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  };
  recalcScrollMax();

  const updateScrollState = () => {
    rafScheduled = false;
    const y = window.scrollY;

    // Toggle de classe só quando o estado muda — evita style invalidation a cada scroll
    const shouldBeScrolled = y > 8;
    if (shouldBeScrolled !== isScrolled) {
      header.classList.toggle('is-scrolled', shouldBeScrolled);
      isScrolled = shouldBeScrolled;
    }

    // Progress fill — só escrita, sem leitura de layout
    const ratio = Math.min(1, Math.max(0, y / scrollMax));
    progressFill.style.transform = `scaleX(${ratio})`;
  };

  const onScroll = () => {
    if (rafScheduled) return;
    rafScheduled = true;
    requestAnimationFrame(updateScrollState);
  };

  updateScrollState();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { recalcScrollMax(); onScroll(); }, { passive: true });

  // ---------- Mobile nav ----------
  const toggle = $('#nav-toggle');
  const mobileNav = $('#mobile-nav');
  const closeMobileNav = () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    mobileNav.hidden = true;
  };
  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      closeMobileNav();
    } else {
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Fechar menu');
      mobileNav.hidden = false;
    }
  });
  $$('a', mobileNav).forEach(link => link.addEventListener('click', closeMobileNav));

  // ---------- Reveal on scroll (with rootMargin so stagger triggers per-list) ----------
  const reveals = $$('.section-header, .entry, .timeline, .timeline-step, .pull-quote, .sobre-pull, .sobre-text, .briefing-form, .metric-row, .cta-mid-text, .cta-mid-action, .faq-item');
  reveals.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
  reveals.forEach(el => io.observe(el));

  // ---------- Magnetic primary CTAs ----------
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (isFinePointer && !prefersReducedMotion) {
    const magnets = $$('.btn-primary');
    magnets.forEach(btn => {
      const strength = 0.18;
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // ---------- Smooth anchor scroll with offset ----------
  if (!prefersReducedMotion) {
    const HEADER_OFFSET = 80;
    $$('a[href^="#"]').forEach(link => {
      const href = link.getAttribute('href');
      if (href === '#' || href.length < 2) return;
      link.addEventListener('click', (e) => {
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  // ---------- Briefing form (opcional — só ativa se existir) ----------
  const WHATSAPP = '5532984261449';
  const form = $('#briefing-form');
  const status = $('#form-status');

  if (!form) return;

  const setStatus = (msg, type) => {
    status.textContent = msg;
    status.classList.remove('is-success', 'is-error');
    if (type) status.classList.add(`is-${type}`);
  };

  const validate = (fd) => {
    const errors = [];
    if (!fd.get('nome')?.trim()) errors.push({ field: 'f-nome', msg: 'Informe seu nome.' });
    if (!fd.get('contato')?.trim()) errors.push({ field: 'f-contato', msg: 'Informe um contato.' });
    if (!fd.get('projeto')) errors.push({ field: 'f-projeto', msg: 'Selecione o tipo de projeto.' });
    return errors;
  };

  const clearInvalid = () => $$('[aria-invalid="true"]', form).forEach(el => el.removeAttribute('aria-invalid'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearInvalid();
    const fd = new FormData(form);
    const errors = validate(fd);

    if (errors.length) {
      errors.forEach(err => $('#' + err.field)?.setAttribute('aria-invalid', 'true'));
      setStatus(errors[0].msg, 'error');
      $('#' + errors[0].field)?.focus();
      return;
    }

    const nome = fd.get('nome').trim();
    const contato = fd.get('contato').trim();
    const projeto = fd.get('projeto');
    const contexto = (fd.get('contexto') || '').trim();

    const msg = [
      `Oi Thiago! Sou ${nome}.`,
      `Contato: ${contato}`,
      `Preciso de: ${projeto}`,
      contexto ? `Contexto: ${contexto}` : null,
    ].filter(Boolean).join('\n');

    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    setStatus('Abrindo seu WhatsApp…', 'success');
    window.open(url, '_blank', 'noopener');

    setTimeout(() => {
      form.reset();
      setStatus('Briefing enviado. Te respondo em até 24h.', 'success');
    }, 600);
  });
})();
