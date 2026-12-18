# INSTALLATION – Mein Fußball · Juniorteam Sechta

Stand: Version 0.4.0 · 17.12.2026

Die App besteht nur aus statischen Dateien (HTML, CSS, JavaScript, JSON, Bilder). Es gibt keinen Server-Code, keine Datenbank auf dem Server und keine Anmeldung. Jeder Webserver, der Dateien über **HTTPS** ausliefert, reicht.

## 1. Empfohlen: GitHub Pages (Repository `sgm`)

Die App liegt im Repository `MichaelM1966/sgm` im Unterordner `juniorteam-spielerportal/`. Die anderen Ordner im Repository (`Spielerliste/`, `matchday/`, `Trainingsplaner/`, `index.html`) werden von der App nicht verändert.

1. Auf github.com das Repository `sgm` öffnen → **Settings** → **Pages**.
2. Unter „Build and deployment“: Source **Deploy from a branch**, Branch **main**, Ordner **/ (root)** → **Save**.
3. Nach 1–3 Minuten ist die App erreichbar unter
   **https://michaelm1966.github.io/sgm/juniorteam-spielerportal/**
4. Diese Adresse an die Spieler weitergeben (z. B. als QR-Code im Kabinenaushang oder in der Mannschaftsgruppe).

Hinweise:
- GitHub Pages veröffentlicht **das ganze Repository** (alle Ordner). Wer die Adresse kennt, kann auch die anderen Ordner aufrufen. In der App selbst stehen keine personenbezogenen Daten; die Spielerdaten liegen nur auf den Handys.
- HTTPS ist bei GitHub Pages automatisch aktiv. Das ist Voraussetzung für Offline-Betrieb und Installation.
- Ein öffentliches Repository ist für kostenlose GitHub Pages nötig (bei privaten Repositories nur mit bezahltem Tarif).
- Die Seite ist mit `noindex` markiert, Suchmaschinen sollen sie nicht aufnehmen.

## 2. Alternative: anderer Webserver

Den Ordner `juniorteam-spielerportal/` vollständig auf den Server kopieren (beliebiger Unterordner möglich, alle Pfade sind relativ). Voraussetzungen:

| Punkt | Anforderung |
|---|---|
| HTTPS | Pflicht (außer zum Testen auf `http://localhost`) |
| MIME-Typen | `.js`/`.mjs` → `text/javascript`, `.webmanifest` → `application/manifest+json`, `.json` → `application/json`, `.svg` → `image/svg+xml` |
| Zwischenspeichern | `service-worker.js` und `precache-manifest.js` höchstens kurz zwischenspeichern (z. B. `Cache-Control: no-cache`). Alles andere ist unkritisch. |
| Weiterleitungen | keine Umleitung von `…/juniorteam-spielerportal/` auf andere Adressen |

Beispiel nginx:

```nginx
location ~* /juniorteam-spielerportal/(service-worker\.js|precache-manifest\.js)$ {
    add_header Cache-Control "no-cache";
}
types { application/manifest+json webmanifest; }
```

Beispiel Apache (`.htaccess` im App-Ordner):

```apache
AddType application/manifest+json .webmanifest
AddType text/javascript .js .mjs
<FilesMatch "^(service-worker|precache-manifest)\.js$">
  Header set Cache-Control "no-cache"
</FilesMatch>
```

## 3. Neue Version bereitstellen

1. Änderungen an Dateien vornehmen (z. B. Inhalte in `content/*.json`).
2. Auf einem Rechner mit Node.js (ab Version 20) im App-Ordner ausführen:
   ```bash
   node tools/check-content.mjs    # Inhalte prüfen
   node tools/build-precache.mjs   # Dateiliste und Version für den Offline-Speicher erzeugen
   npm test                        # Unit-Tests
   ```
3. Alle Dateien hochladen bzw. committen. **Wichtig:** `precache-manifest.js` immer mit hochladen, sonst bemerken die Handys die neue Version nicht.
4. Auf den Handys erscheint beim nächsten Öffnen mit Internet die Leiste „Neue Version bereit – Aktualisieren“. Daten bleiben dabei erhalten.

Inhalte (Challenges, Übungen, Einheiten, Abzeichen) ändern: siehe `DATENMODELL.md`, Abschnitt 2. Nicht mehr gewünschte Einträge nicht löschen, sondern `"status": "archiviert"` setzen, damit alte Ergebnisse lesbar bleiben.

## 3a. Demo-Version (zum Durchklicken)

`node tools/build-demo.mjs` erzeugt neben der App den Ordner `../juniorteam-spielerportal-demo/` (im Repository: `sgm/juniorteam-spielerportal-demo/`, Adresse `…/sgm/juniorteam-spielerportal-demo/`). Die Demo hat eine eigene Datenbank (`juniorteam-demo`) und einen eigenen Offline-Speicher (`jtdemo-*`) und berührt die echte App nicht. Unten rechts öffnet der lila Knopf „Demo“ die Steuerung: Zeit vorspulen (+1 Tag, +1 Woche, Saisonende), Wochen durchspielen (perfekt oder normal), einzelne Trainings, Ergebnisse und Team-Beiträge simulieren, alles zurücksetzen. Die Demo startet am 05.01.2027. Nach Änderungen an der App die Demo neu erzeugen und mit hochladen. Die Quellen der Steuerung liegen in `demo/` (nicht Teil der echten App).

## 4. App auf dem Handy installieren (für Spieler)

**Android (Chrome):** Adresse öffnen → auf der Startseite „App installieren“ tippen (oder Menü ⋮ → „App installieren“ / „Zum Startbildschirm hinzufügen“).

**iPhone/iPad (Safari):** Adresse in **Safari** öffnen → unten auf das Teilen-Symbol (Quadrat mit Pfeil) → „Zum Home-Bildschirm“ → „Hinzufügen“. In anderen Browsern auf dem iPhone ist das je nach iOS-Version nicht möglich.

Danach die App **einmal mit Internet öffnen** und warten, bis oben „Offline bereit“ steht. Ab dann funktioniert alles ohne Internet.

Wichtig für iPhones: Safari im Browser und die App auf dem Home-Bildschirm haben **getrennte Daten**. Spieler sollten immer die App vom Home-Bildschirm benutzen.

## 5. Lokal testen (Entwicklung)

```bash
node tools/serve.mjs --port 8080 --prefix /sgm/juniorteam-spielerportal
# Browser: http://localhost:8080/sgm/juniorteam-spielerportal/
npm install                         # einmalig, nur für Browser-Tests (playwright-core)
CHROME_PATH=/pfad/zu/chrome npm run test:browser
```
