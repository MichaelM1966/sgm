# TESTPROTOKOLL

Es werden nur tatsächlich durchgeführte Tests eingetragen.

## Demo-Version – 18.12.2026

Browser-Tests Abschnitt I: 5 von 5 bestanden (Start am 05.01.2027 mit eigener Datenbank `juniorteam-demo` und eigenem Cache `jtdemo-*`; perfekte Woche = 500 SP, Stufe 2; 4 weitere perfekte Wochen = 2.450 SP, Stufe 9; normale Woche; Saison-Pass, Spielerkarte mit Gestaltung und Abzeichen im simulierten Stand; Saisonende und Zurücksetzen). Zusätzlich geprüft: echte App und Testkopie im selben Browser behalten getrennte Daten, Caches und Service Worker. Die echte App wurde nicht geändert (gleiche Precache-Version 0.5.0-5569f0447f); Unit-Tests 58 von 58 erneut bestanden.

## Phase 7 – 18.12.2026

Umgebung wie bisher (Chrome for Testing 158 headless, Smartphone-Emulation 390 × 844). Alle Tests aus Phase 1–4 erneut ausgeführt und bestanden (Regressionstest; Erwartungen an Anzahl Challenges 7 → 8 und Abzeichen 18 → 19 angepasst). Barrierearmut-Prüfung (G6) zusätzlich auf der Saison-Seite. Inhaltsprüfung bestanden.

### Unit-Tests: 58 von 58 bestanden

Neu (14): 12 Saisonwochen ab 04.01.2027 mit Aufgaben, Saison laufend/kommend/vorbei, Vorlagen bei fehlender Woche, Punkte und Wochenbonus, Schutz vor Mehrfachzählung (2 Trainings je Tag, Gelöschtes, vor Saisonstart), Rekord-Aufgabe (erstes Ergebnis und langsamere Zeit zählen nicht), Stufe 20 mit verpassten Wochen erreichbar, freigeschaltete Optik, Saison-Abzeichen, Kartenwerte nur aus abgehakten Übungen, Trainingskurve und Deckel 99, jede Kategorie genau einem Wert zugeordnet, Datumshilfen, Saison-Symbole stimmen mit Inhalten überein.

### Browser-Tests: 59 von 59 bestanden (49 bisher, 10 neu)

| Nr. | Testfall | Ergebnis |
|---|---|---|
| H1 | Vor Saisonstart: Arena-Karte und Saison-Seite mit Startdatum, Vorschau der Aufgaben, 20 Belohnungen | bestanden |
| H2 | Neue Spielerkarte: 6 × 40, Rückseite, Mini-Karte auf der Startseite | bestanden |
| H3 | Gestalten: nur Freigeschaltetes, Lieblingsposition gespeichert | bestanden |
| H4 | Mit Uhr 12.01.2027: Fitness-Training → Wochenaufgabe +100 SP, Beweglichkeit steigt | bestanden |
| H5 | Zweites Training → +150 SP, Stufe 1 „Neuling“; drittes Training bringt keine Aufgabenpunkte | bestanden |
| H6 | Jonglier-Ergebnis → letzte Aufgabe, Wochenbonus +50 SP, Ballgefühl steigt | bestanden |
| H7 | Saison-Seite: Stufe 1, 450 SP, 3 Aufgaben erledigt, 1 Belohnung | bestanden |
| H8 | Karte: Werte gestiegen, Schuss 40, „in Form“, Titel gewählt und sichtbar, Rückseite | bestanden |
| H9 | Startseite: „Saison-Pass · Stufe 1“ mit 3 Aufgaben | bestanden |
| H10 | Sicherung enthält die Kartengestaltung und ist gültig | bestanden |

### Noch nicht getestet

- Echte Handys; Darstellung der Kartenrahmen und Hintergründe auf iOS.

## Phase 3 und 4 – 17.12.2026

