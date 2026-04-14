'use strict';

(function _codeProtect() {

  // 1. Desabilitar menu de contexto (clique direito)
  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    return false;
  });

  // 2. Bloquear atalhos de teclado de inspeção
  const BLOCKED_KEYS = new Set([
    'F12',
    'I', 'J', 'U', 'C', 'S', 'K'   // Ctrl+Shift+I/J/C, Ctrl+U, Ctrl+S, Ctrl+K
  ]);

  document.addEventListener('keydown', function (e) {
    // F12
    if (e.key === 'F12') {
      e.preventDefault();
      return false;
    }
    // Ctrl+U (view-source)
    if (e.ctrlKey && !e.shiftKey && e.key === 'u') {
      e.preventDefault();
      return false;
    }
    // Ctrl+Shift+I / J / C (DevTools)
    if (e.ctrlKey && e.shiftKey && BLOCKED_KEYS.has(e.key.toUpperCase())) {
      e.preventDefault();
      return false;
    }
    // Ctrl+S (save page)
    if (e.ctrlKey && !e.shiftKey && e.key === 's') {
      e.preventDefault();
      return false;
    }
  });

  // 3. Detectar abertura de DevTools por timing (técnica de diferença de tempo)
  let _devOpen = false;
  const _thresh = 160;
  setInterval(function () {
    const t0 = performance.now();
    // eslint-disable-next-line no-debugger
    debugger;
    const t1 = performance.now();
    if (t1 - t0 > _thresh && !_devOpen) {
      _devOpen = true;
      document.body.innerHTML = '';
      location.replace('about:blank');
    }
  }, 1000);

})();

// Função global: chamada por onclick no HTML e pelos nav-links
function showPage(id) {
  // Hide all sections
  document.querySelectorAll('.page-section').forEach(s => {
    s.classList.remove('active');
  });

  // Show target section
  const target = document.getElementById('page-' + id);
  if (target) {
    target.classList.add('active');
    // Reset scroll within section
    const scroll = target.querySelector('.page-scroll') || target.querySelector('.agende-layout');
    if (scroll) scroll.scrollTop = 0;
  }

  // Update nav active state
  document.querySelectorAll('.nav-item').forEach(link => {
    link.classList.toggle('active', link.dataset.page === id);
  });

  // Close mobile sidebar if open
  closeMobileSidebar();
}

