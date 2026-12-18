# KONZEPT – Saison-Pass und Spielerkarte

Stand: 18.12.2026 · Status: **Entwurf, wartet auf Michaels Freigabe** (noch nichts gebaut)
Geplante Version: 0.5.0 (Phase 7)

## 0. Leitplanken aus dem Lastenheft

Beide Funktionen halten die bestehenden Regeln ein:

- **Keine Ranglisten, kein Vergleich zwischen Spielern.** Alles zeigt nur den eigenen Fortschritt.
- **Offline, ohne Server, ohne Konto.** Alles wird aus den Daten auf dem Handy berechnet.
- **Belohnungen sind nur Optik** (Rahmen, Titel, Hintergründe). Es gibt nichts zu kaufen, keinen Zeitdruck mit Verlustangst und keine Strafen für Pausen.
- **Echtes Training zählt.** Punkte gibt es nur für Dinge, die die App selbst sieht: abgeschlossene Trainings, eingetragene Challenge-Ergebnisse, Team-Beiträge.
- **Eigene Gestaltung.** Die Spielerkarte ist ein eigenes Design und keine Nachahmung bekannter Fußball-Sammelkarten aus Videospielen.

---

## 1. Saison-Pass

### 1.1 Idee

Eine Saison dauert mehrere Wochen. Jede Woche gibt es **3 Wochenaufgaben**. Erledigte Aufgaben bringen **Saisonpunkte (SP)**. Mit genug Punkten steigt der Spieler im Pass eine **Stufe** höher und schaltet eine Belohnung für sein Profil und seine Spielerkarte frei.

### 1.2 Saison

| Punkt | Vorschlag |
|---|---|
| Erste Saison | „Wintersaison“ 05.01.2027 – 28.03.2027 (12 Wochen, Montag bis Sonntag) |
| Danach | Frühjahrssaison, Sommersaison … jeweils 8–12 Wochen, in `content/season.json` festgelegt |
| Zwischen den Saisons | Erreichte Belohnungen bleiben für immer. Der Pass beginnt in der neuen Saison wieder bei Stufe 1. |

### 1.3 Wochenaufgaben

Jede Woche 3 Aufgaben, vom Trainer in `content/season.json` vorgegeben. Fehlt eine Woche, nimmt die App automatisch Aufgaben aus einer Vorlagenliste.

| Aufgabentyp | Beispiel | Wird erkannt durch |
|---|---|---|
| `trainings` | „Schaffe 2 Trainings“ | abgeschlossene Trainings in dieser Woche |
| `training-bereich` | „1 Fitness-Training“ | abgeschlossenes Training im Bereich |
| `training-minuten` | „Trainiere 30 Minuten“ | Summe Trainingsminuten der Woche |
| `training-dauer` | „1 Einheit mit 20 Minuten“ | abgeschlossene Einheit mit dieser Dauer |
| `challenge` | „Trag ein Ergebnis bei der Beidfuß-Challenge ein“ | Challenge-Ergebnis in dieser Woche |
| `challenge-beliebig` | „Versuch dich an 2 verschiedenen Challenges“ | verschiedene Challenges mit Ergebnis |
| `team-beitrag` | „Leiste einen Beitrag für die Mannschaft“ | Team-Beitrag in dieser Woche |
| `rekord` | „Verbessere irgendeinen Rekord“ | neuer persönlicher Rekord in dieser Woche |

Punkte je Aufgabe: leicht 100 SP, mittel 150 SP, schwer 200 SP. Pro Woche sind höchstens **450 SP** möglich.

**Bonus „Dranbleiben“:** Wer alle 3 Aufgaben einer Woche schafft, bekommt +50 SP.

**Schutz vor Schummeln, ohne Misstrauen:** Pro Tag zählen höchstens 2 Trainings. Ein Challenge-Ergebnis zählt nur einmal pro Challenge und Tag. Ein gelöschtes Ergebnis zählt nicht mehr.

### 1.4 Stufen und Belohnungen

- **20 Stufen**, je **250 SP**. Stufe 20 ist mit 5.000 SP erreicht.
- In 12 Wochen sind höchstens 6.000 SP möglich. Stufe 20 ist also auch mit **ein paar verpassten Wochen** (Krankheit, Urlaub, Ferien) erreichbar.
- Wer regelmäßig 2 Trainings pro Woche macht, erreicht etwa Stufe 12–15. Das ist bewusst so, damit es sich lohnt, aber niemand Druck bekommt.

