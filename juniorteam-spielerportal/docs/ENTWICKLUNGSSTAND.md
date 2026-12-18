# ENTWICKLUNGSSTAND

## Phase 7 – Saison-Pass und Spielerkarte (18.12.2026)

**Status:** intern fertig und getestet, **noch nicht veröffentlicht** (Version 0.5.0). Grundlage: `KONZEPT-SAISONPASS-SPIELERKARTE.md`, von Michael am 18.12. freigegeben („Alle ja“: Saison 05.01.–28.03.2027, 20 Stufen bei etwa 2 Trainings pro Woche, kein Teilen-Knopf, Feld Lieblingsposition, Titel und Rahmen nach meinem Vorschlag). Version 0.4.0 ist seit 18.12. auf GitHub Pages veröffentlicht.

### 1. Erreichte Ergebnisse

1. **Saison-Pass** (Arena → „Saison-Pass“): Wintersaison 2027 mit 12 Wochen und je 3 Wochenaufgaben (36 vorgegebene Aufgaben, 9 Vorlagen für spätere Saisons), Saisonpunkte (100/150/200 SP), Wochenbonus +50 SP, 20 Stufen zu je 250 SP, 20 Belohnungen (5 Rahmen, 6 Titel, 4 Hintergründe, 4 Profilsymbole, Saison-Abzeichen), Rückblick auf vergangene Wochen. Vor dem Start: Vorschau mit Startdatum, Aufgaben der ersten Woche und Belohnungen.
2. **Spielerkarte** (Ich → „Meine Spielerkarte“): Gesamtwert, 6 Werte (Ballgefühl, Dribbling, Passen, Schuss, Fitness, Beweglichkeit) von 40 bis 99, Form-Anzeige (14 Tage), Rückseite mit Erklärung jedes Werts und Tipp für den schwächsten Wert. Gestalten: Rahmen, Hintergrund, Titel (nur Freigeschaltetes) und freiwillige Lieblingsposition.
3. **Rückmeldungen** nach Training und Challenge-Ergebnis: geschaffte Wochenaufgaben, Wochenbonus, neue Stufe mit Belohnung, gestiegene Kartenwerte.
4. **Startseite:** Mini-Spielerkarte und Saison-Pass-Karte mit Stufe und Wochenaufgaben.
5. **Neue Challenge „Zielschießen“** (Empfehlung aus dem Konzept), damit Schuss auch über eine Challenge steigt. Insgesamt 8 Challenges, 19 Abzeichen.

### 2. Neue und geänderte Dateien

Neu: `content/{season,cosmetics}.json`, `shared/js/progress/{season,card,season-data}.js`, `shared/js/profile/avatars.js`, `shared/components/player-card.js`, `modules/challenges/views/season.js`, `tests/unit/season-card.test.mjs`, `tests/browser/season.mjs`.
Geändert: `content/{challenges,badges}.json`, `shared/js/progress/{arena-data,badges}.js`, `shared/js/profile/me-view.js`, `shared/js/exchange/validate.js`, `portal/portal.js`, `modules/challenges/{challenges.js,views/overview.js,views/challenge.js}`, `modules/training/views/run.js`, `shared/css/components.css`, `tools/check-content.mjs`, Tests, Dokumentation.

### 3. Technische Entscheidungen

- Saisonpunkte, Stufen, Freischaltungen und Kartenwerte werden **immer aus den vorhandenen Daten berechnet**, nichts davon wird gespeichert. Gespeichert wird nur die gewählte Optik im Profil (`title`, `frame`, `background`, `position`). Kein Schema-Update nötig; Sicherungen enthalten die neuen Felder automatisch.
- Schutz vor Mehrfachzählung: höchstens 2 Trainings je Tag, 1 Ergebnis je Challenge und Tag, gelöschte Datensätze zählen nicht, nur Aktivität im Saisonzeitraum. Für die Spielerkarte zählen alle abgeschlossenen Trainings (nur abgehakte Übungen).
- Die Saison startet an einem Dienstag (05.01.2027); Wochen laufen Montag bis Sonntag, die erste Woche ist also 6 Tage lang.
- Wird eine gewählte Optik nicht mehr freigeschaltet (z. B. nach Import), zeigt die Karte den Standard.
- Saison-Profilsymbole stehen in `content/cosmetics.json` und in `shared/js/profile/avatars.js`; ein Unit-Test prüft, dass beide übereinstimmen.

