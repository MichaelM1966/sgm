# PROTOTYPE_PLAN – REAL LIFE Prototyp 1

Grundlage: Entwicklungsauftrag „REAL LIFE – Prototyp 1, Phase 1 bis 6“ und Konzept
„Bewegungs-Challenge-App – Konzept für das Juniorteam Sechta“ (19.12.2026).

## Phasen
| Phase | Inhalt | Status |
|---|---|---|
| 1 | Grundgerüst und Designsystem | freigegeben 19.12.2026 |
| 2 | Discover und Challenge-Bibliothek (20 Challenges) | freigegeben 19.12.2026 |
| 3 | Challenge-Ablauf (starten, absolvieren, abschließen) | freigegeben 19.12.2026 |
| 4 | XP, Level, Skills und Badges | freigegeben 19.12.2026 |
| 5 | Progress und Profil | freigegeben 19.12.2026 |
| 6 | Tests und Optimierung (inkl. Offline nach erstem Laden) | fertig, wartet auf Freigabe |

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

## Phase 3 – Ergebnisse
- Starten auf der Detailseite, laufende Challenge unter `#/run`: Uhr seit dem Start (nur Orientierung, keine Zeitwertung), Schritte zum Abhaken, Sicherheitshinweis, Abschluss je nach Abschlussart.
- Abschlussarten: „Erledigt“ per Häkchen (Knopf erst danach aktiv), Anzahl oder Minuten als ganze Zahl mit Prüfung (Anzahl 1–9999, Minuten 1–600) und Fehlermeldung.
- Abbrechen jederzeit mit Rückfrage, ohne Nachteil.
- Erfolgsseite `#/done/<id>` mit Animation, „+XP“ und Ergebnis; bei Wiederholung freundlicher Hinweis ohne XP.
- Eine laufende Challenge zur Zeit; sie bleibt nach Neuladen erhalten und erscheint als „Läuft gerade“ auf Entdecken. Wer eine andere startet, bekommt eine Rückfrage.
- Doppelte Abschlüsse verhindert: XP nur beim ersten Abschluss (`completed`), der Knopf sperrt sich beim Absenden, und ein Abschluss zählt nur, solange genau diese Challenge läuft.

## Entscheidungen Phase 3
- Der erste Abschluss bucht die XP schon jetzt aufs Konto, weil der Doppelschutz daran hängt. Level-Aufstieg, Skills und Badges folgen in Phase 4.
- Wiederholen ist erlaubt (z. B. für eine neue Bestleistung), bringt aber keine XP und steht als Wiederholung in der Historie. Der Wert des ersten Abschlusses bleibt gespeichert.
- Die Uhr zählt nur hoch und hat kein Ziel, damit keine Hetze entsteht (Leitplanke „keine Maximalbelastung auf Zeit“).

## Phase 4 – Ergebnisse
- XP-Konto wird aus den Erstabschlüssen berechnet (`computeProgress`), damit Konto und Abschlüsse nie auseinanderlaufen.
- Levelsystem mit 50 Leveln, Kurve zentral in `CONFIG.levels` (Basis 60 XP, +8 % je Level). Level-Up erscheint auf der Erfolgsseite.
- Skills: Jede zugeordnete Skill bekommt beim ersten Abschluss XP × Gewicht (1. Skill 100 %, weitere 50 %). 60 Punkte = eine Skill-Stufe, höchstens 10. Alles in `CONFIG.skillRules`.
- 12 Badges für Erfolge (u. a. Erster Schritt, Dranbleiber, Allrounder, Große Nummer, Entdecker, Teamplayer, Level 5/10). Neue Badges erscheinen auf der Erfolgsseite.
- Fortschritt zeigt jetzt echte Level-, Skill- und Badge-Werte. Badge-Galerie mit Fortschritt und Historie folgen in Phase 5.

## Entscheidungen Phase 4
- Wiederholungen bringen keine XP und keine Skill-Punkte, nur das Badge „Nochmal!“.
- Keine Badges für Serien, Uhrzeiten oder Tempo; ein Badge kann nicht verloren gehen.
- Mit 20 Challenges sind höchstens 810 XP möglich, das ist Level 10. Level 50 (31.821 XP) braucht deutlich mehr Challenges; die Kurve bleibt bewusst einstellbar.

