/* ProSafe website script: navigation, gallery, forms. No dependencies. */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');

  var WA_NUMBER = '233200400389';
  var EMAIL = 'info@prosafeis.com';
  var MAX_FILES = 5, MAX_SIZE = 10 * 1024 * 1024;
  var ALLOWED = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'pdf', 'doc', 'docx', 'xls', 'xlsx'];

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Footer year */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Sticky header shadow */
  var header = $('.site-header');
  var onScroll = function () { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobile navigation */
  var nav = $('#site-nav');
  var openBtn = $('.header-cta .menu-toggle');
  var closeBtn = $('.nav-close');
  var backdrop = $('.nav-backdrop');
  function setNav(open) {
    if (!nav) return;
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    if (openBtn) openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && closeBtn) closeBtn.focus();
  }
  if (openBtn) openBtn.addEventListener('click', function () { setNav(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setNav(false); if (openBtn) openBtn.focus(); });
  if (backdrop) backdrop.addEventListener('click', function () { setNav(false); });

  /* Dropdown */
  $$('.has-dropdown > .nav__link').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var item = btn.parentElement, open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) {
    $$('.has-dropdown.is-open').forEach(function (item) {
      if (!item.contains(e.target) && window.innerWidth > 1180) {
        item.classList.remove('is-open'); $('.nav__link', item).setAttribute('aria-expanded', 'false');
      }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    setNav(false);
    $$('.has-dropdown.is-open').forEach(function (i) { i.classList.remove('is-open'); });
    closeLightbox();
  });

  /* Reveal on scroll */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('is-in'); }); }

  /* Service sub-navigation highlight */
  var subLinks = $$('.service-nav a');
  if (subLinks.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          subLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('.service').forEach(function (s) { so.observe(s); });
  }

  /* Filters (gallery + insights) */
  $$('.filters').forEach(function (group) {
    var buttons = $$('.filter', group);
    var target = buttons[0] && buttons[0].getAttribute('data-target');
    var items = target ? $$('[data-list="' + target + '"] > [data-cat]') : $$('.gallery [data-cat]');
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        items.forEach(function (it) {
          var show = f === 'all' || it.getAttribute('data-cat') === f;
          it.classList.toggle('is-hidden', !show);
          it.style.display = show ? '' : 'none';
        });
      });
    });
  });

  /* Lightbox */
  var lb = $('.lightbox'), lastFocus = null;
  function closeLightbox() {
    if (!lb || !lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open'); if (lastFocus) lastFocus.focus();
  }
  if (lb) {
    $$('.gallery button[data-full]').forEach(function (b) {
      b.addEventListener('click', function () {
        lastFocus = b;
        var img = $('img', lb); img.src = b.getAttribute('data-full'); img.alt = $('img', b).alt;
        $('p', lb).textContent = b.getAttribute('data-caption') || '';
        lb.classList.add('is-open'); $('.lightbox__close', lb).focus();
      });
    });
    $('.lightbox__close', lb).addEventListener('click', closeLightbox);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
  }

  /* Active page tab is set in each HTML page, including when JavaScript is disabled. */
  var tabList = $('.tabs__list');
  var activeTab = $('.tab[aria-current="page"]');
  if (activeTab && tabList && tabList.scrollWidth > tabList.clientWidth) {
    tabList.scrollLeft += activeTab.getBoundingClientRect().left - tabList.getBoundingClientRect().left - (tabList.clientWidth - activeTab.offsetWidth) / 2;
  }

  /* Open an accordion when its link is followed (e.g. footer service links) */
  function openTarget(hash) {
    if (!hash || hash.length < 2) return;
    var el = document.getElementById(hash.slice(1));
    if (el && el.tagName === 'DETAILS') el.open = true;
  }
  openTarget(location.hash);
  window.addEventListener('hashchange', function () { openTarget(location.hash); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (a && a.hash && a.pathname === location.pathname && a.origin === location.origin) openTarget(a.hash);
    var q = e.target.closest('[data-division],[data-service],[data-quote]');
    if (q && q.tagName === 'A') {
      var f = $('#request-form');
      if (f && f._prefill) f._prefill(q.getAttribute('data-division'), q.getAttribute('data-service'));
    }
  });

  /* ---------------- Forms ---------------- */
  function labelFor(form, name, value) {
    var el = form.querySelector('[name="' + name + '"]');
    if (el && el.tagName === 'SELECT') { var o = el.options[el.selectedIndex]; return o ? o.text : value; }
    if (name === 'division') return { fm: 'Facility Management', qhse: 'QHSE Solutions', both: 'Both / not sure', general: 'General enquiry', partnership: 'Partnership / supplier' }[value] || value;
    return value;
  }
  function summary(form) {
    var fields = [['full_name', 'Name'], ['client_type', 'Client type'], ['organisation', 'Organisation'], ['email', 'Email'], ['phone', 'Phone/WhatsApp'],
      ['division', 'Division'], ['service', 'Service'], ['property_type', 'Property type'], ['location', 'Location'], ['preferred_date', 'Preferred date'], ['description', 'Details']];
    var fd = new FormData(form), lines = [];
    fields.forEach(function (f) {
      var v = fd.get(f[0]); if (v && typeof v === 'string' && v.trim()) lines.push(f[1] + ': ' + labelFor(form, f[0], v.trim()));
    });
    return lines.join('\n');
  }
  function waLink(form) {
    var type = (form.querySelector('[name="form_type"]') || {}).value || 'Enquiry';
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent('Hello ProSafe, ' + type.toLowerCase() + ' from the website:\n\n' + summary(form));
  }
  function mailLink(form) {
    var type = (form.querySelector('[name="form_type"]') || {}).value || 'Enquiry';
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Website ' + type) + '&body=' + encodeURIComponent(summary(form));
  }

  function validate(form) {
    var ok = true, first = null;
    $$('.field', form).forEach(function (f) { f.classList.remove('has-error'); });
    $$('[required]', form).forEach(function (el) {
      if (el.closest('[hidden]')) return;
      var bad = false;
      if (el.type === 'radio') bad = !form.querySelector('[name="' + el.name + '"]:checked');
      else if (el.type === 'checkbox') bad = !el.checked;
      else if (el.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
      else if (el.type === 'tel') bad = el.value.replace(/\D/g, '').length < 9;
      else bad = !el.value.trim();
      if (bad) {
        ok = false; var f = el.closest('.field'); if (f) f.classList.add('has-error');
        if (!first) first = el;
      }
    });
    if (form._fileError) { ok = false; if (!first) first = $('#f-files', form); }
    if (first) first.focus();
    return ok;
  }

  $$('form[data-form]').forEach(function (form) {
    var status = $('.form-status', form);
    var submit = $('button[type="submit"]', form);

    /* Live clear errors */
    form.addEventListener('input', function (e) { var f = e.target.closest('.field'); if (f) f.classList.remove('has-error'); });
    form.addEventListener('change', function (e) { var f = e.target.closest('.field'); if (f) f.classList.remove('has-error'); });

    /* Show organisation field for businesses */
    var org = $('[data-show-if="business"]', form);
    $$('[name="client_type"]', form).forEach(function (r) {
      r.addEventListener('change', function () { if (org) org.hidden = !/Business/.test(r.value) || !r.checked; });
    });

    /* Filter services by division */
    var svc = $('#f-service', form);
    function filterServices(div) {
      if (!svc) return;
      $$('optgroup', svc).forEach(function (g) {
        var show = !div || div === 'both' || g.getAttribute('data-division') === div;
        g.hidden = !show; $$('option', g).forEach(function (o) { o.disabled = !show; });
      });
      var sel = svc.options[svc.selectedIndex];
      if (sel && sel.disabled) svc.value = '';
    }
    $$('[name="division"]', form).forEach(function (r) {
      r.addEventListener('change', function () { if (r.checked) filterServices(r.value); });
    });
    form._prefill = function (div, service) {
      var radios = $$('[name="division"]', form);
      var chosen = radios.find(function (r) { return r.value === div; });
      if (!chosen && service === 'site-assessment') chosen = radios.find(function (r) { return r.value === 'both'; });
      if (chosen) { chosen.checked = true; filterServices(chosen.value); }
      if (service && svc && Array.from(svc.options).some(function (o) { return o.value === service && !o.disabled; })) svc.value = service;
    };

    /* Prefill quote requests that arrive from another page. */
    if (form.getAttribute('data-form') === 'quote') {
      var params = new URLSearchParams(window.location.search);
      form._prefill(params.get('division'), params.get('service') || (params.get('type') === 'assessment' ? 'site-assessment' : null));
    }

    /* File uploads */
    var input = $('#f-files', form), list = $('#file-list', form), dz = $('#dropzone', form);
    var store = [];
    function renderFiles() {
      if (!list) return;
      list.innerHTML = ''; form._fileError = false;
      store.forEach(function (file, i) {
        var ext = (file.name.split('.').pop() || '').toLowerCase();
        var err = ALLOWED.indexOf(ext) === -1 ? 'File type not allowed' : file.size > MAX_SIZE ? 'Larger than 10 MB' : i >= MAX_FILES ? 'Maximum 5 files' : '';
        if (err) form._fileError = true;
        var li = document.createElement('li'); if (err) li.className = 'is-bad';
        var span = document.createElement('span');
        span.textContent = file.name + ' (' + (file.size / 1048576).toFixed(1) + ' MB)' + (err ? ': ' + err : '');
        var rm = document.createElement('button'); rm.type = 'button'; rm.textContent = 'Remove';
        rm.addEventListener('click', function () { store.splice(i, 1); syncInput(); renderFiles(); });
        li.appendChild(span); li.appendChild(rm); list.appendChild(li);
      });
    }
    function syncInput() {
      if (!input || typeof DataTransfer === 'undefined') return;
      try { var dt = new DataTransfer(); store.forEach(function (f) { dt.items.add(f); }); input.files = dt.files; } catch (e) { /* older browsers */ }
    }
    if (input) {
      input.addEventListener('change', function () {
        Array.prototype.forEach.call(input.files, function (f) {
          if (!store.some(function (x) { return x.name === f.name && x.size === f.size; })) store.push(f);
        });
        syncInput(); renderFiles();
      });
      ['dragenter', 'dragover'].forEach(function (ev) { dz.addEventListener(ev, function () { dz.classList.add('is-drag'); }); });
      ['dragleave', 'drop'].forEach(function (ev) { dz.addEventListener(ev, function () { dz.classList.remove('is-drag'); }); });
    }

    function showStatus(kind, html) {
      status.className = 'form-status is-visible form-status--' + kind;
      status.innerHTML = html;
      status.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var wa = waLink(form), mail = mailLink(form);
      var original = submit.innerHTML;
      submit.disabled = true; submit.textContent = 'Sending…';

      var fd = new FormData(form);
      if (input) { fd.delete('attachments[]'); store.slice(0, MAX_FILES).forEach(function (f) { fd.append('attachments[]', f); }); }

      fetch(form.getAttribute('action'), { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } })
        .then(function (res) { return res.json().then(function (j) { if (!res.ok || !j.ok) throw new Error(j.message || 'Failed'); return j; }); })
        .then(function () {
          showStatus('ok', '<h3>Thank you, your request has been sent.</h3><p>Our team will contact you shortly to confirm the details. For a faster response, you can also send a copy on WhatsApp.</p>' +
            '<div class="btn-row"><a class="btn btn--dark btn--sm" target="_blank" rel="noopener" href="' + wa + '">Send copy on WhatsApp</a></div>');
          form.reset(); store = []; renderFiles();
        })
        .catch(function () {
          showStatus('warn', '<h3>We could not send your request automatically.</h3><p>Please send it to us directly. Your details are filled in for you. If you have photos or documents, attach them in WhatsApp or your email.</p>' +
            '<div class="btn-row"><a class="btn btn--dark btn--sm" target="_blank" rel="noopener" href="' + wa + '">Send on WhatsApp</a><a class="btn btn--outline btn--sm" href="' + mail + '">Send by Email</a></div>');
        })
        .then(function () { submit.disabled = false; submit.innerHTML = original; });
    });
  });
})();
