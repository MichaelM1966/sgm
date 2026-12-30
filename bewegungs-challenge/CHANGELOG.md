# CHANGELOG – REAL LIFE Prototyp 1

## 0.36.0 – 30.12.2026 – Phase 36 (Kürzere Seiten, Wochenziel, Rückmeldung, Wunsch Michael)
- Challenges: Ohne Suche und Filter zeigt jede Kategorie zuerst 3 Challenges, offene zuerst. „Alle anzeigen“ öffnet die ganze Kategorie.
- Badges: geschaffte und die nächsten 3, die am weitesten sind. Der Rest ist zum Aufklappen.
- Avatare: freie Figuren und die nächsten 2, höhere Level zum Aufklappen.
- Fortschritt: Der Block „Skills“ entfällt, die Skills stehen auf der Spielerkarte. Die Hilfe erklärt die Kürzel.
- Neu: freiwilliges Wochenziel (1, 2 oder 3 Challenges) in der Level-Karte auf Entdecken. Keine XP, keine Serie, montags beginnt es neu.
- Neu: Rückmeldung nach einer neuen Challenge und „Idee oder Fehler melden“ in den Einstellungen, als fertige E-Mail. Bleibt unsichtbar, bis `CONFIG.feedbackMail` eine Adresse hat.
- Spielstand-Version bleibt 10. Tests: 13 neue Prüfungen (36.1–36.13), insgesamt 380. Angepasst: 13.7, 14.2, 14.6, 19.6, 22.3, 28.6, 33.11, 35.12.

## 0.35.0 – 24.12.2026 – Phase 35 (Weniger Handgriffe, Wunsch Michael)
- Abschließen: Ein Tipp auf „Geschafft“ genügt, der Knopf ist immer sichtbar. Schritte sind nur noch Anleitung, das Ergebnis ist freiwillig und lässt sich auf der Erfolgsseite nachtragen. Ersetzt die Entscheidung vom 22.12. (erst alle Schritte abhaken, Nachfrage unter 2 Minuten).
- Neu: „Schon gemacht“ auf der Challenge-Seite trägt direkt ein. Eine andere laufende Challenge läuft weiter.
- Neu: „Rückgängig“ auf der Erfolgsseite, nur direkt nach dem Abschluss. Kilometer, Gruppen und Profil bleiben dabei unverändert.
- Entdecken: „Zuletzt gemacht“ mit den letzten 3 Challenges in der Stufe von damals. Kilometer lassen sich dort eintragen, die letzte Aktivität ist vorgewählt, für den Tag gibt es Heute und Gestern. Wer läuft, radelt oder schon Kilometer hat, sieht das Feld vor den Vorschlägen.
- Einstieg: 3 Seiten (`#/start/1` bis `/3`) statt 8, die letzte mit Name, Altersgruppe und Sportarten. Das ganze Tutorial bleibt in Einstellungen und Hilfe.
- Ohne Spitznamen fragt die App beim Herausfordern, Antworten und Melden direkt danach und verschickt dann.
- Profil und Sportarten: „Speichern“ bleibt sichtbar und führt zurück zum Profil. Zurück aus einer Challenge führt an dieselbe Stelle der Liste. Stufen stehen über dem Startknopf.
- Fehler behoben: Auf „Karte teilen“ stand ein überflüssiges „>“, und „Zurück“ führte zur Sicherung statt zum Profil.
- Spielstand-Version bleibt 10. Tests: 15 neue Prüfungen (35.1–35.15), insgesamt 367. Angepasst: 3.2, 10.1, 11.6, 13.1, 13.2, 13.4, 13.8, 18.12, 18.13, 21.6, 22.4, 23.x, 33.10.

## 0.34.0 – 24.12.2026 – Phase 34 (Kleinere Schritte, klare Anleitungen, 11 neue Challenges, Wunsch Michael)
- Kilometerzähler: 16 statt 8 Meilensteine (5 bis 2.500 km, zusammen 400 statt 390 XP). An keiner Stelle gibt es weniger XP als vorher. Sichtbar sind die nächsten 3, der Rest zum Aufklappen.
- Strecken: Langstrecke 15 km, Halbmarathon, Marathon. Radtour 20, 35, 50 km. Rad-Ausflug bis 30 km. Zuspiel ohne Fehler 10, 20, 40. Ballwechsel zu zweit 6, 12, 20.
- Texte: Übungen stehen mit Namen da, Fachwörter sind erklärt, kein Schritt sagt mehr nur „wie in deiner Stufe“.
- Neu im Kern: Kilometer zu Fuß, Luftballon in der Luft, Fit im Sitzen, Schnitzeljagd, Fangspiele, Saubere Runde, Raus in den Schnee. Neu bei Sportarten: Lauf mit Ball, Dribbel-Lauf, Längerer Lauf (ab Jugend), Lange Radtour (Erwachsene). Insgesamt 133.
- Wochenchallenge der Gruppen: neue Challenges erst ab Montag, 28.12. (`from`), damit die laufende Woche gleich bleibt. Die Schnee-Challenge (`season`) wird nie vorgegeben und zählt nicht für „Komplett“.
- Spielstand-Version bleibt 10. Tests: 6 neue Prüfungen (34.1–34.6), insgesamt 352. Angepasst: 2.1, 4.1 (4.800 XP, Level 37), 14.1, 14.2, 14.6, 14.7, 14.10, 16.2, 16.4–16.7, 19.11, 21.1, 33.14, 33.16.

## 0.33.3 – 24.12.2026 – Challenges ausgewogener (Wunsch Michael)
- Dauer: 13 Challenges zeigen jetzt die Zeit der Stufe Mittel.
- Abstände in Mittel und Schwer ergänzt (Wandpässe, Passspiel zu zweit). Würfe nennt einen Ersatz für die Freiwurflinie. Schnupper Handball zählt „Würfe“.
- Filter: Rolle und Schattenschläge „Mit Material“. Rolle, Brücke und Handstand an der Wand „Allein oder mit anderen“.
- Erwachsene: eigene Schritte und Sicherheitshinweise bei 7 Challenges (`adult.steps`, `adult.safety`, Helfer `stepsOf` und `safetyOf`).
- Sicherheit: Rolle rückwärts nur mit Hilfe. Neue Hinweise bei Lauf-ABC, Volley, Rad-Check und Zielpässe ins Tor.
- Aufwand: Zusammen laufen und Spaziergang mit Geschichten jetzt mittel (40 XP), Kräftigung fürs Laufen (bisher „für Läufer“) klein (20 XP). Bereits geschaffte Challenges behalten ihre XP vom ersten Abschluss.
- Zirkeltraining in Leicht mit 2 Runden, Gymnastik zu Musik in Leicht mit 3 Liedern. „Mobility-Routine“ heißt „Dehnfolge“.
- Spielstand-Version bleibt 10. Tests: 4 neue Prüfungen (33.14–33.17), insgesamt 346. Angepasst: 4.1 (4.420 XP, Level 36), 21.7 (12 Challenges mit Erwachsenen-Texten).