## Phase 5 – Ergebnisse
- Fortschritt: Level-Karte mit XP bis zum nächsten Level, Kennzahlen, Fortschritt je Kategorie, Skills, Badge-Galerie, „Deine Werte“ und Historie.
- Badge-Galerie zeigt alle 12 Badges: freigeschaltete zuerst mit Datum, gesperrte mit Schloss und Fortschritt („2 von 6“). Jedes Badge hat dafür ein Ziel `goal: (p) => [erreicht, Ziel]`.
- Historie: neueste zuerst, Datum, Uhrzeit, Wert, XP oder „Wiederholung“, je 10 Einträge, Tippen öffnet die Challenge.
- Profil: Vorname oder Spitzname, Farbe für ein Initialen-Bild, Lieblingskategorie, Übersicht (Level, Challenges, Badges, stärkster Skill, zuletzt aktiv), Datenhinweis, Zurücksetzen.
- Die Lieblingskategorie steht bei den Wochen-Empfehlungen zuerst; Entdecken begrüßt mit Namen.

## Entscheidungen Phase 5
- Datensparsam laut Vereinskonzept: kein Foto, sondern ein Initial in einer gewählten Farbe; Name nur Buchstaben, Zahlen, Leerzeichen, Punkt, Bindestrich, max. 20 Zeichen (damit keine E-Mail-Adresse hineinrutscht). Mannschaft wird erst mit Variante B gebraucht und deshalb noch nicht gefragt.
- „Deine Werte“ vergleicht nur mit sich selbst, es gibt keine Rangliste und keinen Vergleich mit anderen.
- Kein Kalender oder Wochenverlauf, damit keine Serien-Optik entsteht (Leitplanke „keine Streaks“).
- Schema-Version bleibt 1; fehlende Profilfelder werden beim Laden ergänzt.

## Phase 6 – Ergebnisse
- Offline nach erstem Laden: `sw.js` nach dem Muster von matchday (Netz zuerst, 4 s Zeitlimit, dann Zwischenspeicher). Registriert nur über http(s), nicht bei Doppelklick auf die Datei.
- Installierbar: `manifest.webmanifest` mit Icons in 192 und 512 px, maskable und Apple-Icon.
- Kopfzeile zeigt „Offline“, solange keine Verbindung besteht. Alles funktioniert offline, weil nichts vom Server kommt.
- Barrierefreiheit: Sprunglink, Fokus und Seitentitel je Bereich, Kontrast der grauen Schrift auf mind. 4,5:1 angehoben, alle Bedienelemente mind. 44 px hoch und mit Namen.
- Robustheit: kaputter Speicher, unbekannte Challenge-IDs und eine verschwundene laufende Challenge führen nicht mehr zu Fehlern; ein zweiter Tab überschreibt nichts.
- Testsuite `tests/e2e.js`: 41 Prüfungen über alle Phasen, startet selbst einen kleinen Webserver und prüft auch Offline und Cache.
- Messwerte: `index.html` 87 KB, lokale Ladezeit unter 50 ms, keine externen Dateien.

## Entscheidungen Phase 6
- Die App bleibt eine Datei; Service Worker, Manifest und Icons liegen daneben, wie bei matchday.
- Der Service Worker löscht nur eigene alte Caches (`reallife-…`), damit Portal, matchday und Trainingsplaner unter derselben Adresse unberührt bleiben.
- Keine Benachrichtigungen (Push), weil das Erinnerungsdruck und Streak-Gefühl erzeugen würde.

## Bekannte Fehler
- Keine.

## Offene Punkte
- Welche Grundlage gilt: ChatGPT-Auftrag wortgetreu oder mit Vereinsregeln (Entscheidungskarte im Projekt)?
- Abnahmekriterien aus dem ursprünglichen Auftrag liegen nicht im Repository; geprüft wurde gegen diesen Plan und das Vereinskonzept.
- Wann kommen Mannschaftsmission und Trainersicht aus dem Vereinskonzept dazu?
- Auf echten Handys noch nicht getestet.
- Levelkurve: Soll Level 50 mit der jetzigen Bibliothek erreichbar sein? Dann müsste die Kurve flacher werden.
- Challenges und Sicherheitshinweise sind ein Entwurf und sollten vom Trainerteam geprüft werden.

## Nächster Schritt
Prototyp 1 ist mit Phase 6 fertig. Vorschlag: auf zwei echten Handys (Android, iPhone) testen und die Challenges vom Trainerteam prüfen lassen, danach über Mannschaftsmission und Trainersicht (Variante B) entscheiden.

