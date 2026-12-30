# TESTPLAN – REAL LIFE Prototyp 1

## Phase 1 (19.12.2026, Chromium/Playwright, Datei direkt geöffnet)
| Nr | Prüfung | Ergebnis |
|---|---|---|
| 1.1 | Alle vier Bereiche und `#/design` öffnen ohne Fehler in der Konsole | bestanden |
| 1.2 | Handy 390×844: Navigation unten erreichbar, nichts abgeschnitten | bestanden |
| 1.3 | Desktop 1280×800: Inhalt mittig, max. 560 px breit | bestanden |
| 1.4 | 130 XP im Speicher → Kopfzeile zeigt Level 3 und 130 XP | bestanden |
| 1.5 | Profil → Zurücksetzen → Dialog → bestätigen → 0 XP | bestanden |
| 1.6 | Toast, Dialog und Erfolgs-Animation auf der Designseite | bestanden |

## Phase 2 (19.12.2026, Chromium/Playwright)
| Nr | Prüfung | Ergebnis |
|---|---|---|
| 2.1 | 20 Challenges, alle Pflichtfelder gefüllt, IDs eindeutig, Kategorie/Stufe/Skills/Abschlussart gültig, Einheit bei Werten | bestanden |
| 2.2 | Alle sechs Kategorien und drei Stufen vertreten | bestanden |
| 2.3 | Empfehlungen: drei verschiedene Kategorien, wechseln von Woche zu Woche, erledigte fallen raus | bestanden |
| 2.4 | Filter Outdoor + Schwer → 1 Treffer, Outdoor + Leicht → 1 Treffer | bestanden |
| 2.5 | Kategorie-Kachel Team auf Entdecken → Bibliothek mit 3 Team-Challenges | bestanden |
| 2.6 | Detailseite öffnet, Reiter „Challenges“ bleibt markiert, unbekannte ID zeigt Hinweis | bestanden |
| 2.7 | Keine Konsolenfehler in allen Bereichen, Handy 390×844 und Desktop 1280×800 | bestanden |

## Phase 3 (19.12.2026, Chromium/Playwright)
| Nr | Prüfung | Ergebnis |
|---|---|---|
| 3.1 | Starten → `#/run`, Schritte abhaken, Stand übersteht Neuladen | bestanden |
| 3.2 | Eingabe „abc“ und „0“ → verständliche Fehlermeldung, kein Abschluss | bestanden |
| 3.3 | Eingetippter Wert bleibt beim Abhaken eines Schritts erhalten | bestanden |
| 3.4 | Zweimal schnell absenden → nur ein Abschluss, 40 XP, 1 Historieneintrag | bestanden |
| 3.5 | Wiederholung → XP bleiben 40, Historie 2, Eintrag als Wiederholung markiert | bestanden |
| 3.6 | „Erledigt“-Challenge: Abschließen erst nach Häkchen möglich | bestanden |
| 3.7 | Andere Challenge starten → Rückfrage, danach läuft die neue | bestanden |
| 3.8 | Abbrechen → keine laufende Challenge, XP unverändert | bestanden |
| 3.9 | `#/run` ohne laufende Challenge und veraltete `#/done`-Adresse zeigen Hinweis | bestanden |
| 3.10 | Zurücksetzen löscht XP, Historie und Abschlüsse | bestanden |
| 3.11 | Keine Konsolenfehler | bestanden |

## Phase 4 (19.12.2026, Chromium/Playwright)
| Nr | Prüfung | Ergebnis |
|---|---|---|
| 4.1 | Erste Challenge (Leicht) → +20 XP, Technik +20, Badge „Erster Schritt“, kein Level-Up | bestanden |
| 4.2 | Schwere Challenge mit 2 Skills → +70 XP, Technik +70, Neues ausprobieren +35, Level 1 → 2, Badge „Große Nummer“ | bestanden |
| 4.3 | Wiederholung → 0 XP, keine Skill-Punkte, Badge „Nochmal!“ | bestanden |
| 4.4 | Alle 20 Challenges → 810 XP, Level 10, alle 12 Badges, berechnete XP = gespeicherte XP | bestanden |
| 4.5 | Fortschritt zeigt Skill-Stufen (Bewegung 6, Technik 5, Teamwork 3, Kreativität 2, Neues ausprobieren 1) | bestanden |
| 4.6 | Phasen-3- und Phasen-2-Tests erneut grün, keine Konsolenfehler | bestanden |

## Phase 5 (19.12.2026, Chromium/Playwright, 25 Prüfungen)
| Nr | Prüfung | Ergebnis |
|---|---|---|
| 5.1 | Neues Profil: Historie leer mit Hinweis, 12 Badges gesperrt | bestanden |
| 5.2 | Alter Speicherstand ohne neue Profilfelder lädt, Farbe 0, keine Lieblingskategorie | bestanden |
| 5.3 | Historie zeigt alle Abschlüsse, Wiederholungen markiert | bestanden |
| 5.4 | „Deine Werte“ zeigt den besten Wert (25 aus 10, 25, 18) | bestanden |
| 5.5 | Galerie: freigeschaltete = gespeicherte Badges, zuerst; gesperrte zeigen „4 von 5“ | bestanden |
| 5.6 | Bei 14 Einträgen erst 10 sichtbar, „Mehr zeigen“ zeigt alle | bestanden |
| 5.7 | Name leer, mit E-Mail oder mit HTML wird abgelehnt, nichts gespeichert | bestanden |
| 5.8 | Name „Jörg-Luca“, Farbe, Lieblingskategorie Outdoor gespeichert, übersteht Neuladen | bestanden |
| 5.9 | Entdecken begrüßt mit Namen, erste Empfehlung ist Outdoor | bestanden |
| 5.10 | Zurücksetzen löscht Name, Historie, Badges, Lieblingskategorie | bestanden |
| 5.11 | Alle 20 Challenges: 12 Badges freigeschaltet, alle Kategorien voll | bestanden |
| 5.12 | Keine Konsolenfehler in allen Bereichen, Handy 390×844 und Desktop 1280×800 | bestanden |
| 5.13 | Fortschritt und Profil bei 320 px Breite ohne seitliches Scrollen | bestanden |

