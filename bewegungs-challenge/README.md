# REAL LIFE – Play to Level Up (Prototyp 1)

**PLAY MORE. SCROLL LESS.** Mobiler HTML-Prototyp, der Jugendliche (11–15) zu echten Aktivitäten motiviert.
Entsteht parallel zum Juniorteam-Spielerportal und soll später mit ihm zusammenfließen können.

## Starten
`index.html` direkt im Browser öffnen (Doppelklick genügt) oder über GitHub Pages:
`https://michaelm1966.github.io/sgm/bewegungs-challenge/`

## Technik
- Eine Datei: HTML, CSS und JavaScript, keine Build-Umgebung, kein Backend, keine externen Abhängigkeiten.
- Speicherung im LocalStorage unter `reallife.v1`, ein Profil je Gerät (Spitzname, Farbe, Lieblingskategorie), Zurücksetzen unter **Profil**.
- 20 Challenges stehen im Skript unter `CHALLENGES_RAW`.
- Zentrale Einstellungen (XP je Schwierigkeit, Levelkurve, Skill-Berechnung, Skills, Kategorien); Profil-Regeln unter `CONFIG.profile`; Badges unter `BADGES` außerhalb vom Objekt `CONFIG` am Anfang des Skripts.
- Designsystem zum Ansehen: **Profil → Designsystem ansehen** (`#/design`).

## Dokumente
- `PROTOTYPE_PLAN.md` – Phasen, Entscheidungen, offene Punkte
- `CHANGELOG.md` – Änderungen je Phase
- `TESTPLAN.md` – Prüfschritte und Ergebnisse

## Stand
Phase 5 von 6 (Fortschritt und Profil). Phasen 1 bis 4 freigegeben, Phase 5 wartet auf Freigabe.
