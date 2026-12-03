// Paste your Firebase web app settings here (Firebase console > Project settings > Your apps).
// These values identify the project. They are not a password; access is controlled by firestore.rules.
window.DASHBOARD_CONFIG = {
  firebase: {
    apiKey: "PASTE_API_KEY",
    authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
    projectId: "PASTE_PROJECT_ID",
    appId: "PASTE_APP_ID"
  },
  // The one shared sign-in you create under Authentication > Users.
  // Visitors only type its password. Use the same address in firestore.rules.
  teamEmail: "team@dashboard.example"
};
