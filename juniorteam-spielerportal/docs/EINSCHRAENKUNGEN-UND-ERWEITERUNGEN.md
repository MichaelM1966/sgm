# Bekannte Einschränkungen, offene Punkte und Erweiterungen

Stand: Version 0.5.0 · 18.12.2026

## 1. Bekannte Einschränkungen (Version 1)

| Nr. | Einschränkung | Auswirkung / Umgang |
|---|---|---|
| E1 | Daten liegen nur auf dem Handy, kein Server. | Bei Verlust des Handys ohne Sicherung sind die Daten weg. Sicherungserinnerung nach 30 Tagen, Sicherung vor „Alle Daten löschen“ und vor dem Ersetzen beim Import. |
| E2 | iPhone: Safari und Home-Bildschirm-App haben getrennte Speicher; Safari kann Daten von Websites löschen, die länger nicht benutzt wurden. | Spieler sollen die installierte App nutzen und Sicherungen erstellen. Ob iOS den Speicher dauerhaft schützt, zeigt „Ich → Über die App → Speicher“. |
| E3 | Mannschafts-Challenges laufen über Dateiaustausch (Messenger). | Etwas Handarbeit für Spieler und Sammelstelle; der Teamstand ist nur so aktuell wie die letzte verschickte Datei. |
| E4 | Teilen-Menü (Web Share) ist nicht auf allen Geräten verfügbar. | Rückfall: Datei wird heruntergeladen und muss von Hand verschickt werden. |
| E5 | Kein Ton am Ende des Countdowns, nur kurze Vibration (iPhones vibrieren aus Websites heraus nicht). | Bewusst so (kein Ton im Klassenzimmer/Bus); die Anzeige wechselt sichtbar auf „Zeit um!“. |
| E6 | Piktogramme gibt es je Übungskategorie (16 Stück), nicht je Übung; keine Videos/Animationen. | Die Durchführung ist ausführlich beschrieben. Eigene Bilder können je Übung in `content/exercises.json` (`media.src`) eingetragen werden. |
| E7 | Logo und Vereinsfarben sind Platzhalter. | Austausch zentral in `shared/css/tokens.css`, `assets/images/logo-platzhalter.svg`, `assets/icons/`. |
| E8 | Stufenwerte der Challenges und die Übungen sind fachliche Vorschläge. | Prüfung durch einen Trainer steht aus. |
| E9 | Die Startseite ist auf kleinen Handys (360 × 640) nicht ganz ohne Scrollen erfassbar: Begrüßung, Offline-Status, Modulkacheln und Challenge der Woche sind sichtbar, die Kennzahlen folgen nach kurzem Scrollen. | Bewusst zugunsten großer Tippflächen. |
| E10 | GitHub Pages veröffentlicht das ganze Repository `sgm`; alle Apps teilen sich eine Herkunft (Origin). | Die App nutzt eigene Namen (Datenbank `juniorteam`, Caches `juniorteam-*`, Service-Worker-Bereich nur der App-Ordner). Siehe RISIKEN.md R19. |
| E11 | Bisher nur in Chrome (Smartphone-Emulation) automatisch getestet. | Tests auf echten Android-Handys und iPhones stehen aus (siehe TESTPROTOKOLL.md). |
| E12 | Sehr alte Browser (z. B. iOS vor Version 15, Chrome vor Version 89) werden nicht unterstützt. | Es erscheint ein verständlicher Hinweis. |

## 2. Offene Punkte vor dem Einsatz

1. Freigabe zur Veröffentlichung und Schreibzugriff der Claude-GitHub-App auf `sgm` (oder Michael lädt selbst hoch).
2. GitHub Pages einschalten (INSTALLATION.md, Abschnitt 1).
3. Test auf echten Geräten mit `docs/TESTPLAN-GERAETE.md`.
4. Fachliche Prüfung: Challenge-Stufen, Übungen, Zeiträume der Mannschafts-Challenges.
5. Logo und Vereinsfarben, falls gewünscht.

## 3. Erweiterungen (nicht Bestandteil von Version 1, Lastenheft A 4.5)

| Erweiterung | Vorbereitung in Version 1 |
|---|---|
| Persönlicher Spielerpass | Profil mit Geräte-ID und Synchronisationsfeldern; Rekorde und Abzeichen sind abrufbar (`shared/js/progress/`). |
| Taktiktrainer, Fußball-Quiz | Neues Modul unter `modules/<name>/` mit eigenem `index.html`; Eintrag in `content/modules.json` macht es auf der Startseite sichtbar. Gemeinsamer App-Rahmen und Navigation werden mitbenutzt. |
| Erweiterte Mobility-Bibliothek | Übungsformat (`exercises.json`) ist erweiterbar; neue Kategorien brauchen einen Anzeigenamen (`modules/training/views/common.js`) und ein Piktogramm. |
| Matchday | Eigenes Modul; im Repository gibt es bereits einen Ordner `matchday/` (wird von dieser App nicht angefasst). |
| Trainerbereich und Online-Synchronisation | Alle Spielerdaten tragen `id`, `rev`, `updatedAt`, `deviceId`, `deleted`; die Zusammenführungsregeln sind getestet. Zielbild siehe SYNCHRONISATION.md. |
