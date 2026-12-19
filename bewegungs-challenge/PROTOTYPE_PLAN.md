# PROTOTYPE_PLAN – REAL LIFE Prototyp 1

Grundlage: Entwicklungsauftrag „REAL LIFE – Prototyp 1, Phase 1 bis 6“ und Konzept
„Bewegungs-Challenge-App – Konzept für das Juniorteam Sechta“ (19.12.2026).

## Phasen
| Phase | Inhalt | Status |
|---|---|---|
| 1 | Grundgerüst und Designsystem | freigegeben 19.12.2026 |
| 2 | Discover und Challenge-Bibliothek (20 Challenges) | fertig, wartet auf Freigabe |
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

## Phase 2 – Ergebnisse
- 20 Challenges im Skript (`CHALLENGES_RAW`) mit allen Pflichtfeldern: ID, Titel, Beschreibung, Kategorie, Schwierigkeit, Dauer, XP, Skills, Abschlussart, Sicherheitshinweis (wo nötig), dazu Schritte und bei Werten die Einheit.
- Verteilung: Bewegung 3, Skills 4, Fitness 4, Geschicklichkeit 3, Outdoor 3, Kreativität/Team 3; Leicht 7, Mittel 8, Schwer 5.
- XP werden nicht je Challenge eingetippt, sondern aus `CONFIG.xpByDifficulty` gezogen (20/40/70), damit es nur eine Quelle gibt.
- Entdecken: Level-Karte, drei Empfehlungen der Woche, „Schnell gemacht“ (bis 10 Min.), Kategorie-Kacheln (springen gefiltert in die Bibliothek).
- Bibliothek: Filter nach Kategorie und Schwierigkeit, Trefferzahl, Karten mit Stufe, Dauer, XP und „Erledigt“-Marke.
- Detailseite: Beschreibung, Aufwärmhinweis, Schritte, Sicherheitshinweis, allgemeiner Abbruch-Hinweis, XP, Skills, Abschlussart. Der Start-Knopf ist bis Phase 3 gesperrt.

## Entscheidungen Phase 2
- Empfehlungen ohne Zufall: Sie wechseln jede Kalenderwoche nach fester Regel, je Kategorie eine offene Challenge, erledigte fallen raus.
- Challenge-Regeln aus dem Vereinskonzept: allein oder mit Freunden machbar, höchstens ein Ball, keine Sprung-, Höhen-, Verkehrs- oder Mutproben-Aufgaben, keine Maximalbelastung auf Zeit. Seilspringen nur flach.
- COURAGE („Neues ausprobieren“) gibt es nur bei Challenges, die etwas Neues verlangen (neue Moves, neuer Bolzplatz, eigenes Spiel).
- Abschlussarten: Erledigt bestätigen, Anzahl eintragen, Minuten eintragen.
- Filter merken sich nur während der Sitzung, nicht im Speicher.

## Bekannte Fehler
- Keine.

## Offene Punkte
- Welche Grundlage gilt: ChatGPT-Auftrag wortgetreu oder mit Vereinsregeln (Entscheidungskarte im Projekt)?
- Wann kommen Mannschaftsmission und Trainersicht aus dem Vereinskonzept dazu?
- Auf echten Handys noch nicht getestet.
- Challenges und Sicherheitshinweise sind ein Entwurf und sollten vom Trainerteam geprüft werden.

## Nächster Schritt
Phase 3: Challenge-Ablauf – starten, Schritte abhaken, abschließen je nach Abschlussart, abbrechen ohne Nachteil, Doppelabschluss verhindern.