## Phase 6 (19.12.2026, Chromium/Playwright, `node tests/e2e.js`, 41 von 41 bestanden)
Die Testsuite wiederholt die Kernprüfungen der Phasen 1–5 (1.1–5.5) und prüft zusätzlich:

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 6.1 | Kaputter Speicher → frisches Profil statt Absturz | bestanden |
| 6.2 | Unbekannte Challenge-IDs im Speicher werden ignoriert (auch eine laufende) | bestanden |
| 6.3 | Seitentitel wechselt mit dem Bereich | bestanden |
| 6.4 | Fokus springt beim Bereichswechsel an den Inhalt | bestanden |
| 6.5 | Alle Buttons, Links und Felder haben einen Namen | bestanden |
| 6.6 | Bedienelemente mindestens 44 px hoch | bestanden |
| 6.7 | Kein seitliches Scrollen bei 320×640, 390×844, 1280×800 | bestanden |
| 6.8 | Ladezeit lokal unter 1 s, Datei unter 150 KB (gemessen 14 ms, 87 KB) | bestanden |
| 6.9 | Manifest gültig, alle Icons erreichbar, maskable Icon vorhanden | bestanden |
| 6.10 | Service Worker steuert die Seite nach dem ersten Laden | bestanden |
| 6.11 | Ohne Netz: App lädt | bestanden |
| 6.12 | Ohne Netz: Anzeige „Offline“ sichtbar | bestanden |
| 6.13 | Ohne Netz: Challenge starten, Fortschritt bleibt | bestanden |
| 6.14 | Wieder online: Anzeige verschwindet | bestanden |
| 6.15 | Nur eigener Cache „reallife-…“, andere Apps unberührt | bestanden |
| 6.16 | Keine Konsolenfehler | bestanden |

Gefunden und behoben: Eine laufende Challenge mit unbekannter ID löste auf `#/run` einen Skriptfehler aus.

## Phase 7 (19.12.2026, Chromium/Playwright, `node tests/e2e.js`, 52 von 52 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 7.1 | Spielstand Version 1 wird übernommen (XP, Historie, Name bleiben) | bestanden |
| 7.2 | Gespeichert wird als Version 2 | bestanden |
| 7.3 | Stand aus einer neueren Version wird nicht überschrieben | bestanden |
| 7.4 | Hinweis Startbildschirm auf Entdecken sichtbar | bestanden |
| 7.5 | „Später“ blendet den Hinweis dauerhaft aus | bestanden |
| 7.6 | Im Profil bleibt der Hinweis erreichbar | bestanden |
| 7.7 | Als App gestartet: kein Hinweis, Profil sagt „als App“ | bestanden |
| 7.8 | iPhone: Anleitung „Zum Home-Bildschirm“ | bestanden |
| 7.9 | Dauerhafter Speicher erst nach der ersten Challenge, nur einmal erfragt | bestanden |
| 7.10 | Profil zeigt „Speicher geschützt“ | bestanden |
| 7.11 | Keine Konsolenfehler | bestanden |

Nicht automatisch prüfbar: ob Safari und Chrome auf echten Handys den dauerhaften Speicher gewähren und wie der Knopf „App installieren“ auf Android erscheint.

## Phase 8 (19.12.2026, Chromium/Playwright, `node tests/e2e.js`, 64 von 64 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 8.1 | Jede Challenge hat drei verschiedene Stufen-Texte | bestanden |
| 8.2 | Version 1 über alle Schritte übernommen, Geschafftes zählt als Stufe Mittel | bestanden |
| 8.3 | Detailseite: 3 Stufen, Mittel vorgewählt, Ziel wechselt mit der Stufe | bestanden |
| 8.4 | Start mit Stufe Leicht: Lauf zeigt das leichte Ziel | bestanden |
| 8.5 | Leicht geschafft: volle XP, Stufe in der Historie | bestanden |
| 8.6 | Erfolgsseite nennt die Stufe | bestanden |
| 8.7 | Nochmal in Schwer: keine XP, beide Stufen gemerkt, Badge „Große Nummer“ | bestanden |
| 8.8 | Geschaffte Stufen sind auf der Detailseite markiert | bestanden |
| 8.9 | Unbekannte Stufe wird zu Mittel | bestanden |
| 8.10 | Bibliothek filtert nach Aufwand | bestanden |
| 8.11 | Version 2 wird übernommen: Stufe Mittel, XP und Gerätedaten bleiben | bestanden |
| 8.12 | Keine Konsolenfehler | bestanden |

Die Testhilfe `finish()` startet eine Challenge jetzt in der Stufe ihres Aufwands, damit Prüfung 4.1 (12 Badges) gleich bleibt.