### 4. Abweichungen

- Keine Abweichung vom Lastenheft (keine Ranglisten, keine Vergleiche, offline, ohne Server).
- Gegenüber dem Konzept: Die Rückmeldungen erscheinen nach Training und Challenge-Ergebnis, noch nicht nach einem Team-Beitrag (dort ist der Fortschritt auf der Saison-Seite sichtbar).

### 5. Durchgeführte Tests

58 von 58 Unit-Tests (14 neu), 59 von 59 Browser-Tests (10 neu, Abschnitt H), Inhaltsprüfung bestanden. Der Saisonverlauf wurde im Browser mit festgesetzter Uhr (12.01.2027) getestet. Nicht getestet: echte Handys.

### 6. Bekannte Fehler

Keine bekannten Fehler. Beim Testen gefunden und behoben: Aufgabentext und Status liefen in der Saison-Liste zusammen (Stil war nur im Trainingsmodul hinterlegt).

### 7. Offene Punkte

1. Freigabe zur Veröffentlichung von 0.5.0.
2. Handytests von 0.4.0/0.5.0 nach `TESTPLAN-GERAETE.md`.
3. Prüfung der Wochenaufgaben, Titel und der Stufenwerte von „Zielschießen“ durch einen Trainer.

---

## Phase 3 und 4 – Trainingscoach und Spielerportal, Abschlussdokumente (17.12.2026)

**Status:** intern fertig und getestet, **noch nicht veröffentlicht** (kein Push, kein Pull Request). Version 0.4.0. Phase 3 und 4 wurden mit Michaels Zustimmung am Stück ohne Zwischenprüfung umgesetzt; danach die Dokumente aus Phase 6, soweit ohne echte Geräte möglich. Wartet auf Freigabe zur Veröffentlichung.

### 1. Erreichte Ergebnisse

**Phase 3 – Trainingscoach**
1. **Übungsbibliothek:** 49 Übungen (Technik 28, Fitness 21) in allen 16 Kategorien aus A 4.3, jede mit Name, Beschreibung, Ziel, Material, Dauer oder Wiederholungen, Schwierigkeit, Durchführung, Hinweisen, ggf. Sicherheitshinweis und Piktogramm. Keine Übungen mit unnötigem Verletzungsrisiko: nur kleine Sprünge auf ebenem Boden (mit Sicherheitshinweis), keine Partnerübungen, keine Zusatzgewichte.
2. **18 Einheiten:** Technik (Ballgefühl, Dribbling je 5/10/20 Min.; Passen, Schuss je 10/20 Min.), Fitness (Mobilisation 5, Beweglichkeit 10, Koordination 5/10, Stabilität 10, Athletik 20, Regeneration 5/10). Jede Technik-Einheit beginnt mit Aufwärmen.
3. **Trainingsablauf:** Bereich → Dauer 5/10/20 → Einheit-Vorschau (Material, Ablauf) → geführter Ablauf mit Countdown (Start/Pause/Neu, „Zeit um!“, Vibration), „Erledigt“, „Überspringen“, Direktwahl in der Ablaufliste → Abschluss mit Glückwunsch, neuen Abzeichen, Hinweis auf die Mannschafts-Challenge und Gefühl-Smiley. Jede Änderung wird sofort gespeichert; Fortsetzen nach Schließen der App. Beenden mit Grund; bei „Schmerzen oder Beschwerden“ Gesundheitshinweis.
4. **Verlauf und Bibliothek:** Liste aller Trainings (abgeschlossen/beendet, Dauer, Bereich, Gefühl), Übungsbibliothek nach Bereich und Kategorie mit Detailseite.
5. **6 Trainings-Abzeichen:** Trainingsstart, Fleißig (10), Techniker (5 Technik), Fit wie ein Turnschuh (5 Fitness), 100 Minuten, Dranbleiber-Serie (3 Wochen). Insgesamt 18 Abzeichen.
6. **16 SVG-Piktogramme** (je Kategorie, < 1 KB je Datei), offline verfügbar.

