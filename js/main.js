/* ==========================================================================
   Ibrahim Herisha — portfolio behaviour
   No dependencies. The page works with JavaScript disabled; motion only
   switches on when the visitor has not asked for reduced motion.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var motion = !mqReduce.matches;
  var raf = 0;

  function onFrame(fn) {
    if (raf) return;
    raf = window.requestAnimationFrame(function () {
      raf = 0;
      fn();
    });
  }

  /* ------------------------------------------------------------- theme --- */
  var THEME_KEY = 'theme';
  var themeToggle = document.getElementById('theme-toggle');

  function storedTheme() {
    try {
      var value = localStorage.getItem(THEME_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (e) {
      return null;
    }
  }

  function systemTheme() {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function activeTheme() {
    return root.getAttribute('data-theme') || systemTheme();
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    }
    if (themeToggle) {
      var next = theme === 'light' ? 'dark' : 'light';
      themeToggle.setAttribute('aria-label', 'Switch to ' + next + ' theme');
      themeToggle.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
      themeToggle.setAttribute('title', 'Switch to ' + next + ' theme');
    }
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      m.removeAttribute('media');
      m.setAttribute('content', theme === 'light' ? '#f7f4ef' : '#08080a');
    });
  }

  /* ------------------------------------------------ theme sweep ------- */
  /* A full-screen curtain of code glyphs rises from the bottom, holds while
     the theme swaps underneath it, then clears upward. ~1.66s total, slow
     enough to read: 780ms rise, 200ms hold, 680ms clear. pointer-events is
     none throughout, and reduced motion swaps the theme instantly.

     The panel keeps the colour of the theme being left for the whole sweep
     (data-from), so the theme swap happens behind an opaque panel of one
     colour and the page never flashes a second colour mid-animation. */
  var wipe = document.getElementById('theme-wipe');
  var wipePanel = document.getElementById('wipe-panel');
  var wipeGlyphs = document.getElementById('wipe-glyphs');
  var GLYPHS = [
    '{ }', '< />', '</>', '=>', 'const', 'let', 'fn()', '[ ]', '( )', '&&', '===',
    '/* */', ';', '::', '0x1', '#', '.tsx', '{...}', 'async', 'return', '<div>',
    'px', 'rgba', '||', '?.', '++', 'type', 'import', 'export', 'map()', 'useState'
  ];
  var wipeBuilt = false;
  var wiping = false;

  function buildWipe() {
    if (wipeBuilt || !wipeGlyphs) return;
    wipeBuilt = true;
    var cols = window.matchMedia('(max-width: 640px)').matches ? 7 : 12;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < cols; i++) {
      var col = document.createElement('div');
      col.className = 'wipe-col';
      for (var j = 0; j < 9; j++) {
        var s = document.createElement('span');
        s.textContent = GLYPHS[(i * 7 + j * 3) % GLYPHS.length];
        col.appendChild(s);
      }
      frag.appendChild(col);
    }
    wipeGlyphs.textContent = '';
    wipeGlyphs.appendChild(frag);
  }

  function clearWipeAnimations(cols) {
    if (wipePanel && wipePanel.getAnimations) {
      wipePanel.getAnimations().forEach(function (a) { a.cancel(); });
    }
    cols.forEach(function (col) {
      col.style.opacity = '';
      if (col.getAnimations) col.getAnimations().forEach(function (a) { a.cancel(); });
    });
    wipe.classList.remove('is-on');
    wiping = false;
  }

  function sweepTo(next) {
    if (!wipe || !wipePanel || !wipePanel.animate || !motion || mqReduce.matches) {
      applyTheme(next, true);
      return;
    }
    if (wiping) {
      applyTheme(next, true);
      return;
    }

    wiping = true;
    buildWipe();
    /* The panel takes the colour of the theme we are leaving, and keeps it
       for the entire animation. Set before the panel is made visible. */
    wipe.setAttribute('data-from', activeTheme() === 'light' ? 'light' : 'dark');
    var cols = wipeGlyphs ? Array.prototype.slice.call(wipeGlyphs.children) : [];
    wipe.classList.add('is-on');

    var RISE = 780;
    var HOLD = 200;
    var CLEAR = 680;

    var rise = wipePanel.animate(
      [{ transform: 'translate3d(0,102%,0)' }, { transform: 'translate3d(0,0,0)' }],
      { duration: RISE, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }
    );

    cols.forEach(function (col, i) {
      col.animate(
        [{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 560, delay: 90 + i * 26, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }
      );
    });

    var clear = function () {
      applyTheme(next, true);
      window.setTimeout(function () {
        wipePanel.animate(
          [{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,-102%,0)' }],
          { duration: CLEAR, easing: 'cubic-bezier(.55,0,.25,1)', fill: 'forwards' }
        );
        cols.forEach(function (col, i) {
          col.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: i * 12, fill: 'forwards' });
        });
        window.setTimeout(function () { clearWipeAnimations(cols); }, CLEAR + 60);
      }, HOLD);
    };

    if (rise.finished && rise.finished.then) {
      rise.finished.then(clear, clear);
    } else {
      window.setTimeout(clear, RISE + 20);
    }
  }

  if (themeToggle) {
    applyTheme(activeTheme(), false);
    themeToggle.addEventListener('click', function () {
      sweepTo(activeTheme() === 'light' ? 'dark' : 'light');
    });
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', function () {
      if (!storedTheme()) applyTheme(systemTheme(), false);
    });
  }

  /* ------------------------------------------------- hero typing loop --- */
  /* The role line types itself out, holds, deletes and types again. The line
     keeps its height so nothing below it moves, it pauses when scrolled away,
     and reduced motion gets the finished text with no caret. */
  var typeEl = document.getElementById('hero-type');
  var typeTimer = 0;
  var typeVisible = true;

  function stopTyping() {
    if (typeTimer) {
      window.clearTimeout(typeTimer);
      typeTimer = 0;
    }
  }

  function initTyping() {
    if (!typeEl) return;
    var text = typeEl.getAttribute('data-text') || typeEl.textContent;

    if (!motion || mqReduce.matches) {
      stopTyping();
      root.classList.remove('is-typing');
      typeEl.textContent = text;
      return;
    }

    stopTyping();
    root.classList.add('is-typing');
    typeEl.textContent = '';

    var TYPE_MS = 85;
    var DELETE_MS = 42;
    var HOLD_MS = 1900;
    var GAP_MS = 620;
    var count = 0;
    var phase = 'type';

    function step() {
      if (!typeVisible) {
        typeTimer = window.setTimeout(step, 600);
        return;
      }

      if (phase === 'type') {
        count += 1;
        typeEl.textContent = text.slice(0, count);
        if (count >= text.length) {
          phase = 'hold';
          typeTimer = window.setTimeout(step, HOLD_MS);
        } else {
          typeTimer = window.setTimeout(step, TYPE_MS);
        }
        return;
      }

      if (phase === 'hold') {
        phase = 'delete';
        typeTimer = window.setTimeout(step, DELETE_MS);
        return;
      }

      count -= 1;
      typeEl.textContent = text.slice(0, Math.max(count, 0));
      if (count <= 0) {
        phase = 'type';
        typeTimer = window.setTimeout(step, GAP_MS);
      } else {
        typeTimer = window.setTimeout(step, DELETE_MS);
      }
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { typeVisible = entry.isIntersecting; });
      }, { threshold: 0 }).observe(typeEl);
    }

    typeTimer = window.setTimeout(step, 850);
  }

  /* ------------------------------------------------------------ loader --- */
  /* The intro overlay lifts as soon as the webfonts are ready (or after a
     short cap), so the entrance animation plays against the real type and
     the page is never held back by slow network. */
  var loader = document.getElementById('loader');
  var introStarted = false;
  var loaderDone = false;

  function liftLoader() {
    if (loaderDone) return;
    loaderDone = true;
    startIntro();
    if (loader) {
      loader.classList.add('is-done');
      window.setTimeout(function () {
        if (loader.parentNode) loader.parentNode.removeChild(loader);
      }, 1400);
    }
  }

  function startIntro() {
    if (introStarted) return;
    introStarted = true;
    root.classList.add('is-loaded');
    initTyping();
    window.setTimeout(liftLoader, 420);
  }

  if (loader && motion) {
    loader.classList.add('is-run');
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startIntro);
    }
    window.setTimeout(startIntro, 700);
    window.addEventListener('load', function () {
      window.setTimeout(startIntro, 260);
    });
    window.setTimeout(liftLoader, 2200);
  } else {
    startIntro();
    liftLoader();
  }

  /* -------------------------------------------- pause off-screen motion --- */
  function pauseWhenHidden(el, className) {
    if (!el || !motion || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        el.classList.toggle(className, !entry.isIntersecting);
      });
    }, { rootMargin: '10% 0px 10% 0px' }).observe(el);
  }

  pauseWhenHidden(document.querySelector('.marquee'), 'is-paused');
  pauseWhenHidden(document.querySelector('.portrait-wrap'), 'is-paused');

  /* -------------------------------------------------------- word split --- */
  function splitWords(el) {
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    var words = text.split(' ');
    var frag = document.createDocumentFragment();
    el.textContent = '';
    words.forEach(function (word, i) {
      var span = document.createElement('span');
      span.className = 'w';
      span.textContent = word;
      frag.appendChild(span);
      if (i < words.length - 1) frag.appendChild(document.createTextNode(' '));
    });
    el.appendChild(frag);
    return Array.prototype.slice.call(el.children);
  }

  /* ------------------------------------------------------------ reveals -- */
  var revealTargets = document.querySelectorAll('[data-reveal]');

  if (revealTargets.length) {
    if (!('IntersectionObserver' in window) || !motion) {
      root.classList.remove('reveal-ready');
    } else {
      var revealer = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });

      revealTargets.forEach(function (target) { revealer.observe(target); });
    }
  }

  /* ------------------------------------------------------------- header -- */
  var header = document.getElementById('site-header');
  var progressBar = document.getElementById('scroll-progress');
  var lastY = window.scrollY || 0;
  var menuOpen = false;

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-list a[href^="#"]'));
  var sections = navLinks.map(function (link) {
    return { link: link, section: document.getElementById(link.getAttribute('href').slice(1)) };
  }).filter(function (item) { return item.section; });

  var indicator = document.getElementById('nav-indicator');
  var currentLink = null;

  function moveIndicator(link) {
    if (!indicator || !link) return;
    indicator.style.width = link.offsetWidth + 'px';
    indicator.style.transform = 'translateX(' + link.offsetLeft + 'px)';
    indicator.classList.add('is-on');
  }

  function setActive(link) {
    if (link === currentLink) return;
    currentLink = link;
    navLinks.forEach(function (item) {
      if (item === link) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    moveIndicator(link);
  }

  function spy() {
    var y = window.scrollY || 0;
    var line = y + window.innerHeight * 0.36;
    var active = sections[0] ? sections[0].link : null;
    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].section.getBoundingClientRect().top + y;
      if (top <= line) active = sections[i].link;
    }
    if (y + window.innerHeight >= root.scrollHeight - 4) {
      active = sections[sections.length - 1].link;
    }
    setActive(active);
  }

  function onScroll() {
    var y = window.scrollY || 0;

    if (header) header.classList.toggle('is-scrolled', y > 8);

    if (progressBar) {
      var max = root.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      progressBar.style.transform = 'scaleX(' + ratio + ')';
    }

    if (sections.length) spy();
    lastY = y;
  }

  window.addEventListener('scroll', function () { onFrame(onScroll); }, { passive: true });
  window.addEventListener('resize', function () {
    onFrame(function () {
      if (currentLink) moveIndicator(currentLink);
      onScroll();
    });
  }, { passive: true });
  onScroll();

  /* -------------------------------------------------------- mobile menu -- */
  var menuToggle = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');

  if (menuToggle && mobileMenu) {
    var mmItems = mobileMenu.querySelectorAll('.mobile-list li');
    Array.prototype.forEach.call(mmItems, function (li, i) {
      li.style.setProperty('--i', i);
    });

    var closeTimer = 0;

    function setMenu(open, focusTarget) {
      menuOpen = open;
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');

      if (open) {
        window.clearTimeout(closeTimer);
        mobileMenu.hidden = false;
        document.body.style.overflow = 'hidden';
        window.requestAnimationFrame(function () {
          mobileMenu.classList.add('is-open');
        });
        var first = mobileMenu.querySelector('a');
        if (first) window.setTimeout(function () { first.focus({ preventScroll: true }); }, 120);
      } else {
        mobileMenu.classList.remove('is-open');
        document.body.style.overflow = '';
        closeTimer = window.setTimeout(function () {
          if (menuToggle.getAttribute('aria-expanded') !== 'true') mobileMenu.hidden = true;
        }, 420);
        if (focusTarget) menuToggle.focus({ preventScroll: true });
      }
    }

    setMenu(false);
    menuToggle.addEventListener('click', function () {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    mobileMenu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false, true);
      }
      if (event.key === 'Tab' && menuToggle.getAttribute('aria-expanded') === 'true') {
        var focusables = mobileMenu.querySelectorAll('a[href], button');
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    var desktopQuery = window.matchMedia('(min-width: 900px)');
    desktopQuery.addEventListener('change', function (event) {
      if (event.matches) setMenu(false);
    });
  }

  /* ----------------------------------------------------------- magnetic -- */
  var magnetics = document.querySelectorAll('[data-magnetic]');

  function initMagnetic() {
    Array.prototype.forEach.call(magnetics, function (el) {
      if (el.dataset.magneticBound) return;
      el.dataset.magneticBound = '1';
      var strength = 0.22;

      el.addEventListener('pointermove', function (event) {
        if (event.pointerType !== 'mouse') return;
        var rect = el.getBoundingClientRect();
        var x = (event.clientX - rect.left - rect.width / 2) * strength;
        var y = (event.clientY - rect.top - rect.height / 2) * strength;
        el.classList.add('is-moving');
        el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
      });

      el.addEventListener('pointerleave', function () {
        el.classList.remove('is-moving');
        el.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------- cursor -- */
  var cursor = document.getElementById('cursor');

  function initCursor() {
    if (!cursor) return;
    var dot = cursor.querySelector('.cursor-dot');
    var ring = cursor.querySelector('.cursor-ring');
    if (!dot || !ring) return;

    var targetX = 0, targetY = 0, ringX = 0, ringY = 0, looping = false;

    function loop() {
      ringX += (targetX - ringX) * 0.2;
      ringY += (targetY - ringY) * 0.2;
      ring.style.transform = 'translate3d(' + ringX.toFixed(2) + 'px,' + ringY.toFixed(2) + 'px,0) translate(-50%,-50%)';
      if (Math.abs(targetX - ringX) + Math.abs(targetY - ringY) > 0.4) {
        window.requestAnimationFrame(loop);
      } else {
        looping = false;
      }
    }

    document.addEventListener('pointermove', function (event) {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX;
      targetY = event.clientY;
      dot.style.transform = 'translate3d(' + targetX + 'px,' + targetY + 'px,0) translate(-50%,-50%)';
      cursor.classList.add('is-on');
      if (!looping) {
        looping = true;
        ringX = ringX || targetX;
        ringY = ringY || targetY;
        window.requestAnimationFrame(loop);
      }
    }, { passive: true });

    document.addEventListener('pointerover', function (event) {
      var hit = event.target.closest('a, button, [data-cursor]');
      cursor.classList.toggle('is-hover', !!hit);
    });

    document.addEventListener('pointerdown', function () { cursor.classList.add('is-down'); });
    document.addEventListener('pointerup', function () { cursor.classList.remove('is-down'); });

    document.addEventListener('mouseleave', function () { cursor.classList.remove('is-on'); });
  }

  /* ----------------------------------------------------------- hero spot -- */
  var hero = document.getElementById('home');
  var heroSpot = document.getElementById('hero-spot');

  function initHeroSpot() {
    if (!hero || !heroSpot) return;
    var pending = false, px = 0, py = 0;

    hero.addEventListener('pointermove', function (event) {
      if (event.pointerType !== 'mouse') return;
      var rect = hero.getBoundingClientRect();
      px = ((event.clientX - rect.left) / rect.width) * 100;
      py = ((event.clientY - rect.top) / rect.height) * 100;
      hero.classList.add('is-pointing');
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(function () {
        pending = false;
        heroSpot.style.setProperty('--mx', px + '%');
        heroSpot.style.setProperty('--my', py + '%');
      });
    });

    hero.addEventListener('pointerleave', function () {
      hero.classList.remove('is-pointing');
    });
  }

  /* ------------------------------------------------------ about lighting -- */
  var aboutLead = document.querySelector('.about-lead');
  var aboutWords = null;
  var aboutTops = null;
  var aboutSteps = null;

  function measureAbout() {
    if (!aboutWords) return;
    var base = aboutLead.getBoundingClientRect().top;
    aboutTops = aboutWords.map(function (word) {
      return word.getBoundingClientRect().top - base;
    });
    aboutSteps = aboutWords.map(function () { return -1; });
  }

  function lightAbout() {
    if (!aboutWords || !aboutTops) return;
    var rect = aboutLead.getBoundingClientRect();
    if (rect.bottom < -80 || rect.top > window.innerHeight + 80) return;
    var vh = window.innerHeight;
    var band = vh * 0.26;
    var line = vh * 0.82;
    for (var i = 0; i < aboutWords.length; i++) {
      var y = rect.top + aboutTops[i];
      var progress = (line - y) / band;
      var step = progress <= 0 ? 0 : progress >= 1 ? 8 : Math.ceil(progress * 8);
      if (step === aboutSteps[i]) continue;
      aboutSteps[i] = step;
      aboutWords[i].style.opacity = String(0.16 + (step / 8) * 0.84);
    }
  }

  var aboutLoop = 0;

  function startAboutLoop() {
    if (aboutLoop || !aboutWords) return;
    var step = function () {
      lightAbout();
      aboutLoop = window.requestAnimationFrame(step);
    };
    aboutLoop = window.requestAnimationFrame(step);
  }

  function stopAboutLoop() {
    if (!aboutLoop) return;
    window.cancelAnimationFrame(aboutLoop);
    aboutLoop = 0;
  }

  window.addEventListener('resize', function () {
    if (aboutWords) window.requestAnimationFrame(measureAbout);
  }, { passive: true });

  function watchAbout() {
    if (!aboutWords) return;
    measureAbout();
    if (!('IntersectionObserver' in window)) {
      startAboutLoop();
      return;
    }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) startAboutLoop();
        else stopAboutLoop();
      });
    }, { rootMargin: '15% 0px 15% 0px' }).observe(aboutLead);
  }

  if (motion) {
    if (aboutLead) {
      aboutWords = splitWords(aboutLead);
      watchAbout();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          measureAbout();
          lightAbout();
        });
      }
    }
    if (mqFine.matches) {
      initMagnetic();
      initCursor();
      initHeroSpot();
    }
  }

  mqReduce.addEventListener('change', function () {
    var next = !mqReduce.matches;
    if (next === motion) return;
    motion = next;
    root.classList.toggle('motion', next);
    if (!next) {
      root.classList.remove('reveal-ready');
      document.querySelectorAll('[data-reveal]').forEach(function (el) {
        el.classList.add('is-visible');
      });
      if (cursor) cursor.classList.remove('is-on');
    }
    initTyping();
  });

  /* -------------------------------------------------------- contact form -- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('cf-status');
    var fields = [
      { input: document.getElementById('cf-name'), error: 'cf-name-error', test: function (v) { return v.trim().length > 0; } },
      { input: document.getElementById('cf-email'), error: 'cf-email-error', test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); } },
      { input: document.getElementById('cf-message'), error: 'cf-message-error', test: function (v) { return v.trim().length > 0; } }
    ].filter(function (f) { return f.input; });

    var validate = function (field) {
      var valid = field.test(field.input.value);
      var message = document.getElementById(field.error);
      var wrap = field.input.closest('.field');
      field.input.setAttribute('aria-invalid', valid ? 'false' : 'true');
      if (wrap) wrap.classList.toggle('has-error', !valid);
      if (message) message.hidden = valid;
      return valid;
    };

    fields.forEach(function (field) {
      field.input.addEventListener('blur', function () {
        if (field.input.value !== '') validate(field);
      });
      field.input.addEventListener('input', function () {
        if (field.input.getAttribute('aria-invalid') === 'true') validate(field);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var allValid = fields.map(validate).every(Boolean);

      if (!allValid) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        if (status) status.textContent = '';
        return;
      }

      var name = document.getElementById('cf-name').value.trim();
      var email = document.getElementById('cf-email').value.trim();
      var message = document.getElementById('cf-message').value.trim();
      var address = form.getAttribute('data-email');
      var body = 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message;
      var href = 'mailto:' + address +
        '?subject=' + encodeURIComponent('Portfolio enquiry from ' + name) +
        '&body=' + encodeURIComponent(body);

      window.location.href = href;
      if (status) status.textContent = 'Opening your email app with your message…';
    });
  }

  /* Safety net: if anything above throws, the page still shows. */
  window.setTimeout(function () {
    root.classList.add('is-loaded');
    if (!root.classList.contains('motion')) root.classList.remove('reveal-ready');
  }, 3000);
})();