# Prototyp 1.5 – ohne Server (ab 19.12.2026)

Ziel: der ganze Verein mit Familien und selbst gebauten Teams, weiterhin ohne Server, ohne Konten und ohne Trainerfunktion. Alles, was geteilt wird, steckt im Link hinter dem `#` und erreicht nie einen Server. Konzept und Entscheidungen: Vorstandsdokument „REAL LIFE – Vereinsweiter Launch“ (Claude-Doc), Tab „Challenge-Stufen“.

Festgelegt von Michael am 19.12.2026:
- Sicherung: Sicherungs-Link an die Eltern mit Erinnerung nach jedem Level als Standard, Sicherungsdatei über das Teilen-Menü als Zusatz.
- Ein Profil pro Handy.
- Herausfordern per WhatsApp: Link mit Challenge, Stufe und Spitzname; Antwort-Link „Geschafft!“ zählt beim Absender.
- Eine Gruppen-Funktion für Familie, Freunde und Teams: Gruppen-Code, gemeinsame Wochenchallenge aus Code und Kalenderwoche, Gruppenwand aus Antwort-Links.
- Keine Trainerfunktion, keine Mannschaftsmission.
- Jede Challenge in drei Stufen (leicht, mittel, schwer), jeder wählt selbst.

| Phase | Inhalt |
|---|---|
| 7 | Grundlage: Spielstand-Version 2 mit Übernahme alter Stände, dauerhafter Speicher, Startbildschirm-Hinweis |
| 8 | Challenge-Stufen: Auswahl vor dem Start, Texte, XP- und Badge-Regeln |
| 9 | Sicherung: Sicherungs-Link, Wiederherstellen, Erinnerung, Sicherungsdatei |
| 10 | Herausfordern: Einladungs-Link, Empfangsseite, Antwort-Link |
| 11 | Gruppen: Gruppen-Code, Wochenchallenge, Gruppenwand |
| 12 | Abschluss: Datenschutzinfo in der App, Offline und Barrierefreiheit der neuen Seiten, Tests, Test auf Android und iPhone |

## Phase 7 – Ergebnisse
- Spielstand-Format Version 2 mit Gerätedaten (`device`: Speicherschutz erfragt/gewährt, Hinweis ausgeblendet). `MIGRATIONS` hebt alte Stände Schritt für Schritt an; vorher wurde ein Stand mit anderer Version verworfen.
- Ein Stand aus einer neueren Version wird nicht überschrieben (Schutz, falls ein Handy kurz eine alte App-Version aus dem Zwischenspeicher lädt).
- Dauerhafter Speicher wird erst nach der ersten geschafften Challenge und nur einmal erfragt; der Browser entscheidet selbst, ob er ihn gewährt.
- Startbildschirm-Hinweis je Plattform; wo der Browser es anbietet, erscheint der Knopf „App installieren“.
- Version 0.7.0, Cache `reallife-v0.7.0`, 52 Prüfungen bestanden, `index.html` 93 KB.

## Entscheidungen Phase 7
- Nach dauerhaftem Speicher wird nicht beim ersten Öffnen gefragt, damit Kinder nicht sofort eine Rückfrage sehen.
- Der Hinweis auf Entdecken ist mit „Später“ dauerhaft ausblendbar, bleibt aber im Profil erreichbar.

## Phase 8 – Ergebnisse
- Stufen-Texte aus dem Vorstandsdokument (Tab „Challenge-Stufen“) übernommen, je Challenge als `stages: { EASY, MEDIUM, HARD }`.
- Stufenwahl auf der Detailseite (Mittel vorgewählt), Ziel im Lauf und auf der Erfolgsseite, Stufe in der Historie, geschaffte Stufen mit ✓.
- Gleiche XP in jeder Stufe; XP weiter nur beim ersten Abschluss einer Challenge. „Große Nummer“ = erste Challenge in Stufe Schwer.
- Schwierigkeit heißt jetzt Aufwand (klein, mittel, groß) und bestimmt weiter die XP.
- Spielstand-Version 3; Version 0.8.0, Cache `reallife-v0.8.0`, 64 Prüfungen bestanden.

## Entscheidungen Phase 8
- Gleiche XP je Stufe (Vorschlag aus dem Vorstandsdokument), damit sich niemand für Punkte überfordert.
- Eine schwerere Stufe später bringt keine zusätzlichen XP, wird aber gemerkt und zählt für „Große Nummer“.
- Titel mit festen Zahlen wurden umbenannt, weil die Zahl je Stufe verschieden ist.

