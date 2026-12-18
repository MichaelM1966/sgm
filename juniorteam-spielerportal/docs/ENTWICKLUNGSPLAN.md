# ENTWICKLUNGSPLAN – Mein Fußball · Juniorteam Sechta

Stand: Phase 0 · 17.12.2026 · Status: **Entwurf, wartet auf Freigabe**

Grundregel (B 10): Jede Phase wird abgeschlossen, geprüft und dokumentiert, bevor die nächste beginnt. Nach jeder Phase werden `ENTWICKLUNGSSTAND.md`, `CHANGELOG.md` und `TESTPROTOKOLL.md` aktualisiert und die Freigabe eingeholt. Tests werden nur als bestanden eingetragen, wenn sie tatsächlich durchgeführt wurden.

Die Reihenfolge folgt B 8. Eine Abweichung wird vorgeschlagen: In Phase 1 entsteht bereits ein **Portal-Grundgerüst** mit Modulkacheln, weil Navigation und gemeinsames Design (Phase 1) ohne Startseite nicht prüfbar sind. Die inhaltliche Fertigstellung des Portals bleibt in Phase 4.

---

## Phase 0 – Analyse und Architektur ✔ (dieses Paket)

Ergebnisse: `ARCHITEKTUR.md`, `DATENMODELL.md`, `SYNCHRONISATION.md`, `RISIKEN.md`, `ENTWICKLUNGSPLAN.md`, `ENTWICKLUNGSSTAND.md`, `README.md`.
Ausstehend: Freigabe durch Michael, Antworten auf die offenen Fragen.

---

## Phase 1 – Technisches Grundgerüst

**Arbeitspakete**

1. Verzeichnisstruktur und Grunddateien gemäß ARCHITEKTUR.md, Abschnitt 4.
2. Designsystem: `tokens.css` (Platzhalterfarben), `base.css`, `components.css`; Komponenten Karte, Schaltfläche, Fortschrittsbalken, Zahleneingabe, Bestätigungsdialog, Statusleiste.
3. App-Shell: einheitlicher Kopf mit Logo-Platzhalter, untere Navigation (Portal / Arena / Training / Ich), Offline-Anzeige.
4. Hash-Router; drei Modulseiten mit Platzhalteransichten; Portal-Grundgerüst aus `modules.json`.
5. PWA: `manifest.webmanifest`, Platzhalter-Icons (192/512, maskable, Apple-Touch-Icon).
6. Service Worker mit Precache, Versionierung, Update-Leiste; `tools/build-precache.mjs`.
7. IndexedDB: Wrapper, Schema v1, Migrationsgerüst, Geräte-ID, `storage.persist()`.
8. Export/Import-Grundlage: Hüllformat, Validierung, Sicherung exportieren/importieren (Zusammenführen + Ersetzen mit Schutz).
9. Content-Security-Policy, Funktionsprüfung beim Start.
10. `tools/serve.mjs`, `tools/check-content.mjs`, Unit-Tests für Validierung und Zusammenführen.

**Prüfkriterien**

- Alle drei Seiten einzeln direkt aufrufbar, Navigation zwischen ihnen funktioniert.
- Nach erstem Laden im Flugmodus: alle Seiten laden, auch nach Schließen und Neustart des Browsers.
- Update-Ablauf mit zwei Versionen getestet.
- Sicherung exportieren → App-Daten löschen → importieren: Daten identisch.
- Kaputte und fremde Dateien werden mit verständlicher Meldung abgelehnt.
- Unit-Tests grün.

---

## Phase 2 – Challenge-Arena

**Arbeitspakete**

1. Inhalte: individuelle Challenges (Jonglieren, Ballkontakte in 1 Minute, Slalom, Zielpassen, Beidfüßigkeit, Passgenauigkeit, Koordination) mit je 3 Stufen; mind. 3 Team-Challenges (Ballkontakte, Trainingseinheiten, Fairplay); Abzeichen-Katalog.
2. Ansichten: Challenge-Liste nach Kategorie, Detail mit Anleitung, Ergebniseingabe (große Plus/Minus-Eingabe, Stoppuhr-Hilfe bei Zeit-Challenges), Historie mit einfachem Verlaufsdiagramm (SVG, ohne Bibliothek), persönlicher Rekord, Stufenfortschritt.
3. Mannschafts-Challenges: Ziel, Fortschrittsanzeige, eigener Beitrag, „Beitrag senden“, Teamstand einlesen.
4. Sammelmodus: Beiträge einlesen (mehrere Dateien), Prüfansicht, Teamstand erzeugen und teilen.
5. Abzeichen-Logik und Erfolgsübersicht.
6. Unit-Tests: Rekordberechnung, Abzeichen-Regeln, Team-Zusammenführung (Idempotenz).

