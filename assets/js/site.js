/* KBT-Konsulterna — progressive enhancement only.
   Every page works with this file absent. */
(function () {
  'use strict';

  /* Mobile navigation */
  var burger = document.querySelector('.burger');
  var mnav = document.querySelector('.mobile-nav');
  if (burger && mnav) {
    /* The panel is fixed below the header, so it needs the header's real
       height. Measured rather than hard-coded in case the header wraps. */
    var syncHeadHeight = function () {
      var h = document.querySelector('.site-head__inner');
      if (h) {
        document.documentElement.style.setProperty(
          '--head-h', Math.round(h.getBoundingClientRect().height) + 'px');
      }
    };
    syncHeadHeight();
    window.addEventListener('resize', syncHeadHeight);

    var setOpen = function (open) {
      burger.setAttribute('aria-expanded', String(open));
      mnav.setAttribute('data-open', String(open));
      if (open) {
        syncHeadHeight();
        mnav.scrollTop = 0;
      }
    };

    burger.addEventListener('click', function () {
      setOpen(burger.getAttribute('aria-expanded') !== 'true');
    });

    /* Close on Escape, and return focus to the toggle */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        burger.focus();
      }
    });

    /* Never leave the lock on if the menu stops being reachable, e.g. the
       viewport widens past the desktop breakpoint while it is open. */
    var mq = window.matchMedia('(min-width: 66rem)');
    var onChange = function () { if (mq.matches) setOpen(false); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  /* Header gets a hairline shadow once the page is scrolled, so it separates
     from content without a permanent border. A class rather than an inline
     style, so the look lives in site.css; only touched when the state flips. */
  var head = document.querySelector('.site-head');
  if (head) {
    var scrolled = null;
    /* On pages where the header lies over the hero (site.css decides, and
       makes it fixed), it turns solid once the hero has passed up behind it. */
    var hero = document.querySelector('main > .hero:first-child');
    var over = hero && getComputedStyle(head).position === 'fixed';
    var solid = null;
    var onScroll = function () {
      var now = window.scrollY > 12;
      if (now !== scrolled) {
        scrolled = now;
        head.classList.toggle('is-scrolled', now);
      }
      if (over) {
        var past = hero.getBoundingClientRect().bottom <= head.offsetHeight;
        if (past !== solid) {
          solid = past;
          head.classList.toggle('is-solid', past);
        }
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    if (over) window.addEventListener('resize', onScroll);
  }

  /* Homepage hero clip. Started from here rather than with `autoplay` so that
     reduced-motion and Save-Data visitors keep the still poster and never
     download the video. Fades in over the poster once frames are actually
     playing, pauses while scrolled out of view, and gets a pause button,
     since anything moving for more than five seconds must be stoppable. */
  var video = document.querySelector('[data-hero-video]');
  var saveData = navigator.connection && navigator.connection.saveData;
  if (video && !saveData &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var userPaused = false;
    var visible = true;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hero__playpause';
    var ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z"/></svg>';
    var ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5 2.8v10.4L13.2 8z"/></svg>';
    var syncBtn = function () {
      btn.innerHTML = userPaused ? ICON_PLAY : ICON_PAUSE;
      btn.setAttribute('aria-label', userPaused ? 'Spela bakgrundsfilmen' : 'Pausa bakgrundsfilmen');
    };
    var update = function () {
      if (!userPaused && visible) {
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        video.pause();
      }
    };
    video.addEventListener('playing', function () {
      video.setAttribute('data-playing', 'true');
    }, { once: true });
    btn.addEventListener('click', function () {
      userPaused = !userPaused;
      syncBtn();
      update();
    });
    syncBtn();
    video.parentNode.parentNode.appendChild(btn);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        update();
      }).observe(video);
    } else {
      update();
    }
  }

  /* Kakor och Google Tag Manager. The build puts the container ID on <html>
     when there is one. Nothing from Google is requested until the visitor has
     said yes to statistics or marketing, and then only on the live domain, so
     staging and local copies show the question without sending anything.
     The answer is kept in this browser for twelve months. */
  var gtmId = document.documentElement.getAttribute('data-gtm');
  if (gtmId) {
    var KEY = 'kbt-kakval';
    var YEAR = 365 * 24 * 60 * 60 * 1000;
    var isLive = /^(www\.)?kbt-konsulterna\.se$/.test(location.hostname);
    var gtmLoaded = false;
    var banner = null;

    var readChoice = function () {
      try {
        var c = JSON.parse(localStorage.getItem(KEY));
        if (c && typeof c.t === 'number' && Date.now() - c.t < YEAR) return c;
      } catch (e) {}
      return null;
    };
    var saveChoice = function (c) {
      try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    };

    window.dataLayer = window.dataLayer || [];
    var gtag = function () { window.dataLayer.push(arguments); };
    var signals = function (c) {
      var ads = c && c.m ? 'granted' : 'denied';
      return {
        ad_storage: ads, ad_user_data: ads, ad_personalization: ads,
        analytics_storage: c && c.s ? 'granted' : 'denied'
      };
    };
    /* Google's own cookies are first-party here, so a withdrawn yes can
       remove them. Tried with and without the leading-dot domain. */
    var clearCookies = function () {
      document.cookie.split(';').forEach(function (pair) {
        var name = pair.split('=')[0].trim();
        if (!/^(_ga|_gid|_gat|_gcl|_gac)/.test(name)) return;
        var gone = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
        document.cookie = gone;
        document.cookie = gone + '; domain=' + location.hostname;
        document.cookie = gone + '; domain=.' + location.hostname.replace(/^www\./, '');
      });
    };
    var apply = function (c) {
      var any = c.s || c.m;
      if (gtmLoaded) {
        gtag('consent', 'update', signals(c));
        if (!c.s || !c.m) clearCookies();
        return;
      }
      if (!any) return;
      /* Consent Mode: everything denied by default, then what was agreed to.
         Both are queued before the container loads, so its tags see them. */
      gtag('consent', 'default', signals(null));
      gtag('consent', 'update', signals(c));
      if (!isLive) return;
      gtmLoaded = true;
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(gtmId);
      document.head.appendChild(s);
    };

    var infoLink = document.querySelector('[data-consent-info]');
    var closeBanner = function (returnTo) {
      if (!banner) return;
      banner.parentNode.removeChild(banner);
      banner = null;
      if (returnTo && document.contains(returnTo)) returnTo.focus();
    };
    var openBanner = function (opener) {
      if (banner) { banner.querySelector('button').focus(); return; }
      var c = readChoice() || { s: false, m: false };
      banner = document.createElement('section');
      banner.className = 'consent';
      banner.setAttribute('aria-labelledby', 'consent-h');
      banner.innerHTML =
        '<h2 id="consent-h" class="consent__h">Får vi använda kakor?</h2>' +
        '<p>Vi vill se hur webbplatsen används och om våra annonser gör nytta. ' +
        'Det gör vi med kakor från Google, och bara om du säger ja.' +
        (infoLink ? ' <a href="' + infoLink.getAttribute('href') + '">Läs mer om kakor</a>' : '') +
        '</p>' +
        '<div class="consent__choices" hidden>' +
        '<label><input type="checkbox" name="s"><span><strong>Statistik</strong> ' +
        'Hur webbplatsen används, med Google Analytics.</span></label>' +
        '<label><input type="checkbox" name="m"><span><strong>Marknadsföring</strong> ' +
        'Om våra annonser leder till kontakt, med Google Ads.</span></label>' +
        '</div>' +
        '<div class="consent__actions">' +
        '<button type="button" class="btn btn--primary" data-act="all">Godkänn alla</button>' +
        '<button type="button" class="btn btn--primary" data-act="none">Neka alla</button>' +
        '<button type="button" class="consent__more" data-act="more" aria-expanded="false">Anpassa</button>' +
        '</div>';
      var choices = banner.querySelector('.consent__choices');
      var boxS = banner.querySelector('[name="s"]');
      var boxM = banner.querySelector('[name="m"]');
      boxS.checked = !!c.s;
      boxM.checked = !!c.m;
      banner.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-act]') : null;
        if (!b) return;
        var act = b.getAttribute('data-act');
        if (act === 'more') {
          choices.hidden = false;
          b.setAttribute('data-act', 'save');
          b.removeAttribute('aria-expanded');
          b.className = 'btn btn--ghost';
          b.textContent = 'Spara mitt val';
          boxS.focus();
          return;
        }
        var next = {
          s: act === 'all' || (act === 'save' && boxS.checked),
          m: act === 'all' || (act === 'save' && boxM.checked),
          t: Date.now()
        };
        saveChoice(next);
        apply(next);
        closeBanner(opener);
      });
      /* First in the document, so a keyboard or screen-reader visitor meets
         the question before the page, though it is drawn at the bottom. */
      document.body.insertBefore(banner, document.body.firstChild);
      if (opener) banner.querySelector('button').focus();
    };

    Array.prototype.forEach.call(document.querySelectorAll('[data-consent-open]'), function (b) {
      b.hidden = false;
      b.addEventListener('click', function () { openBanner(b); });
    });

    var stored = readChoice();
    if (stored) apply(stored);
    else openBanner(null);
  }

  /* Reveal-on-scroll for section heads (heading and text together), cards,
     steps and router rows. Elements start hidden only when this runs, so a
     no-JS visitor sees everything. */
  var targets = document.querySelectorAll('[data-reveal]');
  if (targets.length) {
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.setAttribute('data-seen', 'true'); });
      return;
    }
    /* Whatever comes into view together (a row of portraits, the four steps)
       arrives in document order a beat apart. Anything scrolled to later
       appears without waiting on its neighbours. The delay is cleared once the
       reveal has run so it cannot linger on later transitions. */
    var io = new IntersectionObserver(function (entries) {
      var hits = [];
      entries.forEach(function (entry) {
        if (entry.isIntersecting) hits.push(entry.target);
      });
      hits.sort(function (a, b) {
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });
      hits.forEach(function (el, i) {
        if (i) {
          el.style.transitionDelay = (Math.min(i, 6) * 70) + 'ms';
          var clear = function () {
            el.style.transitionDelay = '';
            el.removeEventListener('transitionend', clear);
          };
          el.addEventListener('transitionend', clear);
        }
        el.setAttribute('data-seen', 'true');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    /* This script is deferred, so the page has already been painted by the
       time it runs. Anything on screen now must be left alone: hiding it would
       make it blink out and fade back in. Only what is still below the fold
       (or above, on a restored scroll position) is hidden and revealed.
       Every rect is read before any class is written, so the loop causes one
       layout rather than one per element. */
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var onScreen = Array.prototype.map.call(targets, function (el) {
      var r = el.getBoundingClientRect();
      return r.top < vh && r.bottom > 0;
    });
    targets.forEach(function (el, i) {
      if (onScreen[i]) {
        el.setAttribute('data-seen', 'true');
      } else {
        el.classList.add('reveal');
        io.observe(el);
      }
    });
  }
})();