**Phase 4 – Spielerportal**
1. **Startseite:** Begrüßung mit Wochenbezug, Karte „Weiter trainieren“ bei laufendem Training, Modulkacheln, Challenge der Woche, Kennzahlen (Trainings diese Woche, Trainingsminuten, Abzeichen x/18, Wochen-Serie), neueste Abzeichen, Mannschafts-Fortschritt aller Mannschafts-Challenges.
2. **Installationshinweis:** Android/Chrome eigener Knopf „App installieren“ (über `beforeinstallprompt`), iPhone Anleitung „Teilen → Zum Home-Bildschirm“, sonst Hinweis auf das Browser-Menü. Auf der Startseite ausblendbar, unter „Ich“ immer verfügbar; bei installierter App ausgeblendet.
3. **Ich:** zusätzlich Installation und **„Alle Daten löschen“** (Rückfrage, vorher automatische Sicherung als Datei; schlägt die Sicherung fehl, wird nichts gelöscht).
4. **Barrierearmut:** Fokus springt nach jedem Seitenwechsel an den Seitenanfang; beim nächsten Schritt im Training auf die Übungsüberschrift. Automatische Prüfung aller 13 Seiten: genau eine Hauptüberschrift, Bilder mit Alternativtext, alle Bedienelemente benannt, Eingabefelder beschriftet, Tippflächen mindestens 40 px hoch.

**Phase 6 (soweit ohne Geräte möglich)**
- Neue Dokumente: `INSTALLATION.md`, `BEDIENUNGSANLEITUNG.md` (Spieler), `ANLEITUNG-SAMMELSTELLE.md`, `EINSCHRAENKUNGEN-UND-ERWEITERUNGEN.md`, `TESTPLAN-GERAETE.md` (Abhakliste für echte Handys). README aktualisiert. Übergabepaket als ZIP.

### 2. Neue und geänderte Dateien

Neu: `modules/training/views/{common,home,area,plan,run,history,library}.js`, `shared/js/progress/{training,training-data}.js`, `shared/js/install.js`, `shared/components/timer.js`, `assets/media/exercises/*.svg` (16), `tests/unit/training.test.mjs`, `tests/browser/{training,portal}.mjs`, Dokumente siehe oben.
Geändert: `content/{exercises,training-plans,badges}.json`, `modules/training/{training.js,training.css}`, `portal/portal.js`, `shared/js/{app-shell,router,version}.js`, `shared/js/profile/me-view.js`, `shared/js/storage/repositories.js` (`clearAllData`), `shared/css/components.css`, `tools/check-content.mjs`, `tests/browser/{run,arena}.mjs`, `precache-manifest.js`, `package.json`, Dokumentation.

### 3. Technische Entscheidungen

- Höchstens ein laufendes Training je Profil; ein neues beendet das alte (nicht abgeschlossen).
- Abschließen: wenn alle Übungen erledigt sind, oder vorher, sobald mindestens die Hälfte (aufgerundet) erledigt ist. Nur abgeschlossene Trainings zählen für Zahlen, Abzeichen und die Mannschafts-Challenge.
- Die Blockdauern werden beim Start ins Training kopiert; spätere Inhaltsänderungen verändern laufende oder alte Trainings nicht.
- Countdown ohne Ton (Lastenheft: keine Störung; iOS spielt ohne Nutzeraktion ohnehin keinen Ton), mit Vibration, wo verfügbar. Der Countdown rechnet mit der Uhrzeit, nicht mit gezählten Ticks, damit er nach dem Sperren des Bildschirms stimmt.
- Wochen beginnen am Montag; die Serie zählt Wochen in Folge mit mindestens einem Training, die laufende Woche unterbricht die Serie noch nicht.
- „Alle Daten löschen“ leert die Datenbank in einer Transaktion statt sie zu entfernen (sonst blockieren andere offene Fenster); die Geräte-ID bleibt.

### 4. Abweichungen

- Keine Abweichung vom Lastenheft.
- Gegenüber dem Entwicklungsplan: Piktogramme je Kategorie statt je Übung (EINSCHRAENKUNGEN E6). Die Startseite ist auf 360 × 640 px nicht vollständig ohne Scrollen erfassbar; Begrüßung, Offline-Status, Module und Challenge der Woche sind sichtbar, die Kennzahlen folgen nach kurzem Scrollen (E9). Installationsanleitung für Synology/NAS entfällt (NAS wird nicht genutzt); stattdessen GitHub Pages und allgemeiner Webserver.
- Phase 5 (Tests auf echten Geräten, Nutzertest) kann ich nicht selbst durchführen; dafür liegt `TESTPLAN-GERAETE.md` bereit.

