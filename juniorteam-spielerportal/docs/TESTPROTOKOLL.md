# TESTPROTOKOLL

Es werden nur tatsächlich durchgeführte Tests eingetragen.

## Phase 1 – 17.12.2026

### Unit-Tests (`npm test`, Node.js 22)

| Bereich | Tests | Ergebnis |
|---|---|---|
| Import-Validierung (Format, Prüfsumme, Versionen, Art, Einzeldatensätze, Grenzwerte, Duplikate, BOM) | 12 | bestanden |
| Zusammenführen (rev/updatedAt/deviceId, Löschmarkierung, Einstellungen, Teamstand, Idempotenz) | 7 | bestanden |
| IDs, Zeitstempel, stabile Prüfsummen-Textform | 4 | bestanden |
| Precache-Liste aktuell und vollständig, Inhaltsprüfung | 2 | bestanden |
| **Summe** | **25** | **25 bestanden** |

### Browser-Tests (`npm run test:browser`)

Umgebung: Chrome for Testing 158 (headless, Linux), Smartphone-Emulation 390 × 844 px mit Touch, Bereitstellung im Unterordner `/sgm/juniorteam-spielerportal/` über `tools/serve.mjs` (localhost).

| Nr. | Testfall | Ergebnis |
|---|---|---|
| B1 | Portal lädt, Status „Offline bereit“, keine Update-Leiste ohne Update | bestanden |
| B2 | Modulkachel → Arena, Navigation Training → Start, aktive Markierung | bestanden |
| B3 | Arena und Training direkt aufrufbar (ohne vorher das Portal zu öffnen) | bestanden |
| B4 | „Ich“: Spitzname und Symbol speichern | bestanden |
| B5 | Datensätze über Speicherfunktionen anlegen, Portal zeigt Zählung | bestanden |
| B6 | Sicherungserinnerung ohne Sicherung | bestanden |
| B7 | Sicherung exportieren (Download), Datei vollständig und gültig | bestanden |
| B8 | Server gestoppt + offline: alle Seiten, Ich-Bereich, Navigation laden aus dem Cache; Status „Offline – alles verfügbar“ | bestanden |
| B9 | Unbekannte Seite offline → Ersatzseite | bestanden |
| B10 | Browser geschlossen und neu gestartet, offline: App startet, Daten vorhanden | bestanden |
| B11 | Ungültige Dateien (Text, fremdes JSON, manipulierte Sicherung) mit verständlicher Meldung abgelehnt | bestanden |
| B12 | Sicherung auf „neuem Gerät“: Vorschau, Zusammenführen, Profil übernommen | bestanden |
| B13 | Gleiche Sicherung zweimal einlesen → keine Duplikate | bestanden |
| B14 | „Alles ersetzen“: Rückfrage, Abbrechen ändert nichts, Bestätigen ersetzt | bestanden |
| B15 | Automatische Sicherung vor dem Ersetzen enthält den alten Stand | bestanden |
| B16 | Neue Version: erkannt, wartet, Leiste erscheint, erst nach Tippen aktiv, alter Cache entfernt | bestanden |
| B17 | Keine Konsolenfehler, keine Anfragen an externe Adressen | bestanden |

Bildschirmfotos der Testläufe werden lokal in `test-results/` abgelegt (nicht im Repository).

### Noch nicht getestet

- Echte Smartphones (Android/Chrome, iPhone/Safari und Homescreen-App) – folgt, sobald die App über HTTPS erreichbar ist.
- Teilen über das Teilen-Menü (Web Share API): im Desktop-Testbrowser nicht verfügbar, dort wurde der Download-Rückfallweg getestet.
- Dauerhafter Speicher (`storage.persist()`): im Testbrowser nicht gewährt, Verhalten auf Handys offen.
- Ältere Geräte und Leistung.