## 0.33.2 – 24.12.2026 – 13 Challenges korrigiert (Wunsch Michael)
- Dauer: Treppen-Tag und Bewegte Pause zeigen „1 Tag“, Zu Fuß erledigt „Bis 1 Woche“ (neues Feld `durationText`). Treppen-Tag und Bewegte Pause stehen deshalb nicht mehr unter „In 10 Minuten erledigt“.
- Texte: Koordinationsparcours nennt in Leicht zwei Laufmuster. Schattenschläge ohne Fenster. Jonglieren mit Tüchern ohne Plastiktüten (Erstickungsgefahr). „5 Kilometer“ heißt jetzt „Strecke am Stück“.
- Einheit passt zu allen Stufen: Ballhandling „Runden und Achter“, Schnupper Tischtennis „Ballkontakte“, Korbleger in Leicht mit Würfen aus dem Stand.
- Eigene Texte für Erwachsene in Leicht: Neue Laufstrecke, Rad-Check, Platten flicken.
- Beim Eintragen des Ergebnisses rutschte die Einheit auf schmalen Handys aus der Karte. Das Feld wird jetzt schmaler.
- IDs, XP und Spielstand-Version bleiben gleich.
- Tests: 3 neue Prüfungen (33.11–33.13), insgesamt 342. Angepasst: 21.7 (9 statt 6 Challenges mit Erwachsenen-Texten).

## 0.33.1 – 23.12.2026 – Korrektur
- Der Hinweis „Das ging schnell. Hast du die Challenge wirklich geschafft?“ stand bei laufenden Challenges von Anfang an da. Jetzt kommt er wieder nur, wenn man unter 2 Minuten abschließt.
- Ursache: Eine CSS-Klasse hat das Ausblenden überschrieben. `hidden` gilt jetzt überall.
- Tests: 1 neue Prüfung (33.10), insgesamt 339.

## 0.33.0 – 23.12.2026 – Phase 33 (Hilfe, Wunsch Michael)
- Neu: „?“ oben rechts auf jeder Seite. Es öffnet die Hilfe, die Frage zur aktuellen Seite steht zuerst und ist aufgeklappt. „Zurück“ führt wieder dorthin.
- 12 häufige Fragen (XP, Stufen, Gruppen, neues Handy, offline …) und 5 Lösungen unter „Etwas klappt nicht?“. Dazu der Weg zum Tutorial.
- Neu: Kopierte Links (Herausforderung, Antwort, Gruppe, Gruppenwand, Sicherung) lassen sich in der Hilfe einfügen. Das hilft, wenn WhatsApp sie im Browser statt in der App öffnet.
- Hilfe auch unter Profil → Einstellungen & Hilfe. Auf schmalen Handys rückt die Kopfzeile zusammen, offline ohne Slogan.
- Noch nicht enthalten: Ansprechpartner im Verein und Erklärvideo.
- Spielstand-Version bleibt 10. Tests: 9 neue Prüfungen (33.1–33.9), Größengrenze in 6.8 jetzt 440 KB. Insgesamt 338.

## 0.32.0 – 23.12.2026 – Phase 32 (Fünf klare Bereiche, Wunsch Michael)
- Neu unten in der Leiste: „Gruppen“. Dort stehen Gruppen und Herausforderungen (bisher im Fortschritt).
- Entdecken: Slogan und „Dein Level“ bleiben. Darunter kommen gleich die Vorschläge. Kürzere Begrüßung. Hinweise (Update, Sicherung, Startbildschirm) erscheinen höchstens einzeln und erst nach den Vorschlägen.
- Challenges: Suche und Sportart sind sofort da, alle anderen Filter liegen hinter dem Knopf „Filter“. Aktive Filter stehen über der Liste und lassen sich dort einzeln entfernen.
- Fortschritt: drei Reiter Übersicht, Badges und Verlauf.
- Profil: Karte und ein Menü. Profil bearbeiten, Sportarten, Sicherung sowie Einstellungen & Hilfe haben eigene Seiten.
- Der Block „Übersicht“ im Profil entfällt. Die Zahlen stehen auf der Karte und im Fortschritt. Die Kartenstufen stehen jetzt bei „Alle Karten“.
- Alle Links und Spielstände gelten weiter. Spielstand-Version bleibt 10.
- Tests: 11 neue Prüfungen (32.1–32.11) und Gruppen in 1.1, viele ältere an die neuen Seiten angepasst. Insgesamt 329.

## 0.31.0 – 23.12.2026 – Phase 31 (Alle Links kurz, Wunsch Michael)
- Auch die Links für Herausforderung (`#/h/…`), Antwort (`#/a/…`) und Gruppeneinladung (`#/g/…`) sind jetzt kurz und ohne `index.html`. Abgeschnittene Links werden erkannt.
- Alle bisherigen Links funktionieren weiter. Die Texte sind unverändert.
- Sicherungs-Links bleiben, wie sie sind, denn sie enthalten den ganzen Spielstand.
- Alle kurzen Links laufen über einen gemeinsamen Baustein (`ShortLink`). Spielstand-Version bleibt 10.
- Tests: 6 neue Prüfungen (31.1–31.6). Angepasst: 10.2, 10.5, 11.3 (neue Adressen). Insgesamt 317.

## 0.30.0 – 23.12.2026 – Phase 30 (Jubel und Konfetti, Wunsch Michael)
- Neu: Wer eine Challenge abschließt, bekommt rund 3 Sekunden Konfetti und einen kurzen Jubel mit Fanfare, Menge und Klatschen. Bei einem Level-Up gibt es mehr davon. Auch Wiederholungen werden gefeiert.
- Der Jubel entsteht auf dem Gerät (Web Audio, `Party.compose`): keine Tondatei, keine fremden Rechte, geht offline.
- Den Ton schaltet man auf der Erfolgsseite oder im Profil unter „Jubel“ aus. Die Einstellung gilt nur auf diesem Handy (`reallife.sound`) und steht weder im Spielstand noch in Links oder Sicherungen.
- Kein Konfetti, wenn das Handy „Bewegung reduzieren“ eingestellt hat. Beim Neuladen, Zurückgehen und Verlassen der Seite jubelt nichts weiter.
- Datenschutzseite ergänzt. Spielstand-Version bleibt 10.
- Tests: 10 neue Prüfungen (30.1–30.10), insgesamt 311.