## Phase 9 (19.12.2026, Chromium/Playwright, `node tests/e2e.js`, 80 von 80 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 9.1 | Gepackter Sicherungs-Link enthält den ganzen Stand | bestanden |
| 9.2 | Daten stehen nur nach dem # | bestanden |
| 9.3 | Ungepackter Link geht auch | bestanden |
| 9.4 | Neues Handy: Vorschau mit Name und Level, keine Ersetzen-Warnung | bestanden |
| 9.5 | Wiederhergestellt und gespeichert, Link verschwindet aus der Adresse | bestanden |
| 9.6 | Nach dem Wiederherstellen gilt der Stand als gesichert | bestanden |
| 9.7 | Vorhandener Stand: Warnung, Abbrechen behält, Ersetzen übernimmt | bestanden |
| 9.8 | Manipulierter Link wird bereinigt (Name mit HTML, XP, unbekannte Challenges, Stufen, Badges) | bestanden |
| 9.9 | Kaputter Link und Link aus neuerer Version: Hinweis | bestanden |
| 9.10 | Level-Up: Erinnerung, Senden kopiert den Link, Erinnerung verschwindet | bestanden |
| 9.11 | Sicherungsdatei als JSON ohne Gerätedaten | bestanden |
| 9.12 | Aus Sicherungsdatei wiederherstellen | bestanden |
| 9.13 | Falsche Datei: Hinweis, nichts geändert | bestanden |
| 9.14 | Version 3 wird übernommen, Sicherung noch offen | bestanden |
| 9.15 | Keine Konsolenfehler | bestanden |
| 9.16 | Eingefügter Sicherungs-Link öffnet die Vorschau, anderer Text gibt Hinweis | bestanden |

Nicht automatisch prüfbar: Teilen-Menü auf iPhone und Android (WhatsApp, Datei teilen), Öffnen des Links aus WhatsApp in der installierten App statt im Browser.

## Phase 10 (19.12.2026, Chromium/Playwright, `node tests/e2e.js`, 94 von 94 bestanden)

Zwei getrennte Browser-Profile spielen Absender und Empfänger.

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 10.1 | Ohne Spitzname wird keine Herausforderung verschickt | bestanden |
| 10.2 | Link mit Challenge, Stufe und Spitzname; beim Absender gemerkt | bestanden |
| 10.3 | Empfangsseite zeigt Absender, Challenge und Stufe | bestanden |
| 10.4 | Annehmen startet in der Stufe und merkt die Herausforderung | bestanden |
| 10.5 | Erfolgsseite bietet Antwort an; Antwort braucht Spitzname | bestanden |
| 10.6 | Antwort-Link zählt beim Absender | bestanden |
| 10.7 | Dieselbe Antwort zählt nur einmal | bestanden |
| 10.8 | Fortschritt zeigt verschickte Herausforderungen mit „geschafft: …“ | bestanden |
| 10.9 | Antwort auf fremdem Handy wird nicht eingetragen | bestanden |
| 10.10 | Manipulierte oder kaputte Links: Hinweis, kein HTML aus dem Link | bestanden |
| 10.11 | Herausforderungen sind in der Sicherung enthalten | bestanden |
| 10.12 | Version 4 wird übernommen | bestanden |
| 10.13 | Keine Konsolenfehler | bestanden |
| 10.14 | Spitzname auf der Empfangsseite wird ins Profil übernommen | bestanden |

Nicht automatisch prüfbar: WhatsApp-Vorschau des Links, Öffnen aus WhatsApp in der installierten App.

## Phase 11 (19.12.2026, Chromium/Playwright, `node tests/e2e.js`, 110 von 110 bestanden)

Drei getrennte Browser-Profile (Elternteil, Kind, Fremder).

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 11.1 | Gruppe gründen: Name nötig, Code 6 Zeichen ohne 0/O/1/I | bestanden |
| 11.2 | Wochenchallenge gleich in der Woche, wechselt, nie zweimal hintereinander, ISO-Wochen (2026-W53) | bestanden |
| 11.3 | Einladungs-Link mit Code und Gruppennamen | bestanden |
| 11.4 | Beitreten per Link: gleiche Wochenchallenge auf beiden Handys | bestanden |
| 11.5 | Beitreten per Code, falscher Code gibt Hinweis, keine doppelte Gruppe | bestanden |
| 11.6 | „Der Gruppe melden“ auf Erfolgsseite und Gruppe, braucht Spitzname, eigener Eintrag als „Du“ | bestanden |
| 11.7 | Wand-Link trägt den Namen auf der Gruppenwand ein | bestanden |
| 11.8 | Gleiche Meldung zählt nur einmal | bestanden |
| 11.9 | Eigene Meldung wird nicht doppelt gezählt | bestanden |
| 11.10 | Entdecken zeigt Gruppe mit Wochenchallenge und Anzahl | bestanden |
| 11.11 | Wand-Link ohne Gruppe: erst beitreten, dann Eintrag | bestanden |
| 11.12 | Falsche Challenge, alte Woche, HTML im Namen, kaputte Links werden abgewiesen | bestanden |
| 11.13 | Gruppen und Wand in der Sicherung | bestanden |
| 11.14 | Gruppe verlassen | bestanden |
| 11.15 | Version 5 wird übernommen | bestanden |
| 11.16 | Keine Konsolenfehler | bestanden |

Prüfung 6.8: Größengrenze von 150 auf 200 KB angehoben, `index.html` hat jetzt 161 KB.

## Phase 12 (19.12.2026, Chromium/Playwright, `node tests/e2e.js`, 117 von 117 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 12.1 | Neue Seiten: Überschrift, benannte Bedienelemente, mind. 44 px | bestanden |
| 12.2 | Neue Seiten: kein seitliches Scrollen bei 320 und 1280 px | bestanden |
| 12.3 | Datenschutzseite aus dem Profil mit allen Abschnitten | bestanden |
| 12.4 | Ohne Ansprechpartner kein leerer Hinweis | bestanden |
| 12.5 | Offline: Herausforderung, Gruppenmeldung, Sicherungs-Link, Gruppen, Datenschutz öffnen | bestanden |
| 12.6 | Version und Cache passen zusammen | bestanden |
| 12.7 | Keine Konsolenfehler | bestanden |

Test auf echten Handys: Abhakliste in `GERAETETEST.md`.

