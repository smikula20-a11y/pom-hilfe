/* =====================================================================
   Vercel Web Analytics (cookieless) + Filter für eigene Zugriffe.

   WARUM: Die Analytics beantworten genau eine Frage - hat der Lead
   seinen Demo-Link geöffnet? Eigene Aufrufe (Stefans Laptop/Handy,
   Familie) verrauschen das bis zur Wertlosigkeit. Bei ErgoVita war der
   Lead-Zugriff nur zufällig erkennbar, weil niemand im Haushalt iOS nutzt.

   WIE: Vercels `beforeSend`-Hook verwirft ein Event, wenn im localStorage
   der Schlüssel `va-disable` gesetzt ist. Das ist keine Erfindung - genau
   dieser Weg samt Schlüsselname steht in der Vercel-Doku
   („Web Analytics -> Redacting Sensitive Data -> Allowing users to
   opt-out of tracking"), und `window.va('beforeSend', fn)` ist dort die
   dokumentierte API für die Script-Tag-Einbindung (ohne npm/React).

   BEDIENUNG: Eine Seite dieses Bereichs einmal pro eigenem Gerät mit `?noanalytics=1`
   aufrufen -> dieses Gerät zählt auf hilfe.placeofmotion.com dauerhaft
   nicht mehr mit. `?noanalytics=0` schaltet es wieder ein.

   REIHENFOLGE (wichtig): Diese Datei muss laufen, BEVOR
   /_vercel/insights/script.js die Queue abarbeitet - sonst geht der
   erste Pageview ungefiltert raus. Deshalb steht sie in jeder Seite als
   ERSTES von zwei `defer`-Scripts:

     <script defer src="/shared/analytics.js"></script>
     <script defer src="/_vercel/insights/script.js"></script>

   `defer` lädt beide parallel, garantiert aber die Ausführung in
   Dokument-Reihenfolge. Damit kommt KEIN zusätzlicher Roundtrip in den
   kritischen Pfad - relevant für termin.html, das nach 900 ms zu
   WhatsApp weiterleitet und den Pageview vorher rausbekommen muss.

   Rein statisch, keine Dependencies (Repo-Guardrail).
   ===================================================================== */
(function () {
  "use strict";

  // Schlüsselname aus der Vercel-Doku.
  var KEY = "va-disable";

  /* ---- 1) Opt-out per URL setzen/aufheben/abfragen -------------------
     ?noanalytics=1  -> dieses Gerät zählt nicht mehr mit (dauerhaft)
     ?noanalytics=0  -> Messung für dieses Gerät wieder einschalten
     ?noanalytics    -> nur nachsehen, ändert nichts
     localStorage gilt pro Domain, nicht pro Lead-Seite: einmal irgendwo
     auf hilfe.placeofmotion.com aufrufen deckt ALLE Lead-Demos ab.        */
  var geschaltet = null;   // wurde umgeschaltet?
  var abfrage = false;     // wurde nur nachgefragt?
  try {
    // Wert optional: greift auch bei "?noanalytics" ganz ohne "=".
    var m = /[?&]noanalytics(?:=([^&#]*))?/.exec(window.location.search);
    if (m) {
      var v = m[1] == null ? "" : decodeURIComponent(m[1]).toLowerCase();
      if (v === "") {
        abfrage = true;                       // nur Stand anzeigen
      } else if (v === "0" || v === "false" || v === "off") {
        localStorage.removeItem(KEY);
        geschaltet = "an";
      } else {
        localStorage.setItem(KEY, "1");
        geschaltet = "aus";
      }
    }
  } catch (e) {
    // localStorage kann blockiert sein (Privatmodus, strenge Browser).
    // Dann bleibt es bei normaler Messung - kein Grund, die Seite zu stören.
  }

  /* ---- 2) Vercels Queue-Stub (unverändert aus der Doku) ------------- */
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };

  /* ---- 3) Der eigentliche Filter ------------------------------------ */
  window.va("beforeSend", function (event) {
    try {
      if (localStorage.getItem(KEY)) return null; // Event verwerfen
    } catch (e) {
      // kein localStorage lesbar -> im Zweifel normal messen
    }
    return event;
  });

  /* ---- 4) Sichtbare Rückmeldung ------------------------------------
     Ohne die hätte man am Handy keine Chance zu sehen, ob es gewirkt hat.

     Bewusst OBEN, bewusst BLEIBEND (erst auf Tippen weg): Die erste
     Fassung saß unten und blendete sich nach 6 s aus - beides sorgt
     dafür, dass man sie verpasst (genau so passiert, 15.07.). Eine
     Bestätigung, die man übersehen kann, ist keine Bestätigung.

     Zwei Fälle:
     • Parameter stand in der URL -> Ergebnis des Umschaltens.
     • ?noanalytics ohne Wert     -> zeigt nur den AKTUELLEN Stand an,
       ohne etwas zu ändern. Damit lässt sich jederzeit nachsehen, ob
       ein Gerät schon abgemeldet ist.
     Bei einem normalen Aufruf ohne Parameter erscheint nie etwas.       */
  if (geschaltet || abfrage) {
    var aus;
    try { aus = !!localStorage.getItem(KEY); } catch (e) { aus = false; }

    var txt;
    if (abfrage && !geschaltet) {
      txt = aus
        ? "Stand: Analytics ist für dieses Gerät AUS. Dieser Browser zählt nicht mit."
        : "Stand: Analytics ist für dieses Gerät AN. Dieser Browser zählt mit.";
    } else {
      txt = aus
        ? "Erledigt: Analytics AUS für dieses Gerät. Dieser Browser zählt ab jetzt nicht mehr mit."
        : "Erledigt: Analytics AN für dieses Gerät. Dieser Browser zählt wieder mit.";
    }

    try {
      var box = document.createElement("div");
      box.setAttribute("role", "status");
      box.setAttribute(
        "style",
        "position:fixed;left:0;right:0;top:0;z-index:2147483647;" +
        "background:" + (aus ? "#166534" : "#7C2D12") + ";color:#fff;" +
        "font:15px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;" +
        "padding:14px 16px;text-align:center;cursor:pointer;" +
        "box-shadow:0 2px 14px rgba(0,0,0,.35)"
      );
      box.appendChild(document.createTextNode(txt));
      var sub = document.createElement("div");
      sub.setAttribute("style", "opacity:.8;font-size:13px;margin-top:3px");
      sub.textContent = "Tippen zum Schließen";
      box.appendChild(sub);
      box.addEventListener("click", function () {
        if (box.parentNode) box.parentNode.removeChild(box);
      });
      (document.body || document.documentElement).appendChild(box);
    } catch (e) {
      // Rückmeldung ist Komfort, kein Muss - niemals die Seite deswegen brechen.
    }

    // Zusätzlich in die Browser-Konsole, falls die Anzeige mal nicht greift.
    try { console.log("[POM Analytics] " + txt); } catch (e) {}
  }
})();
