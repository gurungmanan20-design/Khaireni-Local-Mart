KHAIRENI LOCAL MART - FIRST WORKING FOUNDATION

Included:
- Firebase Email/Password registration and login
- Customer account creation
- Shopkeeper application submission
- Approved shop listing
- Basic PWA manifest/service worker
- Initial Firestore security rules

IMPORTANT:
1. This is a first foundation, not the finished delivery marketplace.
2. Before testing, publish firestore.rules in Firebase Console > Firestore Database > Rules.
3. Host the files on an HTTPS static host (for example GitHub Pages).
4. Firebase Authentication > Settings > Authorized domains: add your hosting domain.
5. The app currently has no admin approval screen, product management, cart, checkout, order dispatch, or eSewa/Khalti integration. Those are subsequent build steps.
6. To approve a shop in this prototype, an administrator must securely create a document in the `shops` collection with fields:
   shopName (string), address (string), phone (string), status: "approved".
   Do not open public write access to the shops collection.
7. Do not publish permissive Firestore rules. The included rules intentionally block public shop creation until a proper admin workflow is implemented.

Firebase config is in app.js. Firebase web config values are intended to be included in web apps; security comes from Authentication and Firestore Rules.
