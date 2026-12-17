// Paste your Firebase web app settings here (Firebase console > Project settings > Your apps).
// These values identify the project. They are not a password; access is controlled by firestore.rules.
window.DASHBOARD_CONFIG = {
  firebase: {
    apiKey: "AIzaSyC8ZR99gCuxFRoSszS1Nl7jRL8wpoRu2gA",
    authDomain: "t2030-dashboard.firebaseapp.com",
    projectId: "t2030-dashboard",
    appId: "1:572885861441:web:57f9e63da03637508bb2c0"
  },
  // The one shared sign-in you create under Authentication > Users.
  // Visitors only type its password. Use the same address in firestore.rules.
  teamEmail: "team@dashboard.example",
  // true = no password (the Firestore rules must allow open access). false = ask for the team password.
  openAccess: true
};