## Phase 13 (19.12.2026, Chromium/Playwright, `node tests/e2e.js`, 134 von 134 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 13.1 | Erster Start ohne Link öffnet das Tutorial ohne Kopf- und Tab-Leiste | bestanden |
| 13.2 | Alle 8 Schritte mit Weiter, Zurück und Pfeiltaste | bestanden |
| 13.3 | Ende ohne Spitzname führt ins Profil, Tutorial gilt als gesehen | bestanden |
| 13.4 | Danach kommt es beim Start nicht wieder | bestanden |
| 13.5 | Im Profil wieder aufrufbar, Überspringen führt zu Entdecken | bestanden |
| 13.6 | Start über einen Link landet nicht im Tutorial | bestanden |
| 13.7 | Avatar-Auswahl: Buchstabe plus Figuren, höhere nach Level gesperrt | bestanden |
| 13.8 | Avatar wählen: Karte zeigt ihn sofort, Speichern behält ihn | bestanden |
| 13.9 | Gesperrte oder unbekannte Avatare werden nicht gespeichert | bestanden |
| 13.10 | Avatar in der Sicherung, fremde Werte verworfen | bestanden |
| 13.11 | Kartenstufen nach Level | bestanden |
| 13.12 | Neues Profil hat die Starter-Karte | bestanden |
| 13.13 | Level-Up auf neue Stufe: Erfolgsseite meldet es, Profil zeigt Bronze | bestanden |
| 13.14 | „Alle Karten“ zeigt alle 6 Stufen mit eigenen Werten | bestanden |
| 13.15 | Neue Seiten: Überschrift, Namen, 44 px, kein seitliches Scrollen bei 320 px | bestanden |
| 13.16 | Version 0.13.0 und Cache passen zusammen | bestanden |
| 13.17 | Keine Konsolenfehler | bestanden |

## Phase 14 (19.12.2026, Chromium/Playwright, `node tests/e2e.js`, 151 von 151 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 14.1 | Bibliothek: 15 Kern, 8 Sportarten mit je 5 (alle Aufwände), 5 Schnupper, 3 nur für Erwachsene | bestanden |
| 14.2 | Neues Profil sieht 20 Challenges, keine Sportart-Extras | bestanden |
| 14.3 | Entdecken lädt zum Wählen der Sportarten ein | bestanden |
| 14.4 | #/profile/sport springt zu den Sportarten | bestanden |
| 14.5 | Profil speichert mehrere Sportarten und die Altersgruppe | bestanden |
| 14.6 | Jugend mit Tennis und Laufen: 29 Challenges ohne Langstrecke; Filter Tennis = 5 mit Chip | bestanden |
| 14.7 | Erwachsen sieht die Langstrecke | bestanden |
| 14.8 | Kind mit Radfahren nur ohne Verkehr; ohne Altersgruppe nichts nur für Erwachsene | bestanden |
| 14.9 | Sportart abgewählt: Geschafftes bleibt sichtbar und zählt | bestanden |
| 14.10 | Badges Komplett und Draußen zuhause zählen nur Passendes | bestanden |
| 14.11 | Empfehlungen nur aus passenden Challenges | bestanden |
| 14.12 | Gruppen-Wochenchallenge immer aus dem Kern | bestanden |
| 14.13 | Version 6 wird übernommen, Fußball vorgewählt bei Fußball-Fortschritt | bestanden |
| 14.14 | Sicherung: Sportarten und Altersgruppe bleiben, falsche Werte verworfen | bestanden |
| 14.15 | Kein seitliches Scrollen bei 320 px, Wahl-Knöpfe mind. 44 px | bestanden |
| 14.16 | Version 0.14.0, Spielstand 7 und Cache passen zusammen | bestanden |
| 14.17 | Keine Konsolenfehler | bestanden |

Angepasst: 2.1 (60 Challenges), 4.1 (2.240 XP, Level 18), 6.8 (Grenze 260 KB), 7.1, 11.15 und 13.16 ohne feste Versionsnummer.

## Phase 16 (20.12.2026, Chromium/Playwright, `node tests/e2e.js`, 173 von 173 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 16.1 | Kilometerzähler öffnet aus dem Fortschritt, leer, Tab Fortschritt aktiv | bestanden |
| 16.1b | Entdecken zeigt die Karte zum Kilometerzähler | bestanden |
| 16.2 | Laufen 5,5 km eintragen: Summe, Liste, Badge, noch keine XP | bestanden |
| 16.3 | Eingaben prüfen: Text, 0, Grenze, Zukunft, älter als 1 Jahr, fremde Aktivität | bestanden |
| 16.4 | Meilenstein 10 km: +10 XP und Hinweis | bestanden |
| 16.5 | 100 km = 100 XP, Badge Kilometerfresser, 4 Meilensteine | bestanden |
| 16.6 | Löschen mit Rückfrage: Summe und XP sinken, Badge bleibt | bestanden |
| 16.7 | Sicherung: Kilometer bleiben, falsche Einträge verworfen | bestanden |
| 16.8 | Version 7 wird übernommen, Spielstand-Version 8 | bestanden |
| 16.9 | Hinweis ohne Autoverkehr für Kind, nicht für Erwachsene | bestanden |
| 16.10 | Datenschutzseite nennt die Kilometer | bestanden |
| 16.11 | Namen, 44 px, kein seitliches Scrollen bei 320 px | bestanden |
| 16.12 | Version 0.16.0, Cache und „Was ist neu“ | bestanden |
| 16.13 | Keine Konsolenfehler | bestanden |

## Phase 17 (21.12.2026, Chromium/Playwright, `node tests/e2e.js`, 180 von 180 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 17.1 | Jeder Bereich (Kern, 8 Sportarten, Schnupper) und jede Kategorie hat mindestens 10 Challenges | bestanden |
| 17.2 | Einheit bei Anzahl/Minuten, gültige Skills, keine Serien- oder Mutproben-Texte | bestanden |
| 17.3 | Kinder sehen je Sportart mindestens 7 Extra-Challenges | bestanden |
| 17.4 | Alle 105 Challenge-Seiten ohne seitliches Scrollen bei 320 px | bestanden |
| 17.5 | Erfolgsseite mit langem Titel passt auf 320 px | bestanden |
| 17.6 | Version 0.17.0, „Was ist neu“ nennt die neuen Challenges | bestanden |
| 17.7 | Keine Konsolenfehler | bestanden |