## 0.29.0 – 23.12.2026 – Phase 29 (Kurzer Gruppenwand-Link, Wunsch Michael)
- Der Link „Der Gruppe melden“ ist deutlich kürzer: `#/w/…` statt `#/wall/…`, die Daten sind kompakt gepackt, `index.html` fällt weg (außer beim Öffnen als Datei). Ein Prüfzeichen erkennt abgeschnittene Links.
- Der Text dazu ist knapper: „Geschafft! 💪 Micha hat „Wandsitzen“ gemeistert. Für die Gruppenwand von „…“ hier tippen:“
- Statt der genauen Uhrzeit steht nur noch der Tag im Link.
- Alte Links funktionieren weiter. Wer noch eine ältere App-Version offen hat, muss sie einmal neu laden, damit der kurze Link klappt.
- Herausforderungen, Antworten, Gruppeneinladungen und Sicherungen sind unverändert. Spielstand-Version bleibt 10.
- Tests: 7 neue Prüfungen (29.1–29.7), insgesamt 301. Angepasst: 11.6 (neue Adresse).

## 0.28.0 – 23.12.2026 – Phase 28 (Suche in der Bibliothek, Wunsch Michael)
- Neu: Suchfeld oben in der Bibliothek. Die Treffer erscheinen beim Tippen, die besten (Wort im Titel) zuerst. Durchsucht werden Titel, Kategorie, Sportart, Skills, Ort/Mit wem/Material, Beschreibung, Schritte und Stufen.
- Groß- und Kleinschreibung, Umlaute und ß sind egal. Einige andere Wörter für dasselbe sind hinterlegt (z. B. „Balance“ und „Gleichgewicht“, „joggen“ und „Lauf“).
- Suche und Filter wirken zusammen. Beim Suchen sind die Filter eingeklappt, damit die Treffer nicht unter der Handy-Tastatur liegen. Blenden Filter Treffer aus, hilft „Ohne Filter suchen“.
- Passt die Suche zu einer Sportart, die im Profil nicht gewählt ist, nennt die App sie mit Link zur Auswahl.
- Spielstand-Version bleibt 10, gespeichert wird die Suche nicht.
- Tests: 11 neue Prüfungen (28.1–28.11), insgesamt 294.

## 0.27.0 – 23.12.2026 – Phase 27 (Vereinswappen, Wunsch Michael)
- Neu: Das Wappen des FSV 1966 Zöbingen steht in der Kopfzeile, in der Begrüßung (Tutorial, Schritt 1), auf der Spielerkarte, auf dem geteilten Bild und am Ende des Profils.
- Original des Vereins, nur zugeschnitten und verkleinert (320 × 371, 9 KB). Es steckt als `CREST` in `index.html` und ist damit auch offline da.
- Auf Handys unter 380 px Breite entfällt der Spruch in der Kopfzeile, damit alles in eine Zeile passt.
- App-Symbol und Farben bleiben. Spielstand-Version bleibt 10.
- Tests: 6 neue Prüfungen (27.1–27.6), insgesamt 283. Angepasst: 6.8 (Grenze 400 statt 360 KB, jetzt 366 KB), 26.6 (ohne feste Version).

## 0.26.0 – 23.12.2026 – Phase 26 (Sicherung übersichtlicher, Wunsch Michael)
- Profil: Der Bereich „Sicherung“ ist neu aufgeteilt. Oben steht der Stand auf einen Blick (nichts zu sichern, noch nicht gesichert, letzte Sicherung mit Zahl der neuen Einträge), darunter getrennt „Fortschritt sichern“ und „Sicherung laden“.
- Link einfügen und die Hinweise („Gut zu wissen“) sind zugeklappt. Der Bereich steht jetzt vor „Deine Daten“.
- Einheitliche Wörter: „Als Datei sichern“, „Sicherungsdatei laden“, „Sicherung laden“ statt „Sicherungsdatei“ und „Wiederherstellen“.
- Behoben: Schlug „Link kopieren“ fehl, zeigte der Hinweis trotzdem ein Erfolgshäkchen.
- Links und Dateien haben dasselbe Format wie bisher, alte Sicherungen gehen weiter. Spielstand-Version bleibt 10.
- Tests: 6 neue Prüfungen (26.1–26.6), insgesamt 277. Angepasst: 9.16 (erst aufklappen), 25.6 (ohne feste Version).

## 0.25.0 – 23.12.2026 – Phase 25 (Eigenes Bild auf der geteilten Karte, Wunsch Michael)
- Neu: Wer ein eigenes Profilbild hat, sieht unter „Karte teilen“ den Schalter „Eigenes Bild zeigen“. Er ist bei jedem Öffnen aus und wird nicht gespeichert. Die Vorschau zeigt sofort, was verschickt wird.
- Hinweis am Schalter, dass das Bild mitgeschickt wird und weitergegeben werden kann; bei Kind und Jugend zusätzlich „frag vorher deine Eltern“.
- Links und Sicherungen enthalten das Bild weiterhin nie. Datenschutzseite und Profil angepasst. Spielstand-Version bleibt 10.
- Tests: 6 neue Prüfungen (25.1–25.6), insgesamt 271. Angepasst: 24.8 (ohne feste Version).

## 0.24.0 – 23.12.2026 – Phase 24 (Spielerkarte teilen, Wunsch Michael)
- Neu: Im Profil macht „Karte teilen“ (`#/share`) aus der Spielerkarte ein Bild (PNG, 1080 × 1350) in den Farben der Kartenstufe. Erst ansehen, dann über das Teilen-Menü verschicken oder speichern.
- Auf dem Bild: Spitzname, Avatar, Level, XP, Skills, Anzahl Challenges und Badges, dazu die Adresse der App. Ein eigenes Profilbild kommt nie darauf, dann steht dort die gewählte Figur oder der Anfangsbuchstabe.
- Das Bild entsteht auf dem Handy (`ShareCard`), es wird nichts hochgeladen. Ohne Spitznamen bittet die App zuerst um einen.
- Datenschutzseite ergänzt. Spielstand-Version bleibt 10.
- Tests: 9 neue Prüfungen (24.1–24.9), insgesamt 265. Angepasst: 23.11 (ohne feste Version).

## 0.23.0 – 23.12.2026 – Phase 23 (Eigenes Profilbild, Wunsch Michael)
- Neu: Eigenes Bild als Profilbild, freiwillig und für alle Altersgruppen. Im Profil unter „Avatar“ auf „Eigenes Bild“ tippen, Ausschnitt schieben und Größe wählen, speichern.
- Das Bild bleibt nur auf dem Gerät (`Photo`, eigener Schlüssel `reallife.photo`). Es steckt nicht im Spielstand, in keinem Link und in keiner Sicherung. In Sicherungen steht weiter die zuletzt gewählte Figur.
- Gespeichert wird nur der Ausschnitt als JPEG mit 320 × 320 Bildpunkten. Zusatzdaten der Aufnahme wie Ort und Zeit fallen weg.
- Gelöscht wird das Bild, wenn man eine Figur speichert, das Profil zurücksetzt oder den Stand einer anderen Person übernimmt.
- Datenschutzseite ergänzt: was gespeichert wird, was nie mitgeschickt wird, Bilder von anderen, Hinweis für Eltern. Die Aussage „keine Fotos“ ist überall ersetzt.
- Spielstand-Version bleibt 10.
- Tests: 12 neue Prüfungen (23.1–23.12), insgesamt 256. Angepasst: 13.7, 22.3 (ohne das Feld für das eigene Bild), 22.6 (ohne feste Version).

