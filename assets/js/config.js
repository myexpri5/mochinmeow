/* ================= SHOP SETTINGS — edit this file ================= */
window.SHOP = {
  name: 'mochi n meow',
  phone: '919830156503',            // with country code, digits only
  phoneShow: '+91 98301 56503',
  email: 'themochinmeow@gmail.com',
  address: 'Rangoli Hall, B-9/1, I.T.I. More, Block B, Kalyani, West Bengal',
  map: 'https://maps.app.goo.gl/3ptx5JWLwRHrmEYq5?g_st=aw',
  hours: '',                        // e.g. '10 AM – 8 PM, all days'. Left empty = "call to confirm"
  staffPortal: 'https://myexpri5.github.io/mochinmeow2/index.html',

  // The Google account allowed to open the Shop Desk (admin.html).
  // If you change it, change it in firestore.rules too.
  adminEmail: 'themochinmeow@gmail.com'
};

/* Paste your Firebase web config here to switch on real customer accounts
   (see SETUP.md). While apiKey is empty the site runs in DEMO mode. */
window.FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDdIFSwUnCab3dH31ATMtM2Mvl48jZr5pw',
  authDomain: 'mochi-n-meow.firebaseapp.com',
  projectId: 'mochi-n-meow',
  appId: '1:771179303478:web:b3bf698f07c3636a9f3e97'
};
