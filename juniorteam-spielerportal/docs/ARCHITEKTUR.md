# ARCHITEKTUR – Mein Fußball · Juniorteam Sechta

Stand: Phase 1 · 17.12.2026 · Status: **freigegeben (Phase 0); in Phase 1 umgesetzt**

Verbindliche Grundlage ist `LASTENHEFT.md`. Dieses Dokument beschreibt, wie die Anforderungen technisch umgesetzt werden sollen. Abweichungen vom Lastenheft gibt es in Phase 0 keine; Präzisierungen und Annahmen sind in Abschnitt 9 gesondert aufgeführt.

Zugehörige Dokumente:

- `DATENMODELL.md` – lokale Datenbank, Inhaltsdaten, Austauschformate
- `SYNCHRONISATION.md` – Mannschafts-Austausch in V1 und spätere Online-Synchronisation
- `RISIKEN.md` – technische Risiken und Gegenmaßnahmen
- `ENTWICKLUNGSPLAN.md` – Phasen 1 bis 6 mit Ergebnissen und Prüfkriterien

---

## 1. Strukturierte Anforderungen

| Nr. | Bereich | Kernanforderung | Quelle |
|---|---|---|---|
| F1 | Portal | Startseite mit Begrüßung, Modulen, aktueller Challenge, Fortschritt, Erfolgen, Offline-Status, ohne langes Scrollen | A 4.1, B 5A |
| F2 | Challenge-Arena | Individuelle Challenges: auswählen, Anleitung, Ergebnis eintragen, Rekord, Historie, Fortschritt | A 4.2A |
| F3 | Challenge-Arena | Mannschafts-Challenges: Ziel, Fortschritt, eigener Beitrag, Gesamtstand, erreichte Ziele | A 4.2B |
| F4 | Challenge-Arena | Motivation: Abzeichen, Rekorde, Fortschrittsanzeigen, Schwierigkeitsstufen, Team-Erfolge, **keine Ranglisten** | A 4.2 |
| F5 | Trainingscoach | Technik- und Fitness-Bibliothek, Einheiten zu 5/10/20 Minuten, strukturierte Übungen mit Medien | A 4.3 |
| F6 | Trainingscoach | Ablauf: Bereich → Einheit → Übungen abhaken → abschließen → speichern; Abbruch bei Beschwerden | A 4.3 |
| F7 | Fortschritt | Lokale Speicherung von Challenges, Rekorden, Abzeichen, Einheiten, Historie | A 4.4 |
| F8 | Daten | JSON-Export und -Import mit Validierung, Fehlerbehandlung, Schutz vor Überschreiben | A 6, B 7 |
| N1 | Offline | Alle Module, Inhalte, Medien und Daten nach erstem Laden offline, auch nach Neustart | A 6 |
| N2 | Modularität | Module eigenständig lauffähig, gemeinsam über Portal erreichbar, gemeinsame Komponenten, erweiterbar | A 3, B 4 |
| N3 | Bedienung | Mobile-first, Hochformat, große Touchflächen, wenig Text, keine Pop-ups, keine Werbung | A 5, B 6 |
| N4 | Datenschutz | Kein Konto, kein Klarname nötig, keine Standortdaten, kein Tracking, keine externen Dienste | A 7 |
| N5 | Qualität | Schnell, stabil, ältere Smartphones, robuste Eingaben, kein unbeabsichtigter Datenverlust | A 8 |
| N6 | Zukunft | Datenmodell bereit für Synchronisation, Spielerprofile, weitere Module | A 4.5, A 6 |
| N7 | Betrieb | Bereitstellung auf Synology NAS oder beliebigem Webserver | B 11 |

---

## 2. Grundentscheidungen