**Prüfkriterien**

- Alle Anforderungen aus A 4.2 nachweisbar.
- Teamablauf mit mindestens zwei Spielergeräten und einer Sammelstelle (Android und iOS) einmal komplett durchgespielt.
- Kein Bildschirm zeigt einen Vergleich zwischen Spielern.
- Kurztest mit 2–3 Spielern aus der Zielgruppe (Beobachtung, keine Daten).

---

## Phase 3 – Trainingscoach

**Arbeitspakete**

1. Übungsbibliothek: Technik (Ballkontrolle, Jonglieren, Dribbling, Richtungswechsel, Passspiel, Zielpassen, Schusstechnik, Beidfüßigkeit, Koordination mit Ball) und Fitness (Koordination, Stabilität, Körperkontrolle, Beweglichkeit, Mobilisation, Aufwärmen, Regeneration). Ziel: ca. 40–60 Übungen mit allen Pflichtfeldern.
2. Trainingseinheiten zu 5/10/20 Minuten je Bereich.
3. SVG-Piktogramme je Übung (Platzhalter, wo noch keines vorliegt).
4. Trainingsablauf: Bereich → Einheit → Übungen mit Timer und Abhaken → Abschluss (optional Gefühl-Smiley) → Speichern; Fortsetzen nach Unterbrechung; Abbruch mit Grund und Gesundheitshinweis.
5. Trainingshistorie und Trainingsabzeichen; Team-Challenge „Trainingseinheiten“ zählt automatisch.
6. Inhalts-Check erweitert (Dauer, Verweise, Mediengröße).

**Prüfkriterien**

- Alle Anforderungen aus A 4.3 nachweisbar, alle Inhalte offline.
- Training im Flugmodus vollständig durchführbar, nach App-Neustart fortsetzbar.
- Übungen von einem Trainer fachlich gegengelesen (Freigabe durch Michael bzw. benannte Person).

---

## Phase 4 – Spielerportal

**Arbeitspakete**

1. Startseite: Begrüßung (Spitzname), aktuelle Challenge, Fortschritts-Kacheln, letzte Abzeichen, Modulkacheln, Offline-Status, ohne Scrollen auf 360 × 640 px erfassbar.
2. „Ich“-Bereich fertig: Profil, Sicherung, Sicherungserinnerung, Installationsanleitung je Betriebssystem.
3. Gesamtfortschritt (Trainingsminuten, Serien, Rekorde) aus `shared/js/progress/`.
4. Design-Feinschliff, Einheitlichkeit aller Module, Logo/Farben einsetzen, falls bereitgestellt.
5. Barrierearmut: Kontraste, Schriftgrößen, Fokusreihenfolge, Beschriftungen.

**Prüfkriterien**

- Alle Anforderungen aus A 4.1 und A 5 nachweisbar.
- Gleiches Erscheinungsbild in allen Modulen (Sichtprüfung mit Bildschirmfotos).

---

## Phase 5 – Tests und Optimierung

1. Testmatrix: mind. ein aktuelles und ein älteres Android-Gerät (Chrome), mind. ein iPhone (Safari und Homescreen-App), ggf. iPad.
2. Testfälle je Abnahmekriterium (A 9), Offline, Neustart, Update, Speicherung, Import/Export, fehlerhafte Dateien, Fehlermeldungen.
3. Leistung: Ladezeit, Größe, Lighthouse-Prüfung (lokal).
4. Nutzertest mit Spielern; Anpassungen.
5. Ergebnisse ehrlich im `TESTPROTOKOLL.md`, offene Fehler dokumentiert.

**Hinweis:** Tests auf echten Geräten kann ich nicht selbst ausführen. Ich erstelle die Testfälle und werte Rückmeldungen aus; die Durchführung auf den Handys erfolgt durch Michael oder Helfer.

---

## Phase 6 – Abschluss

`README.md` mit Installationsanleitung (Synology Web Station, nginx/Apache, HTTPS, Header), Bedienungsanleitung für Spieler und Sammelstelle, vollständiges Testprotokoll, bekannte Einschränkungen, offene Punkte, Erweiterungsübersicht (A 4.5), Übergabepaket als ZIP.

---

## Abhängigkeiten von Michael

| Wann | Was |
|---|---|
| vor Phase 1 | Freigabe der Architektur, Antworten auf offene Fragen |
| vor Phase 1 | Ablageort für den Quellcode (Projektordner hier oder GitHub-Repository) |
| Phase 2/3 | Logo und Vereinsfarben, falls verfügbar |
| Phase 3 | Fachliche Prüfung der Übungen |
| Phase 2, 5 | Zugang zu Testgeräten und Testspielern |
| Phase 5 | HTTPS-Testzugang auf dem Zielserver |