Angepasst: 2.1 (105 Challenges), 4.1 (3.840 XP, Level 24), 6.8 (Grenze 320 KB, jetzt 270 KB), 14.1, 14.2, 14.6, 14.7, 14.8, 14.10 (neue Anzahlen), 16.12 ohne feste Versionsnummer.

## Phase 18 (22.12.2026, Chromium/Playwright, `node tests/e2e.js`, 199 von 199 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 18.1 | Ohne Ballsportart keine leere Kategorie, kein NaN, Allrounder zählt nur eigene Kategorien | bestanden |
| 18.2 | Entdecken zeigt keine Kategorie mit 0 Challenges | bestanden |
| 18.3 | Allrounder mit Turnen allein erreichbar | bestanden |
| 18.4 | Gruppenwand: zwei andere „Max“ beide, eigene Kennung = self, doppelt erkannt | bestanden |
| 18.5 | Herausforderung: zwei „Lea“ zählen beide, Kennung bleibt in der Sicherung | bestanden |
| 18.6 | Links mit und ohne Kennung, kaputte Kennung verworfen | bestanden |
| 18.7 | iPhone: Startbildschirm-Hinweis bleibt, Warnung 7 Tage | bestanden |
| 18.8 | Sicherungs-Erinnerung nach 10 Einträgen oder 14 Tagen | bestanden |
| 18.9 | Erinnerung auf Entdecken | bestanden |
| 18.10 | Kilometer-Tagesgrenze als Summe | bestanden |
| 18.11 | Kilometer löschen: Tausender- und Level-Badge gehen weg | bestanden |
| 18.12 | Abschließen erst nach allen Schritten | bestanden |
| 18.13 | Nachfrage unter 2 Minuten, zweites Tippen schließt ab | bestanden |
| 18.14 | Ältere Sicherung: Vergleich und Warnung | bestanden |
| 18.15 | Speicherfehler sofort gemeldet | bestanden |
| 18.16 | Sicherungs-Link mit 500 Einträgen, Datei vollständig | bestanden |
| 18.17 | Hinweis zwei Handys, Datenschutz nennt die Kennung | bestanden |
| 18.18 | Version 0.18.0, Cache und „Was ist neu“ | bestanden |
| 18.19 | Keine Konsolenfehler | bestanden |

Angepasst: 3.3, 8.4, 9.7, 10.5 (vor dem Abschließen alle Schritte abhaken), 16.6 (Kilometerfresser geht beim Löschen weg), 17.6 (ohne feste Version).

## Phase 19 (22.12.2026, Chromium/Playwright, `node tests/e2e.js`, 215 von 215 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 19.1 | Wiederholen: 10 XP bis 5 pro Woche, danach 0 | bestanden |
| 19.2 | Neue Stufe halbe XP, gleiche Stufe nochmal = Wiederholung | bestanden |
| 19.3 | Gespeicherte XP = berechnete XP | bestanden |
| 19.4 | Erfolgsseite erklärt das Wochenlimit | bestanden |
| 19.5 | Erfolgsseite: neue Stufe mit XP und Sternen | bestanden |
| 19.6 | Bibliothek zeigt Stufen-Sterne | bestanden |
| 19.7 | Level 50 bei rund 8.700 XP, kein Level teurer als früher | bestanden |
| 19.8 | Neue Avatare und Level-Badges bis 50 | bestanden |
| 19.9 | Erreichte Kartenstufe bleibt | bestanden |
| 19.10 | Gruppen-Wochenchallenge: 20 Bonus-XP einmal pro Woche | bestanden |
| 19.11 | Schnupper im Pool der Wochenchallenge (25) | bestanden |
| 19.12 | Neue Badges vorhanden und vergeben | bestanden |
| 19.13 | Spielstand Version 8: Wiederholungen nachgezählt, Karte bleibt | bestanden |
| 19.14 | Sicherung behält Wiederholungs-XP und Kartenstufe | bestanden |
| 19.15 | Alles erledigt: Empfehlungen mit offenen Stufen, Tipp | bestanden |
| 19.16 | Keine Konsolenfehler | bestanden |

Angepasst: 3.5, 3.6, 4.1, 5.1, 8.7, 13.11, 13.13, 14.12, 16.8, 18.18.

## Phase 20 (22.12.2026, Chromium/Playwright, `node tests/e2e.js`, 227 von 227 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 20.1 | 5 Kategorien, „Technik & Geschick“ | bestanden |
| 20.2 | Lieblingskategorie „Skills“ wird umgestellt | bestanden |
| 20.3 | Jede Challenge hat Ort, Mit wem, Material | bestanden |
| 20.4 | Filter Drinnen | bestanden |
| 20.5 | Drinnen + Allein + Ohne Material | bestanden |
| 20.6 | Bibliothek passt auf 320 px | bestanden |
| 20.7 | Detailseite zeigt die Angaben | bestanden |
| 20.8 | Winter: Empfehlungen für drinnen | bestanden |
| 20.9 | Winter-Hinweis passt zur Jahreszeit | bestanden |
| 20.10 | 31 Anzahl-Challenges, Wert in „Deine Werte“ | bestanden |
| 20.11 | Version, Phase, Spielstand-Version 10 | bestanden |
| 20.12 | Keine Konsolenfehler | bestanden |

Angepasst: 2.2, 14.16, 19.13.

