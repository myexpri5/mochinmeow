/* Shared layout, language, theme, motion. Matches the staff portal. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const S = window.SHOP;
  let lang = get('mnmw_lang', 'en');
  const L = (en, bn, hi) => ({ en, bn, hi }[lang] || en);
  const pick = o => o ? (o[lang] || o.en) : '';
  const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');

  const I = {
    home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    cut: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.5 15.5M20 20 8.500 8.500"/>',
    bag: '<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',
    box: '<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    paw: '<circle cx="6" cy="11" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="15" cy="6" r="2"/><circle cx="19" cy="11" r="2"/><path d="M8 19c0-3 2-6 4.500-6s4.500 3 4.500 6c0 2-3 1-4.500 1S8 21 8 19z"/>',
    out: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19"/>',
    moon: '<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    wa: '<path d="M4 20l1.500-4.500A8 8 0 1 1 9 18.500zM9 9c0 3 3 6 6 6l1-1.500-2-1-1 1c-1-.5-2-1.500-2.500-2.500l1-1-1-2z"/>'
  };
  const icon = n => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;

  /* language: any element with data-en / data-bn / data-hi is swapped */
  function applyLang(root) {
    document.documentElement.lang = lang;
    $$('[data-en]', root).forEach(el => { const t = el.getAttribute('data-' + lang) || el.getAttribute('data-en'); el.innerHTML = t; });
    $$('[data-ph-en]', root).forEach(el => { el.placeholder = el.getAttribute('data-ph-' + lang) || el.getAttribute('data-ph-en'); });
    $$('.lang button').forEach(b => { b.classList.toggle('on', b.dataset.l === lang); b.setAttribute('aria-pressed', b.dataset.l === lang); });
  }
  function setLang(l) { lang = l; set('mnmw_lang', l); applyLang(); document.dispatchEvent(new Event('langchange')); }
  const tr = (en, bn, hi, tag) => `<${tag || 'span'} data-en="${esc(en)}" data-bn="${esc(bn)}" data-hi="${esc(hi)}">${L(en, bn, hi)}</${tag || 'span'}>`;

  function setTheme(t) {
    document.documentElement.dataset.theme = t; set('mnm_theme', t);
    $$('[data-theme-btn]').forEach(b => { b.innerHTML = icon(t === 'dark' ? 'sun' : 'moon'); b.setAttribute('aria-label', t === 'dark' ? 'Light mode' : 'Dark mode'); });
  }
  function toast(msg, type) {
    let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'toast glass ' + (type || ''); t.innerHTML = `<i></i><span>${esc(msg)}</span>`; box.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 4200);
  }
  const wa = text => `https://wa.me/${S.phone}` + (text ? '?text=' + encodeURIComponent(text) : '');

  const NAV = [
    ['index.html', 'Home', 'হোম', 'होम'], ['services.html', 'Services', 'সার্ভিস', 'सेवाएं'], ['shop.html', 'Pet Store', 'পেট স্টোর', 'पेट स्टोर'],
    ['booking.html', 'Booking', 'বুকিং', 'बुकिंग'], ['about.html', 'About', 'আমাদের কথা', 'हमारे बारे में'], ['faq.html', 'FAQ', 'প্রশ্নোত্তর', 'सवाल-जवाब'], ['contact.html', 'Contact', 'যোগাযোগ', 'संपर्क']
  ];
  const brand = () => `<a class="brand" href="index.html"><img src="assets/img/emblem.jpg" alt=""><div><b>mochi n meow</b><small>${tr('Healthy paws and happy hearts', 'সুস্থ থাবা আর খুশি মন', 'स्वस्थ पंजे और खुश दिल')}</small></div></a>`;
  const langBox = () => `<div class="lang" role="group" aria-label="Language"><button data-l="en">EN</button><button data-l="bn">বাং</button><button data-l="hi">हिं</button></div>`;
  const themeBtn = () => '<button class="icon-btn" data-theme-btn type="button"></button>';

  function layout() {
    const page = document.body.dataset.page || '';
    if (document.body.classList.contains('public')) {
      const h = document.createElement('header'); h.className = 'pubnav glass';
      h.innerHTML = `${brand()}<nav><div class="links">${NAV.map(n => `<a class="lnk ${n[0] === page ? 'active' : ''}" href="${n[0]}">${tr(n[1], n[2], n[3])}</a>`).join('')}</div>
        ${langBox()}${themeBtn()}<a class="btn btn-primary btn-sm" id="navAcc" href="account.html">${tr('My account', 'আমার অ্যাকাউন্ট', 'मेरा खाता')}</a>
        <button class="icon-btn menu-btn" type="button" aria-label="Menu" aria-expanded="false">${icon('menu')}</button></nav>`;
      document.body.prepend(h);
      $('.menu-btn', h).onclick = e => { const o = h.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); };
      const f = document.createElement('footer'); f.className = 'foot wrap';
      f.innerHTML = `<div class="foot-grid"><div><b>mochi n meow</b><br>${tr('Pet shop & grooming studio', 'পেট শপ ও গ্রুমিং স্টুডিও', 'पेट शॉप और ग्रूमिंग स्टूडियो')}<br>${esc(S.address)}</div>
        <div><b>${tr('Explore', 'দেখুন', 'देखें')}</b>${NAV.slice(1).map(n => `<a href="${n[0]}">${tr(n[1], n[2], n[3])}</a>`).join('')}</div>
        <div><b>${tr('Reach us', 'যোগাযোগ', 'संपर्क')}</b><a href="tel:+${S.phone}">${S.phoneShow}</a><a href="${wa()}" target="_blank" rel="noopener">WhatsApp</a><a href="${S.map}" target="_blank" rel="noopener">Google Maps</a>
        <a href="privacy.html">${tr('Privacy', 'গোপনীয়তা', 'गोपनीयता')}</a><a href="${S.staffPortal}">${tr('Staff portal', 'স্টাফ পোর্টাল', 'स्टाफ पोर्टल')}</a></div></div>
        <p style="margin-top:1.5rem">© ${new Date().getFullYear()} mochi n meow · Groom • Care • Love</p>`;
      document.body.appendChild(f);
      const tabs = [['index.html', 'home', 'Home', 'হোম', 'होम'], ['services.html', 'cut', 'Services', 'সার্ভিস', 'सेवाएं'], ['booking.html', 'cal', 'Book', 'বুকিং', 'बुक'], ['shop.html', 'bag', 'Store', 'স্টোর', 'स्टोर'], ['account.html', 'user', 'Account', 'অ্যাকাউন্ট', 'खाता']];
      const t = document.createElement('nav'); t.className = 'tabbar glass'; t.setAttribute('aria-label', 'Quick menu');
      t.innerHTML = tabs.map(x => `<a href="${x[0]}" class="${x[0] === page ? 'active' : ''}">${icon(x[1])}${tr(x[2], x[3], x[4])}</a>`).join('');
      document.body.appendChild(t);
      const w = document.createElement('a'); w.className = 'fab'; w.href = wa(); w.target = '_blank'; w.rel = 'noopener'; w.setAttribute('aria-label', 'WhatsApp'); w.innerHTML = icon('wa');
      document.body.appendChild(w);
    }
    $$('[data-lang-slot]').forEach(s => s.outerHTML = langBox());
    $$('[data-theme-slot]').forEach(s => s.outerHTML = themeBtn());
    $$('.lang button').forEach(b => b.onclick = () => setLang(b.dataset.l));
    $$('[data-theme-btn]').forEach(b => b.onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
    $$('[data-tel]').forEach(a => a.href = 'tel:+' + S.phone);
    $$('[data-wa]').forEach(a => { a.href = wa(); a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-map]').forEach(a => { a.href = S.map; a.target = '_blank'; a.rel = 'noopener'; });
  }

  /* motion — same effects as the staff portal */
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function background() {
    const bg = document.createElement('div'); bg.className = 'bg'; bg.innerHTML = '<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>';
    document.body.prepend(bg);
    if (reduce) return;
    const c = document.createElement('canvas'); c.className = 'paws'; document.body.prepend(c);
    const x = c.getContext('2d'); let w, h; const list = [];
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; c.style.width = w + 'px'; c.style.height = h + 'px'; x.setTransform(d, 0, 0, d, 0, 0); };
    const mk = init => ({ x: Math.random() * w, y: init ? Math.random() * h : h + 60, s: 14 + Math.random() * 30, r: Math.random() * 6.28, vr: (Math.random() - .5) * .006, vy: .15 + Math.random() * .4, a: .05 + Math.random() * .1, pk: Math.random() < .4 });
    size(); addEventListener('resize', size);
    for (let i = 0; i < Math.min(22, Math.floor(innerWidth / 60)); i++) list.push(mk(true));
    const el = (a, b, rx, ry) => { x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 6.2832); x.fill(); };
    (function loop() {
      x.clearRect(0, 0, w, h);
      list.forEach((p, i) => {
        p.y -= p.vy; p.r += p.vr; if (p.y < -70) list[i] = mk(false);
        const s = p.s; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = p.a; x.fillStyle = p.pk ? '#ff7ab8' : '#a66ff5';
        el(0, s * .32, s * .46, s * .36); el(-s * .5, -s * .08, s * .15, s * .21); el(-s * .19, -s * .42, s * .15, s * .21); el(s * .19, -s * .42, s * .15, s * .21); el(s * .5, -s * .08, s * .15, s * .21); x.restore();
      });
      requestAnimationFrame(loop);
    })();
  }
  function reveal(root) {
    const els = $$('[data-reveal]:not(.in)', root);
    if (reduce || !('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
    els.forEach(e => io.observe(e));
  }

  window.UI = { $, $$, esc, get, set, L, pick, tr, money, icon, toast, wa, applyLang, reveal, setTheme, get lang() { return lang; } };
  background(); layout(); setTheme(document.documentElement.dataset.theme || 'dark'); applyLang(); reveal();
})();

/* Mouse effects, same as the staff portal: paw prints follow the cursor, cards tilt */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const paws = document.querySelector('canvas.paws');
  if (paws) paws.style.transition = 'transform .3s ease-out';
  let last = null;
  const reset = () => { if (last) { last.style.transform = ''; last.style.transition = ''; last = null; } };

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (paws) paws.style.transform = `translate(${(e.clientX / innerWidth - .5) * 40}px, ${(e.clientY / innerHeight - .5) * 40}px)`;

    const el = e.target.closest('.orb, .feat, .step, .rate, .prod, .stat');
    if (el !== last) reset();
    if (!el) return;
    last = el;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    el.style.transition = 'transform .25s ease-out';
    el.style.transform = `perspective(800px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateY(-4px)`;
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', reset);
})();