## 0.22.0 – 23.12.2026 – Phase 22 (Helden-Avatare, Wunsch Michael)
- 18 neue Avatare als eigene Zeichnungen (SVG in `HERO_ART`): Helden und Fantasy-Figuren. Erwachsener Comic-Stil mit ernsten Gesichtern, Licht und Schatten (erste, rundere Fassung auf Wunsch von Michael ersetzt). 12 sofort frei, 6 ab Level 2, 7, 12, 18, 35 und 45. Zusammen mit den Emoji-Figuren 42 Avatare.
- Bewusst keine Figuren, Namen oder Zeichen aus Comics und Filmen (Marken- und Urheberrecht).
- Auswahl im Profil in zwei Gruppen: „Helden & Fantasy“ und „Tiere & Symbole“. Bisher gewählte Avatare bleiben.
- Behoben: Das Profil nannte 5 statt 10 Extra-Challenges je Sportart.
- Spielstand-Version bleibt 10.
- Tests: 7 neue Prüfungen (22.1–22.7), insgesamt 244. Angepasst: 6.8 (Grenze 360 statt 320 KB, jetzt 328 KB), 21.9 (ohne feste Version).

## 0.21.0 – 23.12.2026 – Phase 21 (Inhalte, aus der kritischen Prüfung)
- 12 neue Kern-Challenges (15 → 27), sportartneutral und für alle Altersgruppen: Treppen-Tag, Bewegte Pause, Zu Fuß erledigt, Wandsitzen, Liegestütz-Leiter, Fünf-Übungen-Runde, Werfen und Fangen, Andere Hand, Zielwurf, Parcours im Park, Bei jedem Wetter, Vorturnen. Viele gehen auch drinnen.
- 5 Generationen-Challenges (`gen: true`, zählen zum Kern): Spiele von früher, Spaziergang mit Geschichten, Übungen tauschen, Gleichgewicht zu zweit, Familienausflug. Filter „Jung & Alt“ in der Bibliothek, Hinweis „Für Jung und Alt“ auf der Detailseite.
- Erwachsenen-Texte (`adult` je Challenge): Wer im Profil „Erwachsen“ gewählt hat, sieht bei 6 Challenges eigene Titel, Beschreibungen oder Stufentexte (10 Stellen). Alle anderen sehen die bisherigen Texte.
- Texte von Michael im Challenge-Doc freigegeben. Insgesamt 122 Challenges, 34 mit Anzahl. Die Wochenchallenge der Gruppen kommt jetzt aus 42 Challenges; während der Umstellung können Gruppenmitglieder mit älterer Version eine andere sehen.
- Tests: 10 neue Prüfungen (21.1–21.10), insgesamt 237. Angepasst: 2.1, 2.4, 4.1 (4.400 XP, Level 35), 14.1, 14.2, 14.6, 14.7, 14.10, 17.6, 19.11, 20.10, 20.11 (neue Anzahlen).

## 0.20.0 – 22.12.2026 – Phase 20 (Bibliothek, aus der kritischen Prüfung)
- Kategorien „Skills“ und „Geschicklichkeit“ sind zusammengelegt zu „Technik & Geschick“ (5 statt 6 Kategorien, 40 Challenges). Lieblingskategorie „Skills“ wird beim Laden und Wiederherstellen umgestellt (Spielstand-Version 10).
- Jede Challenge hat Ort (drinnen, draußen, beides), Mit wem (allein, mit anderen, beides) und Material (mit, ohne) in `CHALLENGE_TAGS`. Neue Filter in der Bibliothek: Drinnen/Draußen, Allein/Mit anderen, Ohne Material. Die Detailseite zeigt die drei Angaben.
- Winter-Regel: Von November bis Februar schlägt Entdecken zuerst Challenges vor, die auch drinnen gehen; Outdoor kommt zuletzt. Hinweis auf Entdecken.
- 17 Challenges fragen jetzt eine Anzahl ab statt nur ein Häkchen (z. B. Ballwechsel, Rollen, Räder, Fänge, Wege), insgesamt 31. Die Werte erscheinen unter „Deine Werte“.
- Tests: 12 neue Prüfungen (20.1–20.12), insgesamt 227. Angepasst: 2.2 (5 Kategorien), 14.16 und 19.13 (ohne feste Version).

## 0.19.0 – 22.12.2026 – Phase 19 (Progression, aus der kritischen Prüfung)
- Wiederholen lohnt sich: In derselben Stufe gibt es 10 XP, bis zu 5 Wiederholungen pro Woche (Montag bis Sonntag, `CONFIG.repeat`). Danach zählt die Wiederholung weiter in der Historie, bringt aber keine XP. Die Zähler stehen in `state.weekly` (nicht nur in der Historie, weil der Sicherungs-Link sie kürzt).
- Jede neue Stufe einer Challenge (Leicht, Mittel, Schwer) bringt die halbe XP (`CONFIG.stageShare`). Stufen-Sterne ★★★ auf den Karten in Entdecken und Bibliothek, auf der Detailseite und auf der Erfolgsseite.
- Flachere Levelkurve (Wachstum 1,08 → 1,04): Level 50 bei 8.747 statt 31.821 XP. Kein Level braucht mehr XP als vorher, niemand steigt ab. Alles einmal in allen Stufen plus Kilometer ergibt etwa Level 48, Level 50 kommt mit Wiederholungen.
- Belohnungen bis Level 50: Kartenstufen Bronze 3, Silber 8, Gold 15, Holo 25, Legende 40. Eine einmal erreichte Karte bleibt (`state.cardBest`). 6 neue Avatare ab Level 15, 20, 25, 30, 40, 50. Level-Badges 20, 30, 40, 50.
- Wochenchallenge der Gruppe bringt einmal pro Woche 20 Bonus-XP, auch wenn man sie schon kennt. Die 10 Schnupper-Challenges sind jetzt im Pool (25 statt 15). Hinweis: Gruppenmitglieder mit 0.18 und 0.19 sehen in der Übergangszeit eventuell verschiedene Wochenchallenges.
- Neue Badges: Drei Sterne (eine Challenge in allen Stufen), Sternensammler (5 Challenges in allen Stufen), Schnupperprofi (5 Schnupper-Challenges), Sportart komplett, Gemeinsam stark (erste Gruppen-Wochenchallenge), Angenommen! (3 Herausforderungen beantwortet).
- Entdecken ist nie leer: Sind alle Challenges erledigt, kommen Challenges mit offenen Stufen dazu und ein Tipp zum Weitermachen.
- Spielstand-Version 9: Wiederholungen aus der bisherigen Historie werden nachgezählt, die bisherige Kartenstufe (alte Kurve) bleibt erhalten. XP werden neu berechnet.
- Tests: 16 neue Prüfungen (19.1–19.16), insgesamt 215. Angepasst: 3.5, 3.6 (Wiederholung 10 XP), 4.1 (3.850 XP, Level 33, 15 Badges), 5.1, 8.7 (neue Stufe halbe XP), 13.11, 13.13 (neue Kartenstufen), 14.12 (Schnupper im Pool), 16.8 und 18.18 (ohne feste Version). Datei 296 KB.