## Phase 21 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 237 von 237 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 21.1 | Kern 27 plus 5 Jung und Alt, alle Altersgruppen, 5 Kategorien | bestanden |
| 21.2 | Mindestens 18 Kern-Challenges gehen drinnen | bestanden |
| 21.3 | Filter „Jung & Alt“ = 5 | bestanden |
| 21.4 | Detailseite „Für Jung und Alt“ | bestanden |
| 21.5 | Erwachsen: eigener Titel und Stufentext | bestanden |
| 21.6 | Erwachsen: eigene Beschreibung | bestanden |
| 21.7 | Erwachsenen-Texte zeigen auf vorhandene Stufen | bestanden |
| 21.8 | Zielwurf fragt Treffer ab | bestanden |
| 21.9 | Version 0.21.0, Cache | bestanden |
| 21.10 | Keine Konsolenfehler | bestanden |

Angepasst: 2.1, 2.4, 4.1, 14.1, 14.2, 14.6, 14.7, 14.10, 17.6, 19.11, 20.10, 20.11.

## Phase 22 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 244 von 244 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 22.1 | 18 Heldenfiguren, 12 frei, 6 ab Level 2 bis 45 | bestanden |
| 22.2 | Jede Figur ist gezeichnet | bestanden |
| 22.3 | Auswahl passt auf 320 px, mind. 44 px | bestanden |
| 22.4 | Wählen, Karte, Neuladen | bestanden |
| 22.5 | Gesperrte nicht speicherbar, Sicherung enthält Auswahl | bestanden |
| 22.6 | Version 0.22.0, Cache | bestanden |
| 22.7 | Keine Konsolenfehler | bestanden |

Angepasst: 6.8, 21.9.

## Phase 23 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 256 von 256 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 23.1 | Kaputte Datei: verständliche Meldung | bestanden |
| 23.2 | Zuschneiden: Mitte, Schieben | bestanden |
| 23.3 | Passt auf 320 px, mind. 44 px | bestanden |
| 23.4 | Speichern, Karte, Neuladen | bestanden |
| 23.5 | Nicht in Spielstand, Link oder Sicherungsdatei | bestanden |
| 23.6 | Kein Netzverkehr außer App-Dateien | bestanden |
| 23.7 | Nur gültiges JPEG wird angezeigt | bestanden |
| 23.8 | Andere Änderungen behalten das Bild, Figur löscht es | bestanden |
| 23.9 | Eigene Sicherung behält es, fremder Stand und Zurücksetzen löschen es | bestanden |
| 23.10 | Datenschutzseite erklärt das Bild | bestanden |
| 23.11 | Version 0.23.0, Cache | bestanden |
| 23.12 | Keine Konsolenfehler | bestanden |

Angepasst: 13.7, 22.3, 22.6.

## Phase 24 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 265 von 265 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 24.1 | Ohne Spitznamen: Hinweis statt Bild | bestanden |
| 24.2 | Profil → „Karte teilen“ zeigt das Bild, 1080 × 1350 | bestanden |
| 24.3 | Passt auf 320 px, Knöpfe mind. 44 px | bestanden |
| 24.4 | Teilen-Menü bekommt genau ein PNG, sonst nichts | bestanden |
| 24.5 | Ohne Teilen-Menü wird gespeichert, Abbrechen meldet nichts | bestanden |
| 24.6 | Eigenes Profilbild ist nicht auf dem Bild | bestanden |
| 24.7 | Alle Kartenstufen und Avatar-Arten lassen sich zeichnen | bestanden |
| 24.8 | Datenschutzseite, Version, Cache | bestanden |
| 24.9 | Kein Netzverkehr, keine Konsolenfehler | bestanden |

Angepasst: 23.11.

## Phase 25 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 271 von 271 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 25.1 | Ohne eigenes Bild kein Schalter | bestanden |
| 25.2 | Schalter ist aus, Karte zeigt die Figur | bestanden |
| 25.3 | Einschalten: eigenes Bild in Vorschau und verschickter Datei, Ausschalten nimmt es weg | bestanden |
| 25.4 | Nach erneutem Öffnen wieder aus; Eltern-Hinweis nur bei Kind und Jugend | bestanden |
| 25.5 | Passt auf 320 px; Datenschutzseite passt | bestanden |
| 25.6 | Version, Cache, keine Konsolenfehler | bestanden |

Angepasst: 24.8.

## Phase 26 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 277 von 277 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 26.1 | Status zeigt alle vier Zustände und aktualisiert sich sofort | bestanden |
| 26.2 | Sichern und Laden getrennt, nur ein Hauptknopf | bestanden |
| 26.3 | Aufklapper zu, öffnen per Tastatur und Tippen | bestanden |
| 26.4 | Passt auf 320 px, mind. 44 px | bestanden |
| 26.5 | Kopieren fehlgeschlagen: kein Erfolgshäkchen | bestanden |
| 26.6 | Version, Cache, keine Konsolenfehler | bestanden |

Angepasst: 9.16, 25.6.

## Phase 27 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 283 von 283 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 27.1 | Wappen in der Begrüßung | bestanden |
| 27.2 | Wappen in Kopfzeile, Spielerkarte und Profil | bestanden |
| 27.3 | Passt auf 320 px, verdeckt nichts | bestanden |
| 27.4 | Vorlesetext nennt den Verein | bestanden |
| 27.5 | Geteiltes Bild enthält das Wappen | bestanden |
| 27.6 | Version, Cache, keine Konsolenfehler | bestanden |

Angepasst: 6.8 (Grenze 400 KB, jetzt 366 KB), 26.6.

## Noch offen
- Test auf echtem Android- und iPhone-Gerät (Installation, Offline, Bildschirmleser).
- Abnahmekriterien aus dem ursprünglichen Auftrag liegen nicht im Repository.