| Entscheidung | Begründung |
|---|---|
| **Reines HTML, CSS und JavaScript (ES-Module), kein Framework, kein Build-Schritt zur Laufzeit** | Vom Lastenheft bevorzugt, keine externen Abhängigkeiten, läuft direkt von jedem statischen Webserver (auch NAS), leicht wartbar. ES-Module laufen auf allen Zielbrowsern. |
| **Eine Web-Anwendung auf einem Ursprung (Domain), drei eigenständige Modul-Seiten** | Alle Module teilen sich dieselbe IndexedDB und denselben Service Worker. So sind sie einzeln aufrufbar und trotzdem ohne Synchronisation verbunden. |
| **Ein Service Worker auf der Wurzel der Anwendung** | Ein einziger Offline-Cache für alles. Wer nur ein Modul öffnet, bekommt trotzdem die komplette App offline. Verhindert widersprüchliche Cache-Stände zwischen Modulen. |
| **Eine gemeinsame IndexedDB-Datenbank mit getrennten Speicherbereichen je Modul** | Portal kann Fortschritt aus beiden Modulen ohne Austausch anzeigen. Abzeichen gelten modulübergreifend. |
| **Inhalte (Übungen, Challenges, Abzeichen) als versionierte JSON-Dateien** | Fachliche Inhalte sind von der Logik getrennt (Empfehlung Teil D Nr. 2). Neue Übungen ohne Codeänderung. |
| **Kleine eigene Hilfsmodule statt Bibliotheken** (IndexedDB-Wrapper, Router, Validierung) | Je etwa 50–150 Zeilen, vollständig nachvollziehbar, keine Lizenz- oder Update-Abhängigkeit. |
| **Entwicklungswerkzeuge nur auf dem Entwicklungsrechner** (Node.js-Skripte ohne Fremdpakete) | Für Precache-Liste, Inhaltsprüfung und Unit-Tests. Die ausgelieferte App bleibt abhängigkeitsfrei. |

---

## 3. Module und ihr Zusammenspiel

```
                    ┌─────────────────────────────────────────┐
                    │  Ursprung: https://<server>/<pfad>/     │
                    │                                         │
   ┌────────────┐   │  ┌──────────┐ ┌───────────┐ ┌────────┐  │
   │  Spieler   │──▶│  │ Portal   │ │ Challenge-│ │Training│  │
   │ (Browser / │   │  │ /        │ │ Arena     │ │ Coach  │  │
   │  Homescreen│   │  │index.html│ │/challenges│ │/training│ │
   │  App)      │   │  └────┬─────┘ └─────┬─────┘ └───┬────┘  │
   └────────────┘   │       │ liest       │ schreibt  │ schreibt
                    │       ▼             ▼           ▼       │
                    │  ┌───────────────────────────────────┐  │
                    │  │ shared/  (Design, Komponenten,    │  │
                    │  │  Router, Speicher, Export/Import, │  │
                    │  │  Abzeichen-Logik, Inhaltslader)   │  │
                    │  └───────────────┬───────────────────┘  │
                    │                  ▼                      │
                    │  IndexedDB „juniorteam"   content/*.json│
                    │  Service Worker (ein Cache für alles)   │
                    └─────────────────────────────────────────┘
```

### 3.1 Eigenständigkeit

Jedes Modul ist eine eigene HTML-Seite mit eigenem Einstiegsskript:

- `/` – Spielerportal
- `/modules/challenges/` – Challenge-Arena
- `/modules/training/` – Trainingscoach

Jedes Modul:

- lädt nur `shared/` und seine eigenen Dateien, **nie Code eines anderen Moduls**;
- registriert beim Start denselben Service Worker (idempotent), damit es auch als Erstaufruf die App offline-fähig macht;
- öffnet die gemeinsame Datenbank über `shared/js/storage/db.js` und legt fehlende Speicherbereiche selbst an (zentrale Schema-Definition, siehe DATENMODELL.md);
- funktioniert vollständig, wenn das Portal nie aufgerufen wurde.

### 3.2 Integration über das Portal

Das Portal kennt die Module nur über eine **Modul-Registry** (`content/modules.json`): Name, Pfad, Symbol, Kurzbeschreibung, Status (aktiv/geplant). Neue Module (Quiz, Spielerpass, Taktiktrainer …) werden eingetragen, nicht einprogrammiert.

Für die Kacheln „Aktuelle Challenge“, „Mein Fortschritt“ und „Erfolge“ liest das Portal ausschließlich über **gemeinsame Abfragefunktionen** in `shared/js/progress/`. Das Portal greift nicht direkt in Speicherbereiche der Module. Damit bleibt die Kopplung lose: Ändert ein Modul seine interne Darstellung, bleibt die Schnittstelle gleich.