## 0.18.0 – 22.12.2026 – Phase 18 (Fehler und Datensicherheit, aus der kritischen Prüfung)
- Behoben: Ohne Fußball, Tennis oder Basketball war die Kategorie „Skills“ leer: Balken „0 von 0“ mit NaN, Kachel „0 Challenges“ und Badge „Allrounder“ unerreichbar. Leere Kategorien werden jetzt ausgeblendet, Allrounder zählt nur Kategorien mit Challenges im eigenen Profil.
- Behoben: Gruppenwand und Herausforderungen erkannten Personen nur am Spitznamen. Jeder Stand hat jetzt eine zufällige Kennung (8 Zeichen, `uid`), die in Herausforderungs-, Antwort- und Wand-Links mitgeht. Zwei „Max“ werden unterschieden; alte Links ohne Kennung gehen weiter wie bisher. Die Kennung steckt in der Sicherung.
- iPhone im Browser: Der Hinweis „Auf den Startbildschirm“ lässt sich auf Entdecken nicht mehr ausblenden und warnt, dass Safari den Fortschritt nach 7 Tagen ohne Besuch löschen kann.
- Sicherungs-Erinnerung zusätzlich nach 10 neuen Einträgen (Challenges oder Kilometer) oder 14 Tagen mit neuen Einträgen, jetzt auch auf Entdecken.
- Kilometer: Grenze je Tag und Aktivität als Summe (Laufen 100, Gehen 60, Rad 300 km). Beim Löschen gehen Kilometer- und Level-Badges weg, die ohne den Eintrag nicht erreicht sind.
- Abschließen geht erst, wenn alle Schritte abgehakt sind. Unter 2 Minuten (`CONFIG.quickHintSec`) fragt die App einmal freundlich nach, keine Sperre.
- Wiederherstellen zeigt beide Stände nebeneinander und warnt deutlich, wenn die Sicherung älter ist oder weniger Fortschritt hat.
- Speicherfehler (Speicher voll, privater Modus) werden sofort gemeldet.
- Sicherungs-Link enthält nur die neuesten 500 Einträge der Historie; XP, Badges, Erledigtes und Kilometer bleiben vollständig, die Datei enthält alles.
- Hinweis „Jedes Handy hat seinen eigenen Stand“ im Profil und auf der Datenschutzseite. README aktualisiert.
- Tests: 19 neue Prüfungen (18.1–18.19), insgesamt 199. Angepasst: 3.3, 8.4, 9.7, 10.5 (Schritte abhaken), 16.6 (Badge geht beim Löschen weg), 17.6. Datei 279 KB.

## 0.17.0 – 21.12.2026 – Phase 17 (mindestens 10 Challenges je Bereich)
- Neu: 45 Challenges, insgesamt 105. Jede Sportart hat jetzt 10 Extra-Challenges (je 4 kleiner, 4 mittlerer, 2 großer Aufwand), dazu 10 Schnupper-Challenges. Kern bleibt bei 15. Texte sind ein Entwurf.
  - Fußball: Dribbel-Slalom, Ballannahme, Fußball-Aufwärmen, Eins gegen eins, Fußball-Golf.
  - Tennis: Schattenschläge, Volley, Aufschlag, Kleines Match, Mini-Turnier.
  - Turnen: Tierlauf, Auf dem Weg zum Spagat, Handstand an der Wand, Rad, Bewegungslandschaft.
  - Basketball: Ballhandling, Verteidigungsschritte, Korbleger, Passspiel zu zweit, Wurfrunde um den Korb.
  - Tanzen: Freestyle, Spiegeltanz, Drehungen, Rhythmus im Körper, Tanz-Workout.
  - Gymnastik: Gymnastik mit Ball, Jonglieren mit Tüchern, Fit mit dem Stuhl, Gymnastik im Park, Zirkeltraining.
  - Laufen: Laufen und Gehen im Wechsel, Barfuß auf der Wiese, Fahrtspiel, Kräftigung für Läufer, Bei einem Lauf mitmachen.
  - Radfahren: Sicher bremsen, Handzeichen und Schulterblick, Platten flicken, Richtig schalten, Rad-Ausflug mit Ziel (alle ohne Autoverkehr, auch für Kinder).
  - Schnupper: Volleyball, Handball, Yoga, Hockey, Boule oder Kubb.
- Jede Kategorie hat jetzt mindestens 10 Challenges (vorher Skills 7, Outdoor 8).
- Mit allen 105 Challenges sind 3.840 XP möglich (Level 24), ohne Kilometer.
- Behoben: Lange Wörter in Überschriften (z. B. „Koordinationsparcours“) werden getrennt und schieben die Seite bei 320 px nicht mehr zur Seite.
- Tests: 7 neue Prüfungen (17.1–17.7), insgesamt 180. Datei 270 KB.

## 0.16.0 – 20.12.2026 – Phase 16 (Kilometerzähler)
- Neu: Kilometerzähler (`#/km`) für Laufen, Gehen & Wandern und Radfahren. Kilometer selbst eintragen (Aktivität, Strecke mit einer Nachkommastelle, Tag bis ein Jahr zurück). Kein GPS, kein Standort, keine Zeit, kein Tempo. Obergrenze je Eintrag: Laufen 100, Gehen 60, Rad 300 km.
- Neu: Meilensteine der Gesamtsumme mit XP (`CONFIG.km.milestones`): 10, 25, 50, 100, 250, 500, 1.000, 2.500 km mit 10 bis 100 XP, zusammen 390 XP. Keine XP pro Kilometer.
- Neu: Badges „Erster Kilometer“, „Kilometerfresser“ (100 km) und „Tausender“ (1.000 km), insgesamt 15 Badges.
- Neu: Summen je Aktivität, Liste der Einträge mit Löschen (bei Vertippern; Badges bleiben), Hinweis „ohne Autoverkehr“ für Kind und Jugend. Erreichbar über Karten auf Entdecken und Fortschritt.
- Datenschutzseite und Datenhinweis nennen die Kilometer. Kilometer stecken in der Sicherung und werden beim Wiederherstellen geprüft.
- Neu: Spielstand-Version 8 (`km`). Eine Vereinsaktion wie Stadtradeln kommt erst mit einem Server.
- Tests: 14 neue Prüfungen (16.1–16.13), insgesamt 173. 14.16 prüft die Spielstand-Version jetzt ab 7. Datei 239 KB.

