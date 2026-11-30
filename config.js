/* ============ URBAN DRIP — SETTINGS (edit this file only) ============ */
window.UD_CONFIG = {
  // WhatsApp number that receives orders (international format, no +)
  whatsapp: '213550340944',

  // Firebase (Firestore + Authentication). Paste the values from
  // Firebase console → Project settings → Your apps → Web app config.
  // Leave empty: the shop shows the built-in models and orders go to WhatsApp only.
  // Stock from the Urban Drip phone app (its Firebase project). The app publishes, for each model,
  // which sizes are available (yes/no). Products linked to an app model show exactly those sizes.
  stockApp: { projectId: 'urban-drip-adcf6', apiKey: 'AIzaSyDo0spvc1m06wfyBMyv4NNDDMq1Xg_BCuY' },

  firebase: { projectId: 'urban-web-d6e00', apiKey: 'AIzaSyDxPuM1-tOUbp3bPP8yarXO6_2LRRKrfGk' },

  // Exact E-COM Delivery prices for this account, per wilaya: [domicile, stop desk] in DA.
  // null = E-COM does not deliver there. Read from the E-COM seller space on 29 Nov 2026.
  // Prices saved in admin → Livraison (Firebase) replace these.
  rates: {
    1:[1300,900], 2:[750,450], 3:[900,550], 4:[800,450], 5:[800,450], 6:[750,450],
    7:[950,550], 8:[1100,700], 9:[650,400], 10:[700,450], 11:[1600,1100], 12:[850,500],
    13:[800,500], 14:[850,450], 15:[700,450], 16:[500,400], 17:[900,550], 18:[750,450],
    19:[750,450], 20:[850,500], 21:[800,450], 22:[800,450], 23:[800,450], 24:[850,450],
    25:[750,450], 26:[700,450], 27:[800,450], 28:[800,500], 29:[800,450], 30:[950,600],
    31:[750,450], 32:[1100,700], 33:[1500,1100], 34:[750,450], 35:[700,450], 36:[850,450],
    37:[1500,950], 38:[800,500], 39:[950,600], 40:[850,500], 41:[850,500], 42:[450,300],
    43:[850,450], 44:[800,450], 45:[1100,600], 46:[850,450], 47:[950,550], 48:[800,450],
    49:[1400,750], 50:[null,null], 51:[950,550], 52:[1300,800], 53:[1500,1100], 54:[null,null],
    55:[950,600], 56:[2200,1550], 57:[950,700], 58:[1000,700],
  },

  // Backup delivery prices in DA, used only for wilayas without a price in admin → Livraison.
  // A = Tipaza, Alger, Blida, Boumerdès · B = Nord · C = Hauts plateaux · D = Sud
  zones: { A:{dom:500,bur:350}, B:{dom:700,bur:450}, C:{dom:850,bur:550}, D:{dom:1200,bur:800} },
};

/* Firestore security rules to paste in Firebase console → Firestore → Rules
   (replace the e-mail with the admin account you create in Authentication):

rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function isAdmin() { return request.auth != null && request.auth.token.email == 'mkrhichem@gmail.com'; }
    match /products/{id}      { allow read: if true; allow write: if isAdmin(); }
    match /productPhotos/{id} { allow read: if true; allow write: if isAdmin(); }
    match /brands/{id}        { allow read: if true; allow write: if isAdmin(); }
    match /slides/{id}        { allow read: if true; allow write: if isAdmin(); }
    match /settings/{id}      { allow read: if true; allow write: if isAdmin(); }
    match /orders/{id}        { allow create: if true; allow read, update, delete: if isAdmin(); }
  }
}
*/