Navigation zwischen Modulen ist eine normale Seitennavigation (Link). Innerhalb eines Moduls gibt es einen kleinen Hash-Router (`#/challenge/jonglieren`), damit der Zurück-Knopf von Android und die Wischgeste von iOS erwartungsgemäß funktionieren und keine Eingabe durch Navigation verloren geht.

### 3.3 Gemeinsame Bausteine (`shared/`)

| Baustein | Inhalt |
|---|---|
| Design-Tokens (`tokens.css`) | Farben, Schriftgrößen, Abstände, Radien als CSS-Variablen. Vereinsfarben werden nur hier eingetragen, bis dahin neutrale Platzhalter. |
| Basis-CSS (`base.css`, `components.css`) | Layout, Schaltflächen (min. 48 × 48 px), Karten, Fortschrittsbalken, Formulare, Statusleiste |
| Kopf- und Navigationsleiste | Einheitlicher Kopf mit Logo-Platzhalter, Zurück, Offline-Anzeige; untere Navigationsleiste Portal / Arena / Training / Ich |
| UI-Komponenten | Karte, Fortschrittsring/-balken, Abzeichen-Anzeige, Zahleneingabe mit Plus/Minus, Bestätigungsdialog (nur für destruktive Aktionen), Hinweisleiste |
| Router | Hash-Router für Unterseiten eines Moduls |
| Speicher | IndexedDB-Wrapper, Schema, Migrationen, Repository-Funktionen je Datentyp |
| Export/Import | Export-Hüllformat, Validierung, Zusammenführen, Sicherungskopie vor Import |
| Inhaltslader | Lädt `content/*.json` (aus dem Cache), prüft Inhaltsversion |
| Abzeichen-Logik | Prüft nach jedem gespeicherten Ergebnis oder Training, ob Abzeichen erreicht sind |
| Online-/Offline-Status | Kombiniert `navigator.onLine` mit dem Status „Offline bereit“ des Service Workers |
| Ereignisse | `BroadcastChannel` „juniorteam“, damit offene Modulseiten Änderungen anderer Seiten mitbekommen |

Gemeinsame Komponenten werden als einfache JavaScript-Funktionen umgesetzt, die DOM-Elemente erzeugen. Web Components sind möglich, bringen hier aber keinen Vorteil und erschweren die Fehlersuche auf älteren Geräten.

### 3.4 „Ich“-Bereich (Profil und Daten)

Profil (optionaler Spitzname, Symbolauswahl statt Foto), Datensicherung (Export/Import) und Einstellungen liegen in `shared/` und sind aus jedem Modul über die untere Navigation erreichbar. Damit erfüllt jedes Modul alleinstehend die Export-/Import-Anforderung.

Stand Phase 4: Profil, Datensicherung mit Erinnerung, Sammelstelle-Schalter, Installationsanleitung (Android: eigener Knopf über `beforeinstallprompt`, iPhone: Anleitung „Teilen → Zum Home-Bildschirm“, sonst Browser-Menü), App-Infos und „Alle Daten löschen“ (mit Sicherung vorher).

### 3.5 Trainingscoach (Phase 3)

Ablauf: Startseite (Bereich wählen, laufendes Training, eigene Zahlen) → Bereich mit Dauer-Auswahl 5/10/20 Minuten → Einheit-Vorschau (Material, Ablauf, Start) → geführter Ablauf → Abschluss. Im Ablauf zeigt jede Übung Piktogramm, Ziel, Material, Durchführung, Hinweise und einen Countdown (Start/Pause/Neu; am Ende kurze Vibration, kein Ton). „Erledigt“ springt zur nächsten offenen Übung, „Überspringen“ ebenso ohne Abhaken; über die Ablaufliste kann jede Übung direkt gewählt werden. Jede Änderung wird sofort gespeichert (`trainingSessions`), deshalb läuft ein Training nach dem Schließen der App an derselben Stelle weiter. „Training beenden“ fragt nach dem Grund; bei „Schmerzen oder Beschwerden“ erscheint ein Gesundheitshinweis. Logik ohne Oberfläche: `shared/js/progress/training.js` (testbar in Node), Datenzugriff: `training-data.js`.

---

## 4. Verzeichnisstruktur

