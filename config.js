/* ============ URBAN DRIP — SETTINGS (edit this file only) ============ */
window.UD_CONFIG = {
  // WhatsApp number that receives orders (international format, no +)
  whatsapp: '213550340944',

  // Firebase (Firestore + Authentication). Paste the values from
  // Firebase console → Project settings → Your apps → Web app config.
  // Leave empty: the shop shows the built-in models and orders go to WhatsApp only.
  firebase: { projectId: 'urban-web-d6e00', apiKey: 'AIzaSyDxPuM1-tOUbp3bPP8yarXO6_2LRRKrfGk' },

  // Delivery prices in DA — REPLACE with your E-com Delivery tariffs.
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
    match /orders/{id}        { allow create: if true; allow read, update, delete: if isAdmin(); }
  }
}
*/
