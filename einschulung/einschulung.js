/* =====================================================================
   einschulung.js - die zwei Dinge auf der Seite, die sich aendern.

   Die Anleitung selbst steht als Klartext in index.html und NICHT hier
   in einer Datenstruktur. Das ist Absicht: Jeder Satz gehoert zu genau
   einem Nachbau eines App-Dialogs, und beide veralten gemeinsam. Lebt
   der Satz in einer Datei und das Bild in einer anderen, wird beim
   naechsten Umbau eines von beiden vergessen - und die Seite behauptet
   dann etwas, das der Nachbau daneben widerlegt.

   Hier stehen nur die zwei Werte, die man ohne Blick auf die App
   nachziehen kann.
   ===================================================================== */
(function () {
  "use strict";

  /* ⚠️ DAS DATUM IST EIN VERSPRECHEN, KEIN SCHMUCK.
     Es steht sichtbar auf der Seite und sagt dem Leser, wie alt die
     Anleitung ist. Regel dazu: Wer in place-of-motion den Praxis-Daten-
     Dialog, den Upload-Dialog oder die Plan-Vergabe anfasst, geht diese
     Strecke nach und setzt das Datum neu. Eine veraltete Anleitung ist
     schlechter als gar keine - sie schickt den Kunden an eine Stelle,
     die es nicht mehr gibt, und er glaubt dann, er sei zu doof.

     Geprueft gegen:
       src/components/PracticeDataModal.tsx  (Reiter "Branding" / "Honorardaten")
       src/components/VideoUploadModal.tsx   (Dialog "Eigene Übung")
       src/components/PatientManager.tsx     (Dialog "Neuer Patient": Name
         Pflicht, E-Mail optional, Adresse hinter dem Aufklapper)
       src/components/PaymentStatusMenu.tsx  (Ausstehend/Bezahlt, Bezahldatum
         rueckdatierbar)
       src/components/InvoicesView.tsx       (Uebersicht "Honorarnoten",
         Filter und CSV-Export)
       src/components/PlanAssignmentModal.tsx (Patient / Plan / Vergabe; dort
         auch requireIban: paymentMethod === 'transfer' - die IBAN ist NUR
         bei Ueberweisung Pflicht, obwohl der Dialog den Stern immer zeigt)
       src/utils/businessDataValidation.ts   (Pflichtfelder Name, Adresse, IBAN)
       src/utils/invoiceGenerator.ts         (was tatsaechlich gedruckt wird:
         Telefon/E-Mail/Steuernummer nur wenn gefuellt, Bankblock nur bei
         Ueberweisung, Leistungsbezeichnung mit Code-Rueckfall) */
  var GEPRUEFT_AM = "20.08.2026";

  /* Terminlink fuer die Einschulung.

     ⚠️ BEWUSST LEER, NICHT VERGESSEN. POM_STATE.links.termin zeigt auf
     das 20-Minuten-Erstgespraech der Brief-Kampagne - das ist ein
     Verkaufstermin fuer Fremde, nicht die Einschulung eines zahlenden
     Kunden. Diesen Link hier einzusetzen waere bequem und falsch: Der
     Kunde bucht dann einen Slot, der fuer etwas anderes gedacht ist.

     Solange der Wert leer ist, zeigt die Seite statt eines Knopfes eine
     Textzeile. Sobald es ein eigenes Calendly-Event gibt, hier eintragen
     - eine Zeile, kein Umbau.

     19.08.2026: eigenes Event von Stefan nachgereicht ("muesste passen").
     ⚠️ EINMAL GEGENPRUEFEN, und zwar aus Erfahrung: Beim Slug der
     Briefkampagne (.../30min) heisst das Event in Wahrheit
     "Erstgespraech" und dauert 20 Minuten - der Name im Link sagt also
     nichts ueber den Inhalt. Bevor die Seite an Kunden geht, den Link
     einmal selbst oeffnen und drei Dinge ansehen: Heisst das Event
     wirklich Einschulung, stimmt die Dauer, und ist der Vor-Puffer auf
     0 (ein Vor-Puffer frisst ueber den Google-Kalender-Abgleich still
     Termine weg). */
  var TERMIN_URL = "https://calendly.com/placeofmotion/einschulung-place-of-motion";
  var TERMIN_OHNE = "Wenn noch keiner steht: Schreib mir kurz, dann machen wir einen aus.";

  function fuellen() {
    var d = document.getElementById("es-geprueft");
    if (d) d.textContent = GEPRUEFT_AM;

    var knopf = document.getElementById("es-termin");
    var text = document.getElementById("es-termin-text");
    if (TERMIN_URL) {
      if (knopf) { knopf.href = TERMIN_URL; knopf.hidden = false; }
    } else if (text) {
      text.textContent = TERMIN_OHNE;
      text.hidden = false;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fuellen);
  } else {
    fuellen();
  }
})();
