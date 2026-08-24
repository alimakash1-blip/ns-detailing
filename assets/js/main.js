/* ============================================================
   NS Detailing — интерактив лендинга
   ============================================================ */
(function () {
  'use strict';

  var PHONE = '77476077777';
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- прелоадер ---------- */
  window.addEventListener('load', function () {
    var l = $('#loader');
    if (l) setTimeout(function () { l.classList.add('is-done'); }, 350);
  });

  /* ---------- шапка: фон, прогресс, активный пункт ---------- */
  var hdr = $('#hdr'), prog = $('#prog');
  var navLinks = $$('.nav__l');
  var sections = navLinks
    .map(function (a) { return $(a.getAttribute('href')); })
    .filter(Boolean);

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    hdr.classList.toggle('is-stuck', y > 20);

    var h = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';

    var current = null;
    sections.forEach(function (sec) {
      if (sec.getBoundingClientRect().top <= 140) current = sec.id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
    });
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  onScroll();

  /* ---------- мобильное меню ---------- */
  var burger = $('#burger'), nav = $('#nav');
  function closeNav() {
    nav.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('.nav a').forEach(function (a) { a.addEventListener('click', closeNav); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

  /* ---------- появление блоков при скролле ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en, i) {
        if (!en.isIntersecting) return;
        var el = en.target;
        setTimeout(function () { el.classList.add('is-in'); }, Math.min(i * 70, 350));
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- счётчики в hero ---------- */
  var counters = $$('[data-count]');
  function runCounter(el) {
    var target = parseFloat(el.dataset.count);
    var dec = parseInt(el.dataset.dec || '0', 10);
    var suffix = el.dataset.suffix || '';
    var start = performance.now(), dur = 1500;
    function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        runCounter(en.target);
        cio.unobserve(en.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- фильтр услуг ---------- */
  var filters = $$('.filter');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.dataset.filter;
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      $$('.svc').forEach(function (card) {
        var show = cat === 'all' || card.dataset.cat === cat;
        card.classList.toggle('is-hidden', !show);
        if (show) {
          card.classList.remove('is-in');
          requestAnimationFrame(function () { card.classList.add('is-in'); });
        }
      });
    });
  });

  /* ---------- «до / после» ---------- */
  $$('.ba').forEach(function (ba) {
    var range  = $('.ba__range', ba);
    var before = $('.ba__img--before', ba);
    var handle = $('.ba__handle', ba);
    function apply() {
      before.style.width = range.value + '%';
      handle.style.left = range.value + '%';
    }
    range.addEventListener('input', apply);
    apply();
  });

  /* ---------- выбор услуги из карточек ---------- */
  var select = $('#fService');
  $$('[data-service]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (!select) return;
      var name = link.dataset.service;
      var match = Array.prototype.find.call(select.options, function (o) {
        return o.textContent === name;
      });
      if (match) select.value = match.value || match.textContent;
      else select.value = 'Не знаю — нужна консультация';
    });
  });

  /* ---------- маска телефона ---------- */
  var phoneInput = $('#fPhone');
  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      var d = phoneInput.value.replace(/\D/g, '');
      if (d[0] === '8') d = '7' + d.slice(1);
      if (d[0] !== '7') d = '7' + d;
      d = d.slice(0, 11);
      var out = '+7';
      if (d.length > 1) out += ' (' + d.slice(1, 4);
      if (d.length >= 4) out += ') ' + d.slice(4, 7);
      if (d.length >= 8) out += '-' + d.slice(7, 9);
      if (d.length >= 10) out += '-' + d.slice(9, 11);
      phoneInput.value = out;
      phoneInput.classList.remove('is-err');
    });
  }

  /* ---------- форма → WhatsApp ---------- */
  var form = $('#bookForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name  = $('#fName').value.trim();
      var phone = $('#fPhone').value.trim();
      var car   = $('#fCar').value.trim();
      var svc   = $('#fService').value;
      var msg   = $('#fMsg').value.trim();

      var bad = false;
      if (!name) { $('#fName').classList.add('is-err'); bad = true; }
      if (phone.replace(/\D/g, '').length < 11) { $('#fPhone').classList.add('is-err'); bad = true; }
      if (bad) {
        var firstErr = form.querySelector('.is-err');
        if (firstErr) firstErr.focus();
        return;
      }

      var text =
        'Здравствуйте! Хочу записаться в NS Detailing.\n' +
        'Имя: ' + name + '\n' +
        'Телефон: ' + phone + '\n' +
        (car ? 'Авто: ' + car + '\n' : '') +
        'Услуга: ' + svc +
        (msg ? '\nКомментарий: ' + msg : '');

      window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });

    $$('#bookForm input').forEach(function (i) {
      i.addEventListener('focus', function () { i.classList.remove('is-err'); });
    });
  }

  /* ---------- FAQ: открыт только один пункт ---------- */
  var faqItems = $$('.faq__i');
  faqItems.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      faqItems.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ---------- год в подвале ---------- */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