## Phase 9 – Ergebnisse
- Sicherungs-Link `#/restore/1z…`: Spielstand ohne Gerätedaten als JSON, mit `deflate-raw` gepackt (CompressionStream, Safari ab 16.4), Base64url. Ohne Packen `1j…`.
- Senden über `navigator.share` (WhatsApp, Mail, Notizen), sonst Zwischenablage. Sicherungsdatei `reallife-sicherung-<name>-<datum>.json` über das Teilen-Menü mit Datei, sonst Herunterladen.
- Wiederherstellen mit Vorschau und Rückfrage, Link wird danach aus der Adresszeile entfernt. Eingaben werden vollständig neu aufgebaut, XP neu berechnet.
- Erinnerung nach jedem neuen Level seit der letzten Sicherung (Erfolgsseite), Status im Profil.
- Spielstand-Version 4; Version 0.9.0, Cache `reallife-v0.9.0`, 80 Prüfungen bestanden.

## Entscheidungen Phase 9
- Erinnerung nur auf der Erfolgsseite nach einem Level-Up, kein Pop-up und keine Mitteilung.
- „Gesichert“ zählt, sobald der Link geteilt oder kopiert bzw. die Datei erstellt wurde; ob er wirklich ankam, kann die App nicht wissen.
- Ein laufender Versuch und die letzte Erfolgsseite werden nicht mitgesichert.
- Feld zum Einfügen des Links, weil iPhone-Apps vom Startbildschirm einen eigenen Speicher haben und Links aus WhatsApp im Browser öffnen.
- Der Hinweis im Link-Text bittet, ihn nicht weiterzuleiten, weil er Spitzname und Fortschritt enthält.

## Phase 10 – Ergebnisse
- Einladungs-Link `#/invite/<code>`: Base64url-JSON `{ v, i, c, s, n, t }` (zufällige ID, Challenge, Stufe, Spitzname, Zeit), etwa 200 Zeichen. Antwort-Link `#/reply/<code>` mit `r: 1` und dem Namen des Antwortenden.
- Absender merkt verschickte Herausforderungen (`invites.sent`, höchstens 50), Empfänger erhaltene (`invites.received`); Antworten höchstens 30 je Herausforderung, je Name einmal.
- Spielstand-Version 5; Version 0.10.0, Cache `reallife-v0.10.0`, 94 Prüfungen bestanden.

## Entscheidungen Phase 10
- Herausfordern braucht einen eigenen Spitznamen, damit der Empfänger weiß, von wem es kommt. Der Empfänger kann seinen auf der Empfangsseite eintragen.
- „Geschafft!“ zählt beim Absender nur als Name in der Liste, nicht als XP oder Badge, damit niemand Antworten sammelt oder fälscht, um Punkte zu bekommen (ohne Server ist ein Antwort-Link nicht fälschungssicher).
- Eine Antwort gilt, egal in welcher Stufe der Empfänger es geschafft hat; die Stufe wird angezeigt.

## Phase 11 – Ergebnisse
- Gruppen-Code 6 Zeichen aus 32 Zeichen (rund 1 Milliarde Möglichkeiten). Wochenchallenge = FNV-1a-Hash aus Code und ISO-Woche über die 20 Challenges, bei Gleichheit mit der Vorwoche die nächste.
- Links: `#/join/…` `{ v, g, m, n }`, `#/wall/…` `{ v, r, g, m, w, c, s, n, t }`, Base64url-JSON.
- Spielstand-Version 6; Version 0.11.0, Cache `reallife-v0.11.0`, 110 Prüfungen bestanden, `index.html` 161 KB.

## Entscheidungen Phase 11
- Die Wochenchallenge hängt von der Reihenfolge der Challenge-Liste ab: Alle in einer Gruppe brauchen dieselbe App-Version. Passt eine Meldung nicht, sagt die App „bitte neu laden“.
- Der eigene Erfolg wird nicht gespeichert, sondern aus der eigenen Historie gezeigt („Du“).
- Keine XP und keine Badges für Gruppenmeldungen (wie bei Herausforderungen, ohne Server nicht fälschungssicher).
- Gruppen stehen auf Entdecken, nicht in einem eigenen Tab, damit die Leiste bei vier Bereichen bleibt.

