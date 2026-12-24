(function () {
  'use strict';
  const { $, $$, esc, L, pick, tr, money, toast, wa, get, set, reveal } = window.UI;
  const page = document.body.dataset.page, SV = window.SERVICES;
  const on = f => { f(); document.addEventListener('langchange', f); };

  if (page === 'services.html') on(() => {
    $('#rates').innerHTML = SV.map(s => `<article class="rate glass"><h3>${s.icon} ${esc(pick(s.name))}</h3><p>${esc(pick(s.note))}</p>
      <ul>${s.options.map(o => `<li><span>${esc(pick(o[0]))}</span><b>${money(o[1])}</b></li>`).join('')}</ul>
      <a class="btn btn-ghost btn-sm" href="booking.html?service=${s.id}">${L('Book this', 'বুক করুন', 'बुक करें')}</a></article>`).join('');
  });

  if (page === 'shop.html') {
    let cat = 'all', list = get('mnmw_basket', {});
    const CATS = [['all', 'All', 'সব', 'सभी'], ['food', 'Food', 'খাবার', 'खाना'], ['treats', 'Bones & chews', 'বোনস ও চিউ', 'बोन्स और च्यूज़'], ['care', 'Grooming & hygiene', 'গ্রুমিং ও হাইজিন', 'ग्रूमिंग और हाइजीन'], ['toys', 'Toys', 'খেলনা', 'खिलौने']];
    const items = () => window.PRODUCTS.filter(p => list[p.id] > 0).map(p => ({ id: p.id, name: p.name.en, qty: list[p.id] }));
    const basket = () => {
      const it = items(), b = $('#basket');
      b.innerHTML = `<div class="card-title"><h3>${L('My list', 'আমার তালিকা', 'मेरी सूची')} (${it.length})</h3></div>` + (it.length ? `<div class="list">${it.map(i => `<div class="item"><div class="t"><b>${esc(pick(window.PRODUCTS.find(p => p.id === i.id).name))}</b></div>
        <div class="qty"><button data-q="${i.id}" data-d="-1" aria-label="Less">−</button><b>${i.qty}</b><button data-q="${i.id}" data-d="1" aria-label="More">+</button></div></div>`).join('')}</div>
        <div class="field" style="margin-top:1rem"><label for="oNote">${L('Flavour, pack size or other details', 'ফ্লেভার, প্যাক সাইজ বা অন্য তথ্য', 'फ्लेवर, पैक साइज़ या अन्य विवरण')}</label><input id="oNote" maxlength="200"></div>
        <button class="btn btn-primary" id="send">${L('Send order request', 'অর্ডার রিকোয়েস্ট পাঠান', 'ऑर्डर अनुरोध भेजें')}</button>`
        : `<div class="empty-state">${L('Your list is empty. Add products above.', 'তালিকা খালি। উপরে প্রোডাক্ট যোগ করুন।', 'सूची खाली है। ऊपर प्रोडक्ट जोड़ें।')}</div>`);
      $$('[data-q]', b).forEach(x => x.onclick = () => change(x.dataset.q, +x.dataset.d));
      const s = $('#send'); if (s) s.onclick = send;
    };
    const change = (id, d) => { list[id] = Math.max(0, Math.min(99, (list[id] || 0) + d)); if (!list[id]) delete list[id]; set('mnmw_basket', list); basket(); };
    async function send() {
      const it = items(), note = $('#oNote').value.trim(), btn = $('#send'); btn.disabled = true;
      const text = 'Hello mochi n meow! I would like to order:\n' + it.map(i => `• ${i.name} × ${i.qty}`).join('\n') + (note ? '\nDetails: ' + note : '');
      let ref = '';
      try {
        await window.DB.ready; const u = window.DB.user();
        if (window.DB.live && u && !u.admin) {
          const p = await window.DB.profile();
          ref = (await window.DB.create({ type: 'order', title: it.map(i => `${i.name} × ${i.qty}`).join(', '), items: it, notes: note, customerName: p.name, phone: p.phone, petName: '', date: '', slot: '' })).code;
        }
      } catch (e) { toast(L('Could not save to your account. You can still send it on WhatsApp.', 'অ্যাকাউন্টে সেভ হয়নি। হোয়াটসঅ্যাপে পাঠাতে পারেন।', 'खाते में सेव नहीं हुआ। व्हाट्सएप पर भेज सकते हैं।'), 'bad'); }
      list = {}; set('mnmw_basket', list);
      $('#basket').innerHTML = `<div class="empty-state"><p>${ref ? L(`Saved to your account as ${esc(ref)}.`, `অ্যাকাউন্টে সেভ হয়েছে: ${esc(ref)}`, `खाते में सेव हुआ: ${esc(ref)}`) : L('One more step: send it to the shop on WhatsApp.', 'আর এক ধাপ: হোয়াটসঅ্যাপে দোকানে পাঠান।', 'एक कदम और: व्हाट्सएप पर दुकान को भेजें।')}</p><br>
        <a class="btn btn-primary" target="_blank" rel="noopener" href="${esc(wa(text + (ref ? '\nRef: ' + ref : '')))}">${L('Send on WhatsApp', 'হোয়াটসঅ্যাপে পাঠান', 'व्हाट्सएप पर भेजें')}</a></div>`;
    }
    on(() => {
      $('#cats').innerHTML = CATS.map(c => `<button class="fchip ${c[0] === cat ? 'on' : ''}" data-c="${c[0]}">${L(c[1], c[2], c[3])}</button>`).join('');
      $('#products').innerHTML = window.PRODUCTS.filter(p => cat === 'all' || p.cat === cat).map(p => `<article class="prod glass"><div class="pic">${p.img ? `<img src="${p.img}" alt="${esc(p.name.en)}" loading="lazy">` : p.icon}</div>
        <div><span class="chip info">${esc(p.badge)}</span><h3>${esc(pick(p.name))}</h3><p>${esc(pick(p.desc))}</p><button class="btn btn-ghost btn-sm" data-add="${p.id}">+ ${L('Add to list', 'তালিকায় যোগ করুন', 'सूची में जोड़ें')}</button></div></article>`).join('');
      $$('[data-c]').forEach(b => b.onclick = () => { cat = b.dataset.c; document.dispatchEvent(new Event('langchange')); });
      $$('[data-add]').forEach(b => b.onclick = () => { change(b.dataset.add, 1); toast(L('Added to your list', 'তালিকায় যোগ হয়েছে', 'सूची में जोड़ा गया'), 'good'); });
      basket();
    });
  }

  if (page === 'booking.html') {
    const sv = $('#bService'), op = $('#bOption');
    const cur = () => SV.find(s => s.id === sv.value) || SV[0];
    const price = () => { $('#bPrice').textContent = money(cur().options[op.value || 0][1]); };
    const options = () => { const v = op.value; op.innerHTML = cur().options.map((o, i) => `<option value="${i}">${esc(pick(o[0]))} — ${money(o[1])}</option>`).join(''); if (v && v < cur().options.length) op.value = v; price(); };
    on(() => {
      const v = sv.value || new URLSearchParams(location.search).get('service') || 'normal';
      sv.innerHTML = SV.map(s => `<option value="${s.id}">${esc(pick(s.name))}</option>`).join('');
      sv.value = SV.some(s => s.id === v) ? v : 'normal'; options();
    });
    sv.onchange = () => { op.value = 0; options(); }; op.onchange = price;
    const d = new Date(); $('#bDate').min = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    (async () => {
      try {
        await window.DB.ready; const u = window.DB.user(); if (!u || u.admin) return;
        const p = await window.DB.profile();
        if (!$('#bName').value) $('#bName').value = p.name || '';
        if (!$('#bPhone').value) $('#bPhone').value = p.phone || '';
        $('#myPets').innerHTML = (p.pets || []).map(x => `<option value="${esc(x.name + (x.breed ? ' (' + x.breed + ')' : ''))}">`).join('');
      } catch (e) {}
    })();
    $('#bookForm').onsubmit = async e => {
      e.preventDefault();
      const f = e.target, btn = f.querySelector('button'); btn.disabled = true;
      const v = id => $(id).value.trim(), s = cur(), o = s.options[op.value];
      const title = `${s.name.en} · ${o[0].en}`;
      const text = `Hello mochi n meow! Booking request\n• Name: ${v('#bName')}\n• Mobile: ${v('#bPhone')}\n• Pet: ${v('#bPet')}\n• Service: ${title} (${money(o[1])})\n• Date: ${v('#bDate')} (${v('#bSlot')})\n• Notes: ${v('#bNotes') || 'None'}`;
      let ref = '', user = null;
      try {
        await window.DB.ready; user = window.DB.user();
        if (window.DB.live && user && !user.admin) ref = (await window.DB.create({ type: 'booking', title, items: [], customerName: v('#bName'), phone: v('#bPhone'), petName: v('#bPet'), date: v('#bDate'), slot: v('#bSlot'), notes: v('#bNotes') })).code;
      } catch (err) { toast(L('Could not save online. Please send it on WhatsApp.', 'অনলাইনে সেভ হয়নি। হোয়াটসঅ্যাপে পাঠান।', 'ऑनलाइन सेव नहीं हुआ। व्हाट्सएप पर भेजें।'), 'bad'); }
      btn.disabled = false; f.hidden = true;
      const done = $('#bookDone'); done.hidden = false;
      done.innerHTML = `<h2>${ref ? L('Request received', 'অনুরোধ পাওয়া গেছে', 'अनुरोध मिल गया') : L('One more step', 'আর এক ধাপ', 'एक कदम और')}</h2>
        <p style="margin:.8rem 0 1.2rem">${ref ? L(`Reference ${esc(ref)}. Track it in My account.`, `রেফারেন্স ${esc(ref)}। আমার অ্যাকাউন্টে ট্র্যাক করুন।`, `रेफ़रेंस ${esc(ref)}। मेरा खाता में ट्रैक करें।`) : L('Send your request to the shop on WhatsApp. It is booked once the shop confirms.', 'হোয়াটসঅ্যাপে অনুরোধটি পাঠান। দোকান নিশ্চিত করলে বুকিং হবে।', 'व्हाट्सएप पर अनुरोध भेजें। दुकान की पुष्टि पर बुकिंग होगी।')}</p>
        <div class="cta" style="justify-content:center"><a class="btn btn-primary" target="_blank" rel="noopener" href="${esc(wa(text + (ref ? '\nRef: ' + ref : '')))}">${L('Send on WhatsApp', 'হোয়াটসঅ্যাপে পাঠান', 'व्हाट्सएप पर भेजें')}</a>
        ${ref ? `<a class="btn btn-ghost" href="account.html#orders">${L('Track', 'ট্র্যাক', 'ट्रैक')}</a>` : `<button class="btn btn-ghost" id="edit">${L('Edit details', 'তথ্য বদলান', 'विवरण बदलें')}</button>`}</div>`;
      const ed = $('#edit'); if (ed) ed.onclick = () => { done.hidden = true; f.hidden = false; };
      done.scrollIntoView({ block: 'center' });
    };
  }

  if (page === 'contact.html') {
    on(() => { $('#hours').textContent = window.SHOP.hours || L('Call us to confirm timings', 'সময় জানতে ফোন করুন', 'समय जानने के लिए कॉल करें'); });
    $('#msgForm').onsubmit = e => { e.preventDefault(); window.open(wa(`Hello mochi n meow! I am ${$('#mName').value}.\n${$('#mText').value}`), '_blank', 'noopener'); };
  }
})();