## 0.15.0 – 20.12.2026 – Phase 15 (Update-Hinweis)
- Neu: Hinweis „Neue Version da. Dein Fortschritt bleibt erhalten.“ mit Knopf „Neu laden“, wenn eine neue Version erkannt wird, während die App offen ist oder im Hintergrund lief (oft beim iPhone). Beim Zurückkehren in die App wird höchstens alle 15 Minuten nachgesehen. Kein Hinweis beim normalen Start, weil die Seite dann ohnehin frisch aus dem Netz kommt.
- Neu: Nach einem Update zeigt Entdecken einmal die Karte „Neu in Version …“ mit den Punkten aus `CONFIG.whatsNew`; „Alles klar“ blendet sie aus. Beim ersten Start kommt sie nicht. Gemerkte Version im eigenen Schlüssel `reallife.version` (nicht in der Sicherung).
- Bei jeder neuen Version: `appVersion`, `CACHE` in `sw.js` und `CONFIG.whatsNew` anpassen.
- Tests: 6 neue Prüfungen (15.1–15.6), insgesamt 159. Der Test-Server kann eine neuere Version vortäuschen.

## 0.14.2 – 20.12.2026 – Tutorial-Einstieg ohne Ball
- Geändert: Tutorial Schritt 1 sagt jetzt „draußen oder drinnen, allein oder mit anderen, egal welchen Sport du machst“ statt „mit dem Ball“.
- Geändert: Entdecken-Text „Challenges für draußen, für drinnen und für jeden Sport“ statt „für den Ball“.
- Tests: Prüfung 13.18 neu (kein „Ball“ im Tutorial-Einstieg und auf Entdecken).

## 0.14.1 – 19.12.2026 – Sicherungs-Hinweis für alle Altersgruppen
- Geändert: Das Tutorial (Schritt 8) nennt nicht mehr nur die Eltern, sondern „dir selbst oder jemandem aus deiner Familie“, weil die App für alle Altersgruppen ist.
- Geändert: Sicherungskarte im Profil, Erinnerung auf der Erfolgsseite und Hinweis nach dem Kopieren richten sich nach der Altersgruppe: Bei Kind und Jugend „dir oder deinen Eltern“, bei Erwachsen und ohne Angabe „dir selbst oder jemandem aus deiner Familie“. Datenschutzseite: „an dich selbst oder deine Familie, bei Kindern an die Eltern“; der Abschnitt „Für Eltern“ bleibt.
- Tests: Prüfung 14.18 neu, 14.16 ohne feste Versionsnummer; 152 von 152 bestanden.

## 0.14.0 – 19.12.2026 – Phase 14 (Challenges für alle Sportarten)
- Neu: 60 statt 20 Challenges. Kern für alle (15), je 5 Extra-Challenges für Fußball, Tennis, Turnen, Basketball, Tanzen, Gymnastik, Laufen und Radfahren (40), dazu 5 Schnupper-Challenges für Skateboard, Inliner, Badminton, Tischtennis und Frisbee (für alle sichtbar, Skill „Neues ausprobieren“). Texte sind ein Entwurf.
- Geändert: 5 bisher fußballbezogene Kern-Challenges sind sportartneutral (Zusammen spielen, Neuer Spielort, Zuspiel ohne Fehler, Einbeinstand, Koordinationsparcours). IDs bleiben gleich, Fortschritt bleibt erhalten. Jonglier-Rekord, Wandpässe, Ballkontakte, Neue Moves und Zielpässe sind jetzt Fußball-Extras.
- Neu im Profil: „Deine Sportarten“ (beliebig viele) und „Altersgruppe“ (Kind, Jugend, Erwachsen, keine Angabe). Extra-Challenges sieht nur, wer die Sportart gewählt hat. Langstrecke (10 km bis Marathon), Rad statt Auto und Radtour auf Straßen nur für Erwachsene; ohne Altersgruppe gilt das Vorsichtigste. Was schon geschafft ist, bleibt immer sichtbar.
- Neu: Sportart-Filter in der Bibliothek (Alle, Für alle, gewählte Sportarten, Schnupper), Sportart-Chip auf der Karte, Hinweis „Deine Sportarten wählen“ auf Entdecken, Link `#/profile/sport`.
- Geändert: Empfehlungen, „Schnell gemacht“, Kategorien-Zahlen, Fortschritt sowie die Badges „Komplett“ und „Draußen zuhause“ zählen nur, was zum Profil passt. Die Gruppen-Wochenchallenge kommt nur noch aus dem Kern, damit jede Gruppe sie machen kann (laufende Wochenchallenge kann sich mit dem Update einmal ändern).
- Neu: Spielstand-Version 7 (`profile.sports`, `profile.ageGroup`). Wer schon Fußball-Challenges geschafft hat, bekommt Fußball vorgewählt. Sicherungen prüfen beide Felder.
- Mit allen 60 Challenges sind 2.240 XP möglich (Level 18), mit Kern, Schnupper und einer Sportart rund 890 XP (Level 11).
- Tests: 17 neue Prüfungen (14.1–14.17), insgesamt 151. Angepasst: 2.1 (60 Challenges), 4.1 (2.240 XP, Level 18), 6.8 (Grenze 260 KB, jetzt 220 KB), 7.1/11.15/13.16 ohne feste Versionsnummer.

## 0.13.0 – 19.12.2026 – Phase 13 (Klick-Tutorial, Avatare, Spielerkarte)
- Neu: Klick-Tutorial (`#/tutorial/1` bis `/8`) mit 8 Schritten: Willkommen, Challenge aussuchen, Stufe wählen, Starten und Abhaken, XP/Level/Badges, Spielerkarte, Herausfordern und Gruppen, Daten. Weiter/Zurück, Wischen und Pfeiltasten, „Überspringen“. Kommt beim ersten Start von selbst, aber nicht, wenn die App über einen Link geöffnet wird (Herausforderung, Gruppe, Sicherung). Wieder aufrufbar unter **Profil → Tutorial noch mal ansehen**. Ob es gezeigt wurde, steht im eigenen Schlüssel `reallife.tour`, nicht in der Sicherung.
- Neu: Avatare im Profil: Anfangsbuchstabe oder eine von 18 Figuren (`CONFIG.avatars`), keine Fotos. 12 sofort, 6 ab Level 3, 4, 5, 6, 8 und 10 (fest, nie per Zufall). Die Karte zeigt die Wahl sofort, gespeichert wird mit „Speichern“. Der Avatar steckt in der Sicherung und wird beim Wiederherstellen geprüft.
- Neu: Spielerkarte im Profil mit Level, Avatar, Name, XP-Balken, den 5 Skill-Stufen, Challenges und Badges. Sie wird mit dem Level schicker (`CONFIG.cardTiers`): Starter (1), Bronze (2), Silber (4, Glanz), Gold (6, Muster und Leuchten), Holo (8, Regenbogenrahmen in Bewegung), Legende (10, Sterne, pulsierendes Leuchten). Bei „weniger Bewegung“ am Gerät steht alles still.
- Neu: Leiste „Deine Kartenstufen“ und Seite „Alle Karten“ (`#/cards`), die jede Stufe mit den eigenen Werten zeigt. Die Erfolgsseite meldet eine neue Kartenstufe.
- Spielstand-Version bleibt 6 (neues Profilfeld `avatar` wird beim Laden ergänzt). Sicherungen aus 0.12 funktionieren weiter.
- Tests: 17 neue Prüfungen (13.1–13.17), insgesamt 134. Die älteren Prüfungen starten mit „Tutorial gesehen“.