## Phase 12 – Ergebnisse
- Datenschutzseite in der App (`#/privacy`), verlinkt aus Profil, Gruppen und Herausforderung.
- Neue Seiten (Sicherung, Herausforderung, Antwort, Gruppen, Gruppenwand, Datenschutz) automatisch auf Überschrift, Namen der Bedienelemente, 44 px, Breite 320/1280 px und Offline-Betrieb geprüft.
- `GERAETETEST.md` für den Test auf echten Handys (Installation, Offline, Sicherung inkl. iPhone-Speichertrennung, Herausfordern, Gruppen, TalkBack/VoiceOver, große Schrift).
- Version 0.12.0, Cache `reallife-v0.12.0`, 117 Prüfungen bestanden.

## Entscheidungen Phase 12
- Kein Ansprechpartner eingetragen: Den legt der Vorstand fest (`CONFIG.privacyContact`).
- Der Test auf echten Handys kann nicht automatisch laufen; er ist der letzte Schritt vor dem Pilot.

## Phase 13 – Klick-Tutorial, Avatare, Spielerkarte (Wunsch Michael, 19.12.2026)
- Klick-Tutorial mit 8 Schritten, beim ersten Start und im Profil wieder aufrufbar.
- Avatar-Auswahl (Figuren statt Fotos), 6 davon ab einem festen Level.
- Spielerkarte im Profil, die mit dem Level schicker wird (Starter, Bronze, Silber, Gold, Holo, Legende), Seite „Alle Karten“.
- Version 0.13.0, Cache `reallife-v0.13.0`, 134 Prüfungen bestanden.

## Entscheidungen Phase 13
- Freischalten nur über das Level, fest und vorhersehbar. Keine Zufallsbelohnung, nichts kann verloren gehen (Leitplanken).
- Figuren als Emoji: sehen auf Android und iPhone etwas unterschiedlich aus, brauchen aber keine Bilddateien.
- Höchste Kartenstufe ab Level 10, weil mit 20 Challenges höchstens Level 10 erreichbar ist. Kommen mehr Challenges dazu, können die Stufen in `CONFIG.cardTiers` verschoben werden.
- Das Tutorial unterbricht keinen Link (Herausforderung, Gruppe, Sicherung), es kommt nur beim normalen Öffnen.

## Phase 15 – Update-Hinweis (Wunsch Michael, 20.12.2026)
- „Neue Version da“ mit „Neu laden“ und einmal „Neu in Version …“ auf Entdecken. Version 0.15.0, 159 Prüfungen.
- Entscheidung: Kein Zwangs-Neuladen, damit niemand mitten in einer Challenge herausfliegt; der Hinweis lässt sich wegtippen.

## Offene Punkte Prototyp 1.5
- Gerätetest nach `GERAETETEST.md` mit einem Android-Handy und einem iPhone.
- Ansprechpartner für Datenschutz im Verein eintragen; Datenschutzseite vom Vorstand prüfen lassen.
- Stufen-Texte sind ein Entwurf; leichte Stufe in einfacher Sprache für Erstleser prüfen.

## Phase 14 – Challenges für alle Sportarten (Wunsch Michael, 19.12.2026)
- Ziel: Die App passt für den ganzen Verein, nicht nur für Fußball. Grundlage ist die Challenge-Übersicht (Claude-Doc) mit Michaels Entscheidungen.
- Kern (15) für alle sportartneutral, Extra-Challenges je Sportart nur bei Wahl im Profil, Schnupper-Challenges für Randsportarten für alle.

## Entscheidungen Phase 14
- Kern neutral, Sportarten als Extra; beliebig viele Sportarten im Profil.
- Erste Sportarten: Fußball, Tennis, Turnen, Basketball, Tanzen, Gymnastik, dazu Laufen und Radfahren. Je 5 Extra-Challenges (2 kleiner, 2 mittlerer, 1 großer Aufwand; Fußball behält seine bisherigen 5).
- Randsportarten als je eine Schnupper-Challenge: Skateboard, Inliner, Badminton, Tischtennis, Frisbee. Schwimmen bewusst nicht.
- Altersgruppe im Profil statt Geburtsdatum. Radfahren auf Radwegen und Straßen sowie Laufdistanzen bis Marathon nur für Erwachsene; Kinder fahren nur auf Plätzen ohne Verkehr. Keine Sprünge, keine Rampen. Jede Stufe bringt weiter gleich viele XP, auch bei der Langstrecke.
- Gruppen-Wochenchallenge nur aus dem Kern.
- Offen: Prüfung der Texte (Michael prüft alles am Ende), Level 50 bleibt mit 2.240 XP außer Reichweite, Kartenstufen in `CONFIG.cardTiers` evtl. strecken.

