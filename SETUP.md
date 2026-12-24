# mochi n meow website: how to put it live

## 1. Upload (about 5 minutes)
1. Unzip the download.
2. Open https://github.com/myexpri5/mochinmeow → **Add file → Upload files**.
3. Drag in everything *inside* the unzipped folder (including the `assets` folder), then **Commit changes**.
4. Wait a few minutes and open https://myexpri5.github.io/mochinmeow/

The new `index.html` replaces the old one. Your current publishing workflow stays as it is.
The old large photos (Logo.png, cf.jpg, cng.jpg, cng.png, 3.png, 3.jpeg) are no longer used and can be deleted.

The site now runs in **demo mode**: booking and orders go to WhatsApp, and the account pages show sample data.

## 2. Switch on real customer accounts (about 20 minutes, free Firebase plan)
1. Go to https://console.firebase.google.com with themochinmeow@gmail.com → **Create a project**.
2. In the project, add a **Web app** (the `</>` icon). Copy the `apiKey`, `authDomain`, `projectId` and `appId`.
3. Paste them into `assets/js/config.js` (on GitHub: open the file → pencil icon → Commit).
   These values are meant to be public. The rules in step 6 are what protect the data.
4. **Authentication → Sign-in method**: enable **Email/Password** and **Google**.
5. **Authentication → Settings → Authorized domains**: add `myexpri5.github.io`.
6. **Firestore Database → Create database** (production mode, region Mumbai `asia-south1`).
   Open the **Rules** tab, paste the whole of `firestore.rules`, and **Publish**.

Do not skip step 6.

## 3. Test before telling customers
1. Create a customer account with a second email and make a test booking.
2. Open `.../mochinmeow/admin.html`, sign in with Google as themochinmeow@gmail.com, and confirm the booking.
3. Check the customer account shows the new status.
4. While signed in as the customer, admin.html must refuse to open the desk.

## Daily use: Shop Desk (admin.html)
* Change status (Confirmed → Grooming → Ready → Completed), enter the amount, choose how it was paid, **Save**.
* **WhatsApp** on each card opens a ready-made status message.
* Walk-in sales can be added for customers who have an account.

## Editing
* Prices and products: `assets/js/data.js`
* Phone, address, opening hours: `assets/js/config.js`
* The phone number, email and address are also written in `contact.html`.
* Prices quoted in text (home page cards, FAQ) are in `index.html` and `faq.html`.