Der Vorschlag aus Teil C wurde geprüft und in folgenden Punkten angepasst:

| Änderung | Begründung |
|---|---|
| `storage/` → `shared/js/storage/` | Speicher ist eine gemeinsame Komponente (B 4); so liegt aller gemeinsamer Code an einer Stelle. |
| `data/` → `content/` und `modules/*/data/` entfällt | Eine Quelle je Inhaltsart vermeidet doppelte Pflege. Abzeichen und Challenges werden modulübergreifend gebraucht (Portal). Der Name „content“ trennt Inhalte klar von Spielerdaten. |
| Portal als eigener Ordner `portal/` mit schlanker `index.html` auf der Wurzel | Portal ist technisch ein Modul wie die anderen; die Wurzel enthält nur Einstieg, Manifest und Service Worker. |
| Neu: `tools/`, `tests/` | Precache-Liste erzeugen, Inhalte prüfen, Logik testen. Nur Entwicklung, wird nicht ausgeliefert. |
| `docs/` + `README.md` auf der Wurzel | Wie in B 9 gefordert. |

```text
juniorteam-spielerportal/
├── index.html                  # Portal-Einstieg (lädt portal/portal.js)
├── manifest.webmanifest        # PWA-Manifest (start_url ./, scope ./)
├── service-worker.js           # einziger Service Worker, Scope = App-Wurzel
├── precache-manifest.js        # generiert: Dateiliste + App-Version
├── offline.html                # Ersatzseite, falls doch etwas fehlt
│
├── portal/
│   ├── portal.js
│   └── portal.css
│
├── modules/
│   ├── challenges/
│   │   ├── index.html
│   │   ├── challenges.js       # Einstieg + Router-Routen
│   │   ├── views/              # overview, challenge (Detail/Eintragen), team, achievements
│   │   └── challenges.css
│   └── training/
│       ├── index.html
│       ├── training.js
│       ├── views/              # home, area (5/10/20 Min.), plan (Vorschau), run (Ablauf, Abschluss), history, library
│       └── training.css
│
├── shared/
│   ├── css/
│   │   ├── tokens.css
│   │   ├── base.css
│   │   └── components.css
│   ├── js/
│   │   ├── app-shell.js        # Kopf, Navigation, Statusleiste, Start eines Moduls
│   │   ├── offline.js          # SW-Registrierung, Offline-Status, Update-Ablauf
│   │   ├── paths.js            # App-Wurzel (funktioniert in jedem Unterordner)
│   │   ├── dom.js              # sichere Element-Erzeugung, Symbole
│   │   ├── version.js          # App-Version
│   │   ├── legacy-warning.js   # Hinweis für Browser ohne ES-Module
│   │   ├── install.js          # Installationshinweis (Android-Dialog, iOS-Anleitung)
│   │   ├── router.js
│   │   ├── events.js           # BroadcastChannel
│   │   ├── content.js          # Inhaltslader
│   │   ├── ids.js              # UUID, Zeitstempel
│   │   ├── storage/
│   │   │   ├── db.js           # IndexedDB-Wrapper
│   │   │   ├── schema.js       # Stores, Indizes, Schema-Version
│   │   │   ├── migrations.js
│   │   │   └── repositories.js # results, sessions, badges, profile …
│   │   ├── exchange/
│   │   │   ├── envelope.js     # Hüllformat der Austauschdateien
│   │   │   ├── checksum.js     # SHA-256 über stabile Textform
│   │   │   ├── export.js
│   │   │   ├── import.js
│   │   │   ├── validate.js
│   │   │   └── merge.js
│   │   ├── progress/           # Auswertungen für Arena und Portal
│   │   │   ├── stats.js        # Rekorde, Stufen (reine Logik)
│   │   │   ├── badges.js       # Abzeichen-Regeln (reine Logik)
│   │   │   ├── team.js         # Teamstand, Sammelstelle (reine Logik)
│   │   │   ├── arena-data.js   # Verbindung zu Datenbank und Austauschdateien
│   │   │   ├── training.js     # Trainingszahlen, Serie, Fortschritt (reine Logik)
│   │   │   └── training-data.js # Trainings starten, abhaken, abschließen
│   │   └── profile/
│   │       └── me-view.js      # „Ich“: Profil, Sicherung, Einstellungen
│   └── components/
│       ├── card.js
│       ├── progress.js
│       ├── number-input.js
│       ├── badge.js
│       ├── notice.js
│       ├── history-chart.js
│       ├── timer.js            # Countdown für Übungen
│       └── confirm.js
│
├── content/
│   ├── modules.json            # Modul-Registry für das Portal
│   ├── challenges.json         # individuelle Challenges
│   ├── team-challenges.json    # Mannschafts-Challenges
│   ├── badges.json
│   ├── exercises.json          # Übungsbibliothek
│   └── training-plans.json     # Einheiten 5/10/20 min
│
├── assets/
│   ├── icons/                  # App-Icons (Platzhalter bis Logo vorliegt)
│   ├── images/                 # UI-Grafiken, Platzhalter-Logo
│   └── media/
│       └── exercises/          # SVG-Piktogramme / kurze Animationen je Übung
│
├── tools/                      # nur Entwicklung (Node.js, ohne Fremdpakete)
│   ├── build-precache.mjs      # erzeugt precache-manifest.js + Versions-Hash
│   ├── check-content.mjs       # prüft IDs, Verweise, Pflichtfelder, Medien
│   └── serve.mjs               # lokaler Testserver
│
├── tests/
│   ├── unit/                   # validate, merge, ids, Werkzeuge (node --test)
│   └── browser/run.mjs         # Browser-Tests (playwright-core, nur Entwicklung)
│
├── package.json                # nur Entwicklungsskripte, keine Laufzeit-Abhängigkeiten
│
├── README.md
└── docs/
    ├── LASTENHEFT.md
    ├── ARCHITEKTUR.md
    ├── DATENMODELL.md
    ├── SYNCHRONISATION.md
    ├── RISIKEN.md
    ├── ENTWICKLUNGSPLAN.md
    ├── ENTWICKLUNGSSTAND.md
    ├── TESTPROTOKOLL.md
    └── CHANGELOG.md
```