## Phase 16 – Kilometerzähler (Wunsch Michael, 20.12.2026)
- Ziel: „Kilometerfresser“ für Laufen und Rad, später eine Vereinsaktion wie Stadtradeln.

## Entscheidungen Phase 16
- Kilometer werden von Hand eingetragen, ohne GPS und ohne Standort; die Zeit zählt nicht.
- Eigene Kilometer-Meilensteine mit etwas XP und Badges, keine XP pro Kilometer.
- Aktivitäten: Laufen, Gehen & Wandern, Radfahren.
- Erst nur persönlich. Eine gemeinsame Vereinsaktion kommt, wenn es einen Server gibt.

## Phase 17 – Mindestens 10 Challenges je Bereich (Wunsch Michael, 21.12.2026)
- Ziel: Überall mindestens 10 Challenges. Jede der 8 Sportarten bekommt 5 neue (dann 10, je 4 kleiner, 4 mittlerer, 2 großer Aufwand), die Schnupper-Challenges 5 neue (Volleyball, Handball, Yoga, Hockey, Boule oder Kubb). Kern bleibt bei 15.
- Leitplanken wie bisher: keine Serien, keine Bestzeiten, keine Sprung- oder Mutproben; Rad für Kinder nur ohne Autoverkehr. Keine neue Challenge nur für Erwachsene.
- Texte sind ein Entwurf, Michael prüft sie selbst.

