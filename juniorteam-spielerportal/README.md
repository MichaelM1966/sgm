# Mein Fußball – Juniorteam Sechta

Smartphoneoptimiertes, offlinefähiges Spielerportal (PWA) für Jugendspieler von 11 bis 15 Jahren: Spielerportal, Challenge-Arena und Trainingscoach.

**Stand:** Phase 1 (Technisches Grundgerüst) intern fertig, wartet auf Freigabe. Fachliche Inhalte (Challenges, Übungen) folgen ab Phase 2. Siehe [docs/ENTWICKLUNGSSTAND.md](docs/ENTWICKLUNGSSTAND.md).

## Lokal starten

Voraussetzung: [Node.js](https://nodejs.org) ab Version 20 (nur für Entwicklung; die App selbst hat keine Abhängigkeiten).

```bash
node tools/serve.mjs --port 8080
# danach im Browser: http://localhost:8080/
```

Bereitstellung in einem Unterordner nachstellen (wie auf GitHub Pages):

```bash
node tools/serve.mjs --port 8080 --prefix /sgm/juniorteam-spielerportal
```

Offline-Betrieb funktioniert nur über `https://` oder `http://localhost`.

## Nach jeder Änderung an ausgelieferten Dateien

```bash
node tools/build-precache.mjs   # Dateiliste + Version für den Service Worker neu erzeugen
node tools/check-content.mjs    # Inhalte in content/ prüfen
npm test                        # Unit-Tests (Node, ohne Fremdpakete)
```

Browser-Tests (optional, benötigen `npm install` für `playwright-core` und einen installierten Chrome):

```bash
CHROME_PATH=/pfad/zu/chrome npm run test:browser
```

## Bereitstellung

Geplant: GitHub Pages aus dem Repository `sgm`, Ordner `juniorteam-spielerportal/`. Alle Pfade sind relativ; die App läuft auch auf jedem anderen statischen HTTPS-Webserver. `service-worker.js` und `precache-manifest.js` dürfen vom Server nicht lange zwischengespeichert werden (GitHub Pages: 10 Minuten, unkritisch, da der Service Worker mit `updateViaCache: 'none'` registriert wird). Ausführliche Installationsanleitung folgt in Phase 6.

## Dokumentation

| Dokument | Inhalt |
|---|---|
| [docs/LASTENHEFT.md](docs/LASTENHEFT.md) | Verbindliches Lastenheft und Entwicklungsauftrag (unverändert) |
| [docs/ARCHITEKTUR.md](docs/ARCHITEKTUR.md) | Anforderungen, Architektur, Verzeichnisstruktur, Offline-Konzept, Team-Challenge-Ablauf |
| [docs/DATENMODELL.md](docs/DATENMODELL.md) | Inhaltsdaten, IndexedDB-Schema, Austauschformate, Import-Regeln |
| [docs/SYNCHRONISATION.md](docs/SYNCHRONISATION.md) | Dateiaustausch in V1, Zielbild Online-Synchronisation |
| [docs/RISIKEN.md](docs/RISIKEN.md) | Technische Risiken und Gegenmaßnahmen |
| [docs/ENTWICKLUNGSPLAN.md](docs/ENTWICKLUNGSPLAN.md) | Phasen 1–6 mit Arbeitspaketen und Prüfkriterien |
| [docs/ENTWICKLUNGSSTAND.md](docs/ENTWICKLUNGSSTAND.md) | Aktueller Stand, Entscheidungen, offene Punkte |
| [docs/TESTPROTOKOLL.md](docs/TESTPROTOKOLL.md) | Durchgeführte Tests |
| [docs/CHANGELOG.md](docs/CHANGELOG.md) | Änderungen je Version/Phase |