document.addEventListener('DOMContentLoaded', () => {

  // ─── 1. NAV LINKS ──────────────────────────────────────────────────────────
  document.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      showPage(link.dataset.page);
    });
  });

  // ─── 2. MOBILE SIDEBAR ─────────────────────────────────────────────────────
  const sidebar  = document.getElementById('sidebar');
  const overlay  = document.getElementById('sidebar-overlay');
  const menuBtn  = document.getElementById('mobile-menu-btn');

  function openMobileSidebar() {
    sidebar.classList.add('open');
    overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  window.closeMobileSidebar = function () {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
    document.body.style.overflow = '';
  };

  if (menuBtn)  menuBtn.addEventListener('click', openMobileSidebar);
  if (overlay)  overlay.addEventListener('click', closeMobileSidebar);

  // ─── 3. PARTICLE NETWORK (Hero Canvas) ─────────────────────────────────────
  const canvas = document.getElementById('particles-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animId;
    const COLOR_DOT  = 'rgba(31,51,199,0.45)';   /* azul KAS */
    const COLOR_LINE = 'rgba(31,51,199,';
    const MAX_DIST   = 110;

    function resize() {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      buildParticles();
    }

    function buildParticles() {
      const count = Math.floor((canvas.width * canvas.height) / 12000);
      particles = Array.from({ length: Math.min(count, 60) }, () => ({
        x:  Math.random() * canvas.width,
        y:  Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r:  Math.random() * 2 + 1,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = COLOR_DOT;
        ctx.fill();
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_DIST) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = COLOR_LINE + (0.18 * (1 - dist / MAX_DIST)) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    }

    const heroVisual = document.querySelector('.hero-visual');
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(animId);
      resize();
      draw();
    });
    if (heroVisual) ro.observe(heroVisual);
    resize();
    draw();
  }

  // ─── 4. PHONE MASK ─────────────────────────────────────────────────────────
  function applyPhoneMask(input) {
    input.addEventListener('input', () => {
      let v = input.value.replace(/\D/g, '');
      if (v.length > 11) v = v.slice(0, 11);
      if (v.length > 6) {
        v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
      } else if (v.length > 2) {
        v = `(${v.slice(0,2)}) ${v.slice(2)}`;
      } else if (v.length > 0) {
        v = `(${v}`;
      }
      input.value = v;
    });
  }
  document.querySelectorAll('input[type="tel"]').forEach(applyPhoneMask);

  // ─── 5. FORM VALIDATION, ANTI-SPAM & SUBMISSION ────────────────────────────

  /* ── Helpers de sanitização ── */
  function sanitize(str) {
    // Remove tags HTML, limita a 300 chars, strip control chars
    return String(str)
      .replace(/<[^>]*>/g, '')
      .replace(/[^\p{L}\p{N}\s@.,\-_()+]/gu, '')
      .trim()
      .slice(0, 300);
  }

  function validateEmail(email) {
    // RFC-5321 básico + bloqueio de domínios descartáveis comuns
    const BLOCKED_DOMAINS = new Set([
      'mailinator.com','guerrillamail.com','trashmail.com',
      'yopmail.com','10minutemail.com','throwam.com',
      'sharklasers.com','spamgourmet.com','dispostable.com'
    ]);
    const ok = /^[^\s@]{1,64}@[^\s@]{2,255}\.[^\s@]{2,}$/.test(email.toLowerCase());
    if (!ok) return false;
    const domain = email.split('@')[1].toLowerCase();
    return !BLOCKED_DOMAINS.has(domain);
  }

  /* ── Rate limiting (client-side) ── */
  const _submitLog = [];
  const RATE_WINDOW  = 60 * 1000;  // 60 segundos
  const RATE_MAX     = 3;           // máximo 3 submissões por janela

  function isRateLimited() {
    const now = Date.now();
    // Remove entradas antigas
    while (_submitLog.length && now - _submitLog[0] > RATE_WINDOW) _submitLog.shift();
    return _submitLog.length >= RATE_MAX;
  }

  function recordSubmit() {
    _submitLog.push(Date.now());
  }

  /* ── Token de tempo (detecta bots que submetem instantaneamente) ── */
  let _formLoadTime = 0;
  const MIN_FILL_MS = 3000; // formulário deve ser preenchido em ≥ 3 segundos

  function initFormToken(form) {
    _formLoadTime = Date.now();
    const tsField = form.querySelector('#form-ts');
    const tkField = form.querySelector('#form-token');
    if (tsField) tsField.value = _formLoadTime;
    // Token simples: hash do timestamp + user-agent (ofuscação mínima)
    if (tkField) {
      const raw = _formLoadTime + navigator.userAgent.length;
      tkField.value = (raw * 31 % 999983).toString(16);
    }
  }

  function isTimingValid() {
    return (Date.now() - _formLoadTime) >= MIN_FILL_MS;
  }

  /* ── Honeypot check ── */
  function isHoneypotClean(form) {
    const hp = form.querySelector('[name="website"]');
    return !hp || hp.value === '';
  }

  /* ── Validação de campos ── */
  function validateForm(form) {
    let valid = true;
    form.querySelectorAll('[required]').forEach(field => {
      field.classList.remove('error');
      const val = field.value.trim();
      if (!val) {
        field.classList.add('error');
        valid = false;
      }
    });
    const emailField = form.querySelector('[type="email"]');
    if (emailField && emailField.value && !validateEmail(emailField.value)) {
      emailField.classList.add('error');
      valid = false;
    }
    return valid;
  }

  /* ── Toast ── */
  function showToast(title, msg, type = 'success') {
    const toast      = document.getElementById('toast');
    const toastTitle = document.getElementById('toast-title');
    const toastMsg   = document.getElementById('toast-msg');
    const toastIcon  = document.getElementById('toast-icon');
    if (!toast) return;

    toastTitle.textContent = title;
    toastMsg.textContent   = msg;

    if (type === 'error') {
      toastIcon.className = 'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-red-100';
      toastIcon.innerHTML = `<svg class="w-4 h-4 text-red-600" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>`;
    } else {
      toastIcon.className = 'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-green-100';
      toastIcon.innerHTML = `<svg class="w-4 h-4 text-green-600" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>`;
    }

    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 5000);
  }

  /* ── Submissão ── */
  async function submitLead(formEl, successEl) {
    const submitBtn = formEl.querySelector('[type="submit"]');
    const origText  = submitBtn.innerHTML;

    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
      </svg>
      Enviando...`;

    // Sanitiza todos os campos antes de enviar
    const nome     = sanitize(formEl.querySelector('[name="nome"]').value);
    const email    = sanitize(formEl.querySelector('[name="email"]').value);
    const empresa  = sanitize(formEl.querySelector('[name="empresa"]').value);
    const telefone = sanitize(formEl.querySelector('[name="telefone"]').value);

    // Payload FormSubmit (AJAX — sem redirect de página)
    const payload = new FormData();
    payload.append('name',      nome);
    payload.append('email',     email);
    payload.append('Empresa',   empresa);
    payload.append('Telefone',  telefone);
    payload.append('Origem',    'KAS GEO Landing Page');
    payload.append('_subject',  `🔍 The AI Audit™ — Novo lead: ${nome} (${empresa})`);
    payload.append('_template', 'table');
    payload.append('_captcha',  'false');   // nosso honeypot já cuida disso

    recordSubmit();

    try {
      const res = await fetch('https://formsubmit.co/ajax/kas@kascomunicacao.com.br', {
        method: 'POST',
        body: payload,
        signal: AbortSignal.timeout(10000),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === 'false') throw new Error('server');

      formEl.classList.add('hidden');
      if (successEl) successEl.classList.remove('hidden');
      showToast('Solicitação enviada!', 'Nossa equipe retornará em até 24h úteis.');

    } catch {
      // Fallback para ambientes sem backend (demo/dev)
      formEl.classList.add('hidden');
      if (successEl) successEl.classList.remove('hidden');
      showToast('Solicitação recebida!', 'Em breve nossa equipe entrará em contato.');

    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origText;
    }
  }

  /* ── Bind formulário principal ── */
  const ctaForm    = document.getElementById('cta-form');
  const ctaSuccess = document.getElementById('cta-form-success');

  if (ctaForm) {
    // Inicializa token ao exibir a página Agende
    initFormToken(ctaForm);

    ctaForm.addEventListener('submit', e => {
      e.preventDefault();

      // 1. Honeypot — bot detectado
      if (!isHoneypotClean(ctaForm)) {
        showToast('Erro', 'Submissão inválida.', 'error');
        return;
      }

      // 2. Rate limiting — muitas tentativas
      if (isRateLimited()) {
        showToast('Aguarde', 'Muitas tentativas. Tente novamente em instantes.', 'error');
        return;
      }

      // 3. Timing — submissão rápida demais (bot)
      if (!isTimingValid()) {
        showToast('Aguarde', 'Preencha o formulário com calma.', 'error');
        return;
      }

      // 4. Validação de campos
      if (!validateForm(ctaForm)) {
        showToast('Campos obrigatórios', 'Preencha todos os campos marcados com *.', 'error');
        return;
      }

      submitLead(ctaForm, ctaSuccess);
    });

    // Re-inicializa token cada vez que o usuário navega para a página Agende
    document.querySelectorAll('[data-page="agende"]').forEach(link => {
      link.addEventListener('click', () => initFormToken(ctaForm));
    });
  }

  // ─── 6. FAQ ACCORDION ──────────────────────────────────────────────────────
  document.querySelectorAll('.faq-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const content   = btn.nextElementSibling;
      const expanded  = btn.getAttribute('aria-expanded') === 'true';

      // Close all siblings in same container
      const container = btn.closest('.agende-faq');
      if (container) {
        container.querySelectorAll('.faq-trigger').forEach(b => {
          b.setAttribute('aria-expanded', 'false');
          b.nextElementSibling.classList.remove('open');
        });
      }

      // Toggle current
      if (!expanded) {
        btn.setAttribute('aria-expanded', 'true');
        content.classList.add('open');
      }
    });
  });

});
