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

  function showLogin(auth) {
    var g = gate('<h2>My Projects Dashboard</h2><form id="login" class="row"><input type="password" id="pw" required autocomplete="current-password" placeholder="Team password" aria-label="Team password" autocapitalize="off" autocorrect="off" spellcheck="false" style="flex:1;min-width:150px;min-height:40px"><button type="button" id="pwshow" aria-controls="pw" aria-pressed="false" style="min-height:40px;min-width:64px">Show</button><button class="primary" type="submit" style="min-height:40px">Open</button></form><div class="meta" id="loginmsg" role="alert"></div>');
    g.querySelector("#pwshow").addEventListener("click", function () {
      var pw = g.querySelector("#pw"), show = pw.type === "password";
      pw.type = show ? "text" : "password";
      this.textContent = show ? "Hide" : "Show";
      this.setAttribute("aria-pressed", String(show));
      pw.focus();
    });
    g.querySelector("#login").addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = g.querySelector("#loginmsg");
      msg.textContent = "Checking...";
      auth.signInWithEmailAndPassword(cfg.teamEmail, g.querySelector("#pw").value)
        .catch(function () { msg.textContent = "That password didn't work. Check it and try again."; });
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
