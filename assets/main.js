/* 苏洛 Harvey — personal site interactions (vanilla JS, no dependencies) */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- 1. Header state on scroll ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2. Mobile menu ---------- */
  var navToggle = document.querySelector('.nav-toggle');
  var mobileMenu = document.getElementById('mobileMenu');
  function setMenu(open) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    mobileMenu.hidden = !open;
    header.classList.toggle('menu-open', open);
    document.body.classList.toggle('menu-open', open);
  }
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      setMenu(!expanded);
    });
    mobileMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    /* Tap the dimmed backdrop (the header's ::before pseudo-element below the bar) to close */
    document.addEventListener('click', function (e) {
      if (!header || !header.classList.contains('menu-open')) return;
      var rect = header.getBoundingClientRect();
      var onBar = e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (!onBar && !mobileMenu.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        navToggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setMenu(false);
    });
  }

  /* ---------- 3. Reveal on scroll (progressive enhancement) ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (revealEls.length && hasIO && !reduceMotion) {
    doc.classList.add('reveal-ready');
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 4. Scroll spy for desktop nav ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  var spySections = navLinks.map(function (link) {
    return document.querySelector(link.getAttribute('href'));
  }).filter(Boolean);
  if (spySections.length && hasIO) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    spySections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 5. Project filter ---------- */
  var grid = document.querySelector('.project-grid');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter]'));
  var status = document.querySelector('[data-filter-status]');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.project-card'));
  var labels = { all: '全部', sr: '视频超分', pano: '全景图', gen: '多模态生成' };

  function applyFilter(filter) {
    if (!grid) return;
    grid.setAttribute('data-filter', filter);
    var shown = 0;
    cards.forEach(function (card) {
      var match = filter === 'all' || card.getAttribute('data-cat') === filter;
      card.classList.toggle('is-hidden', !match);
      if (match) {
        shown++;
        if (!card.classList.contains('is-in')) card.classList.add('is-in');
      }
    });
    chips.forEach(function (chip) {
      var active = chip.getAttribute('data-filter') === filter;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (status) {
      status.textContent = filter === 'all'
        ? '显示 ' + shown + ' / ' + cards.length + ' 个项目'
        : '显示 ' + shown + ' / ' + cards.length + ' 个项目 · ' + labels[filter];
    }
  }
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      applyFilter(chip.getAttribute('data-filter'));
    });
  });

  /* Deep-link hash to a project should never be hidden by an earlier filter */
  function revealHashTarget() {
    var hash = window.location.hash;
    if (!hash || hash.length < 2 || !grid) return;
    var target = document.querySelector(hash);
    if (!target) return;
    var card = target.closest ? target.closest('.project-card') : null;
    if (card && card.classList.contains('is-hidden')) applyFilter('all');
  }
  window.addEventListener('hashchange', revealHashTarget);
  revealHashTarget();
})();