Umgebung wie Phase 1 (Chrome for Testing 158 headless, Smartphone-Emulation 390 × 844, Unterordner-Bereitstellung über localhost). Alle Tests aus Phase 1 und 2 wurden erneut ausgeführt und bestanden (Regressionstest). Inhaltsprüfung (`tools/check-content.mjs`) bestanden: 49 Übungen, 18 Einheiten, 18 Abzeichen.

### Unit-Tests: 44 von 44 bestanden

Neu (6): Fortschritt einer Einheit und nächste offene Übung (mit Umlauf), Wochenzahlen/Minuten/Serie nur aus abgeschlossenen Trainings, Wochenbeginn Montag, jede Dauer 5/10/20 in Technik und Fitness vorhanden, Material ohne Doppelungen, Dauer-Anzeige.

### Browser-Tests: 49 von 49 bestanden (31 aus Phase 1–2, 18 neu)

| Nr. | Testfall | Ergebnis |
|---|---|---|
| F1 | Trainingscoach: zwei Bereiche, Kennzahlen, Sicherheitshinweis | bestanden |
| F2 | Bereich Technik: Auswahl 5/10/20 zeigt nur passende Einheiten (2/4/4) | bestanden |
| F3 | Einheit: Material, 5 Übungen, Start legt laufendes Training an, Piktogramm geladen | bestanden |
| F4 | Countdown mit gesteuerter Uhr: Start, Pause hält an, Weiter, „Zeit um!“ | bestanden |
| F5 | Erledigt/Überspringen; nach Neuladen „Weitermachen“ an derselben Übung, Häkchen erhalten | bestanden |
| F6 | Alle Übungen erledigt (inkl. übersprungener): „Training geschafft!“, Abzeichen „Trainingsstart“, Hinweis Mannschafts-Challenge, Gefühl gespeichert | bestanden |
| F7 | Beenden wegen Beschwerden: Gesundheitshinweis, zählt nicht | bestanden |
| F8 | Früher abschließen erst ab der Hälfte der Übungen | bestanden |
| F9 | Verlauf: 2 abgeschlossen, 1 beendet, Gefühl, 10 Minuten; Detail eines beendeten Trainings | bestanden |
| F10 | Übungsbibliothek: Bereiche, Kategorien, Detail mit Bild, Zurück | bestanden |
| F11 | Offline: Einheit starten, abhaken, abschließen, Bilder aus dem Cache | bestanden |
| G1 | Startseite neu: Kennzahlen 0, 0/18 Abzeichen, 3 Mannschafts-Balken; Chrome bietet „App installieren“ an (App gilt als installierbar) | bestanden |
| G2 | Startseite: „Weiter trainieren“ führt ins laufende Training; danach Woche 1, 5 Minuten, 1/18, Serie 1, neuestes Abzeichen, Team 1 / 50 | bestanden |
| G3 | Installationsknopf ruft den Installationsdialog auf; „Ausblenden“ bleibt nach Neuladen; unter „Ich“ weiter verfügbar | bestanden |
| G4 | „Alle Daten löschen“: Abbrechen ändert nichts; Bestätigen lädt vollständige Sicherung herunter, danach alles leer | bestanden |
| G5 | Gelöschte Daten aus der Sicherung zurückgeholt | bestanden |
| G6 | Barrierearmut auf 13 Seiten: eine h1, Alt-Texte, benannte Bedienelemente, beschriftete Felder, Tippflächen ≥ 40 px | bestanden |
| G7 | Seitenwechsel setzt den Fokus an den Seitenanfang | bestanden |
| – | Jede fotografierte Ansicht ohne „null/undefined/NaN“; keine Konsolenfehler; keine externen Anfragen | bestanden |

Zusätzlich Sichtprüfung der Bildschirmfotos (Training, Startseite, Löschen-Dialog) und der Startseite bei 360 × 640 px.

### Noch nicht getestet

- Echte Smartphones (Android/Chrome, iPhone/Safari und Home-Bildschirm-App), Installation über den echten Dialog, Vibration, Teilen-Menü. Abhakliste: `TESTPLAN-GERAETE.md`.
- Nutzung durch Spieler der Zielgruppe.
- Fachliche Prüfung der Übungen durch einen Trainer.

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
