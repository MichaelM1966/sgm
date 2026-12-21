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
- Speicherung im LocalStorage unter `reallife.v1`, ein Profil je Gerät (Spitzname, Avatar, Farbe, Lieblingskategorie), Zurücksetzen unter **Profil**.
- 105 Challenges (15 Kern, je 10 pro Sportart, 10 Schnupper) stehen im Skript unter `CHALLENGES_RAW`: Kern für alle, Extra-Challenges je Sportart (`sport`), Schnupper-Challenges (`schnupper`), manche nur für bestimmte Altersgruppen (`ages`). Sportarten und Altersgruppen in `CONFIG.sports` und `CONFIG.ageGroups`.
- Zentrale Einstellungen (XP je Schwierigkeit, Levelkurve, Skill-Berechnung, Skills, Kategorien); Profil-Regeln unter `CONFIG.profile`; Badges unter `BADGES` außerhalb vom Objekt `CONFIG` am Anfang des Skripts.
- Designsystem zum Ansehen: **Profil → Designsystem ansehen** (`#/design`).

## Dokumente
- `PROTOTYPE_PLAN.md` – Phasen, Entscheidungen, offene Punkte
- `CHANGELOG.md` – Änderungen je Phase
- `TESTPLAN.md` – Prüfschritte und Ergebnisse
- `GERAETETEST.md` – Abhakliste für den Test auf Android und iPhone

## Stand
Prototyp 1 (Phasen 1–6) ist fertig. Prototyp 1.5 ohne Server läuft: Phasen 7 bis 11 (Grundlage, Stufen, Sicherung, Herausfordern, Gruppen) freigegeben, Phase 12 (Datenschutzseite, Prüfung der neuen Seiten, Gerätetest-Liste) wartet auf Freigabe. Danach fehlt nur noch der Test auf echten Handys nach `GERAETETEST.md`. Plan der Phasen 7–12 in `PROTOTYPE_PLAN.md`.

Phase 13 (Klick-Tutorial, Avatare, Spielerkarte, Version 0.13.0) wartet auf Freigabe. Phase 14 (Challenges für alle Sportarten, Version 0.14.0) baut darauf auf und wartet ebenfalls auf Freigabe; Sportarten wählen unter **Profil → Deine Sportarten**. Tutorial: beim ersten Start oder **Profil → Tutorial noch mal ansehen**. Alle Kartenstufen: **Profil → Alle Karten ansehen** (`#/cards`).

Phase 16 (Kilometerzähler für Laufen, Gehen und Rad, Version 0.16.0) wartet auf Freigabe. Aufruf über **Fortschritt → Kilometerzähler** oder `#/km`.

Phase 17 (mindestens 10 Challenges je Sportart und 10 Schnupper-Challenges, Version 0.17.0) baut auf Phase 16 auf und wartet auf Freigabe. Die neuen Texte sind ein Entwurf.
