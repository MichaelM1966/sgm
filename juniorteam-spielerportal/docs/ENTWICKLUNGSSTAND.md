# ENTWICKLUNGSSTAND

## Phase 1 – Technisches Grundgerüst (17.12.2026)

**Status:** intern fertig und getestet, **noch nicht veröffentlicht** (auf Wunsch von Michael: erst intern bauen). Kein Push, kein Pull Request. Wartet auf Freigabe; Phase 2 wurde nicht begonnen.

### 1. Erreichte Ergebnisse

Alle Arbeitspakete aus ENTWICKLUNGSPLAN.md, Phase 1:

1. Verzeichnisstruktur gemäß ARCHITEKTUR.md, Abschnitt 4, im Repository `sgm` unter `juniorteam-spielerportal/`.
2. Designsystem mit Platzhalterfarben (keine erfundenen Vereinsfarben) und gemeinsamen Komponenten.
3. App-Rahmen: Kopf mit Logo-Platzhalter und Offline-Anzeige, untere Navigation, Update-Leiste.
4. Hash-Router; Portal, Challenge-Arena und Trainingscoach als eigenständige Seiten; Portal-Kacheln aus `content/modules.json`.
5. PWA-Manifest und Platzhalter-Icons (192, 512, maskable, Apple-Touch-Icon).
6. Service Worker mit vollständigem, versioniertem Precache, Fortschrittsanzeige und Update erst auf Tippen; `tools/build-precache.mjs`.
7. IndexedDB (Schema 1) mit Migrationsgerüst, Geräte-ID, Profil, Synchronisationsfeldern, Anfrage auf dauerhaften Speicher.
8. Export/Import der Sicherung: Prüfsumme, Validierung, Vorschau, Zusammenführen, Ersetzen mit Bestätigung, automatische Sicherung vor jedem Import.
9. Content-Security-Policy in jeder Seite, Prüfung auf zu alte Browser beim Start.
10. `tools/serve.mjs`, `tools/check-content.mjs`, 25 Unit-Tests, 17 Browser-Tests.

### 2. Neu erstellte Dateien

`index.html`, `offline.html`, `manifest.webmanifest`, `service-worker.js`, `precache-manifest.js` (generiert), `package.json`, `.gitignore`, `portal/*`, `modules/challenges/*`, `modules/training/*`, `shared/css/*`, `shared/js/*` (inkl. `storage/`, `exchange/`, `profile/`), `shared/components/*`, `content/*.json`, `assets/icons/*`, `assets/images/logo-platzhalter.svg`, `tools/*`, `tests/unit/*`, `tests/browser/run.mjs`. Aktualisiert: `README.md`, `docs/ARCHITEKTUR.md`, `docs/RISIKEN.md`, `docs/ENTWICKLUNGSSTAND.md`, `docs/TESTPROTOKOLL.md`, `docs/CHANGELOG.md`.

### 3. Technische Entscheidungen

- Bereitstellung im Unterordner `juniorteam-spielerportal/` des Repositorys `sgm` (dort liegen bereits Spielerliste, Matchday, Trainingsplaner). Diese werden nicht verändert. Der Service Worker gilt nur für den eigenen Ordner und löscht nur eigene Caches (`juniorteam-*`).
- Pfade werden zur Laufzeit aus `shared/js/paths.js` relativ zur App-Wurzel berechnet; dadurch funktioniert jeder Unterordner.
- Service Worker wird mit `updateViaCache: 'none'` registriert, damit Updates trotz Server-Cache (GitHub Pages: 10 Minuten) sofort erkannt werden.
- Der „Ich“-Bereich ist eine gemeinsame Route `#/ich` in jedem Modul.
- Mindest-Browser durch die Wahl der Mittel: iOS 15.4 / aktuelles Chrome (ES-Module mit Top-Level-await, `<dialog>`, `crypto.randomUUID` mit Rückfallweg).
- Entwicklungsabhängigkeit nur `playwright-core` für Browser-Tests; die ausgelieferte App hat keine Abhängigkeiten.

### 4. Abweichungen vom Lastenheft und von der Phase-0-Planung

- Keine Abweichung vom Lastenheft.
- Gegenüber DATENMODELL.md 2.1: `icon` in `modules.json` ist ein Symbolname (`trophy`, `run`, `ball`) statt eines Dateipfads, weil die Symbole als Strichgrafik im Code liegen (kleiner, offline sicher). Dokument angepasst.
- „Alle Daten löschen“ im „Ich“-Bereich ist noch nicht umgesetzt (verschoben nach Phase 4, da ohne Inhalte nicht sinnvoll prüfbar).
- Installationsanleitung je Betriebssystem folgt wie geplant in Phase 4.

