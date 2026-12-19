# PROTOTYPE_PLAN – REAL LIFE Prototyp 1

Grundlage: Entwicklungsauftrag „REAL LIFE – Prototyp 1, Phase 1 bis 6“ und Konzept
„Bewegungs-Challenge-App – Konzept für das Juniorteam Sechta“ (19.12.2026).

## Phasen
| Phase | Inhalt | Status |
|---|---|---|
| 1 | Grundgerüst und Designsystem | fertig, wartet auf Freigabe |
| 2 | Discover und Challenge-Bibliothek (20 Challenges) | offen |
| 3 | Challenge-Ablauf (starten, absolvieren, abschließen) | offen |
| 4 | XP, Level, Skills und Badges | offen |
| 5 | Progress und Profil | offen |
| 6 | Tests und Optimierung (inkl. Offline nach erstem Laden) | offen |

## Phase 1 – Ergebnisse
- App-Rahmen mit Kopfzeile (Level + XP), vier Bereichen in der unteren Navigation: Entdecken, Challenges, Fortschritt, Profil.
- Designsystem als CSS-Variablen: dunkle Flächen, zwei Akzentfarben (Lime für Aktion/XP, Cyan für Info), Farben für Schwierigkeitsgrade und Skills, 4-px-Raster, Bedienelemente mindestens 48 px hoch.
- Bausteine: Karten, Hero-Karte, Buttons (4 Arten), Chips, Fortschrittsbalken, Level-Ring, Hinweise (Info/Sicherheit), Listen, Toast-Meldung, Bestätigungsdialog, Erfolgs-Animation. Animationen entfallen bei „Bewegung reduzieren“.
- Zentrale `CONFIG`: XP EASY 20 / MEDIUM 40 / HARD 70, 50 Level, Levelkurve (Basis 60 XP, +8 % je Level), 5 Skills, 6 Kategorien.
- LocalStorage-Speicher mit Schema-Version, Migration und Zurücksetzen des Testprofils.
- Platzhalter in jedem Bereich zeigen, in welcher Phase der Inhalt kommt.

## Entscheidungen
- Oberfläche auf Deutsch, die englischen Bereichsnamen (Discover, Progress …) stehen als kleine Überschrift.
- Skill COURAGE heißt in der Oberfläche „Neues ausprobieren“ und belohnt nur das Ausprobieren, nie ein Risiko (Leitplanke Vereinskonzept). Interne ID bleibt COURAGE. *Wartet auf Michaels Entscheidung, welche Grundlage gilt.*
- Keine Vereinsfarben oder Logos, neutrale Akzentfarben.
- Offline nach erstem Laden braucht einen Service Worker in einer zweiten kleinen Datei; kommt in Phase 6. Die App selbst bleibt eine Datei.

## Bekannte Fehler
- Keine.

## Offene Punkte
- Welche Grundlage gilt: ChatGPT-Auftrag wortgetreu oder mit Vereinsregeln (Entscheidungskarte im Projekt)?
- Wann kommen Mannschaftsmission und Trainersicht aus dem Vereinskonzept dazu?
- Auf echten Handys noch nicht getestet.

## Nächster Schritt
Phase 2: 20 Challenges als Datenliste, Discover mit Empfehlungen, Bibliothek mit Filter nach Kategorie und Schwierigkeit, Detailseite.
