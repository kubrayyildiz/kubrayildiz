/* Kübra Yıldız Aktaş — portfolio scripts (written from scratch, 2026) */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.remove('no-js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- typing line ---------- */
  // The text is read as plain text and written with textContent,
  // so characters such as "&" are shown exactly as written.
  var typer = document.querySelector('.typer');
  if (typer) {
    var chars = Array.from(typer.getAttribute('data-text') || '');
    if (reduceMotion) {
      typer.textContent = chars.join('');
    } else {
      var shown = 0;
      var deleting = false;
      var tick = function () {
        typer.textContent = chars.slice(0, shown).join('');
        var wait = deleting ? 40 : 85;
        if (!deleting && shown === chars.length) {
          deleting = true;
          wait = 2200;
        } else if (deleting && shown === 0) {
          deleting = false;
          wait = 600;
        } else {
          shown += deleting ? -1 : 1;
        }
        setTimeout(tick, wait);
      };
      setTimeout(tick, 500);
    }
  }

  /* ---------- top bar and mobile menu ---------- */
  var topbar = document.querySelector('.topbar');
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');

  var setMenu = function (open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  };
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
  }

  var onScroll = function () {
    topbar.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- highlight the section in view ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var markCurrent = function () {
    var line = window.scrollY + window.innerHeight * 0.35;
    var current = 0;
    sections.forEach(function (sec, i) {
      if (sec && sec.offsetTop <= line) current = i;
    });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections.length - 1;
    links.forEach(function (a, i) { a.classList.toggle('is-current', i === current); });
  };
  window.addEventListener('scroll', markCurrent, { passive: true });
  window.addEventListener('resize', markCurrent);
  markCurrent();

  /* ---------- reveal blocks and skill bars when they come into view ---------- */
  var toWatch = document.querySelectorAll('.head, .lede, .about-grid, .two-col > div, .card, .resume-main, .cert-grid, .ref-card, .contact-grid');
  var meters = document.querySelectorAll('.meters');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-shown');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    toWatch.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
    meters.forEach(function (el) { io.observe(el); });
  } else {
    meters.forEach(function (el) { el.classList.add('is-shown'); });
  }

  /* ---------- certificate filter ---------- */
  var chips = document.querySelectorAll('.chip');
  var certs = Array.prototype.slice.call(document.querySelectorAll('.cert'));
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var show = chip.getAttribute('data-show');
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', String(on));
      });
      certs.forEach(function (c) {
        c.hidden = !(show === 'all' || c.getAttribute('data-kind') === show);
      });
    });
  });

  /* ---------- certificate viewer ---------- */
  var viewer = document.getElementById('viewer');
  if (viewer) {
    var vImg = viewer.querySelector('img');
    var vCap = viewer.querySelector('figcaption');
    var list = [];
    var index = 0;
    var lastFocus = null;

    var show = function (i) {
      index = (i + list.length) % list.length;
      var link = list[index];
      vImg.src = link.getAttribute('href');
      vImg.alt = link.querySelector('img').alt;
      vCap.textContent = link.getAttribute('data-title') + '  (' + (index + 1) + ' / ' + list.length + ')';
    };
    var open = function (link) {
      list = certs.filter(function (c) { return !c.hidden; }).map(function (c) { return c.querySelector('.cert-link'); });
      lastFocus = link;
      show(list.indexOf(link));
      viewer.hidden = false;
      document.body.classList.add('no-scroll');
      viewer.querySelector('.viewer-close').focus();
    };
    var close = function () {
      viewer.hidden = true;
      vImg.removeAttribute('src');
      document.body.classList.remove('no-scroll');
      if (lastFocus) lastFocus.focus();
    };

    document.querySelectorAll('.cert-link').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        open(link);
      });
    });
    viewer.querySelector('.viewer-close').addEventListener('click', close);
    viewer.querySelector('.viewer-prev').addEventListener('click', function () { show(index - 1); });
    viewer.querySelector('.viewer-next').addEventListener('click', function () { show(index + 1); });
    viewer.addEventListener('click', function (e) {
      if (e.target === viewer) close();
    });
    document.addEventListener('keydown', function (e) {
      if (viewer.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === 'ArrowRight') show(index + 1);
    });

    // swipe left / right on phones
    var startX = null;
    viewer.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    viewer.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  /* ---------- reference request: prefill the contact form ---------- */
  var refBtn = document.getElementById('ref-request');
  var cform = document.getElementById('contact-form');
  if (refBtn && cform) {
    refBtn.addEventListener('click', function () {
      cform.elements.subject.value = 'Reference contact request';
      var msg = cform.elements.message;
      if (!msg.value) { msg.value = 'Company:\nRole:\nWhich references I would like to contact:\n'; }
      setTimeout(function () { cform.elements.name.focus({ preventScroll: true }); }, 400);
    });
  }

  /* ---------- contact form (Web3Forms, works on static hosting) ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = form.querySelector('.form-status');
    var button = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form-status';
      status.textContent = 'Sending…';
      button.disabled = true;
      fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form)
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (!data.success) throw new Error(data.message || 'The message could not be sent.');
          status.className = 'form-status ok';
          status.textContent = 'Your message has been sent. Thank you!';
          form.reset();
        })
        .catch(function (err) {
          status.className = 'form-status err';
          status.textContent = err.message || 'The message could not be sent.';
        })
        .then(function () { button.disabled = false; });
    });
  }

  /* ---------- footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
