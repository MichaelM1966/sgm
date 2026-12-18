# ANLEITUNG SAMMELSTELLE – Mannschafts-Challenges

Für den Trainer bzw. die Person, die die Beiträge der Mannschaft einsammelt (derzeit: Michael).

## Prinzip

Es gibt keinen Server. Jeder Spieler schickt seinen Beitrag als kleine Datei an die Sammelstelle. Die Sammelstelle liest alle Dateien ein, die App rechnet die Summe aus, und die Sammelstelle schickt den **Teamstand** als Datei an die Mannschaft zurück.

Die Teamstand-Datei enthält **nur**: Summe, Anzahl beteiligter Spieler, erreichte Meilensteine und Zeitpunkt. Keine Namen, keine Einzelwerte.

## Einrichten (einmalig)

1. App auf dem eigenen Handy öffnen (am besten installiert).
2. **Ich → Sammelstelle (für Trainer) → „Sammelmodus einschalten“**.
3. In der Arena erscheint jetzt bei jeder Mannschafts-Challenge der Bereich **„Sammelstelle“**.

Nur auf **einem** Gerät einschalten.

## Regelmäßiger Ablauf (z. B. einmal pro Woche)

1. Spieler schicken ihre Beitragsdateien (Dateiname `juniorteam-beitrag-….json`), z. B. per Messenger.
2. Dateien auf dem Handy speichern (in WhatsApp: Datei antippen → Teilen → „In Dateien sichern“ bzw. „Herunterladen“).
3. **Arena → Mannschafts-Challenge → Sammelstelle → „Beiträge einlesen“** → eine oder mehrere Dateien auswählen.
   - Doppelt eingelesene Dateien werden erkannt und nicht doppelt gezählt.
   - Unplausible Einträge (über dem Höchstwert je Eintrag oder außerhalb des Zeitraums) werden angezeigt, aber nicht gezählt.
   - Falsche Dateien (z. B. eine Sicherung statt eines Beitrags) werden mit einer Meldung abgelehnt.
4. Die Übersicht zeigt alphabetisch die Spitznamen mit der Anzahl ihrer Einträge – bewusst **ohne** Summe je Spieler, damit keine Rangliste entsteht.
5. **„Teamstand teilen“** → Datei in die Mannschaftsgruppe schicken.
6. Spieler lesen den Teamstand ein (Mannschafts-Challenge → „Teamstand einlesen“).

## Hinweise

- Die eingesammelten Beiträge liegen nur auf dem Sammelstellen-Handy. Bitte regelmäßig eine **Sicherung** erstellen (Ich → Sicherung erstellen); sie enthält auch die eingesammelten Beiträge.
- Spieler ohne Spitznamen erscheinen als „ohne Spitznamen“.
- Zeitraum, Ziel und Meilensteine der Mannschafts-Challenges stehen in `content/team-challenges.json` (derzeit 15.12.2026 – 31.03.2027).
- Die Challenge „50 Trainings“ zählt abgeschlossene Trainings aus dem Trainingscoach; Spieler müssen trotzdem „Beitrag senden“, damit sie bei der Sammelstelle ankommen.

## Saison-Pass pflegen (Trainer)

Die Wochenaufgaben stehen in `content/season.json` unter `weeks` (je Montag 3 Aufgaben). Änderungen vor Beginn der Woche vornehmen, dann `node tools/check-content.mjs` und `node tools/build-precache.mjs` ausführen und hochladen. Fehlt eine Woche, nimmt die App automatisch Aufgaben aus `templates`. Eine neue Saison ist ein weiterer Eintrag unter `items` mit eigenen Belohnungen.
