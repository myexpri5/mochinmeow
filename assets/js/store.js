/* Data layer. Uses Firebase when configured, otherwise a DEMO stored only in this browser. */
(function () {
  'use strict';
  const C = window.FIREBASE_CONFIG, S = window.SHOP, { get, set } = window.UI;
  const live = !!(C && C.apiKey && C.projectId);
  const FLOW = { booking: ['requested', 'confirmed', 'in_progress', 'ready', 'completed'], order: ['requested', 'confirmed', 'ready', 'completed'] };
  const now = () => new Date().toISOString();
  const code = () => 'MNM-' + Date.now().toString(36).slice(-4).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase();
  const newest = a => a.sort((x, y) => String(y.createdAt).localeCompare(String(x.createdAt)));
  const fresh = o => Object.assign({ code: code(), status: 'requested', amount: null, paid: false, payMethod: '', shopNote: '', createdAt: now(), history: [{ status: 'requested', at: now() }] }, o);

  /* ---------- demo ---------- */
  function demo() {
    const day = n => new Date(Date.now() - n * 864e5).toISOString();
    const CUS = { uid: 'demo', name: 'Demo Customer', email: 'demo@example.com', phone: '9000000000', address: '', pets: [{ name: 'Bruno', type: 'Dog', breed: 'Golden Retriever', coat: 'Long' }] };
    const row = (uid, o) => Object.assign(fresh({ uid, customerName: CUS.name, phone: CUS.phone, items: [], petName: '', date: '', slot: '', notes: '' }), o);
    const seed = () => ({ users: { demo: CUS }, orders: {
      a: row('demo', { code: 'MNM-DEMO1', type: 'booking', title: 'Full Grooming · Large breed · long coat', petName: 'Bruno', status: 'in_progress', createdAt: day(1), date: day(0).slice(0, 10), slot: 'Morning', history: [{ status: 'requested', at: day(1) }, { status: 'confirmed', at: day(1) }, { status: 'in_progress', at: day(0) }] }),
      b: row('demo', { code: 'MNM-DEMO2', type: 'booking', title: 'Normal Bath · Large breed · long coat', petName: 'Bruno', status: 'completed', amount: 1500, paid: true, payMethod: 'UPI', createdAt: day(32), history: [{ status: 'completed', at: day(31) }] }),
      c: row('demo', { code: 'MNM-DEMO3', type: 'order', title: 'Drools Real Chunks in Gravy × 6', items: [{ name: 'Drools Real Chunks in Gravy', qty: 6 }], status: 'completed', amount: 300, paid: true, payMethod: 'Cash', createdAt: day(12), history: [{ status: 'completed', at: day(12) }] })
    } });
    const db = () => get('mnmw_demo', null) || seed();
    const save = d => set('mnmw_demo', d);
    const who = () => get('mnmw_demo_user', null);
    const enter = id => { set('mnmw_demo_user', id); save(db()); return Promise.resolve(); };
    const nope = () => Promise.reject(new Error('demo'));
    return {
      live: false, FLOW,
      ready: Promise.resolve(),
      user: () => { const u = who(); if (!u) return null; const admin = u === 'admin'; return { uid: u, email: admin ? S.adminEmail : CUS.email, name: admin ? 'Shop (demo)' : (db().users.demo.name), verified: true, admin }; },
      demoLogin: admin => enter(admin ? 'admin' : 'demo'),
      login: nope, register: nope, google: nope, reset: nope,
      logout: () => { set('mnmw_demo_user', null); return Promise.resolve(); },
      profile: async () => db().users.demo,
      saveProfile: async p => { const d = db(); Object.assign(d.users.demo, p); save(d); },
      myOrders: async () => newest(Object.entries(db().orders).filter(([, o]) => o.uid === 'demo').map(([id, o]) => ({ id, ...o }))),
      create: async o => { const d = db(), r = fresh({ ...o, uid: 'demo' }); d.orders['o' + Date.now()] = r; save(d); return r; },
      cancel: async o => { const d = db(), r = d.orders[o.id]; r.status = 'cancelled'; r.history.push({ status: 'cancelled', at: now() }); save(d); },
      allOrders: async () => newest(Object.entries(db().orders).map(([id, o]) => ({ id, ...o }))),
      allUsers: async () => Object.values(db().users),
      adminUpdate: async (o, patch) => { const d = db(), r = d.orders[o.id]; if (patch.status && patch.status !== r.status) r.history.push({ status: patch.status, at: now() }); Object.assign(r, patch); save(d); },
      adminCreate: async o => { const d = db(); d.orders['o' + Date.now()] = fresh(o); save(d); }
    };
  }

  /* ---------- Firebase ---------- */
  function firebase() {
    const base = 'https://www.gstatic.com/firebasejs/12.6.0/firebase-';
    let A, F, auth, db, current = null;
    const ready = (async () => {
      const [app, a, f] = await Promise.all([import(base + 'app.js'), import(base + 'auth.js'), import(base + 'firestore.js')]);
      A = a; F = f; const x = app.initializeApp(C); auth = A.getAuth(x); db = F.getFirestore(x);
      await new Promise(res => A.onAuthStateChanged(auth, u => { current = u; res(); }));
    })();
    const user = () => current && { uid: current.uid, email: current.email, name: current.displayName || (current.email || '').split('@')[0], verified: current.emailVerified, admin: current.emailVerified && (current.email || '').toLowerCase() === S.adminEmail.toLowerCase() };
    const ref = (c, id) => F.doc(db, c, id);
    const list = async q => (await F.getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
    const base_profile = () => ({ uid: current.uid, name: user().name || '', email: current.email || '', phone: '', address: '', pets: [] });
    const profile = async () => { const s = await F.getDoc(ref('users', current.uid)); return { ...base_profile(), ...(s.exists() ? s.data() : {}) }; };
    const saveProfile = p => F.setDoc(ref('users', current.uid), { ...p, uid: current.uid, email: current.email || '' }, { merge: true });
    return {
      live: true, FLOW, ready, user,
      login: async (e, p) => { await A.signInWithEmailAndPassword(auth, e, p); current = auth.currentUser; },
      register: async (name, phone, e, p) => {
        const c = await A.createUserWithEmailAndPassword(auth, e, p); current = c.user;
        await A.updateProfile(c.user, { displayName: name });
        await saveProfile({ name, phone, address: '', pets: [] });
        await A.sendEmailVerification(c.user);
      },
      google: async () => { const c = await A.signInWithPopup(auth, new A.GoogleAuthProvider()); current = c.user; await saveProfile({ name: (await profile()).name }); },
      reset: e => A.sendPasswordResetEmail(auth, e),
      logout: () => A.signOut(auth),
      profile, saveProfile,
      myOrders: async () => newest(await list(F.query(F.collection(db, 'orders'), F.where('uid', '==', current.uid)))),
      create: async o => { const r = fresh({ ...o, uid: current.uid }); await F.addDoc(F.collection(db, 'orders'), r); return r; },
      cancel: o => F.updateDoc(ref('orders', o.id), { status: 'cancelled', history: F.arrayUnion({ status: 'cancelled', at: now() }) }),
      allOrders: async () => newest(await list(F.collection(db, 'orders'))),
      allUsers: () => list(F.collection(db, 'users')),
      adminUpdate: (o, patch) => F.updateDoc(ref('orders', o.id), patch.status && patch.status !== o.status ? { ...patch, history: F.arrayUnion({ status: patch.status, at: now() }) } : patch),
      adminCreate: o => F.addDoc(F.collection(db, 'orders'), fresh(o))
    };
  }
  window.DB = live ? firebase() : demo();
})();