**Umsetzung (Phase 1):** Die App liegt im Repository `sgm` im Unterordner `juniorteam-spielerportal/` und wird über GitHub Pages unter `https://michaelm1966.github.io/sgm/juniorteam-spielerportal/` bereitgestellt (nach Freigabe der Veröffentlichung). Testdaten-Ordner (`tests/fixtures/`) entfällt; Testdateien werden im Browser-Test erzeugt.

Alle Pfade in HTML, CSS, JS und Manifest sind **relativ**. Dadurch läuft die App unverändert unter `https://server/` oder `https://server/juniorteam/` (wichtig für NAS-Bereitstellung).

---

## 5. Offline-Konzept

### 5.1 Ziel

Nach dem ersten vollständigen Laden laufen Portal, Arena, Trainingscoach, alle Übungstexte, Bilder und Medien sowie alle eigenen Daten ohne Internet, auch nach Schließen der App und Neustart des Geräts (N1).

### 5.2 Service Worker

- **Precache beim Installieren:** Der Service Worker lädt alle Dateien aus `precache-manifest.js` (App-Code, CSS, alle `content/*.json`, Icons, Übungsmedien) in einen versionierten Cache `juniorteam-<version>`. Erst wenn **alle** Dateien erfolgreich geladen sind, gilt die Installation als erfolgreich (atomar: entweder vollständig oder gar nicht).
- **Auslieferung:** Cache zuerst für alle App-Dateien. Seitenaufrufe (`navigate`) werden aus dem Cache bedient; Unterpfade ohne Datei bekommen die passende Modul-`index.html`.
- **Keine Laufzeit-Inhalte aus dem Netz:** Es gibt in V1 keine externen Quellen (keine CDNs, keine Web-Fonts von Drittanbietern). Schriften sind Systemschriften.
- **Aufräumen:** Beim Aktivieren werden ältere `juniorteam-*`-Caches gelöscht. Spielerdaten liegen in IndexedDB und sind davon nie betroffen.

### 5.3 Aktualisierung

