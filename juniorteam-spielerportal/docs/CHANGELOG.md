# CHANGELOG

## Demo-Version – 18.12.2026

- Neue, getrennte Demo-Adresse `juniorteam-spielerportal-demo/` mit simulierter Zeit und Steuerung zum Durchspielen der Saison (`tools/build-demo.mjs`, Quellen in `demo/`). Die echte App ist unverändert.
- Browser-Tests Abschnitt I (5 Tests).

## [0.5.0] – 18.12.2026 – Phase 7: Saison-Pass und Spielerkarte (intern, noch nicht veröffentlicht)

### Hinzugefügt
- Saison-Pass: Wintersaison 2027 (05.01.–28.03.2027), 3 Wochenaufgaben je Woche, Saisonpunkte, Wochenbonus, 20 Stufen mit Rahmen, Titeln, Hintergründen, Profilsymbolen und Saison-Abzeichen.
- Spielerkarte mit 6 Werten (40–99), Form, Rückseite mit Erklärung, Gestaltung und Lieblingsposition.
- Rückmeldungen zu Wochenaufgaben, Stufen und Kartenwerten nach Training und Ergebnis; Mini-Karte und Saison-Pass auf der Startseite.
- Challenge „Zielschießen“; Abzeichen „Wintersaison 2027 gemeistert“.
- Tests: 14 Unit-Tests, 10 Browser-Tests (Abschnitt H); Inhaltsprüfung für Saison und Optik.

## [0.4.0] – 17.12.2026 – Phase 3 und 4: Trainingscoach und Spielerportal (intern, noch nicht veröffentlicht)

Phase 3 (0.3.0) und Phase 4 wurden am Stück umgesetzt; 0.3.0 wurde nicht einzeln ausgeliefert.

### Hinzugefügt
- Übungsbibliothek mit 49 Übungen und 16 Piktogrammen; 18 Trainingseinheiten (Technik/Fitness, 5/10/20 Minuten).
- Trainingscoach: Bereichs- und Dauerauswahl, Einheit-Vorschau, geführter Ablauf mit Countdown, Erledigt/Überspringen, Fortsetzen, Beenden mit Grund und Gesundheitshinweis, Abschluss mit Gefühl-Smiley, Verlauf, Bibliothek mit Übungsdetail.
- 6 Trainings-Abzeichen (insgesamt 18).
- Startseite: „Weiter trainieren“, Kennzahlen (Woche, Minuten, Abzeichen, Serie), neueste Abzeichen, Mannschafts-Fortschritt, Installationshinweis.
- Ich: Installationsanleitung, „Alle Daten löschen“ mit Sicherung vorher.
- Dokumente: Installation, Bedienungsanleitung, Anleitung Sammelstelle, Einschränkungen und Erweiterungen, Testplan für echte Geräte.
- Tests: 6 Unit-Tests (Trainingslogik), 18 Browser-Tests (Abschnitte F und G).

### Geändert
- Router setzt nach Seitenwechsel den Fokus an den Seitenanfang.
- Inhaltsprüfung prüft Übungen (Pflichtfelder, Medien, Alternativtexte) und Einheiten (Verweise, Dauer, Aufwärmen).

## [0.2.0] – 17.12.2026 – Phase 2: Challenge-Arena (intern, noch nicht veröffentlicht)

### Hinzugefügt
- 7 individuelle Challenges mit je 3 Stufen, 3 Mannschafts-Challenges, 12 Abzeichen.
- Arena-Übersicht, Challenge-Detail mit Verlaufsdiagramm, Ergebnis eintragen (Stoppuhr, Fußauswahl, Notiz), Rückmeldung mit Rekord/Stufe/Abzeichen, Ergebnis löschen.
- Mannschafts-Challenges: eigener Beitrag, Beitrag senden, Teamstand einlesen.
- Sammelstelle (Schalter unter „Ich“): Beiträge einlesen, Plausibilitätsprüfung, Teamstand teilen.
- Erfolgsseite (Abzeichen, persönliche Rekorde); „Challenge der Woche“ im Portal.
- Unit-Tests für Rekorde, Stufen, Abzeichen, Team-Logik und Team-Dateien; Browser-Tests für Arena und Mannschafts-Ablauf.

### Geändert
- Zahleneingabe unterstützt Kommazahlen; Router markiert die fertig angezeigte Seite (`data-path`).
- Inhaltsprüfung prüft Challenges, Mannschafts-Challenges und Abzeichen-Regeln.

## [0.1.0] – 17.12.2026 – Phase 1: Technisches Grundgerüst (intern)

### Hinzugefügt
- Projektstruktur gemäß ARCHITEKTUR.md im Repository `sgm`, Unterordner `juniorteam-spielerportal/`.
- Designsystem: Design-Tokens mit neutralen Platzhalterfarben, Basis-CSS, Komponenten (Karte, Kennzahl, Fortschrittsbalken, Zahleneingabe, Abzeichen, Hinweisleiste, Bestätigungsdialog).
- App-Rahmen für alle Module: Kopf mit Logo-Platzhalter und Offline-Anzeige, untere Navigation (Start, Arena, Training, Ich), Hash-Router, Update-Leiste.
- Drei eigenständig aufrufbare Seiten: Portal (Modulkacheln aus `content/modules.json`), Challenge-Arena und Trainingscoach (Platzhalter).
- „Ich“-Bereich in jedem Modul: Profil (Spitzname, Symbol), Datensicherung, App-Infos, Sicherungserinnerung.
- PWA: Manifest, Platzhalter-Icons, Service Worker mit vollständigem, versioniertem Precache, Fortschrittsanzeige, Update auf Tippen, Ersatzseite `offline.html`.
- IndexedDB `juniorteam` Schema-Version 1 mit Migrationsgerüst, Geräte-ID, Profil, Synchronisationsfeldern, `storage.persist()`.
- Export/Import der Sicherung: Hüllformat mit SHA-256-Prüfsumme, Validierung, Vorschau, Zusammenführen (idempotent) und Ersetzen mit Bestätigung und automatischer Sicherung vorher.
- Werkzeuge: `tools/build-precache.mjs`, `tools/check-content.mjs`, `tools/serve.mjs`.
- Tests: 25 Unit-Tests (`npm test`), 17 Browser-Tests (`npm run test:browser`).

## [0.0.1] – 17.12.2026 – Phase 0

### Hinzugefügt
- Architektur-, Datenmodell-, Synchronisations-, Risiko- und Planungsdokumentation.
- Lastenheft als `docs/LASTENHEFT.md` übernommen.
