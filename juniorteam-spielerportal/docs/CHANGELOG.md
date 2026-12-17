# CHANGELOG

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
