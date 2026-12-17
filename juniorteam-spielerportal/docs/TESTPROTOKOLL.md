# TESTPROTOKOLL

Es werden nur tatsächlich durchgeführte Tests eingetragen.

## Phase 2 – 17.12.2026

Umgebung wie Phase 1 (Chrome for Testing 158 headless, Smartphone-Emulation 390 × 844, Unterordner-Bereitstellung über localhost). Alle Tests aus Phase 1 wurden erneut ausgeführt und bestanden (Regressionstest).

### Unit-Tests: 38 von 38 bestanden

Neu (13): Rekord bei „höher/niedriger ist besser“, gelöschte Ergebnisse, Beidfuß-Stufe nach schwächerem Fuß, erster Wert ist Rekord, Abzeichen-Regeln (Anzahl, Rekord, Stufe, alle Challenges, Anzahl Profi-Stufen, Trainings, Minuten, Wochen-Serie, Team-Ziel), keine doppelte Vergabe, Sammelstelle (Summe, Teilnehmende, Meilensteine, ungültige Einträge), Übersicht ohne Summen und alphabetisch, Anzeige ohne Doppelzählung bei mehrfachem Senden, Trainings-Beiträge, Team-Beitrag- und Teamstand-Dateien.

### Browser-Tests: 31 von 31 bestanden (17 aus Phase 1, 14 neu)

| Nr. | Testfall | Ergebnis |
|---|---|---|
| D1 | Arena zeigt 7 Challenges, 3 Mannschafts-Challenges, Erfolge | bestanden |
| D2 | Erstes Ergebnis: Rückmeldung, Stufe Starter, Abzeichen „Erster Schritt“ | bestanden |
| D3 | Neuer Rekord mit Stufenaufstieg und Abzeichen; schwächerer Wert ist kein Rekord | bestanden |
| D4 | Detail: Rekord, Verlaufsdiagramm, Ergebnis löschen mit Rückfrage | bestanden |
| D5 | Zeit-Challenge: Stoppuhr, ungültige Eingabe abgefangen, „17,5“ mit Komma, niedrigere Zeit = Rekord | bestanden |
| D6 | Beidfuß: Fußauswahl Pflicht, Stufe erst mit beiden Füßen, Abzeichen | bestanden |
| D7 | Erfolgsseite: 3 von 12 Abzeichen, Rekorde je Fuß | bestanden |
| D8 | Portal: „Challenge der Woche“ führt in die Arena | bestanden |
| E1 | Zwei Spieler tragen Beiträge ein und senden Dateien | bestanden |
| E2 | Sammelstelle: einschalten, Dateien einlesen, doppelte erkannt, Übersicht alphabetisch ohne Einzelsummen | bestanden |
| E3 | Sammelstelle erkennt falsche Datei (Sicherung statt Beitrag) | bestanden |
| E4 | Teamstand-Datei enthält nur Summe/Teilnehmende/Meilensteine, keine Namen | bestanden |
| E5 | Spieler liest Teamstand ein, keine Doppelzählung, neuer Beitrag sofort sichtbar; falsche Dateien und falsche Challenge mit Meldung abgelehnt | bestanden |
| E6 | Ziel erreicht: Hinweis und Team-Abzeichen bei Spieler und Sammelstelle | bestanden |
| – | Jede fotografierte Ansicht ohne „null/undefined/NaN“; keine Konsolenfehler; keine externen Anfragen | bestanden |

### Noch nicht getestet

- Echte Smartphones, Teilen über das Teilen-Menü (WhatsApp, Signal, E-Mail), Öffnen der Dateien aus Messengern.
- Nutzung durch Spieler der Zielgruppe (geplant laut Entwicklungsplan).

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
