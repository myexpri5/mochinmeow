(function () {
  'use strict';
  const { $, $$, esc, L, tr, money, icon, toast, applyLang } = window.UI;
  const DB = window.DB, page = document.body.dataset.page;
  const fail = () => toast(L('Something went wrong. Please try again.', 'কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'कुछ गड़बड़ हुई। फिर कोशिश करें।'), 'bad');

  if (page === 'login.html') {
    let signup = false;
    const msg = (t, ok) => { const m = $('#msg'); m.textContent = t; m.className = 'banner show ' + (ok ? 'ok' : 'no'); };
    const why = e => {
      const c = e.code || '';
      if (/invalid-credential|wrong-password|user-not-found/.test(c)) return L('Email or password is not correct.', 'ইমেল বা পাসওয়ার্ড ঠিক নয়।', 'ईमेल या पासवर्ड सही नहीं है।');
      if (/email-already/.test(c)) return L('This email already has an account. Log in instead.', 'এই ইমেলে অ্যাকাউন্ট আছে। লগইন করুন।', 'इस ईमेल पर खाता है। लॉगिन करें।');
      if (/popup/.test(c)) return L('The Google window was closed or blocked.', 'Google উইন্ডো বন্ধ বা ব্লক হয়েছে।', 'Google विंडो बंद या ब्लॉक हुई।');
      return L('Could not complete this. Check your internet and try again.', 'সম্পন্ন হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।', 'पूरा नहीं हुआ। इंटरनेट जांचकर फिर कोशिश करें।');
    };
    const run = async fn => { $('#aGo').disabled = true; try { await DB.ready; await fn(); location.href = 'account.html'; } catch (e) { msg(why(e)); } $('#aGo').disabled = false; };
    $(DB.live ? '#liveBox' : '#demoBox').hidden = false;
    $('#demoBtn').onclick = () => run(() => DB.demoLogin(false));
    DB.ready.then(() => { if (DB.user()) location.replace('account.html'); }).catch(() => msg(why({})));
    const mode = up => { signup = up; $('#upOnly').hidden = !up; $('#tabUp').classList.toggle('on', up); $('#tabIn').classList.toggle('on', !up); $('#aName').required = up; $('#aPhone').required = up; $('#aPass').autocomplete = up ? 'new-password' : 'current-password'; };
    $('#tabIn').onclick = () => mode(false); $('#tabUp').onclick = () => mode(true);
    if (location.hash === '#signup') mode(true);
    $('#authForm').onsubmit = e => { e.preventDefault(); const v = id => $(id).value.trim(); run(() => signup ? DB.register(v('#aName'), v('#aPhone'), v('#aEmail'), $('#aPass').value) : DB.login(v('#aEmail'), $('#aPass').value)); };
    $('#gBtn').onclick = () => run(DB.google);
    $('#forgot').onclick = async () => {
      const e = $('#aEmail').value.trim(); if (!e) return msg(L('Type your email above first.', 'আগে উপরে ইমেল লিখুন।', 'पहले ऊपर ईमेल लिखें।'));
      try { await DB.ready; await DB.reset(e); msg(L('If this email has an account, a reset link is on its way.', 'এই ইমেলে অ্যাকাউন্ট থাকলে রিসেট লিঙ্ক পাঠানো হচ্ছে।', 'इस ईमेल पर खाता है तो रीसेट लिंक भेजा जा रहा है।'), true); } catch (x) { msg(why(x)); }
    };
    return;
  }

  /* ---------- account dashboard ---------- */
  const TABS = [['overview', 'home', 'Overview', 'সারাংশ', 'सारांश'], ['orders', 'box', 'Track', 'ট্র্যাক', 'ट्रैक'], ['history', 'list', 'History', 'ইতিহাস', 'इतिहास'], ['pets', 'paw', 'My pets', 'আমার পোষ্য', 'मेरे पालतू'], ['profile', 'user', 'Profile', 'প্রোফাইল', 'प्रोफ़ाइल']];
  const STEP = { requested: ['Requested', 'অনুরোধ', 'अनुरोध'], confirmed: ['Confirmed', 'নিশ্চিত', 'पुष्टि'], in_progress: ['Grooming', 'গ্রুমিং চলছে', 'ग्रूमिंग जारी'], ready: ['Ready', 'তৈরি', 'तैयार'], completed: ['Completed', 'সম্পন্ন', 'पूरा'], cancelled: ['Cancelled', 'বাতিল', 'रद्द'] };
  const step = s => L(...(STEP[s] || STEP.requested));
  const chip = s => `<span class="chip ${s === 'completed' || s === 'ready' ? 'good' : s === 'cancelled' ? 'bad' : s === 'requested' ? 'warn' : 'info'}">${step(s)}</span>`;
  const date = s => s ? new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const active = o => !['completed', 'cancelled'].includes(o.status);
  let orders = [], me = null;
  const empty = () => `<div class="empty-state">${L('Nothing here yet.', 'এখনও কিছু নেই।', 'अभी कुछ नहीं है।')}<br><br><a class="btn btn-primary btn-sm" href="booking.html">${L('Book grooming', 'গ্রুমিং বুক করুন', 'ग्रूमिंग बुक करें')}</a></div>`;
  const head = (a, b) => `<div class="page-head"><div><h1>${a}</h1>${b ? `<p>${b}</p>` : ''}</div></div>`;
  const track = o => {
    if (o.status === 'cancelled') return '';
    const flow = DB.FLOW[o.type] || DB.FLOW.order, at = flow.indexOf(o.status);
    return `<ol class="track">${flow.map((s, i) => `<li class="${i <= at ? 'done' : ''}" ${i === at ? 'aria-current="step"' : ''}>${step(s)}</li>`).join('')}</ol>`;
  };
  const orderCard = o => `<article class="lv glass"><div class="lv-top"><div><b>${esc(o.title)}</b><br><small>${esc(o.code)} · ${date(o.createdAt)}${o.petName ? ' · ' + esc(o.petName) : ''}${o.date ? ' · ' + L('Visit', 'আসার দিন', 'विज़िट') + ' ' + date(o.date) + ' ' + esc(o.slot) : ''}</small></div>${chip(o.status)}</div>
    ${track(o)}${o.shopNote ? `<p>💬 ${esc(o.shopNote)}</p>` : ''}${o.amount != null ? `<p><b>${money(o.amount)}</b> · ${o.paid ? L('Paid', 'পরিশোধিত', 'भुगतान हुआ') : L('To pay', 'বাকি', 'बाकी')}</p>` : ''}
    <div class="lv-act">${o.status === 'requested' ? `<button class="btn btn-ghost btn-sm" data-cancel="${esc(o.id)}">${L('Cancel request', 'বাতিল করুন', 'रद्द करें')}</button>` : ''}<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${esc(window.UI.wa('Hello, about my request ' + o.code))}">${L('Ask the shop', 'দোকানে জিজ্ঞাসা', 'दुकान से पूछें')}</a></div></article>`;

  const VIEWS = {
    overview() {
      const paid = orders.filter(o => o.paid), open = orders.filter(active);
      const stat = (a, v, s) => `<div class="stat glass"><small>${a}</small><div class="v">${v}</div><div class="s">${s}</div></div>`;
      return head(`${L('Hello', 'নমস্কার', 'नमस्ते')}, ${esc(String(me.name || '').split(' ')[0])} 🐾`) +
        `<div class="grid g-stats">${stat(L('Active', 'চলছে', 'जारी'), open.length, L('bookings & orders', 'বুকিং ও অর্ডার', 'बुकिंग और ऑर्डर'))}${stat(L('Completed', 'সম্পন্ন', 'पूरे'), orders.filter(o => o.status === 'completed').length, L('so far', 'এখন পর্যন্ত', 'अब तक'))}${stat(L('Total paid', 'মোট পরিশোধ', 'कुल भुगतान'), money(paid.reduce((a, o) => a + (+o.amount || 0), 0)), paid.length + ' ' + L('payments', 'পেমেন্ট', 'भुगतान'))}${stat(L('Pets', 'পোষ্য', 'पालतू'), (me.pets || []).length, L('saved', 'সংরক্ষিত', 'सहेजे'))}</div>
        <div class="glass pad"><div class="card-title"><h3>${L('In progress', 'এখন চলছে', 'अभी जारी')}</h3><a href="#orders">${L('See all', 'সব দেখুন', 'सब देखें')}</a></div><div class="list">${open.slice(0, 2).map(orderCard).join('') || empty()}</div></div>
        <div class="cta"><a class="btn btn-primary" href="booking.html">${L('Book grooming', 'গ্রুমিং বুক করুন', 'ग्रूमिंग बुक करें')}</a><a class="btn btn-ghost" href="shop.html">${L('Order products', 'প্রোডাক্ট অর্ডার', 'प्रोडक्ट ऑर्डर')}</a></div>`;
    },
    orders() { return head(L('Track bookings & orders', 'বুকিং ও অর্ডার ট্র্যাক', 'बुकिंग और ऑर्डर ट्रैक')) + `<div class="list">${orders.filter(active).map(orderCard).join('') || empty()}</div>`; },
    history() {
      const past = orders.filter(o => !active(o) || o.paid);
      return head(L('History & transactions', 'ইতিহাস ও লেনদেন', 'इतिहास और लेन-देन')) + `<div class="glass pad">${past.length ? `<div class="tbl-wrap"><table><thead><tr><th>${L('Date', 'তারিখ', 'तारीख')}</th><th>${L('Ref', 'রেফ', 'रेफ')}</th><th>${L('Details', 'বিবরণ', 'विवरण')}</th><th>${L('Status', 'অবস্থা', 'स्थिति')}</th><th>${L('Amount', 'টাকা', 'राशि')}</th><th>${L('Payment', 'পেমেন্ট', 'भुगतान')}</th></tr></thead><tbody>${past.map(o => `<tr><td>${date(o.createdAt)}</td><td>${esc(o.code)}</td><td>${esc(o.title)}</td><td>${chip(o.status)}</td><td>${o.amount != null ? money(o.amount) : '—'}</td><td>${o.paid ? esc(o.payMethod || 'Paid') : '—'}</td></tr>`).join('')}</tbody></table></div><br><button class="btn btn-ghost btn-sm" id="csv">${L('Download CSV', 'CSV ডাউনলোড', 'CSV डाउनलोड')}</button>` : empty()}</div>`;
    },
    pets() {
      return head(L('My pets', 'আমার পোষ্য', 'मेरे पालतू')) + `<div class="list">${(me.pets || []).map((p, i) => `<div class="item"><div class="ic">${p.type === 'Cat' ? '🐱' : '🐶'}</div><div class="t"><b>${esc(p.name)}</b><small>${esc([p.breed, p.coat && p.coat + ' coat'].filter(Boolean).join(' · '))}</small></div><button class="btn btn-ghost btn-sm" data-del="${i}">${L('Remove', 'সরান', 'हटाएं')}</button></div>`).join('')}</div>
        <form class="glass pad" id="petForm"><div class="row2"><div class="field"><label for="pn">${L('Pet name', 'পোষ্যের নাম', 'पालतू का नाम')}</label><input id="pn" required maxlength="40"></div><div class="field"><label for="pt">${L('Type', 'ধরন', 'प्रकार')}</label><select id="pt"><option>Dog</option><option>Cat</option></select></div>
        <div class="field"><label for="pb">${L('Breed', 'ব্রিড', 'नस्ल')}</label><input id="pb" maxlength="40"></div><div class="field"><label for="pc">${L('Coat', 'লোম', 'कोट')}</label><select id="pc"><option>Short</option><option>Long</option></select></div></div><button class="btn btn-primary">${L('Add pet', 'যোগ করুন', 'जोड़ें')}</button></form>`;
    },
    profile() {
      const u = DB.user();
      return head(L('Manage account', 'অ্যাকাউন্ট পরিচালনা', 'खाता प्रबंधन'), esc(u.email)) + `<form class="glass pad" id="proForm" style="max-width:560px"><div class="field"><label for="fn">${L('Name', 'নাম', 'नाम')}</label><input id="fn" required maxlength="60" value="${esc(me.name)}"></div>
        <div class="field"><label for="fp">${L('Mobile number', 'মোবাইল নম্বর', 'मोबाइल नंबर')}</label><input id="fp" type="tel" required pattern="[0-9+ ]{10,15}" value="${esc(me.phone)}"></div>
        <div class="field"><label for="fa">${L('Address', 'ঠিকানা', 'पता')}</label><textarea id="fa" maxlength="250">${esc(me.address)}</textarea></div>
        <button class="btn btn-primary">${L('Save changes', 'সেভ করুন', 'सेव करें')}</button> ${DB.live ? `<button type="button" class="btn btn-ghost" id="pw">${L('Reset password', 'পাসওয়ার্ড রিসেট', 'पासवर्ड रीसेट')}</button>` : ''}</form>`;
    }
  };

  const saved = () => toast(L('Saved', 'সেভ হয়েছে', 'सेव हो गया'), 'good');
  function render() {
    const id = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'overview';
    $('#tabs').innerHTML = TABS.map(t => `<a href="#${t[0]}" class="${t[0] === id ? 'active' : ''}">${icon(t[1])}<span>${L(t[2], t[3], t[4])}</span></a>`).join('');
    $$('[data-logout]').forEach(b => { b.innerHTML = icon('out') + (b.classList.contains('btn') ? ' ' + L('Logout', 'লগআউট', 'लॉगआउट') : ''); });
    const note = DB.live ? '' : `<div class="notice">${L('Demo mode: sample data, saved only in this browser.', 'ডেমো মোড: নমুনা তথ্য, শুধু এই ব্রাউজারে থাকে।', 'डेमो मोड: नमूना डेटा, सिर्फ़ इस ब्राउज़र में।')}</div>`;
    $('#view').innerHTML = note + VIEWS[id]();
    $$('[data-cancel]').forEach(b => b.onclick = async () => {
      if (!confirm(L('Cancel this request?', 'এই অনুরোধ বাতিল করবেন?', 'यह अनुरोध रद्द करें?'))) return;
      try { await DB.cancel(orders.find(o => o.id === b.dataset.cancel)); await load(); } catch (e) { fail(); await load(); }
    });
    const savePets = async pets => { try { await DB.saveProfile({ pets }); me.pets = pets; saved(); render(); } catch (e) { fail(); } };
    $$('[data-del]').forEach(b => b.onclick = () => savePets(me.pets.filter((_, i) => i !== +b.dataset.del)));
    const pf = $('#petForm'); if (pf) pf.onsubmit = e => { e.preventDefault(); savePets([...(me.pets || []), { name: $('#pn').value.trim(), type: $('#pt').value, breed: $('#pb').value.trim(), coat: $('#pc').value }]); };
    const pr = $('#proForm'); if (pr) pr.onsubmit = async e => { e.preventDefault(); const p = { name: $('#fn').value.trim(), phone: $('#fp').value.trim(), address: $('#fa').value.trim() }; try { await DB.saveProfile(p); Object.assign(me, p); saved(); } catch (x) { fail(); } };
    const pw = $('#pw'); if (pw) pw.onclick = async () => { try { await DB.reset(DB.user().email); toast(L('Reset link sent to your email', 'ইমেলে রিসেট লিঙ্ক পাঠানো হয়েছে', 'ईमेल पर रीसेट लिंक भेजा'), 'good'); } catch (e) { fail(); } };
    const cs = $('#csv'); if (cs) cs.onclick = () => {
      const q = v => '"' + String(v == null ? '' : v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
      const rows = [['Date', 'Ref', 'Details', 'Status', 'Amount', 'Paid', 'Method'], ...orders.filter(o => !active(o) || o.paid).map(o => [date(o.createdAt), o.code, o.title, o.status, o.amount, o.paid ? 'Yes' : 'No', o.payMethod])];
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(q).join(',')).join('\n')], { type: 'text/csv' })); a.download = 'mochi-n-meow-history.csv'; a.click();
    };
  }
  async function load() { [me, orders] = await Promise.all([DB.profile(), DB.myOrders()]); render(); }
  (async () => {
    try {
      await DB.ready; const u = DB.user();
      if (!u) return location.replace('login.html');
      if (u.admin) return location.replace('admin.html');
      $$('[data-logout]').forEach(b => b.onclick = async () => { await DB.logout(); location.href = 'index.html'; });
      await load();
      addEventListener('hashchange', render); document.addEventListener('langchange', render);
    } catch (e) { console.error(e); $('#view').innerHTML = '<div class="glass pad empty-state">Could not load your account. Check your internet connection and reload.</div>'; }
  })();
})();