| Stufe | Belohnung (Beispiele) |
|---|---|
| 1 | Titel „Neuling“ |
| 2, 6, 10, 14, 18 | Kartenrahmen (z. B. Kreide, Rasen, Flutlicht, Blitz, Pokal) |
| 3, 7, 11, 15, 19 | Titel (z. B. „Ballzauberer“, „Dauerläufer“, „Passmaschine“, „Teamplayer“, „Saisonheld“) |
| 4, 8, 12, 16 | Kartenhintergrund (Farben, Muster) |
| 5, 9, 13, 17 | neue Profilsymbole (Emojis) |
| 20 | Saison-Abzeichen, z. B. „Wintersaison 2027 gemeistert“ (zählt zu den Abzeichen) |

Gewählte Rahmen, Titel und Hintergründe gelten für Profil und Spielerkarte.

### 1.5 Anzeige

- **Startseite:** kleine Karte „Saison-Pass · Stufe 7 · noch 120 SP bis Stufe 8“ und die 3 Wochenaufgaben mit Häkchen.
- **Eigene Seite „Saison-Pass“** (in der Arena): Stufenleiste zum Durchwischen, erreichte und kommende Belohnungen, Aufgaben dieser Woche, Rückblick auf vergangene Wochen.
- **Rückmeldung:** Nach dem Training oder einem Ergebnis erscheint „Wochenaufgabe geschafft! +150 SP“. Bei einer neuen Stufe gibt es eine kleine Feier, wie bei den Abzeichen.

---

## 2. Spielerkarte

### 2.1 Idee

Jeder Spieler hat eine **eigene Sammelkarte**: Symbol, Spitzname, Titel, Rahmen und Hintergrund aus dem Saison-Pass sowie **6 Werte**. Die Werte steigen nur durch echtes Training und Challenges. Die Karte zeigt, woran man gearbeitet hat, und macht sichtbar, wo noch Luft ist.

### 2.2 Die 6 Werte

| Wert | Steigt durch Trainingsminuten in den Kategorien | und Challenges (Stufen) |
|---|---|---|
| **Ballgefühl** | Ballkontrolle, Jonglieren, Koordination mit Ball | Jonglier-Rekord, Ballkontakte in 1 Minute, Ballkreisen |
| **Dribbling** | Dribbling, Richtungswechsel | Slalom-Sprint |
| **Passen** | Passspiel, Zielpassen, Beidfüßigkeit | Zielpassen, Passgenauigkeit, Beidfuß-Challenge |
| **Schuss** | Schusstechnik | (noch keine Challenge, siehe 4.) |
| **Fitness** | Koordination, Stabilität, Körperkontrolle | – |
| **Beweglichkeit** | Beweglichkeit, Mobilisation, Regeneration | – |

Aufwärmen zählt zu keinem Wert.

### 2.3 Berechnung

Jeder Wert liegt zwischen **40 und 99**:

- **Start:** 40.
- **Training:** bis zu +45 Punkte. Am Anfang steigt der Wert schnell, später langsamer. 10 Minuten bringen etwa +8, 60 Minuten etwa +22, 300 Minuten etwa +39; ab etwa 490 Minuten ist das Maximum +45 erreicht (Formel: 11,5 · ln(1 + Minuten/10)). So sieht ein Neuling schnell Fortschritt, und die hohen Werte bleiben etwas Besonderes.
- **Challenges:** je erreichter Stufe +3, höchstens +14 je Wert.
- **Gesamtwert** = Durchschnitt der 6 Werte, gerundet.

Die Minuten werden aus den abgeschlossenen Trainings berechnet, und zwar genau aus den Übungen, die abgehakt wurden. Übersprungene Übungen zählen nicht.

**Werte sinken nie.** Pausen werden nicht bestraft. Zusätzlich zeigt die Karte eine **„Form“** an: einen Pfeil, der zeigt, ob in den letzten 14 Tagen trainiert wurde (↑ aktiv, → ruhig). Die Form verändert die Werte nicht.