1. Beim Start prüft der Browser im Hintergrund, ob sich `service-worker.js` geändert hat (die Datei enthält über `precache-manifest.js` die App-Version).
2. Ein neuer Service Worker lädt die neue Version vollständig im Hintergrund und **wartet**.
3. Die App zeigt eine unaufdringliche Leiste „Neue Version bereit – Aktualisieren“ (kein Pop-up).
4. Erst auf Tippen wird gewechselt und neu geladen. Ein laufendes Training oder eine offene Ergebniseingabe wird vorher gespeichert (siehe 5.5).

So gibt es nie einen Mischzustand aus alter und neuer Version.

### 5.4 Offline-Status-Anzeige

| Anzeige | Bedingung |
|---|---|
| „Offline bereit“ (Häkchen) | Service Worker aktiv und Cache der aktuellen Version vollständig |
| „Wird für Offline vorbereitet … x %“ | Erstinstallation läuft |
| „Offline – alles verfügbar“ | Kein Netz, Cache vollständig |
| „Nicht offline verfügbar“ | Kein Service Worker (z. B. kein HTTPS, privater Modus) |

`navigator.onLine` allein ist unzuverlässig; entscheidend für den Spieler ist, ob die App offline **funktioniert**, deshalb steht der Cache-Status im Vordergrund.

### 5.5 Datensicherheit lokal

- **Sofortiges Speichern:** Jede Eingabe (Ergebnis, abgehakte Übung) wird sofort in IndexedDB geschrieben, nicht erst beim Verlassen der Seite. Laufende Trainings sind als Datensatz mit Status `laufend` gespeichert und können nach Neustart fortgesetzt werden.
- **Dauerhafter Speicher:** Beim ersten Speichern wird `navigator.storage.persist()` angefragt, um eine automatische Löschung durch den Browser zu verhindern.
- **Installation auf dem Homescreen** wird im Portal empfohlen und erklärt (iOS zeigt keinen automatischen Installationshinweis). Auf iOS gilt die 7-Tage-Löschregel für Website-Daten nicht für Homescreen-Apps.
- **Sicherungserinnerung:** Dezenter Hinweis im „Ich“-Bereich, wenn die letzte Sicherung länger als 30 Tage zurückliegt.
- **Löschen nur bewusst:** „Alle Daten löschen“ nur im „Ich“-Bereich, mit Bestätigung und automatischem Export davor.

---

## 6. Mannschafts-Challenges ohne Server (V1)

Das Lastenheft verlangt die Festlegung der Bedienung in Phase 0 (A 4.2B). Vorschlag (Details zu Format und Zusammenführung in `SYNCHRONISATION.md`):

**Rollen:** Spieler und eine **Sammelstelle**. Die Sammelstelle ist ein beliebiges Gerät mit derselben App (z. B. das Handy des Trainers), auf dem im „Ich“-Bereich der Sammelmodus eingeschaltet wird. Das ist kein Trainer-Dashboard: Sie kann nur Beiträge zusammenrechnen und einen Teamstand ausgeben.

**Ablauf:**

1. Spieler trägt in der Arena bei der Mannschafts-Challenge seine Beiträge ein (z. B. 120 Ballkontakte). Der eigene Beitrag und der zuletzt bekannte Teamstand sind sofort sichtbar.
2. Spieler tippt **„Beitrag senden“**. Die App erzeugt eine kleine Datei `beitrag-<challenge>-<datum>.json` und öffnet das Teilen-Menü des Handys (Web Share API), z. B. WhatsApp-Gruppe oder E-Mail an den Trainer. Falls Teilen nicht unterstützt wird: Download der Datei.
3. Sammelstelle tippt **„Beiträge einlesen“** und wählt eine oder mehrere Dateien. Doppelt eingelesene Beiträge werden anhand ihrer IDs erkannt und nicht doppelt gezählt.
4. Sammelstelle tippt **„Teamstand teilen“**. Die Datei `teamstand-<challenge>-<datum>.json` enthält nur Gesamtsumme, Anzahl Teilnehmender und erreichte Ziele, **keine Einzelleistungen**.
5. Spieler lesen den Teamstand ein und sehen Fortschritt und Team-Abzeichen.

So entstehen keine Ranglisten, und die Sammelstelle sieht nur Spitznamen und Zahlen, die die Spieler selbst geschickt haben.

---

## 7. Datenschutz und Jugendschutz in der Architektur