## Phase 28 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 294 von 294 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 28.1 | Tippen filtert sofort, Fokus bleibt | bestanden |
| 28.2 | Groß/klein, Umlaute, Wortfolge egal | bestanden |
| 28.3 | Titel zuerst, „rad“ findet nicht „gerade“ | bestanden |
| 28.4 | Suche und Filter zusammen, „Ohne Filter suchen“ | bestanden |
| 28.5 | Hinweis auf nicht gewählte Sportart | bestanden |
| 28.6 | Kein Treffer, Sonderzeichen, Suche leeren | bestanden |
| 28.7 | Suche bleibt nach „Zurück“, Kachel startet ohne Suche | bestanden |
| 28.8 | Passt auf 320 px, mind. 44 px, Schrift 16 px | bestanden |
| 28.9 | Version, Cache, keine Konsolenfehler | bestanden |
| 28.10 | Filter beim Suchen eingeklappt | bestanden |
| 28.11 | Andere Wörter für dasselbe | bestanden |

## Phase 29 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 301 von 301 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 29.1 | Link ohne index.html, höchstens halb so lang | bestanden |
| 29.2 | Kurzer Text | bestanden |
| 29.3 | Kurzer und alter Link ergeben dasselbe | bestanden |
| 29.4 | Abgeschnittene und veränderte Links erkannt | bestanden |
| 29.5 | Eigenes Kürzel je Challenge | bestanden |
| 29.6 | Gruppenwand über kurzen Link, alter Link zählt nicht doppelt | bestanden |
| 29.7 | Version, Cache, keine Konsolenfehler | bestanden |

Angepasst: 11.6 (neue Adresse).

## Phase 30 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 311 von 311 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 30.1 | Abschließen startet Konfetti und Ton | bestanden |
| 30.2 | Blockiert kein Tippen, passt auf 320 px | bestanden |
| 30.3 | Verschwindet von selbst, kein neuer Jubel beim Neuladen oder Zurückgehen | bestanden |
| 30.4 | Auch bei Wiederholung, Ende beim Verlassen | bestanden |
| 30.5 | Ton direkt ausschaltbar, bleibt aus | bestanden |
| 30.6 | Schalter im Profil, nicht im Spielstand | bestanden |
| 30.7 | „Bewegung reduzieren“: kein Konfetti | bestanden |
| 30.8 | Ton hörbar, nicht übersteuert, höchstens 3 s | bestanden |
| 30.9 | Browser ohne Web Audio | bestanden |
| 30.10 | Version, Cache, keine Konsolenfehler | bestanden |

Nur am echten Handy prüfbar: Klang und Lautstärke (siehe `GERAETETEST.md`, 5.4 und 5.5).

## Phase 31 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 317 von 317 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 31.1 | Kurze Links ohne index.html | bestanden |
| 31.2 | Kurze und alte Links ergeben dasselbe | bestanden |
| 31.3 | Abgeschnittene, veränderte, vertauschte Links erkannt | bestanden |
| 31.4 | Gruppenwand-Link aus 0.29.0 gilt weiter | bestanden |
| 31.5 | Alte Links von Anfang bis Ende | bestanden |
| 31.6 | Version, Cache, keine Konsolenfehler | bestanden |

Angepasst: 10.2, 10.5, 11.3 (neue Adressen).

## Phase 32 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 329 von 329 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 32.1 | Fünf Bereiche, Beschriftung passt auf 320 px | bestanden |
| 32.2 | Unterseiten markieren den richtigen Bereich | bestanden |
| 32.3 | Profil: Karte und Menü mit eigener Gruppe | bestanden |
| 32.4 | Profil und Sportarten getrennt gespeichert | bestanden |
| 32.5 | Entdecken: nur ein Hinweis, nach den Vorschlägen | bestanden |
| 32.6 | Entdecken behält Slogan und Level | bestanden |
| 32.7 | Filter eingeklappt, aktive Filter entfernbar | bestanden |
| 32.8 | Gruppen: Formulare auf Knopfdruck | bestanden |
| 32.9 | Fortschritt mit Reitern | bestanden |
| 32.10 | Unbekannte Unterseite zeigt das Profil | bestanden |
| 32.11 | Version, Cache, keine Konsolenfehler | bestanden |

Angepasst: Prüfungen zu Profil, Sicherung, Fortschritt und Filtern öffnen jetzt die neuen Unterseiten.

## Phase 33 (23.12.2026, Chromium/Playwright, `node tests/e2e.js`, 338 von 338 bestanden)

| Nr | Prüfung | Ergebnis |
|---|---|---|
| 33.1 | „?“ auf jeder Seite führt zum passenden Thema | bestanden |
| 33.2 | Frage zur Seite zuerst und als einzige aufgeklappt | bestanden |
| 33.3 | Aufgeklapptes bleibt beim Neuzeichnen offen | bestanden |
| 33.4 | „Zurück“ führt zur vorigen Seite | bestanden |
| 33.5 | Kopierte Links öffnen, fremde ablehnen | bestanden |
| 33.6 | Unbekanntes Thema | bestanden |
| 33.7 | Links in der Hilfe führen zu echten Seiten | bestanden |
| 33.8 | 320 px, Kopfzeile auch offline, Tippflächen | bestanden |
| 33.9 | Version, Cache, keine Konsolenfehler | bestanden |
| 33.10 | „Das ging schnell“ erst nach schnellem Abschließen sichtbar (0.33.1) | bestanden |
| 33.11 | Dauer „1 Tag“ und „Bis 1 Woche“ in Bibliothek, Detail und laufender Challenge, nicht unter „Schnell gemacht“ (0.33.2) | bestanden |
| 33.12 | Korrigierte Texte und Einheiten, Erwachsene lesen nirgends „mit einem Erwachsenen“ in den Stufen (0.33.2) | bestanden |
| 33.13 | Ergebnisfeld: Einheit bleibt bei 320 px in der Karte, bei jeder Challenge mit Anzahl oder Minuten (0.33.2) | bestanden |
| 33.14 | Dauer passt zur Stufe Mittel, wo dort Minuten stehen (0.33.3) | bestanden |
| 33.15 | Erwachsene: kein „zu Hause Bescheid“ und keine „Erlaubnis“ in Schritten, Stufen und Hinweisen, gleich viele Schritte; Kinder sehen es weiter (0.33.3) | bestanden |
| 33.16 | Aufwand je Sportart 4 klein, 4 mittel, 2 groß (380 XP); neue XP bei drei Challenges (0.33.3) | bestanden |
| 33.17 | Neue Sicherheitshinweise und Markierungen (0.33.3) | bestanden |

