/* Shop Desk — owner only. Access is enforced by firestore.rules, not by this file. */
(function () {
  'use strict';
  const { $, $$, esc, money, toast } = window.UI;
  const DB = window.DB, S = window.SHOP, desk = $('#desk');
  const NAMES = { requested: 'New request', confirmed: 'Confirmed', in_progress: 'Grooming', ready: 'Ready', completed: 'Completed', cancelled: 'Cancelled' };
  const METHODS = ['', 'Cash', 'UPI', 'Card'];
  let orders = [], users = [], filter = 'open';
  const fail = e => { console.error(e); toast('Could not save or load. Check your connection and Firestore rules.', 'bad'); };
  const date = s => s ? new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '';
  const phone = p => { const d = String(p || '').replace(/\D/g, ''); return d.length === 10 ? '91' + d : d; };
  const opt = (list, cur, label) => list.map(v => `<option value="${v}" ${v === cur ? 'selected' : ''}>${label ? label(v) : v}</option>`).join('');
  const amountOf = v => v === '' ? null : Math.max(0, Number(v));
  const isOpen = o => !['completed', 'cancelled'].includes(o.status);

  function card(o) {
    const flow = [...(DB.FLOW[o.type] || DB.FLOW.order), 'cancelled'];
    const msg = `Hello ${o.customerName}, your mochi n meow request ${o.code} is now: ${NAMES[o.status] || o.status}.`;
    return `<form class="lv glass" data-id="${esc(o.id)}"><div class="lv-top"><div><b>${esc(o.title)}</b><br><small>${esc(o.code)} · ${esc(o.customerName)} · ${esc(o.phone)}${o.petName ? ' · ' + esc(o.petName) : ''} · raised ${date(o.createdAt)}${o.date ? ' · visit ' + date(o.date) + ' ' + esc(o.slot) : ''}</small>${o.notes ? `<p>“${esc(o.notes)}”</p>` : ''}</div>
      ${phone(o.phone) ? `<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://wa.me/${phone(o.phone)}?text=${encodeURIComponent(msg)}">WhatsApp</a>` : ''}</div>
      <div class="deskrow"><div class="field"><label>Status<select name="status">${opt(flow, o.status, v => NAMES[v])}</select></label></div><div class="field"><label>Amount ₹<input name="amount" type="number" min="0" step="1" value="${o.amount == null ? '' : +o.amount}"></label></div>
      <div class="field"><label>Payment<select name="pay">${opt(METHODS, o.paid ? o.payMethod : '', v => v || 'Not paid')}</select></label></div><button class="btn btn-primary btn-sm">Save</button></div>
      <input class="note-in" name="note" maxlength="200" placeholder="Note the customer will see" value="${esc(o.shopNote)}"></form>`;
  }

  function render() {
    const month = new Date().toISOString().slice(0, 7), today = new Date().toLocaleDateString('en-CA');
    const stat = (a, v) => `<div class="stat glass"><small>${a}</small><div class="v">${v}</div></div>`;
    const shown = orders.filter(o => filter === 'all' || (filter === 'open' ? isOpen(o) : !isOpen(o)));
    desk.innerHTML = (DB.live ? '' : '<div class="notice">Demo mode: sample data only. Real customer requests appear here after Firebase is set up (see SETUP.md).</div>') +
      `<div class="grid g-stats">${stat('New requests', orders.filter(o => o.status === 'requested').length)}${stat('Open', orders.filter(isOpen).length)}${stat('Visits today', orders.filter(o => o.date === today && o.status !== 'cancelled').length)}${stat('Paid, raised this month', money(orders.filter(o => o.paid && String(o.createdAt).startsWith(month)).reduce((a, o) => a + (+o.amount || 0), 0)))}</div>
      <div class="toolbar"><div class="seg">${[['open', 'Open'], ['closed', 'Closed'], ['all', 'All']].map(f => `<button data-f="${f[0]}" class="${filter === f[0] ? 'on' : ''}">${f[1]}</button>`).join('')}</div><button class="btn btn-ghost btn-sm" id="reload">Refresh</button></div>
      <div class="list">${shown.map(card).join('') || '<div class="glass empty-state">Nothing here.</div>'}</div>
      <form class="glass pad" id="walkin"><div class="card-title"><h3>Record a walk-in sale or service</h3></div>${users.length ? `<div class="row2">
        <div class="field"><label>Customer<select name="uid" required>${users.map(u => `<option value="${esc(u.uid)}">${esc(u.name)} · ${esc(u.phone || u.email)}</option>`).join('')}</select></label></div>
        <div class="field"><label>What was it?<input name="title" required maxlength="120"></label></div>
        <div class="field"><label>Type<select name="type"><option value="order">Product sale</option><option value="booking">Grooming</option></select></label></div>
        <div class="field"><label>Amount ₹<input name="amount" type="number" min="0" required></label></div>
        <div class="field"><label>Paid by<select name="pay">${opt(METHODS, 'Cash', v => v || 'Not paid')}</select></label></div></div><button class="btn btn-primary">Add to customer history</button>` : '<div class="empty-state">No registered customers yet.</div>'}</form>
      <div class="glass pad"><div class="card-title"><h3>Customers (${users.length})</h3></div><div class="tbl-wrap"><table><thead><tr><th>Name</th><th>Mobile</th><th>Email</th><th>Pets</th></tr></thead><tbody>${users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.phone)}</td><td>${esc(u.email)}</td><td>${esc((u.pets || []).map(p => p.name).join(', '))}</td></tr>`).join('')}</tbody></table></div></div>`;
    $$('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; render(); });
    $('#reload').onclick = () => load().then(() => toast('Updated', 'good')).catch(fail);
    $$('form[data-id]').forEach(f => f.onsubmit = async e => {
      e.preventDefault(); const o = orders.find(x => x.id === f.dataset.id), el = f.elements;
      const amount = amountOf(el.amount.value), pay = el.pay.value;
      if (pay && amount == null) return toast('Enter the amount before marking it paid.', 'bad');
      try { await DB.adminUpdate(o, { status: el.status.value, amount, paid: !!pay, payMethod: pay, shopNote: el.note.value.trim() }); await load(); toast('Saved', 'good'); } catch (x) { fail(x); }
    });
    const w = $('#walkin'); w.onsubmit = async e => {
      e.preventDefault(); const el = w.elements; if (!el.uid) return;
      const u = users.find(x => x.uid === el.uid.value), pay = el.pay.value, done = new Date().toISOString();
      try { await DB.adminCreate({ uid: u.uid, customerName: u.name, phone: u.phone || '', type: el.type.value, title: el.title.value.trim(), items: [], petName: '', date: '', slot: '', notes: '', status: 'completed', amount: amountOf(el.amount.value), paid: !!pay, payMethod: pay, history: [{ status: 'completed', at: done }] }); await load(); toast('Added', 'good'); } catch (x) { fail(x); }
    };
  }
  async function load() { [orders, users] = await Promise.all([DB.allOrders(), DB.allUsers()]); render(); }

  const gate = (html) => { desk.innerHTML = `<div class="glass pad" style="max-width:460px;margin:3rem auto;text-align:center">${html}</div>`; };
  async function start() {
    const u = DB.user(), out = $('#deskOut');
    out.hidden = !u; out.onclick = async () => { await DB.logout(); location.reload(); };
    if (u && u.admin) return load().catch(fail);
    if (!DB.live) { gate('<h2>Shop Desk</h2><p style="margin:1rem 0">Demo mode. Open it with sample data.</p><button class="btn btn-primary" id="dg">Open demo Shop Desk</button>'); $('#dg').onclick = async () => { await DB.demoLogin(true); start(); }; return; }
    gate(`<h2>Owner sign-in</h2><p style="margin:1rem 0">Only <b>${esc(S.adminEmail)}</b> can open this page.${u ? ' You are signed in as ' + esc(u.email) + '.' : ''}</p><button class="btn btn-primary" id="g">Sign in with Google</button>`);
    $('#g').onclick = async () => { try { await DB.google(); start(); } catch (e) { fail(e); } };
  }
  DB.ready.then(start).catch(fail);
})();