- Keine Anmeldung, kein Konto, keine externen Anfragen (kein CDN, keine Analytik, keine Fonts von Dritten). Eine strenge **Content-Security-Policy** (`default-src 'self'`) wird im HTML gesetzt und verhindert versehentliche externe Aufrufe.
- Spitzname optional, frei wählbar, Standard „Spieler“. Avatar nur aus vorgegebenen Symbolen, keine Fotos.
- Keine Standort-, Kamera- oder Kontakt-Berechtigungen.
- Austauschdateien enthalten nur, was für den Zweck nötig ist (siehe DATENMODELL.md, Abschnitt 5).
- Ranglisten sind technisch ausgeschlossen: Der Teamstand enthält keine personenbezogenen Einzelwerte.

---

## 8. Zielplattformen

| Plattform | Mindestversion (Annahme) | Begründung |
|---|---|---|
| iOS / iPadOS, Safari und Homescreen-App | 15.4 | `crypto.randomUUID`, `BroadcastChannel`, Web Share mit Dateien, stabile Service Worker |
| Android, Chrome | aktuelle Chrome-Version auf Android 8+ | Chrome wird über den Play Store aktualisiert, auch auf älteren Geräten |
| Android, Samsung Internet / Firefox | aktuelle Version | wird mitgetestet, nicht primär |

Für ältere Geräte gilt: keine aufwendigen Animationen, kleine SVG-Medien statt Videos, kein Framework, Seitengröße je Modul unter ca. 150 KB (ohne Medien).

---

## 9. Annahmen und Präzisierungen (ohne Abweichung vom Lastenheft)

1. **Hosting (geklärt 17.12.2026):** Nicht auf dem privaten NAS. Vorschlag: statisches Hosting mit automatischem HTTPS (z. B. GitHub Pages), siehe Abschnitt 10. Die App bleibt auf jeden anderen HTTPS-Webserver übertragbar.
2. **Ein Spieler pro Gerät** in V1. Das Datenmodell trägt trotzdem an jedem Datensatz eine `profileId`, sodass mehrere Profile pro Gerät später ohne Modelländerung möglich sind.
3. **Mannschafts-Challenges werden zentral vorgegeben** (in `content/team-challenges.json`, ausgeliefert mit einer neuen App-Version). Sammelstelle ist Michael (geklärt 17.12.2026), auf seinem Gerät im Sammelmodus.
4. **Trainingseinheiten sind feste, fachlich geprüfte Zusammenstellungen** (keine Zufallsgenerierung), damit Belastung und Verletzungsrisiko kontrollierbar bleiben.
5. **Medien sind SVG-Piktogramme** oder kurze, selbst erstellte Animationen. Fotos oder Videos von Spielern werden nicht verwendet (A 7). Fremdmaterial nur mit geklärten Rechten.
6. **Logo und Vereinsfarben:** neutrale Platzhalter bis zur Bereitstellung, zentral in `tokens.css` und `assets/images/` austauschbar.
7. **Installation:** Spieler sollen die App über das **Portal** auf den Homescreen legen, nicht einzelne Module. Hintergrund: Auf iOS hat jede Homescreen-App einen eigenen, von Safari getrennten Speicher. Mehrere installierte Module würden ihre Daten getrennt halten (siehe RISIKEN.md, R2). Module bleiben trotzdem einzeln im Browser und innerhalb der installierten App aufrufbar.

---

## 10. Geklärte Fragen und Empfehlung Hosting

1. **Bereitstellung:** nicht auf dem NAS (privat). Empfehlung: Quellcode in einem GitHub-Repository, Veröffentlichung über GitHub Pages (kostenlos, HTTPS automatisch, eigene Domain optional). Auf dem kostenlosen GitHub-Tarif setzt Pages ein öffentliches Repository voraus; das ist vertretbar, weil der Code keine Spielerdaten enthält. Alternative mit privatem Repository: Cloudflare (Pages bzw. Workers Static Assets, kostenlos). Hinweis: Der Hoster sieht technisch bedingt IP-Adressen der Aufrufe; das gehört in einen kurzen Datenschutzhinweis. **Entschieden (17.12.2026): öffentliches GitHub-Repository + GitHub Pages.**
2. **Mannschafts-Challenges:** Ablauf mit Sammelstelle bestätigt, Sammelstelle ist Michael.
