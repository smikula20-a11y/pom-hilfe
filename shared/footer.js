/* =====================================================================
   footer.js - Rechtslinks auf jeder Seite des Hilfebereichs.

   WARUM AUF JEDER SEITE
   Der Bereich gehoert zu einem kommerziellen Angebot. Damit greift die
   Impressumspflicht (§ 5 ECG, dazu § 25 MedienG), und die verlangt
   "leicht und unmittelbar auffindbar". Jede Seite hier ist einzeln
   verlinkbar - der Kunde kommt oft direkt auf eine Unterseite und sieht
   die Startseite nie.

   Die Rechtstexte selbst leben auf der Wurzel-Website und werden dort
   gepflegt. Hier stehen nur absolute Links - zwei Fassungen desselben
   Textes driften sonst auseinander, und die veraltete steht dann auf der
   Seite, die ein Fremder zuerst sieht.

   ⚠️ WARUM DIE LINKS HIER DRIN STEHEN UND NICHT IN EINER EIGENEN DATEI
   In pom-demo kommen sie aus p/shared/state.js. Diese Datei traegt dort
   aber auch den Founding-Member-Zaehler, den Checkout-Schalter und den
   Kampagnen-Calendly-Link - alles Zustand der Briefkampagne, den in
   einem Kundenbereich niemand pflegt. Waere sie mitkopiert worden,
   stuende hier in einem Jahr eine Zahl aus dem August 2026. Drei Links
   brauchen keine eigene Datenschicht.
   ===================================================================== */
(function () {
  "use strict";

  var LINKS = {
    "hilfe-impressum":   "https://placeofmotion.com/impressum",
    "hilfe-datenschutz": "https://placeofmotion.com/datenschutz",
    "hilfe-agb":         "https://placeofmotion.com/agb"
  };

  function fuellen() {
    for (var id in LINKS) {
      if (!Object.prototype.hasOwnProperty.call(LINKS, id)) continue;
      var e = document.getElementById(id);
      if (e) e.href = LINKS[id];
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fuellen);
  } else {
    fuellen();
  }
})();