## Phase 18 – Fehler und Datensicherheit (kritische Prüfung, 22.12.2026)
Grundlage: Doc „REAL LIFE – Kritische Prüfung“ (https://claude.ai/artifact/EVzGVE3oVvzwoVet4uM1KL). Michael hat alle 20 Maßnahmen freigegeben. Phase 18 = Nr. 1, 2, 3, 8, 9, 10, 11, 19, 20.
Danach geplant: Phase 19 Progression (Wiederholungs-XP 10 XP, max. 5 pro Woche, plus neue Stufe halbe XP; flachere Kurve mit Level 50; Belohnungen bis Level 50; Stufen-Sterne; Wochenchallenge mit Bonus-XP; neue Badges), Phase 20 Bibliothek (Skills und Geschicklichkeit zusammenlegen, Filter drinnen/draußen, allein, ohne Material; mehr Anzahl-Challenges), Phase 21 Inhalte (Kern auf 25 bis 30, Erwachsenen-Texte, Generationen-Challenges).
Hinweis für Phase 19: Der Sicherungs-Link enthält nur die neuesten 500 Einträge der Historie. Wiederholungs-XP dürfen deshalb nicht nur aus der Historie berechnet werden.

## Phase 19 – Progression (22.12.2026)
Nr. 4, 5, 6, 13, 16, 17 aus der kritischen Prüfung. Entscheidungen Michael: Wiederholungs-XP A und B zusammen (10 XP, max. 5 pro Woche, neue Stufe halbe XP); Kurve flacher, Level 50 bleibt.
- XP-Regeln: erster Abschluss volle XP, neue Stufe halbe XP, Wiederholung 10 XP (Wochendeckel 5), Gruppen-Wochenchallenge 20 Bonus-XP einmal pro Woche. Zähler in `state.weekly[Woche] = { r, g }`.
- Kurve: `CONFIG.levels.growth` 1,04, Level 50 = 8.747 XP. Maximum ohne Wiederholungen etwa 8.070 XP (Level 48).
- Karten: `state.cardBest` hält die beste erreichte Stufe; Migration 8 → 9 setzt sie aus der alten Kurve.

## Phase 20 – Bibliothek (22.12.2026)
Nr. 18, 12, 14 aus der kritischen Prüfung. Entscheidung Michael: Skills und Geschicklichkeit zusammenlegen; Winter-Regel gehört zu Nr. 12.
- Kategorie GESCHICK = „Technik & Geschick“, SKILLS entfällt (Skill „Technik“ bleibt). Migration 9 → 10.
- `CHALLENGE_TAGS`: je Challenge drei Zeichen (Ort, Mit wem, Material). Einordnung ist ein Entwurf, Michael prüft.
- Winter (Nov. bis Feb.): `recommendations` bevorzugt `indoorOk`.
- 17 Challenges von Häkchen auf Anzahl umgestellt.
- Nächste Phase 21: Kern 25–30, Erwachsenen-Texte, Generationen-Challenges (Entwürfe zuerst im Challenge-Doc).

## Phase 21 – Inhalte (23.12.2026)
Nr. 7 und 15 aus der kritischen Prüfung. Entwurf im Challenge-Doc (Abschnitt „Entwurf Phase 21“), von Michael am 23.12. freigegeben.
- Kern 27 + 5 Generationen-Challenges (`gen`), Erwachsenen-Texte über `adult: { title, description, stages }`, angezeigt mit `ttl()`, `desc()`, `stageText()` nur bei Altersgruppe Erwachsen.
- Damit sind alle 20 Maßnahmen der kritischen Prüfung umgesetzt (Phasen 18 bis 21).

## Phase 22 – Helden-Avatare (23.12.2026)
Wunsch Michael: weitere Avatare im Stil von Superhelden.
- Eigene SVG-Zeichnungen statt geschützter Comic-Figuren. `HERO_ART` baut sie aus gemeinsamen Teilen (Kopf, Maske, Umhang, Zeichen).
- Neue Figur: Eintrag in `HERO_ART` und in `CONFIG.avatars` mit `hero: 1`, optional `level`.

## Phase 23 – Eigenes Profilbild (23.12.2026)
Wunsch Michael: eigenes Bild für alle Altersgruppen, Hinweis auf der Datenschutzseite.
- Leitplanke neu: Fotos nur als Profilbild und nur auf dem eigenen Gerät. In Challenges, Links, Gruppen und Sicherungen gibt es weiter keine Fotos.
- `avatar(s)` zeigt das Bild nur beim eigenen Stand. Wer die Figur braucht (z. B. zum Teilen), übergibt `photo: ''`.
- Kommt später ein Server dazu, muss das neu geprüft werden.

## Phase 24 – Spielerkarte teilen (23.12.2026)
Wunsch Michael: seine XP und seinen Fortschritt zeigen können.
- Die Karte wird auf ein Canvas gezeichnet. Farben je Kartenstufe stehen in `ShareCard` (`LOOK`) und müssen zu `.tier-…` im CSS passen.
- Das Bild ist fertig, bevor man auf „Bild teilen“ tippt, weil iPhones das Teilen-Menü nur direkt nach dem Tippen erlauben.
- Phase 25 (Wunsch Michael): eigenes Profilbild auf der Karte, nur per Schalter für dieses eine Teilen. `ShareCard.draw(s, photo)` nimmt das Bild nur, wenn es ausdrücklich übergeben wird.
- Leitplanke angepasst: Fotos verlassen das Gerät nur auf der geteilten Karte, nie in Links, Gruppen oder Sicherungen.
- Offen: gemeinsame Vereinssumme der XP (Weg noch nicht entschieden).

## Phase 26 – Sicherung übersichtlicher (23.12.2026)
Wunsch Michael: Sicherung, Sicherungsdatei und Laden im Profil klarer machen.
- Reihenfolge: Stand auf einen Blick, „Fortschritt sichern“, „Sicherung laden“, „Gut zu wissen“ (zugeklappt).
- Wörter: sichern und laden, nicht wiederherstellen. Format von Link und Datei unverändert.

## Phase 27 – Vereinswappen (23.12.2026)
Wunsch Michael: das FSV-Wappen an verschiedenen Stellen der App.
- Ein Bild für alle Stellen: `CREST` (Data-URI), ausgegeben über `crest()`. Ist `CREST` leer, zeigt die App nirgends ein Wappen.
- Das Wappen wird nicht umgefärbt oder verzerrt. Der weiße Rand gehört zur Originaldatei und hebt es vom dunklen Grund ab.

## Phase 28 – Suche in der Bibliothek (23.12.2026)
Wunsch Michael: Suchfunktion für Challenges.
- `Search` durchsucht die Challenges direkt auf dem Gerät. Andere Wörter für dasselbe stehen in `Search.also` und lassen sich dort ergänzen.
- Titel und Schlagwörter zählen auch mitten im Wort, Beschreibung, Schritte und Stufen nur am Wortanfang.
- Beim Tippen wird nur die Trefferliste neu gezeichnet (`libResults`), damit die Tastatur offen bleibt.

## Phase 29 – Kurzer Gruppenwand-Link (23.12.2026)
Wunsch Michael: Link und Text für „Der Gruppe melden“ kürzen.
- `#/w/<code>`: Tag (3, Base36, Tage seit 1970), Challenge (3, Hash der Kennung), Stufe (E/M/H), Gruppen-Code (6), Personen-Kennung (8), Prüfzeichen (2), dann Spitzname und Gruppenname (Base64url).
- `Group.readWall` liest beide Formate, alte Links `#/wall/…` (JSON) gelten weiter.
- Neue Challenges brauchen ein eigenes Kürzel; Prüfung 29.5 schlägt bei einer Überschneidung an.

## Phase 30 – Jubel und Konfetti (23.12.2026)
Wunsch Michael: Jubel und Konfetti, wenn eine Challenge geschafft ist.
- `Party.arm()` läuft direkt im Tippen auf „Abschließen“, weil Handys Ton nur nach einer Berührung erlauben. `Party.start()` feiert dann genau einmal auf der Erfolgsseite.
- Gefeiert wird jede geschaffte Challenge gleich, unabhängig von Stufe oder Ergebnis. Nur ein Level-Up ist etwas größer. Keine Zufallsbelohnung.

## Phase 31 – Alle Links kurz (23.12.2026)
Wunsch Michael: Herausfordern-, Antwort- und Einladungs-Links genauso kürzen.
- `ShortLink` baut und liest alle kurzen Links (`#/w/`, `#/h/`, `#/a/`, `#/g/`), der Aufbau steht im Kommentar darüber. Die Art des Links steckt im Prüfzeichen.
- Alte JSON-Links gelten weiter, `Invite.dec` liest sie.

## Phase 32 – Fünf klare Bereiche (23.12.2026)
Wunsch Michael: App klarer strukturieren. „Entdecken“ mit Slogan und Level bleibt auf seinen Wunsch.
- Bereiche: Entdecken, Challenges, Gruppen, Fortschritt, Profil (`TABS`).
- Unterseiten: `#/progress/badges`, `#/progress/verlauf`, `#/profile/edit`, `/sport`, `/backup`, `/settings` (`ProfilePages`).
- `discoverHint` wählt genau einen Hinweis: Update vor Sicherung vor Startbildschirm. Neue Hinweise dort einreihen, nicht zusätzlich auf Entdecken stellen.
- `Profile.save` ändert nur, was übergeben wird. Profil und Sportarten werden getrennt gespeichert.

## Phase 33 – Hilfe (23.12.2026)
Wunsch Michael: interne Hilfe über ein „?“ auf jeder Seite.
- Texte stehen in `HELP`, `HELP_FOR` ordnet jeder Seite ein Thema zu. Zahlen kommen aus `CONFIG`. Neue Seite = neuer Eintrag in `HELP_FOR`.
- Eingefügte Links prüft `pastedHash` auf bekannte Arten, den Inhalt prüft wie immer die Zielseite.
- Offen: Ansprechpartner im Verein, Link zum Erklärvideo (beides wartet auf Michael).

## Phase 35 – Weniger Handgriffe (24.12.2026)
Wunsch Michael: Die App muss mit wenigen Handgriffen funktionieren.
- `Run.complete(id, wert, stufe)` mit Stufe ist „Schon gemacht“. `Run.undo` setzt nur zurück, was der Abschluss verändert hat, und geht nur ohne Neuladen.
- `sendNamed` fragt den Spitznamen ab, wenn er beim Verschicken fehlt. Neue Teilen-Knöpfe darüber laufen lassen.
- `START` ist der kurze Einstieg, `TOUR` das ganze Tutorial. Beide nutzen `tourPage` und `bindTour`.
- `ListPos` merkt sich die Stelle der Liste, aus der eine Challenge geöffnet wurde.

## Phase 36 – Kürzere Seiten, Wochenziel, Rückmeldung (30.12.2026)
Entscheidungen Michael: ein Launch mit allem, lange Seiten einklappen, dazu Rückmeldung, QR-Schilder und Wochenziel.
- `libGroups` kürzt nur ohne Suche und Filter und ab 13 Treffern. `LibOpen` gilt für diese Sitzung.
- `profile.weekGoal` (0 bis 3) steht im Spielstand und in der Sicherung, `weekCount` zählt aus der Historie.
- Offen: öffentliche Vereins-E-Mail für `feedbackMail` und `privacyContact`.