## 0.12.0 – 19.12.2026 – Phase 12 (Abschluss Prototyp 1.5)
- Neu: Seite „Deine Daten bei REAL LIFE“ (`#/privacy`) in einfacher Sprache: was auf dem Handy liegt, was jeder Link-Typ enthält, dass Daten hinter dem `#` nie an einen Server gehen, GitHub Pages als Auslieferer, Hinweise für Eltern (unter 16), Löschen. Erreichbar aus dem Profil, der Gruppenseite und der Empfangsseite einer Herausforderung.
- Neu: `CONFIG.privacyContact` für einen Ansprechpartner im Verein (leer = nicht angezeigt).
- Geprüft: Alle neuen Seiten aus Phase 9–12 haben eine Überschrift, benannte Bedienelemente mit mindestens 44 px, kein seitliches Scrollen bei 320 und 1280 px und öffnen offline.
- Neu: `GERAETETEST.md`, Abhakliste für den Test mit einem Android-Handy und einem iPhone.
- Tests: 7 neue Prüfungen (12.1–12.7), insgesamt 117.

## 0.11.0 – 19.12.2026 – Phase 11 (Gruppen)
- Neu: Gruppen für Familie, Freunde und selbst gebaute Teams (`#/groups`): gründen mit Namen, beitreten per Einladungs-Link (`#/join/…`) oder Gruppen-Code mit 6 Zeichen (ohne 0/O/1/I), verlassen. Höchstens 10 Gruppen pro Handy.
- Neu: Wochenchallenge je Gruppe: Gruppen-Code + Kalenderwoche ergeben auf jedem Handy dieselbe Challenge, ohne Server; nie zweimal hintereinander dieselbe. Jeder wählt seine Stufe.
- Neu: Gruppenwand: Wer die Wochenchallenge schafft, schickt „Geschafft!“ (`#/wall/…`) z. B. in die WhatsApp-Gruppe; wer tippt, hat den Namen auf seiner Wand. Eigener Erfolg steht als „Du“ von allein da. Letzte Wochen bleiben sichtbar (8 Wochen). Keine Rangliste.
- Neu: Entdecken zeigt „Deine Gruppen“ mit Wochenchallenge (sonst „Gruppe gründen“), die Erfolgsseite bietet „Der Gruppe melden“ an.
- Sicherheit: Meldungen mit falscher Wochenchallenge oder älter als 8 Wochen werden abgewiesen, Namen geprüft, jede Person je Woche einmal; Gruppen sind in der Sicherung enthalten.
- Neu: Spielstand-Version 6 (`groups`).
- Tests: 16 neue Prüfungen (11.1–11.16), insgesamt 110. Größengrenze für `index.html` in Prüfung 6.8 von 150 auf 200 KB angehoben (jetzt 161 KB).

## 0.10.0 – 19.12.2026 – Phase 10 (Herausfordern)
- Neu: Knopf „Jemanden herausfordern“ auf jeder Challenge. Er verschickt über das Teilen-Menü (z. B. WhatsApp) einen Link mit Challenge, gewählter Stufe und Spitznamen; ohne Teilen-Menü wird er kopiert. Ohne eigenen Spitznamen geht es nicht.
- Neu: Empfangsseite `#/invite/…`: „Mia fordert dich heraus!“ mit Challenge, Stufe, Ziel und Sicherheitshinweis, „Annehmen und starten“ startet direkt in der Stufe. Wer noch keinen Spitznamen hat, kann ihn dort freiwillig eintragen.
- Neu: Nach dem Schaffen bietet die Erfolgsseite „Geschafft!“ an den Absender an (Antwort-Link `#/reply/…`). Öffnet der Absender ihn, steht der Name bei seinen Herausforderungen. Jede Person zählt je Herausforderung nur einmal; Antworten zu Herausforderungen von einem anderen Handy werden nicht eingetragen.
- Neu: Abschnitt „Herausforderungen“ im Fortschritt: verschickte (mit „geschafft: …“) und erhaltene (mit „Antworten“). Keine Rangliste, keine Punkte für den Absender.
- Sicherheit: Links werden geprüft (bekannte Challenge und Stufe, Spitzname nach Profilregeln, Längengrenzen); Herausforderungen sind in der Sicherung enthalten und werden dort ebenso geprüft.
- Behoben: Eine Adresse mit kaputten %-Zeichen führte zu einem Skriptfehler.
- Neu: Spielstand-Version 5 (`invites`).
- Tests: 14 neue Prüfungen (10.1–10.14), insgesamt 94.

## 0.9.0 – 19.12.2026 – Phase 9 (Sicherung)
- Neu: Profil-Bereich „Sicherung“ mit „Sicherungs-Link senden“ (Teilen-Menü, z. B. WhatsApp an die Eltern; ohne Teilen-Menü wird der Link kopiert), „Link kopieren“ und „Sicherungsdatei“ (Teilen-Menü mit Datei, sonst Herunterladen).
- Neu: Der Sicherungs-Link trägt den ganzen Spielstand gepackt nach dem `#` (`#/restore/…`), dieser Teil erreicht nie einen Server. Rund 4 KB bei 300 erledigten Challenges.
- Neu: Wiederherstellen durch Öffnen des Links oder über „Aus Sicherungsdatei wiederherstellen“: Vorschau mit Name, Level, XP und Datum; gibt es schon einen Stand, warnt die App und fragt nach. Danach verschwindet der Link aus der Adresszeile.
- Neu: Feld „Sicherungs-Link einfügen“ im Profil, weil ein Link aus WhatsApp auf dem iPhone im Browser statt in der App vom Startbildschirm aufgeht (getrennter Speicher).
- Neu: Erinnerung „Fortschritt sichern“ auf der Erfolgsseite, sobald seit der letzten Sicherung ein Level dazukam. Das Profil zeigt die letzte Sicherung.
- Sicherheit: Alles aus Link oder Datei wird geprüft und neu aufgebaut (Name wie im Profil, nur bekannte Challenges, Stufen und Badges, XP neu berechnet, Größengrenzen). Kaputte Links und Sicherungen aus neueren Versionen ergeben einen Hinweis.
- Neu: Spielstand-Version 4 (`backup`: letzte Sicherung, Level dabei).
- Tests: 16 neue Prüfungen (9.1–9.16), insgesamt 80.

