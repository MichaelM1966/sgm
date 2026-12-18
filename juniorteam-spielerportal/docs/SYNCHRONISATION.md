# SYNCHRONISATION – Mein Fußball · Juniorteam Sechta

Stand: Phase 0 · 17.12.2026 · Status: **Entwurf, wartet auf Freigabe**

Dieses Dokument beschreibt

1. den dateibasierten Austausch in **Version 1** (ohne Server), und
2. das Zielbild einer **optionalen Online-Synchronisation** in einer späteren Version, damit V1 schon heute dafür vorbereitet ist.

Eine zentrale Speicherung wird erst nach gesonderter datenschutzrechtlicher Prüfung eingeführt (A 7). Nichts in V1 überträgt Daten automatisch.

---

## 1. Version 1: Austausch über Dateien

| Zweck | Datei (`kind`) | Richtung | Inhalt |
|---|---|---|---|
| Sicherung, Gerätewechsel | `sicherung` | Gerät → Datei → (gleiches oder neues) Gerät | alle eigenen Daten |
| Mannschafts-Challenge | `team-beitrag` | Spieler → Sammelstelle | eigene Beiträge zu einer Challenge |
| Mannschafts-Challenge | `team-stand` | Sammelstelle → Spieler | Gesamtsumme, Teilnehmerzahl, Meilensteine |

Formate siehe `DATENMODELL.md`, Abschnitt 4.

### 1.1 Teilen und Öffnen auf dem Handy

- **Senden:** Web Share API mit Datei (`navigator.share({ files })`), wenn `navigator.canShare({ files })` zutrifft. Das öffnet das Teilen-Menü (WhatsApp, Signal, E-Mail, Dateien …). Sonst Download über `<a download>`.
- **Empfangen:** Dateiauswahl (`<input type="file" accept=".json,application/json">`). Spieler speichern die Datei vorher aus dem Messenger in „Dateien“ bzw. „Downloads“. Die Bedienung wird mit einer kurzen Bildanleitung im „Ich“-Bereich erklärt.
- Kein Einlesen per Zwischenablage oder QR-Code in V1 (QR bräuchte eine Bibliothek oder Kamera-Berechtigung; als spätere Option notiert).

### 1.2 Zusammenführung auf der Sammelstelle

1. Jede Beitragsdatei wird validiert (siehe DATENMODELL.md, Abschnitt 5).
2. Jeder Beitrag wird anhand seiner `id` in `collectedContributions` eingetragen: neu → übernehmen, vorhanden → höheres `rev` gewinnt. **Mehrfaches Einlesen derselben Datei ändert nichts** (idempotent).
3. Plausibilitätsprüfung: Beiträge außerhalb des Zeitraums der Challenge oder über `contribution.max` werden markiert und nicht gezählt; die Sammelstelle sieht einen Hinweis.
4. `total` = Summe aller nicht gelöschten, gültigen Beiträge. `participants` = Anzahl verschiedener `profileId`.
5. Der Teamstand wird erzeugt. Er enthält **keine Liste der Spieler oder Einzelwerte**.

Die Sammelstelle sieht zur Kontrolle, von welchen Spitznamen Beiträge vorliegen, aber ohne Sortierung nach Leistung und ohne Anzeige der Einzelsummen in der Übersicht (Einzelwerte nur in der Prüfansicht eines Beitrags, um Fehler zu finden).

### 1.3 Grenzen von V1 (bewusst akzeptiert)

- Werte sind nicht fälschungssicher (keine Anmeldung). Für ein Motivationsangebot ohne Ranglisten ist das vertretbar; Plausibilitätsgrenzen fangen Tippfehler ab.
- Der Teamstand ist nur so aktuell wie die letzte verteilte Datei.
- Fällt das Gerät der Sammelstelle aus, geht der Sammelstand verloren, wenn es keine Sicherung gibt. Gegenmaßnahme: Die Sicherung der Sammelstelle enthält `collectedContributions`; Erinnerung nach jedem Teamstand.