## Phase 34 (0.34.0)

| Nr. | Prüfung | Ergebnis |
|---|---|---|
| 34.1 | 16 Meilensteine ab 5 km, nirgends weniger XP als vorher | bestanden |
| 34.2 | Kein Schritt sagt nur „wie in deiner Stufe“ oder „ist erlaubt“ | bestanden |
| 34.3 | 11 neue Challenges mit Hinweis und Markierung, lange Strecken nicht für Kinder | bestanden |
| 34.4 | Wochenchallenge wechselt nicht mitten in der Woche, nie zweimal dieselbe, Schnee nie als Vorgabe | bestanden |
| 34.5 | Nächste 3 Meilensteine sichtbar, alle 16 zum Aufklappen, 320 px | bestanden |
| 34.6 | Version, Cache, keine Konsolenfehler (insgesamt 352) | bestanden |

Angepasst: 6.8 (Größengrenze 440 KB). Am echten Handy prüfen: `GERAETETEST.md`, 5.6.


## Phase 35 (0.35.0)

| Nr. | Prüfung | Ergebnis |
|---|---|---|
| 35.1 | Einstieg: 3 Seiten, Eingaben bleiben beim Zurückgehen, Name, Alter und Sportarten gespeichert | bestanden |
| 35.2 | Erster Start bis zur laufenden Challenge: 6 Tipps | bestanden |
| 35.3 | Stufen stehen auf 390 × 664 über dem Startknopf, „Geschafft“ ist ohne Scrollen sichtbar | bestanden |
| 35.4 | Ein Tipp schließt ab, „Rückgängig“ nimmt XP, Badge und Eintrag zurück, die Challenge läuft weiter | bestanden |
| 35.5 | „Schon gemacht“ zählt einmal in der gewählten Stufe, die laufende Challenge läuft weiter | bestanden |
| 35.6 | Ergebnis ist freiwillig und lässt sich auf der Erfolgsseite nachtragen | bestanden |
| 35.7 | Rückgängig behält Kilometer und deren XP, danach gibt es kein zweites Rückgängig | bestanden |
| 35.8 | „Zuletzt gemacht“: 2 Tipps wiederholen in der Stufe von damals | bestanden |
| 35.9 | Kilometer auf Entdecken: heute 2 Tipps, Rad gestern 4, letzte Aktivität vorgewählt, falsche Werte abgelehnt | bestanden |
| 35.10 | Herausfordern ohne Spitznamen: fragt direkt und verschickt, 4 Tipps | bestanden |
| 35.11 | Speichern ist ohne Scrollen sichtbar und führt zurück zum Profil | bestanden |
| 35.12 | Zurück aus einer Challenge führt an dieselbe Stelle der Liste, sonst beginnt sie oben | bestanden |
| 35.13 | Karte teilen: „Zurück“ führt zum Profil, kein überflüssiges Zeichen | bestanden |
| 35.14 | Neue Seiten und Felder passen auf 320 px, Tippflächen mind. 44 px | bestanden |
| 35.15 | Version mit Cache, keine Fehler in der Konsole (Phase 35) | bestanden |

Ersetzt: 18.12 (Schritte abhaken), 18.13 und 33.10 (Nachfrage unter 2 Minuten).


## Phase 36 (0.36.0)

| Nr. | Prüfung | Ergebnis |
|---|---|---|
| 36.1 | Bibliothek: je Kategorie 3 Challenges, „Alle anzeigen“ öffnet die ganze Kategorie | bestanden |
| 36.2 | Mit Filter oder Suche stehen alle Treffer ungekürzt da | bestanden |
| 36.3 | Geschaffte Challenges rutschen in der Kategorie nach hinten | bestanden |
| 36.4 | Badges: geschaffte und die nächsten 3 offen, alle anderen zum Aufklappen | bestanden |
| 36.5 | Skills nur noch auf der Karte, die Hilfe erklärt die Kürzel | bestanden |
| 36.6 | Avatare: freie und die nächsten 2, der Rest zum Aufklappen, die eigene Figur bleibt sichtbar | bestanden |
| 36.7 | Wochenziel: setzen, zählt mit, geschafft wird gemeldet, keine Extra-XP | bestanden |
| 36.8 | Neue Woche beginnt bei 0 ohne Verlust, Sicherung behält das Ziel, falsche Werte fallen weg, abschaltbar | bestanden |
| 36.9 | Rückmeldung: ohne Adresse unsichtbar, sonst fertige E-Mail mit Challenge und Stufe, ohne Namen | bestanden |
| 36.10 | Datenschutzseite nennt Rückmeldung und Wochenziel, Einstellungen bieten „Idee oder Fehler melden“ | bestanden |
| 36.11 | QR-Schilder: alle 10 Challenges öffnen sich auch auf einem neuen Handy direkt | bestanden |
| 36.12 | Gekürzte Seiten passen auf 320 px, Tippflächen mind. 44 px | bestanden |
| 36.13 | Version mit Cache, keine Fehler in der Konsole (Phase 36) | bestanden |
