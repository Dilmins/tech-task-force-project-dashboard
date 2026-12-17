// Connects the dashboard to a shared Firebase database behind one team password.
(function () {
  "use strict";
  var cfg = window.DASHBOARD_CONFIG;

  function closeGate() { var g = document.getElementById("gate"); if (g) g.remove(); }
  function gate(inner) {
    var g = document.getElementById("gate");
    if (!g) { g = document.createElement("div"); g.id = "gate"; g.className = "scrim"; document.body.appendChild(g); }
    g.innerHTML = '<div class="dlg" style="padding:20px;gap:10px">' + inner + "</div>";
    return g;
  }

  // An open eye while the password is hidden; a crossed-out eye while it is visible.
  function eye(crossed) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>' +
      (crossed ? '<line x1="3" y1="3" x2="21" y2="21"/>' : "") + "</svg>";
  }

  // Says why sign-in failed, so the fix is clear.
  function reason(code) {
    code = code || "unknown";
    var text = {
      "auth/operation-not-allowed": "Email/Password sign-in is switched off in Firebase.",
      "auth/configuration-not-found": "Authentication isn't set up in Firebase yet.",
      "auth/user-disabled": "The team user is disabled in Firebase.",
      "auth/too-many-requests": "Too many tries. Wait a few minutes, then try again.",
      "auth/network-request-failed": "No connection. Check your internet and try again."
    }[code];
    if (!text) text = "Wrong password, or the user " + cfg.teamEmail + " hasn't been added in Firebase.";
    return text + " (" + code + ")";
  }

  function showLogin(auth) {
    var g = gate('<h2>Tech Task Force projects</h2><form id="login" class="row"><input type="password" id="pw" required autocomplete="current-password" placeholder="Team password" aria-label="Team password" autocapitalize="off" autocorrect="off" spellcheck="false" style="flex:1;min-width:150px;min-height:40px"><button type="button" id="pwshow" aria-controls="pw" aria-pressed="false" aria-label="Show password" title="Show password" style="min-height:40px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;padding:0">' + eye(false) + '</button><button class="primary" type="submit" style="min-height:40px">Open</button></form><div class="meta" id="loginmsg" role="alert"></div>');
    g.querySelector("#pwshow").addEventListener("click", function () {
      var pw = g.querySelector("#pw"), show = pw.type === "password";
      pw.type = show ? "text" : "password";
      var label = show ? "Hide password" : "Show password";
      this.innerHTML = eye(show);
      this.setAttribute("aria-label", label);
      this.title = label;
      this.setAttribute("aria-pressed", String(show));
      pw.focus();
    });
    g.querySelector("#login").addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = g.querySelector("#loginmsg");
      msg.textContent = "Checking...";
      auth.signInWithEmailAndPassword(cfg.teamEmail, g.querySelector("#pw").value)
        .catch(function (err) { msg.textContent = reason(err && err.code); });
    });
    g.querySelector("#pw").focus();
  }

  function addSignOut(auth) {
    var menu = document.querySelector("#hmenu .menu");
    if (!menu || document.getElementById("btnOut")) return;
    var b = document.createElement("button");
    b.id = "btnOut"; b.textContent = "Sign out";
    b.addEventListener("click", function () { auth.signOut(); });
    menu.appendChild(b);
  }

  function connect() {
    if (!cfg || !cfg.firebase || /PASTE/.test(cfg.firebase.apiKey)) {
      gate("<h2>Setup not finished</h2><p>Add the Firebase settings to config.js. The steps are in the README.</p>");
      return Promise.resolve(null);
    }
    if (!window.firebase) {
      gate("<h2>Can't load</h2><p>Check your internet connection, then reload the page.</p>");
      return Promise.resolve(null);
    }
    firebase.initializeApp(cfg.firebase);
    // Open access: no password. Only works when the Firestore rules allow it too.
    if (cfg.openAccess === true) return Promise.resolve(firebase.firestore());
    var auth = firebase.auth();
    return new Promise(function (resolve) {
      var open = false;
      auth.onAuthStateChanged(function (user) {
        if (user) {
          closeGate(); addSignOut(auth);
          if (!open) { open = true; resolve(firebase.firestore()); }
        } else if (open) {
          location.reload();
        } else {
          showLogin(auth);
        }
      });
    });
  }

  var downloads = {
    save: function (o) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(o.data);
      a.download = o.filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      return Promise.resolve();
    }
  };

  // The dashboard asks for its database and file saving through this small interface.
  var db;
  window.claude = {
    use: function (name) {
      if (name === "db") return db || (db = connect());
      if (name === "downloads") return Promise.resolve(downloads);
      return Promise.resolve(null);
    }
  };
})();