### 5. Durchgeführte Tests

Siehe TESTPROTOKOLL.md: 25 von 25 Unit-Tests und 17 von 17 Browser-Tests bestanden (Chrome headless, Smartphone-Emulation). **Nicht** getestet: echte Android- und iOS-Geräte, Web-Share-Menü, dauerhafter Speicher auf Handys.

### 6. Bekannte Fehler

Keine bekannten Fehler. Während der Tests gefunden und behoben: Update-Leiste war dauerhaft sichtbar (CSS überschrieb `hidden`), leere Hinweise erschienen als Text „null“ im Ich-Bereich.

### 7. Offene Punkte

1. Veröffentlichung: Push und Pull Request erst nach Freigabe. Dafür muss die Claude-GitHub-App Zugriff auf `sgm` haben (Lesen geht bereits, Schreiben noch nicht).
2. Test auf echten Handys, sobald die App über GitHub Pages (HTTPS) erreichbar ist.
3. Logo und Vereinsfarben (nicht blockierend).
4. Hinweis: Alle Tools unter `michaelm1966.github.io` teilen sich einen Ursprung (siehe RISIKEN.md, R19).

### 8. Nächste Schritte

Nach Freigabe: Phase 2 – Challenge-Arena (Challenges, Mannschafts-Challenges mit Sammelstelle, Abzeichen).

---

## Phase 0 – Analyse und Architektur (17.12.2026)

**Status:** abgeschlossen und am 17.12.2026 von Michael freigegeben.

### 1. Erreichte Ergebnisse

- Lastenheft vollständig analysiert und in Anforderungen F1–F8, N1–N7 strukturiert.
- Architektur: eine Web-App auf einem Ursprung, drei eigenständige Modulseiten, ein Service Worker, eine gemeinsame IndexedDB, gemeinsame Bausteine in `shared/`, Modul-Registry für das Portal.
- Verzeichnisstruktur festgelegt (Vorschlag aus Teil C begründet angepasst).
- Datenmodell für Inhalte, Spielerdaten und Austauschdateien, synchronisationsfähig.
- Offline-Konzept inkl. Update-Ablauf und Schutz vor Datenverlust.
- Bedienablauf Mannschafts-Challenges ohne Server (Sammelstelle).
- Konzept für spätere Online-Synchronisation.
- 18 technische Risiken mit Gegenmaßnahmen.
- Entwicklungsplan Phasen 1–6 mit Prüfkriterien.

### 2. Neu erstellte Dateien

`README.md`, `docs/LASTENHEFT.md` (Kopie des Auftrags), `docs/ARCHITEKTUR.md`, `docs/DATENMODELL.md`, `docs/SYNCHRONISATION.md`, `docs/RISIKEN.md`, `docs/ENTWICKLUNGSPLAN.md`, `docs/ENTWICKLUNGSSTAND.md`, `docs/TESTPROTOKOLL.md`, `docs/CHANGELOG.md`

### 3. Technische Entscheidungen

Siehe ARCHITEKTUR.md, Abschnitt 2 und 9. Wichtigste: kein Framework und keine Laufzeit-Abhängigkeiten; Rekorde werden berechnet statt gespeichert; UUIDs und Sync-Felder ab V1; Import führt standardmäßig zusammen, Ersetzen nur mit Bestätigung und vorheriger Sicherung.

### 4. Abweichungen vom Lastenheft

Keine. Vorgeschlagen (wartet auf Freigabe): Portal-Grundgerüst bereits in Phase 1 statt erst in Phase 4 (nur Navigation, Inhalte weiter in Phase 4). Verzeichnisstruktur gegenüber Teil C angepasst (Teil C ist ausdrücklich ein Vorschlag).

### 5. Durchgeführte Tests

Keine (Phase 0 enthält keinen Code).

### 6. Bekannte Fehler

Keine.

### 7. Offene Punkte

1. ~~HTTPS auf dem NAS~~ → NAS scheidet aus (privat). Entschieden: GitHub Pages (siehe ARCHITEKTUR.md, Abschnitt 10).
2. ~~Sammelstelle~~ → Ablauf bestätigt, Sammelstelle ist Michael.
3. ~~Ablageort Code~~ → öffentliches GitHub-Repository (wird zu Beginn von Phase 1 angelegt).
4. Logo und Vereinsfarben (nicht blockierend, Platzhalter vorgesehen).

### 8. Nächste Schritte

Nach Freigabe: Phase 1 – Technisches Grundgerüst gemäß ENTWICKLUNGSPLAN.md.