### 5. Durchgeführte Tests

44 von 44 Unit-Tests, 49 von 49 Browser-Tests bestanden (Details in TESTPROTOKOLL.md), Inhaltsprüfung bestanden. Nicht getestet: echte Handys, Teilen-Menü, Vibration.

### 6. Bekannte Fehler

Keine bekannten Fehler. Beim Testen gefunden und behoben: Syntaxfehler in der Abschlussansicht (vom Browser-Test erkannt), Testerwartungen für Abzeichenzahl (12 → 18).

### 7. Offene Punkte

1. Freigabe zur Veröffentlichung; Schreibzugriff der Claude-GitHub-App auf `sgm` (oder Upload durch Michael); GitHub Pages einschalten.
2. Tests auf echten Geräten (TESTPLAN-GERAETE.md).
3. Fachliche Prüfung der Übungen, Einheiten und Challenge-Stufen durch einen Trainer.
4. Zeiträume der Mannschafts-Challenges, Logo und Vereinsfarben.

### 8. Nächste Schritte

Nach Freigabe: Veröffentlichung (Pull Request in `sgm`), danach Phase 5 mit Rückmeldungen von den Handys; Korrekturen und Version 1.0.0.

---

## Phase 2 – Challenge-Arena (17.12.2026)

**Status:** intern fertig und getestet, **noch nicht veröffentlicht** (kein Push, kein Pull Request). Wartet auf Freigabe; Phase 3 wurde nicht begonnen.

### 1. Erreichte Ergebnisse

1. **Inhalte:** 7 individuelle Challenges (Jonglieren, Ballkontakte in 1 Minute, Slalom-Sprint, Zielpassen, Beidfuß-Challenge, Passgenauigkeit, Ballkreisen) mit je 3 Stufen, Anleitung, Material und Sicherheitshinweisen; 3 Mannschafts-Challenges (1.000 Ballkontakte, 50 Trainings, Fairplay); 12 Abzeichen.
2. **Individuelle Challenges:** Übersicht mit Stufe, Rekord und Fortschritt; Detail mit Anleitung, Stufen, Verlaufsdiagramm und Ergebnisliste; Ergebnis eintragen mit großer Zahleneingabe, Stoppuhr bei Zeit-Challenges, Fußauswahl bei Beidfüßigkeit, Notiz; Rückmeldung „Neuer Rekord“, Stufenaufstieg, neue Abzeichen; Ergebnis löschen mit Rückfrage.
3. **Mannschafts-Challenges:** Ziel, Fortschritt, Meilensteine, eigener Beitrag, „Beitrag senden“ (Datei teilen/herunterladen), „Teamstand einlesen“. Eigene, noch nicht im Teamstand enthaltene Beiträge werden sofort angezeigt, ohne doppelt zu zählen. Die Challenge „50 Trainings“ zählt abgeschlossene Trainings automatisch (wird mit Phase 3 befüllt).
4. **Sammelstelle:** Schalter im „Ich“-Bereich; bei jeder Mannschafts-Challenge Beiträge einlesen (mehrere Dateien, doppelte werden erkannt), Übersicht nur mit Spitznamen und Anzahl Einträge (alphabetisch, keine Summen je Spieler), Plausibilitätsprüfung, „Teamstand teilen“ (Datei enthält nur Summe, Anzahl Teilnehmender, Meilensteine).
5. **Motivationssystem:** Abzeichen werden nach jedem Ergebnis, Beitrag und Teamstand geprüft; Erfolgsseite mit Abzeichen und persönlichen Rekorden. Keine Ranglisten, keine Vergleiche zwischen Spielern.
6. **Portal:** Karte „Challenge der Woche“ mit Link in die Arena (wöchentlich wechselnd oder per `featuredFrom/To` festlegbar).
7. **Inhaltsprüfung** erweitert (Messgrößen, Stufenreihenfolge, Meilensteine, Zeiträume, Abzeichen-Regeln).

### 2. Neue und geänderte Dateien