Alle Werte werden jedes Mal neu aus den vorhandenen Daten berechnet und nicht gespeichert. Dadurch sind sie nach einem Import oder Gerätewechsel automatisch richtig.

### 2.4 Anzeige

- Die **Karte** steht im „Ich“-Bereich ganz oben und klein auf der Startseite.
- **Rückseite** (umdrehen per Tippen): Wie entsteht der Wert? Zum Beispiel „Passen 63: 95 Minuten Passtraining, Stufe Könner bei Zielpassen“. Dazu ein Tipp: „Für Schuss: probier die Einheit Schuss 10 Minuten“.
- **Nach dem Training:** „Ballgefühl +2“ als kleine Rückmeldung.
- **Gestaltung:** Rahmen, Titel und Hintergrund wählt der Spieler aus seinen Freischaltungen.

### 2.5 Teilen der Karte (zu entscheiden)

Die Karte bleibt auf dem Handy. **Empfehlung für den Start:** **kein** Teilen-Knopf. Sonst halten Kinder die Werte nebeneinander, und es entsteht genau die Rangliste, die das Lastenheft ausschließt. Später ist eine Teilen-Variante ohne Werte möglich, die nur Rahmen, Titel und Abzeichen zeigt.

---

## 3. Technik und Datenmodell

| Punkt | Umsetzung |
|---|---|
| Neue Inhaltsdatei | `content/season.json`: Saisonen (id, Name, von/bis), Stufen mit Belohnungen, Wochenaufgaben je Woche, Vorlagenliste |
| Neue Inhaltsdatei | `content/cosmetics.json`: Rahmen, Titel, Hintergründe, Symbole (id, Name, Optik) |
| Neue Logik (testbar in Node) | `shared/js/progress/season.js` (Wochenaufgaben, Punkte, Stufe), `shared/js/progress/card.js` (Werte, Form, Erklärung) |
| Spielerdaten | **keine neue Datenbank-Tabelle, kein Schema-Update.** Profil bekommt die Felder `title`, `frame`, `background` (gewählte Optik). Freigeschaltetes wird aus den Daten berechnet. Das Saison-Abzeichen ist ein normales Abzeichen. |
| Sicherung/Import | unverändert, die neuen Profilfelder werden mitgesichert |
| Ansichten | Arena: „Saison-Pass“, Ich: Spielerkarte mit Gestaltung, Startseite: Mini-Karte und Wochenaufgaben, Trainings-Abschluss und Ergebnis-Rückmeldung: Hinweise zu SP und Werten |
| Grafik | Rahmen und Hintergründe als CSS und kleine SVGs, offline im Precache |

## 4. Was ich zusätzlich empfehle

1. **Eine Schuss-Challenge** (z. B. „Zielschießen auf 2 Hütchen-Tore, 10 Versuche“), damit der Wert Schuss auch über eine Challenge steigen kann.
2. **Wochenaufgaben für die erste Saison** schreibe ich als Vorschlag vor. Du kannst sie ändern, bevor die Saison startet.

## 5. Ablauf (Phase 7)

1. Freigabe dieses Konzepts und Antworten auf die Fragen in Abschnitt 6.
2. Logik und Inhalte bauen, mit Unit-Tests (Punkte, Stufen, Wochengrenzen, Schummelschutz, Werteformel).
3. Ansichten, Rückmeldungen, Gestaltung und Browser-Tests.
4. Dokumentation aktualisieren, danach Veröffentlichung nach deinem OK.

## 6. Fragen an Michael

1. Passt der Zeitraum der ersten Saison (05.01. – 28.03.2027)? Oder soll sie direkt nach den Ferien bzw. sofort starten?
2. 20 Stufen und etwa 2 Trainings pro Woche als „normales Tempo“: Passt das, oder soll es leichter oder schwerer sein?
3. Spielerkarte ohne Teilen-Knopf zum Start: einverstanden?
4. Soll es auf der Karte ein freiwilliges Feld **Lieblingsposition** geben (Tor, Abwehr, Mittelfeld, Sturm)? Ohne Rückennummer, damit niemand erkennbar wird.
5. Sollen die Titel und Rahmen von dir kommen, oder schreibe ich einen Vorschlag?