---

## 2. Vorbereitung in V1 für die spätere Synchronisation

| Vorbereitung | Wozu |
|---|---|
| UUIDs für alle Spielerdaten | Keine ID-Kollisionen zwischen Geräten und Server |
| `profileId` an jedem Datensatz | Zuordnung zu Spielerprofilen, mehrere Profile pro Gerät möglich |
| `deviceId`, `rev`, `updatedAt` | Erkennen, was sich seit der letzten Synchronisation geändert hat; Konfliktauflösung |
| Löschmarkierung `deleted` statt Löschen | Löschungen können an andere Geräte weitergegeben werden |
| Ergebnisse überwiegend nur anlegen, nicht ändern | Kaum Konflikte, einfaches Zusammenführen |
| Rekorde werden berechnet, nicht gespeichert | Kein Konflikt zwischen „Rekord“-Feldern verschiedener Geräte |
| `teamCode` im Profil, `teamChallengeId` an Beiträgen | Später serverseitige Mannschaftszuordnung |
| Gleiche Merge-Regeln für Import und Sync | Die Logik aus `merge.js` wird für den Sync wiederverwendet |
| Austausch-Hülle mit `formatVersion`/`schemaVersion` | Alte Clients und neue Server können sich erkennen |

---

## 3. Zielbild spätere Version (nicht Bestandteil von V1)

### 3.1 Bausteine

- **Sync-Server** auf dem Synology NAS oder einem anderen Server: kleine REST-API (z. B. Node.js oder PHP) mit SQLite/PostgreSQL. Eigenbetrieb, keine Drittanbieter.
- **Pseudonyme Spielerprofile:** Der Trainer erzeugt je Spieler einen Kopplungscode. Der Spieler gibt ihn einmal in der App ein; das Gerät erhält ein Geräte-Token. Kein Passwort, keine E-Mail des Kindes.
- **Zugriffsrechte:** Spieler sehen nur eigene Daten und Team-Summen; Trainer sehen Team-Summen und, sofern freigegeben, Teilnahme (nicht Leistungsranglisten).

### 3.2 Ablauf einer Synchronisation

```
Gerät                                   Server
  │  POST /sync/push                      │
  │  { since: lastPushRev,                │
  │    changes: [Datensätze mit rev > …] }│
  │ ─────────────────────────────────────▶│  prüft, führt mit denselben Regeln zusammen
  │                                       │
  │  GET /sync/pull?cursor=…              │
  │ ◀─────────────────────────────────────│  liefert Änderungen anderer Geräte + Teamstände
  │  merge.js wendet sie lokal an         │
  │  speichert neuen cursor in meta       │
```

- Synchronisation nur auf Wunsch oder beim Öffnen mit Netz; die App bleibt **offline-first** und voll nutzbar ohne Server.
- Konfliktregel wie beim Import: höheres `rev`, dann `updatedAt`, dann `deviceId`.
- Team-Challenges werden serverseitig summiert; der dateibasierte Ablauf bleibt als Rückfallweg erhalten.

### 3.3 Nötige Ergänzungen am Datenmodell (klein, nicht grundlegend)

- Store `syncState` (Cursor, letzter Push) in `meta`.
- Optionales Feld `syncedRev` je Datensatz oder ein Änderungsprotokoll-Store.
- Profil erhält `serverProfileId` (Zuordnung Pseudonym ↔ Server).

### 3.4 Voraussetzungen vor Einführung

- Datenschutz-Folgenabschätzung, Einwilligung der Erziehungsberechtigten bei Spielern unter 16 Jahren (Art. 8 DSGVO), Verzeichnis der Verarbeitungstätigkeiten, Lösch- und Auskunftskonzept.
- Betriebs- und Sicherungskonzept für den Server.
- Entscheidung des Vereins, wer Verantwortlicher im Sinne der DSGVO ist.