## 0.8.0 – 19.12.2026 – Phase 8 (Challenge-Stufen)
- Neu: Jede der 20 Challenges gibt es in drei Stufen: leicht, mittel, schwer. Die Stufe wählt man auf der Detailseite vor dem Start; das Ziel der Stufe steht darunter, im Lauf und auf der Erfolgsseite.
- Neu: Jede Stufe bringt gleich viele XP (nur beim ersten Abschluss). Geschaffte Stufen werden je Challenge gemerkt und mit ✓ markiert; die Historie zeigt die Stufe.
- Geändert: Badge „Große Nummer“ gibt es für die erste Challenge in der Stufe Schwer.
- Geändert: Die bisherige Schwierigkeit heißt jetzt „Aufwand“ (klein, mittel, groß) und bestimmt weiter die XP, damit sie nicht mit den Stufen verwechselt wird.
- Geändert: Titel, Beschreibungen und Schritte, die feste Zahlen enthielten, sind allgemein formuliert; die Zahlen stehen in den Stufen. Neue Titel: „Ab nach draußen“, „Songs in Bewegung“, „Ballkontakte“, „Neue Moves“, „Zusammen kicken“, „Pässe ohne Fehler“.
- Neu: Spielstand-Version 3. Bisher Geschafftes zählt als Stufe Mittel.
- Tests: 12 neue Prüfungen (8.1–8.12), insgesamt 64.

## 0.7.0 – 19.12.2026 – Phase 7 (Prototyp 1.5, ohne Server)
- Neu: Spielstand-Format Version 2. Ältere Stände werden Schritt für Schritt übernommen (`MIGRATIONS`) statt verworfen; XP, Historie und Profil bleiben erhalten.
- Neu: Ein Spielstand aus einer neueren App-Version wird nie überschrieben; das Profil zeigt dann einen Hinweis.
- Neu: Nach der ersten geschafften Challenge fragt die App einmal nach dauerhaftem Speicher (`navigator.storage.persist`); das Profil zeigt, ob der Speicher geschützt ist.
- Neu: Karte „REAL LIFE auf den Startbildschirm“ auf Entdecken (mit „Später“ ausblendbar) und im Profil, mit Anleitung für iPhone, Android und andere Browser; wo der Browser es anbietet, ein Knopf „App installieren“.
- Geändert: Als App vom Startbildschirm gestartet, erscheint kein Installationshinweis.
- Tests: 11 neue Prüfungen (7.1–7.11), insgesamt 52.

## 0.6.0 – 19.12.2026 – Phase 6
- Neu: Offline nach erstem Laden über Service Worker `sw.js` (Seite zuerst aus dem Netz, sonst aus dem Zwischenspeicher, nur eigener Cache `reallife-…`).
- Neu: Installierbar als App: `manifest.webmanifest`, Icons (SVG, 192, 512, maskable, Apple).
- Neu: Anzeige „Offline“ in der Kopfzeile, Hinweis „Als App nutzen“ im Profil.
- Neu: Wiederholbare Testsuite `tests/e2e.js` mit 41 Prüfungen über alle Phasen, inklusive Offline.
- Barrierefreiheit: Link „Zum Inhalt springen“, Fokus und Seitentitel wechseln mit dem Bereich, grauer Text kontrastreicher (mind. 4,5:1), Filter-Chips 48 px hoch.
- Behoben: Eine laufende Challenge, die es nicht mehr gibt, führte auf `#/run` zu einem Skriptfehler; sie wird jetzt beim Laden verworfen.
- Neu: Änderungen aus einem zweiten Tab werden übernommen statt überschrieben.

## 0.5.0 – 19.12.2026 – Phase 5
- Neu: Fortschritt mit Level-Karte, Kennzahlen (Challenges, Badges, Wiederholungen) und Fortschritt je Kategorie.
- Neu: Badge-Galerie mit allen 12 Badges; gesperrte zeigen, wie weit man ist („4 von 5“), freigeschaltete das Datum.
- Neu: Historie aller Abschlüsse mit Datum, Wert und XP oder „Wiederholung“, jeweils 10 Einträge mit „Mehr zeigen“.
- Neu: „Deine Werte“ zeigt den besten eingetragenen Wert je Challenge, nur für den Spieler selbst.
- Neu: Spielerprofil mit Vorname oder Spitzname (Prüfung, max. 20 Zeichen), Farbe für das Initialen-Bild, Lieblingskategorie und Übersicht (stärkster Skill, zuletzt aktiv).
- Neu: Lieblingskategorie steht bei den Empfehlungen zuerst; Begrüßung mit Namen auf Entdecken.
- Neu: Hinweis „Deine Daten“, was auf dem Gerät gespeichert wird.
- Geändert: Badges haben ein Ziel (`goal`) statt nur einer Prüfung, daraus entstehen Freischaltung und Fortschrittsbalken.
- Geändert: Ältere Speicherstände bekommen die neuen Profilfelder automatisch.

## 0.4.0 – 19.12.2026 – Phase 4
- Neu: XP-Konto aus den Abschlüssen berechnet, Level-Up auf der Erfolgsseite.
- Neu: Skill-Punkte und Skill-Stufen je Skill, einstellbar in `CONFIG.skillRules`.
- Neu: 12 Badges, neue Badges auf der Erfolgsseite.
- Geändert: Fortschritt zeigt echte Skill-Werte und freigeschaltete Badges.

## 0.3.0 – 19.12.2026 – Phase 3
- Neu: Challenge starten, Schritte abhaken, abschließen (erledigt, Anzahl, Minuten) und abbrechen.
- Neu: Erfolgsseite mit Animation und XP; Wiederholung ohne XP.
- Neu: „Läuft gerade“-Karte auf Entdecken, laufende Challenge übersteht Neuladen.
- Neu: Schutz vor doppelten Abschlüssen und vor doppeltem Absenden.
- Geändert: Detailseite mit „Challenge starten“, „Weitermachen“ oder „Nochmal machen“.

## 0.2.0 – 19.12.2026 – Phase 2
- Neu: 20 Challenges in sechs Kategorien mit Schritten und Sicherheitshinweisen.
- Neu: Entdecken mit Empfehlungen der Woche, „Schnell gemacht“ und Kategorie-Kacheln.
- Neu: Bibliothek mit Filter nach Kategorie und Schwierigkeit.
- Neu: Detailseite je Challenge (`#/challenge/<id>`), Start-Knopf noch gesperrt.
- Geändert: Router kennt Parameter, Zurück-Navigation zur Bibliothek.

## 0.1.0 – 19.12.2026 – Phase 1
- Neu: App-Rahmen mit vier Bereichen und unterer Navigation.
- Neu: Designsystem (Farben, Schrift, Abstände, Karten, Buttons, Chips, Fortschritt, Hinweise, Toast, Dialog, Erfolgs-Animation) und Übersichtsseite `#/design`.
- Neu: zentrale Konfiguration `CONFIG` mit XP-Werten, Levelkurve (50 Level), Skills, Kategorien.
- Neu: Speicherung im LocalStorage mit Schema-Version und Zurücksetzen des Testprofils.
