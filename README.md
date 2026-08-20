# pom-hilfe

Kundenbereich von Place of Motion — **`hilfe.placeofmotion.com`**.
Anleitungen für Leute, die bereits Kunde sind. Rein statisch: kein npm, kein
Build-Step, keine Datenbank, keine Anmeldung.

Eigenständiges Repo und eigenes Vercel-Projekt, getrennt von der SaaS-App
`place-of-motion` und von der Briefkampagne `pom-demo` — dasselbe Muster wie
`fragebogen.placeofmotion.com`.

## Was hier liegt

```
index.html            Startseite: Übersicht der Anleitungen
start.css             nur für die Startseite
einschulung/          "Einrichten und loslegen", sechs Schritte (nur HTML + CSS)
shared/tokens.css     Farben, Schriften, Reset
shared/analytics.js   Vercel Web Analytics + Filter für eigene Geräte
assets/               Logo, Bildmarke, sieben Schriftdateien
```

## Warum eigenes Projekt und nicht ein Ordner in `pom-demo`

Die Seite lag zuerst unter `demo.placeofmotion.com/einschulung/`. Drei Gründe
für den Umzug:

1. **Die Adresse log.** `demo.` sagt Schaufenster; der Leser hat bereits gekauft.
2. **`pom-demo/vercel.json` ist eingefroren.** Dort entscheidet `trailingSlash`
   mit, ob die auf 19 Briefe **gedruckten** QR-Codes funktionieren. Alles, was
   für diesen Bereich eine eigene Regel bräuchte, ging damit nicht.
3. **Die Messung vermischte sich.** Brief-Scans und Aufrufe des Kundenbereichs
   landeten in derselben Statistik — zwei Fragen in einer Tabelle.

## Die Kopien aus `pom-demo` — bewusst, nicht versehentlich

`shared/tokens.css`, `shared/analytics.js`, die Schriften und das Logo sind
**Kopien**. Sie von `demo.placeofmotion.com` nachzuladen wäre bequemer, würde
aber bedeuten, dass diese Seiten von einer fremden Adresse nachladen — und
genau die Eigenschaft „lädt nichts von woanders" ist der Grund, warum sie ohne
Cookie-Banner auskommen.

Der Preis ist ehrlich: **Ändern sich Markenfarbe oder Logo, sind es zwei
Stellen.** Beides passiert selten, die Doppelung ist klein und stabil.

**Nicht mitkopiert wurde `p/shared/state.js`.** Dort steht der
Founding-Member-Zähler, der Checkout-Schalter und der Kampagnen-Calendly-Link
— Zustand der Briefkampagne, den in einem Kundenbereich niemand pflegt. Die
drei Rechtslinks stehen stattdessen als Klartext im HTML jeder Seite.

## Kein JavaScript für Inhalte

Impressum/Datenschutz/AGB, das Prüfdatum und der Terminlink standen anfangs in
zwei kleinen Skripten. Der erste Abruf der Live-Seite **ohne** JavaScript zeigte,
warum das falsch herum war: Die Rechtslinks hatten kein Ziel, beim Prüfdatum
stand ein Strich, der Terminknopf zeigte auf `#`.

In einem echten Browser sieht man das nie. Trotzdem sind es alles **Konstanten**,
und zwei davon haben eine Aufgabe, die keine Abhängigkeit verträgt: Die
Impressumspflicht verlangt „leicht und unmittelbar auffindbar", und das Prüfdatum
soll gegen veraltete Anleitungen schützen.

Alles steht jetzt direkt im HTML. `einschulung/einschulung.js` und
`shared/footer.js` sind ersatzlos entfallen. Geladen wird nur noch die
Analytics — ohne jede Wirkung auf den Inhalt.

**Preis:** Die drei Rechtslinks stehen in zwei Dateien. Ändert sich einer, beide
anfassen.

## Drift — die eigentliche Gefahr

Die Einschulungsseite baut Dialoge der App nach und nennt deren Beschriftungen.
**Eine veraltete Anleitung ist schlechter als keine**: Sie schickt den Kunden an
eine Stelle, die es nicht mehr gibt, und er glaubt dann, er sei zu ungeschickt.

Deshalb:

- Am Seitenfuß steht sichtbar ein **Prüfdatum**, als Klartext im HTML. Direkt
  darüber steht als Kommentar die Liste der Dateien in `place-of-motion`, gegen
  die geprüft wurde.
- **Warum als Klartext und nicht per Skript eingesetzt:** Ein fest stehender
  Wert, der nur mit JavaScript erscheint, fehlt überall dort, wo keins läuft —
  und ausgerechnet dieser Wert soll gegen das Veralten schützen. Aufgefallen
  beim ersten Abruf der Live-Seite: Ohne JavaScript stand dort ein Strich, und
  der Terminknopf zeigte ins Leere. Beides sind Konstanten und gehören direkt
  ins HTML. `einschulung/einschulung.js` ist damit ersatzlos entfallen.
- **Regel:** Wer in `place-of-motion` den Praxis-Daten-Dialog, den Upload-Dialog,
  den Patienten-Dialog oder die Plan-Vergabe anfasst, geht diese Strecke nach und
  setzt das Datum neu.

## Lokale Vorschau

```bash
python -m http.server 4322
```

Dann `http://localhost:4322/`. ⚠️ Der Python-Server liefert `.css` und `.js`
gecacht aus — Änderungen scheinen dann nicht zu wirken. Frische URL nehmen oder
Cache erzwingen.

## Guardrails

- **Merge macht ausschließlich Stefan.**
- Strikt statisch: kein Supabase, keine Anmeldung, keine Kundendaten, keine
  npm-Abhängigkeiten, kein Build-Step.
- **Keine externen Requests.** Keine Fremdschrift, kein eingebettetes Video,
  kein Widget. Ein einziges davon macht einen Cookie-Banner nötig.
- `noindex, nofollow` auf jeder Seite, zusätzlich als Header in `vercel.json`.
  Wenn der Bereich später öffentlich auffindbar werden soll, ist das eine
  bewusste Entscheidung **pro Seite** — nicht alles auf einmal.
- **Nichts Vertrauliches.** Keine Kundennamen, keine Sonderkonditionen, keine
  internen Abläufe. Der Bereich ist ohne Anmeldung erreichbar; sobald dort etwas
  Schützenswertes hinsoll, braucht es ein anderes Konzept.
