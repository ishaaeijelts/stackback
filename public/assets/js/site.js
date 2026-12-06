// Stackback — small progressive enhancements. The site works without this file.
(function () {
  // 1. Flyer tracking without cookies: stackback.nl/?ref=A1 adds "(code: A1)" to the WhatsApp message,
  //    so you can see in WhatsApp which flyer or neighbourhood a lead came from.
  var ref = null;
  try {
    var fromUrl = new URLSearchParams(location.search).get('ref');
    if (fromUrl && /^[A-Za-z0-9_-]{1,24}$/.test(fromUrl)) {
      ref = fromUrl;
      sessionStorage.setItem('stackback-ref', ref);
    } else {
      ref = sessionStorage.getItem('stackback-ref');
    }
  } catch (e) {}

  if (ref) {
    document.querySelectorAll('a[data-wa]').forEach(function (a) {
      var msg = a.getAttribute('data-wa-message') + ' (' + a.getAttribute('data-wa-ref-label') + ': ' + ref + ')';
      a.href = a.href.split('?')[0] + '?text=' + encodeURIComponent(msg);
    });
  }

  // 2. Anonymous visit counter (GoatCounter), without any third-party script or cookie.
  //    We send only: the page path (+ flyer code), the referring site, the page title and the screen width.
  var gc = document.querySelector('meta[name="goatcounter"]');
  var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var count = function (path, title, isEvent) {
    if (!gc || local) return;
    var q = {
      p: path,
      t: title || document.title,
      r: isEvent ? '' : document.referrer,
      s: String(window.screen && screen.width || ''),
      e: isEvent ? 'true' : 'false',
      rnd: Math.random().toString(36).slice(2),
    };
    var url = 'https://' + gc.content + '.goatcounter.com/count?' +
      Object.keys(q).map(function (k) { return k + '=' + encodeURIComponent(q[k]); }).join('&');
    if (navigator.sendBeacon) navigator.sendBeacon(url);
    else new Image().src = url;
  };
  count(location.pathname + (ref ? '?ref=' + ref : ''));
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-goatcounter-click]');
    if (el) count(el.getAttribute('data-goatcounter-click'), el.textContent.trim().slice(0, 60), true);
  });

  // 3. Links that open another site in a new tab never get access to this page.
  document.querySelectorAll('a[target="_blank"]').forEach(function (a) {
    a.rel = 'noopener noreferrer';
  });

  // 4. Header gets a bottom border once you scroll.
  var header = document.querySelector('.header');
  var onScroll = function () {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 5. Sticky WhatsApp button on phones: visible when neither the hero nor the final button is on screen.
  var sticky = document.getElementById('sticky');
  var targets = ['hero-cta', 'final-cta']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  if (sticky && targets.length && 'IntersectionObserver' in window) {
    sticky.hidden = false;
    var visible = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      });
      sticky.classList.toggle('is-visible', visible.size === 0);
    });
    targets.forEach(function (t) { io.observe(t); });
  }

  // 6. Shop: filter by theme and sort by price. Without JavaScript the full list simply shows.
  var tools = document.querySelector('[data-shop-tools]');
  var gridEl = document.querySelector('[data-shop-grid]');
  if (tools && gridEl) {
    tools.hidden = false;
    var cards = Array.prototype.slice.call(gridEl.children);
    var countEl = document.querySelector('[data-shop-count]');
    var state = { filter: '', sort: '' };
    var apply = function () {
      var shown = cards.filter(function (c) {
        var ok = !state.filter || c.getAttribute('data-theme') === state.filter;
        c.hidden = !ok;
        return ok;
      });
      var sorted = cards.slice();
      if (state.sort) {
        var rank = { available: 0, reserved: 1, sold: 2 };
        sorted.sort(function (a, b) {
          var r = rank[a.getAttribute('data-status')] - rank[b.getAttribute('data-status')];
          var d = +a.getAttribute('data-price') - +b.getAttribute('data-price');
          return r || (state.sort === 'asc' ? d : -d);
        });
      }
      sorted.forEach(function (c) { gridEl.appendChild(c); });
      if (countEl) {
        var n = shown.filter(function (c) { return c.getAttribute('data-status') === 'available'; }).length;
        countEl.textContent = countEl.getAttribute('data-template').replace('{n}', n);
      }
    };
    tools.addEventListener('click', function (ev) {
      var chip = ev.target.closest('[data-filter]');
      if (!chip) return;
      state.filter = chip.getAttribute('data-filter');
      tools.querySelectorAll('[data-filter]').forEach(function (b) {
        var on = b === chip;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      apply();
    });
    var sortEl = tools.querySelector('[data-sort]');
    if (sortEl) sortEl.addEventListener('change', function () { state.sort = sortEl.value; apply(); });
  }

  // 7. Product photos: clicking a thumbnail shows it as the main photo.
  var gallery = document.querySelector('[data-gallery]');
  if (gallery) {
    gallery.addEventListener('click', function (ev) {
      var thumb = ev.target.closest('.thumb');
      if (!thumb) return;
      var main = gallery.querySelector('[data-gallery-main]');
      var img = main && main.querySelector('img');
      if (!img) return;
      img.src = thumb.getAttribute('data-src');
      main.href = thumb.getAttribute('data-src');
      gallery.querySelectorAll('.thumb').forEach(function (t) { t.classList.toggle('is-active', t === thumb); });
    });
  }

  // 8. Product page on phones: a buy bar appears once the buy button scrolls out of view.
  var buybar = document.querySelector('[data-buybar]');
  var buyBtn = document.querySelector('[data-buy]');
  if (buybar && buyBtn && 'IntersectionObserver' in window) {
    buybar.hidden = false;
    new IntersectionObserver(function (entries) {
      var e = entries[0];
      buybar.classList.toggle('is-visible', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(buyBtn);
    buybar.querySelector('a').addEventListener('click', function (ev) {
      ev.preventDefault();
      buyBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      buyBtn.focus({ preventScroll: true });
    });
  }
})();
