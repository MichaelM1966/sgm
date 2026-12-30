# REAL LIFE – Play to Level Up (Prototyp 1)

**PLAY MORE. SCROLL LESS.** Mobiler HTML-Prototyp, der Jugendliche (11–15) zu echten Aktivitäten motiviert.
Entsteht parallel zum Juniorteam-Spielerportal und soll später mit ihm zusammenfließen können.

## Starten
`index.html` direkt im Browser öffnen (Doppelklick genügt) oder über GitHub Pages:
`https://michaelm1966.github.io/sgm/bewegungs-challenge/`

## Offline und als App
- Über GitHub Pages einmal mit Internet öffnen, danach läuft die App auch ohne Netz (Service Worker `sw.js`).
- Im Browser-Menü „Zum Startbildschirm hinzufügen“ wählen, dann startet REAL LIFE wie eine App (`manifest.webmanifest`, Icons).
- Beim Doppelklick auf die Datei gibt es keinen Offline-Speicher, die App funktioniert aber normal.
- Neue Version: `CONFIG.appVersion` in `index.html` und `CACHE` in `sw.js` gemeinsam hochzählen.

## Tests
`node tests/e2e.js` im Ordner `bewegungs-challenge` prüft alle Phasen in Chromium, auch den Offline-Betrieb
(braucht Node 18+ und Playwright: `npm i -D playwright && npx playwright install chromium`).

## Technik
- Eine Datei für die App (HTML, CSS, JavaScript), dazu Service Worker, Manifest und Icons. Keine Build-Umgebung, kein Backend, keine externen Abhängigkeiten.
- Speicherung im LocalStorage unter `reallife.v1`, ein Profil je Gerät mit zufälliger Kennung (`uid`) (Spitzname, Avatar, Farbe, Lieblingskategorie), Zurücksetzen unter **Profil → Einstellungen & Hilfe**.
- 133 Challenges (34 Kern, 5 für Jung und Alt, mindestens 10 pro Sportart, 10 Schnupper) stehen im Skript unter `CHALLENGES_RAW`, Ort/Mit wem/Material unter `CHALLENGE_TAGS`: Kern für alle, Extra-Challenges je Sportart (`sport`), Schnupper-Challenges (`schnupper`), manche nur für bestimmte Altersgruppen (`ages`). Sportarten und Altersgruppen in `CONFIG.sports` und `CONFIG.ageGroups`.
- Zentrale Einstellungen (XP je Schwierigkeit, Levelkurve, Skill-Berechnung, Skills, Kategorien); Profil-Regeln unter `CONFIG.profile`; Badges unter `BADGES` außerhalb vom Objekt `CONFIG` am Anfang des Skripts.
- Rückmeldung: öffentliche Vereins-E-Mail in `CONFIG.feedbackMail` eintragen, sonst bleibt sie unsichtbar.
- Gedruckte QR-Schilder zeigen auf `#/challenge/<id>`. Die Kennungen in Prüfung 36.11 nie umbenennen oder löschen.
- Hilfe: Texte unter `HELP`, Zuordnung Seite → Thema unter `HELP_FOR`.
- Designsystem zum Ansehen: **Profil → Einstellungen & Hilfe → Designsystem ansehen** (`#/design`).

## Dokumente
- `PROTOTYPE_PLAN.md` – Phasen, Entscheidungen, offene Punkte
- `CHANGELOG.md` – Änderungen je Phase
- `TESTPLAN.md` – Prüfschritte und Ergebnisse
- `GERAETETEST.md` – Abhakliste für den Test auf Android und iPhone

## Stand
Version 0.36.0. Prototyp 1 (Phasen 1–6) und Prototyp 1.5 ohne Server (Phasen 7–12) sind fertig, dazu Klick-Tutorial, Avatare und Spielerkarte (13), Sportarten und Altersgruppen (14), Update-Hinweis (15), Kilometerzähler (16), 105 Challenges (17) und Fehlerbehebungen aus der kritischen Prüfung (18) und Progression bis Level 50 mit Wiederholungs-XP und Stufen-Sternen (19) und Bibliothek mit Filtern drinnen/draußen, allein, ohne Material (20) sowie neue Kern-, Generationen-Challenges und Erwachsenen-Texte (21) und 18 eigene Helden-Avatare (22) und ein eigenes Profilbild, das nur auf dem Gerät bleibt (23) und die Spielerkarte als Bild zum Teilen (24), auf Wunsch mit eigenem Profilbild (25), und ein übersichtlicherer Sicherungsbereich im Profil (26) und das Vereinswappen (27) und eine Suche in der Bibliothek (28) und kurze Links zum Verschicken (29, 31) und Jubel mit Konfetti nach jeder geschafften Challenge (30) und fünf klare Bereiche (32) und eine Hilfe-Seite hinter dem „?“ (33) und weniger Handgriffe (35) und kürzere Seiten mit Wochenziel und Rückmeldung (36). Alle Maßnahmen der kritischen Prüfung sind umgesetzt. Offen: Test auf echten Handys nach `GERAETETEST.md`.

Jedes Handy hat seinen eigenen Stand. Umziehen geht über den Sicherungs-Link oder die Sicherungsdatei.