Neu: `modules/challenges/views/{common,overview,challenge,team,achievements}.js`, `shared/js/progress/{stats,badges,team,arena-data}.js`, `shared/components/history-chart.js`, `tests/unit/arena-logic.test.mjs`, `tests/browser/arena.mjs`.
Geändert: `content/{challenges,team-challenges,badges}.json`, `modules/challenges/challenges.js`, `portal/portal.js`, `shared/js/{router,dom,version}.js`, `shared/js/exchange/validate.js`, `shared/js/profile/me-view.js`, `shared/components/number-input.js`, `shared/css/components.css`, `tools/check-content.mjs`, `tests/browser/run.mjs`, `tests/unit/validate.test.mjs`, `precache-manifest.js`, Dokumentation.

### 3. Technische Entscheidungen

- Rekorde und Stufen werden immer aus den Ergebnissen berechnet (nicht gespeichert). Bei Beidfüßigkeit zählt für die Stufe der schwächere Fuß.
- Gesendete Team-Beiträge werden je Beitrag mit dem Zeitpunkt des **ersten** Sendens in `meta` (`teamSent-<challenge>`) vermerkt. So zählt die Anzeige „Teamstand + eigene neue Beiträge“ nie doppelt, auch wenn mehrfach gesendet wird.
- Trainings-Beiträge haben als ID die Trainings-ID; dadurch sind sie bei der Sammelstelle automatisch eindeutig.
- Beiträge außerhalb des Zeitraums (± 1 Tag) oder über dem Maximum je Eintrag werden bei der Sammelstelle angezeigt, aber nicht gezählt.
- Abzeichen bleiben erhalten, auch wenn das auslösende Ergebnis gelöscht wird.
- Kommazahlen (Sekunden) werden als Text mit Dezimaltastatur eingegeben („17,5“), damit iOS und Android gleich funktionieren.
- Die Sammelstelle ist ein Schalter, kein eigener Bereich (kein Trainer-Dashboard, Lastenheft A 10).

### 4. Abweichungen

- Keine Abweichung vom Lastenheft.
- Datenmodell ergänzt (siehe DATENMODELL.md): Abzeichen haben ein Feld `symbol`; neue Regeltypen `alle-challenges` und `anzahl-level`; `metric.label`/`metric.step`; `contribution.label`; Meta-Eintrag `teamSent-<id>`.
- Medien (Bilder) für Challenges sind noch nicht enthalten; die Anleitung ist textbasiert. Piktogramme folgen zusammen mit den Übungen in Phase 3.
- Die Stufenwerte der Challenges sind Vorschläge und sollten von einem Trainer geprüft werden.

### 5. Durchgeführte Tests

38 von 38 Unit-Tests, 31 von 31 Browser-Tests bestanden (Details in TESTPROTOKOLL.md), darunter ein kompletter Mannschafts-Ablauf mit zwei Spielergeräten und einer Sammelstelle. Nicht getestet: echte Handys, Teilen-Menü (Web Share) – siehe TESTPROTOKOLL.md.

### 6. Bekannte Fehler

Keine bekannten Fehler. Beim Testen gefunden und behoben: leere Platzhalter erschienen als Text „null“ (alle Ansichten nutzen jetzt `appendChildren`; die Browser-Tests prüfen jede Ansicht auf „null/undefined/NaN“); eine Ansicht konnte sich nach dem Wegnavigieren noch selbst neu zeichnen (abgesichert).

### 7. Offene Punkte

1. Veröffentlichung (Push/Pull Request) nach Freigabe; dafür Schreibzugriff der Claude-GitHub-App auf `sgm`.
2. Fachliche Prüfung der Challenge-Stufen und Texte durch einen Trainer.
3. Zeiträume der Mannschafts-Challenges (derzeit 15.12.2026 – 31.03.2027) bei Bedarf anpassen.
4. Test auf echten Handys, Teilen über WhatsApp/Signal.
5. Logo und Vereinsfarben.

### 8. Nächste Schritte

Nach Freigabe: Phase 3 – Trainingscoach (Übungsbibliothek, Einheiten 5/10/20 Minuten, Trainingsablauf, Historie).

---

## Phase 1 – Technisches Grundgerüst (17.12.2026)

**Status:** intern fertig, am 17.12.2026 von Michael freigegeben (weiter intern, ohne Veröffentlichung).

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
