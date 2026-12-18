# DATENMODELL – Mein Fußball · Juniorteam Sechta

Stand: Phase 0 · 17.12.2026 · Status: **Entwurf, wartet auf Freigabe**

Das Datenmodell unterscheidet drei Arten von Daten:

| Art | Wo | Wer ändert | Beispiel |
|---|---|---|---|
| **Inhalte** | `content/*.json`, mit der App ausgeliefert | Projektteam (neue App-Version) | Übungen, Challenges, Abzeichen |
| **Spielerdaten** | IndexedDB auf dem Gerät | Spieler durch Nutzung | Ergebnisse, Trainings, Abzeichen |
| **Austauschdateien** | JSON-Dateien | Export/Import | Sicherung, Teambeitrag, Teamstand |

---

## 1. Gemeinsame Regeln

### 1.1 Identifikatoren

- **Inhalte** haben sprechende, stabile IDs in Kleinbuchstaben mit Bindestrich, z. B. `jonglieren-bestleistung`, `ballkontrolle-sohle-01`. Eine ID wird **nie umbenannt und nie wiederverwendet**. Entfällt ein Inhalt, wird er auf `"status": "archiviert"` gesetzt, damit alte Ergebnisse lesbar bleiben.
- **Spielerdaten** haben UUIDs (v4, `crypto.randomUUID()`), die auf dem Gerät erzeugt werden. So sind sie weltweit eindeutig und können später ohne Umnummerierung auf einen Server übertragen werden.

### 1.2 Synchronisationsfelder (an jedem Spielerdatensatz)

| Feld | Typ | Bedeutung |
|---|---|---|
| `id` | UUID | Primärschlüssel |
| `profileId` | UUID | Zu welchem Spielerprofil der Datensatz gehört |
| `createdAt` | ISO-8601 UTC | Erstellzeit |
| `updatedAt` | ISO-8601 UTC | Letzte Änderung |
| `deviceId` | UUID | Gerät, auf dem zuletzt geändert wurde |
| `rev` | Ganzzahl | Änderungszähler des Datensatzes, +1 bei jeder Änderung |
| `deleted` | Boolean | Löschmarkierung („Tombstone“) statt physischem Löschen |

Diese Felder werden in V1 bereits gepflegt, aber nur für Import/Export genutzt. Sie sind die Grundlage für die spätere Synchronisation (siehe `SYNCHRONISATION.md`).

### 1.3 Zeit und Einheiten

- Zeitstempel immer UTC im ISO-Format (`2026-12-17T17:45:00.000Z`), Anzeige in lokaler Zeit.
- Ergebnis-Werte als Zahl plus Einheit aus der Challenge-Definition (`anzahl`, `sekunden`, `treffer`, `prozent`).

---

## 2. Inhaltsdaten (`content/`)

Jede Datei hat einen Kopf:

```json
{ "contentType": "exercises", "contentVersion": "2027.1", "items": [ … ] }
```

### 2.1 `modules.json` – Modul-Registry

```json
{
  "id": "challenges",
  "name": "Challenge-Arena",
  "path": "modules/challenges/",
  "icon": "trophy",           // Symbolname aus shared/js/dom.js (ICONS)
  "description": "Stell dich der Herausforderung",
  "status": "aktiv",          // aktiv | geplant
  "order": 1
}
```

### 2.2 `challenges.json` – individuelle Challenges

```json
{
  "id": "jonglieren-bestleistung",
  "type": "individuell",
  "category": "jonglieren",   // jonglieren | ballkontrolle | slalom | zielpassen | beidfuessigkeit | passgenauigkeit | koordination
  "name": "Jonglier-König",
  "shortText": "Wie oft schaffst du es ohne Bodenkontakt?",
  "instructions": ["Ball aus der Hand starten", "Nur Füße, Oberschenkel, Kopf", "Zählen bis der Ball den Boden berührt"],
  "materials": ["Ball"],
  "metric": { "unit": "anzahl", "better": "hoeher", "min": 0, "max": 10000 },
  "levels": [
    { "level": 1, "name": "Starter", "target": 10 },
    { "level": 2, "name": "Fortgeschritten", "target": 30 },
    { "level": 3, "name": "Profi", "target": 100 }
  ],
  "variants": ["links", "rechts", "beide"],   // optional, z. B. für Beidfüßigkeit
  "media": { "type": "svg", "src": "assets/media/challenges/jonglieren.svg", "alt": "…" },
  "featuredFrom": "2027-01-01", "featuredTo": "2027-01-31",   // optional: „Aktuelle Challenge“ im Portal
  "status": "aktiv"
}
```

Ergänzt in Phase 2: `metric.label` (Beschriftung der Eingabe, z. B. „Treffer von 10“) und `metric.step` (0,1 für Sekunden), `safety` (Sicherheitshinweise). Bei Mannschafts-Challenges zusätzlich `contribution.label` und `instructions` (Text).

`metric.better` erlaubt auch zeitbasierte Challenges (Slalom: `niedriger` ist besser). `min`/`max` dienen der Eingabeprüfung.

### 2.3 `team-challenges.json` – Mannschafts-Challenges

```json
{
  "id": "team-1000-ballkontakte-2027-01",
  "type": "team",
  "name": "1.000 Ballkontakte",
  "shortText": "Gemeinsam schaffen wir 1.000!",
  "contribution": { "unit": "anzahl", "min": 1, "max": 2000, "source": "manuell" },
  // source: manuell | trainingseinheiten (zählt abgeschlossene Trainings automatisch)
  "goal": 1000,
  "milestones": [250, 500, 750, 1000],
  "period": { "from": "2027-01-01", "to": "2027-01-31" },
  "badgeId": "team-1000-ballkontakte",
  "status": "aktiv"
}
```

Eine Fairplay-Challenge wird als `source: "manuell"` mit Einheit `anzahl` (z. B. „faire Aktionen“) abgebildet.

### 2.4 `badges.json` – Abzeichen

```json
{
  "id": "jonglieren-30",
  "name": "Jonglier-Profi",
  "description": "30-mal am Stück jongliert",
  "icon": "assets/icons/badges/jonglieren-30.svg",
  "rule": { "type": "rekord", "challengeId": "jonglieren-bestleistung", "atLeast": 30 }
}
```

Regeltypen (erweiterbar, ausgewertet in `shared/js/progress/badges.js`):

| `rule.type` | Parameter | Beispiel |
|---|---|---|
| `rekord` | `challengeId`, `atLeast` / `atMost` | 30× jongliert |
| `level` | `challengeId`, `level` | Stufe 2 erreicht |
| `anzahl-ergebnisse` | `challengeId?`, `count` | 10 Challenges eingetragen |
| `anzahl-trainings` | `area?`, `count` | 5 Fitness-Einheiten |
| `trainingsminuten` | `minutes` | 100 Minuten trainiert |
| `wochen-serie` | `weeks` | 4 Wochen in Folge mind. 1 Training |
| `team-ziel` | `teamChallengeId` | Mannschaftsziel erreicht |

| `alle-challenges` | – | jede aktive Challenge mindestens einmal gemacht *(ergänzt in Phase 2)* |
| `anzahl-level` | `level`, `count` | bei 3 Challenges Profi-Stufe *(ergänzt in Phase 2)* |

Ergänzt in Phase 2: Jedes Abzeichen hat ein Feld `symbol` (Emoji). Bei `level` zählt bei Challenges mit Varianten der schwächere Wert (`allVariants`, Standard).

Bewusst **keine** Regel, die Spieler untereinander vergleicht.

### 2.5 `exercises.json` – Übungsbibliothek

Alle Felder aus A 4.3 „Anforderungen je Übung“:

```json
{
  "id": "ballkontrolle-sohle-01",
  "area": "technik",              // technik | fitness
  "category": "ballkontrolle",    // technik: ballkontrolle, jonglieren, dribbling, richtungswechsel, passspiel, zielpassen, schusstechnik, beidfuessigkeit, koordination-ball
                                  // fitness: koordination, stabilitaet, koerperkontrolle, beweglichkeit, mobilisation, aufwaermen, regeneration
  "name": "Sohlenrollen",
  "description": "Ball mit der Sohle vor und zurück rollen.",
  "goal": "Ballgefühl und Kontrolle mit der Sohle",
  "materials": ["Ball"],
  "durationSeconds": 60,
  "repetitions": null,            // alternativ zu Dauer, z. B. "2 × 10 je Seite"
  "difficulty": 1,                // 1 leicht · 2 mittel · 3 schwer
  "steps": ["Ball vor dich legen", "Rechte Sohle auf den Ball", "…"],
  "hints": ["Oberkörper aufrecht", "Blick zwischendurch hochnehmen"],
  "safety": ["Auf rutschfestem Untergrund üben"],
  "media": { "type": "svg", "src": "assets/media/exercises/sohlenrollen.svg", "alt": "…" },
  "status": "aktiv"
}
```

### 2.6 `training-plans.json` – Trainingseinheiten

```json
{
  "id": "technik-ballkontrolle-10",
  "area": "technik",
  "category": "ballkontrolle",
  "durationMinutes": 10,          // 5 | 10 | 20
  "name": "Ballkontrolle kompakt",
  "difficulty": 1,
  "blocks": [
    { "exerciseId": "aufwaermen-dynamisch-01", "durationSeconds": 120 },
    { "exerciseId": "ballkontrolle-sohle-01",  "durationSeconds": 90 },
    { "exerciseId": "ballkontrolle-innen-aussen-01", "durationSeconds": 90 }
  ]
}
```

Jede Einheit mit Ball beginnt mit einem Aufwärmblock. Das Werkzeug `tools/check-content.mjs` prüft: alle Verweise existieren, Summe der Blockdauern passt zur Einheitsdauer (± 1 Minute), Pflichtfelder vorhanden, Mediendateien vorhanden.

**Umsetzung Phase 3:** 49 Übungen (Technik 28, Fitness 21) und 18 Einheiten (Technik 10, Fitness 8). Einheiten haben zusätzlich `description`; `category` ist bei Einheiten ein Schwerpunkt-Hinweis. Die Piktogramme sind je **Kategorie** eine SVG-Datei (`assets/media/exercises/<kategorie>.svg`, 16 Dateien, je < 2 KB), nicht je Übung. Die Inhaltsprüfung prüft zusätzlich: Mediengröße ≤ 100 KB, Alternativtext vorhanden, Technik-Einheiten beginnen mit einer Übung `aufwaermen-…`.

---

### 2.7 `season.json` und `cosmetics.json` – Saison-Pass (Phase 7)

`season.json`: `rules` (`pointsPerLevel` 250, `weekBonus` 50, `maxTrainingsPerDay` 2), `items` = Saisons (`id`, `name`, `from`, `to`, `levels`, `rewards: [{level, reward}]` mit Optik-ID oder `badge:<id>`, `weeks: {"<Montag JJJJ-MM-TT>": [3 Aufgaben]}`), `templates` = Vorlagen für Wochen ohne Vorgabe. Aufgabe: `{ id, type, difficulty (leicht|mittel|schwer), points (100|150|200), text, count?, area?, duration?, minutes?, challengeId? }`; Typen: `trainings`, `training-bereich`, `training-dauer`, `training-minuten`, `challenge`, `challenge-beliebig`, `team-beitrag`, `rekord`.

`cosmetics.json`: `{ id, kind (rahmen|hintergrund|titel|symbol), name, value? (Emoji bei Symbolen), default? }`. Die Optik je ID steht als CSS-Klasse `pc-<id>` in `components.css`.

Neue Abzeichen-Regel `saison-stufe` `{ seasonId, level }`. Profil (3.3) hat zusätzlich die optionalen Felder `title`, `frame`, `background`, `position` (tor|abwehr|mittelfeld|sturm). Saisonpunkte, Stufen und Kartenwerte werden berechnet, nicht gespeichert.

---

## 3. Spielerdaten (IndexedDB)

Datenbank: **`juniorteam`**, Schema-Version **1**. Definition zentral in `shared/js/storage/schema.js`; alle Module öffnen dieselbe Datenbank mit derselben Version.

### 3.1 Übersicht der Speicherbereiche (Object Stores)

| Store | Schlüssel | Indizes | Geschrieben von | Inhalt |
|---|---|---|---|---|
| `meta` | `key` | – | shared | Geräte-ID, Schema-Version, letzte Sicherung, Sammelmodus |
| `profiles` | `id` | – | shared („Ich“) | Spielerprofil |
| `challengeResults` | `id` | `profileId+challengeId`, `performedAt` | Arena | Ergebnisse individueller Challenges |
| `teamContributions` | `id` | `teamChallengeId`, `profileId` | Arena | Eigene Beiträge zu Team-Challenges |
| `teamStatus` | `teamChallengeId` | – | Arena (Import) | Zuletzt bekannter Teamstand |
| `collectedContributions` | `id` | `teamChallengeId` | Arena (Sammelmodus) | Eingesammelte Beiträge anderer |
| `trainingSessions` | `id` | `profileId+startedAt`, `status` | Training | Trainingseinheiten inkl. abgehakter Übungen |
| `earnedBadges` | `id` | `profileId+badgeId` (eindeutig) | shared (progress) | Erreichte Abzeichen |
| `settings` | `key` | – | shared | Einstellungen (z. B. Ton, Sicherungserinnerung) |

Persönliche Rekorde werden **nicht separat gespeichert**, sondern aus `challengeResults` berechnet (Index `profileId+challengeId`). So können Rekord und Historie nie widersprüchlich werden; ein Import neuer Ergebnisse aktualisiert den Rekord automatisch.

### 3.2 `meta`

```json
{ "key": "device", "deviceId": "8f1c…", "createdAt": "…", "schemaVersion": 1, "appVersion": "1.0.0" }
{ "key": "backup", "lastExportAt": "…" }
{ "key": "collector", "enabled": false }
{ "key": "teamSent-team-1000-ballkontakte", "sent": { "<beitrags-id>": "<Zeitpunkt des ersten Sendens>" } }   // ergänzt in Phase 2
{ "key": "installHint", "dismissed": true, "at": "…" }   // ergänzt in Phase 4: Installationshinweis auf der Startseite ausgeblendet
```

„Alle Daten löschen“ (Phase 4, Ich-Bereich) leert alle Speicherbereiche in **einer** Transaktion; in `meta` bleibt nur `device` (Geräte-ID) erhalten. Vorher wird eine Sicherung als Datei heruntergeladen; schlägt das fehl, wird nichts gelöscht. Die Offline-Dateien der App (Cache) bleiben erhalten.

### 3.3 `profiles`

```json
{
  "id": "c2a7…", "nickname": "Kicker7", "avatar": "ball-blau",
  "teamCode": null,            // vorbereitet für spätere Mannschaftszuordnung
  "createdAt": "…", "updatedAt": "…", "deviceId": "…", "rev": 1, "deleted": false
}
```

Kein Klarname, kein Geburtsdatum, keine Kontaktdaten. `nickname` ist optional (Standard „Spieler“).

### 3.4 `challengeResults`

```json
{
  "id": "…", "profileId": "…",
  "challengeId": "jonglieren-bestleistung", "contentVersion": "2027.1",
  "value": 34, "unit": "anzahl", "variant": "rechts", "level": 2,
  "note": "",                  // optional, max. 200 Zeichen
  "performedAt": "2027-01-05T15:30:00.000Z",
  "createdAt": "…", "updatedAt": "…", "deviceId": "…", "rev": 1, "deleted": false
}
```

Ergebnisse werden praktisch nur angelegt; Korrektur und Löschen sind möglich (Löschmarkierung).

### 3.5 `teamContributions`, `teamStatus`, `collectedContributions`

```json
// teamContributions (eigener Beitrag)
{ "id": "…", "profileId": "…", "teamChallengeId": "team-1000-ballkontakte-2027-01",
  "amount": 120, "performedAt": "…", "sentAt": null,
  "createdAt": "…", "updatedAt": "…", "deviceId": "…", "rev": 1, "deleted": false }

// teamStatus (vom Teamstand importiert)
{ "teamChallengeId": "team-1000-ballkontakte-2027-01", "total": 640, "participants": 9,
  "reachedMilestones": [250, 500], "statusAt": "…", "importedAt": "…" }

// collectedContributions (nur im Sammelmodus)
{ "id": "<id des Beitrags>", "teamChallengeId": "…", "profileId": "…", "nickname": "Kicker7",
  "amount": 120, "rev": 1, "deleted": false, "importedAt": "…" }
```

Die Anzeige „Teamfortschritt“ auf dem Spielergerät ist: letzter importierter `total` plus eigene Beiträge, die seitdem noch nicht gesendet wurden (`sentAt` leer oder nach `statusAt`). Umsetzung (Phase 2): `sentAt` steht nicht im Beitrag selbst, sondern im Meta-Eintrag `teamSent-<id>` (Zeitpunkt des ersten Sendens je Beitrag); dadurch bleibt `rev` beim Senden unverändert. So sieht der Spieler seinen Beitrag sofort wirken, ohne doppelt zu zählen.

### 3.6 `trainingSessions`

```json
{
  "id": "…", "profileId": "…",
  "planId": "technik-ballkontrolle-10", "area": "technik", "durationMinutes": 10,
  "contentVersion": "2027.1",
  "status": "laufend",                 // laufend | abgeschlossen | abgebrochen
  "abortReason": null,                 // null | "beschwerden" | "keine-zeit" | "sonstiges"
  "blocks": [
    { "exerciseId": "aufwaermen-dynamisch-01", "done": true,  "doneAt": "…" },
    { "exerciseId": "ballkontrolle-sohle-01",  "done": false, "doneAt": null }
  ],
  "startedAt": "…", "finishedAt": null, "feeling": null,   // optional 1–3 (Smiley)
  "createdAt": "…", "updatedAt": "…", "deviceId": "…", "rev": 3, "deleted": false
}
```

Ergänzt in Phase 3: Jeder Block speichert zusätzlich `durationSeconds` (Dauer laut Einheit zum Startzeitpunkt), der Datensatz `currentIndex` (zuletzt angezeigte Übung, für das Fortsetzen). Höchstens ein Training je Profil ist `laufend`; wird ein neues gestartet, wird das alte mit `abortReason: "sonstiges"` beendet. Abschließen ist möglich, wenn alle Übungen erledigt sind oder vorher, sobald mindestens die Hälfte (aufgerundet) erledigt ist. Nur `abgeschlossen` zählt für Statistiken, Abzeichen und die Mannschafts-Challenge „Trainings“. `feeling`: 3 = super, 2 = okay, 1 = anstrengend.

Der Datensatz wird beim Start angelegt und bei jedem Abhaken aktualisiert. Bei Abbruch wegen Beschwerden zeigt die App einen Hinweis, das Training zu beenden und sich bei anhaltenden Schmerzen an Eltern oder Trainer zu wenden.

### 3.7 `earnedBadges`

```json
{ "id": "…", "profileId": "…", "badgeId": "jonglieren-30",
  "earnedAt": "…", "sourceType": "challengeResult", "sourceId": "<result id>",
  "createdAt": "…", "updatedAt": "…", "deviceId": "…", "rev": 1, "deleted": false }
```

Ein Abzeichen wird je Profil nur einmal vergeben (eindeutiger Index). Wird das auslösende Ergebnis gelöscht, bleibt das Abzeichen erhalten (keine Enttäuschung durch Wegnehmen).

### 3.8 Schema-Migrationen

- `schema.js` enthält die aktuelle Version und alle Stores/Indizes.
- `migrations.js` enthält je Versionssprung eine Funktion (`1 → 2`, `2 → 3` …), ausgeführt in `onupgradeneeded`.
- Vor jeder Migration mit Datenumbau wird automatisch eine Sicherung als Datensatz in `meta` abgelegt (Export-JSON), die im „Ich“-Bereich heruntergeladen werden kann.
- Ist eine andere Seite der App mit alter Version offen, schließt sie die Datenbank (`onversionchange`) und bittet um Neuladen.

---

## 4. Austauschformate (JSON)

Alle Dateien haben dieselbe Hülle:

```json
{
  "format": "juniorteam-sechta",
  "kind": "sicherung",            // sicherung | team-beitrag | team-stand
  "formatVersion": 1,
  "schemaVersion": 1,
  "appVersion": "1.0.0",
  "exportedAt": "2027-01-05T16:00:00.000Z",
  "deviceId": "…",
  "checksum": "sha256:…",         // über den Inhalt von "data"
  "data": { … }
}
```

| `kind` | `data` enthält | Zweck |
|---|---|---|
| `sicherung` | `profiles`, `challengeResults`, `teamContributions`, `teamStatus`, `trainingSessions`, `earnedBadges`, `settings` (bei Sammelstelle zusätzlich `collectedContributions`) | Vollständige Sicherung / Gerätewechsel (A 4.4) |
| `team-beitrag` | `teamChallengeId`, `profileId`, `nickname`, `contributions: [{id, amount, performedAt, rev, deleted}]` | Spieler → Sammelstelle |
| `team-stand` | `teamChallengeId`, `total`, `participants`, `reachedMilestones`, `statusAt` | Sammelstelle → Spieler, **ohne Einzelwerte** |

Dateinamen: `juniorteam-sicherung-2027-01-05.json`, `juniorteam-beitrag-<challenge>-<datum>.json`, `juniorteam-teamstand-<challenge>-<datum>.json`.

---

## 5. Import: Validierung und Schutz

**Prüfung in dieser Reihenfolge** (`shared/js/exchange/validate.js`), jede mit verständlicher Meldung:

1. Datei ist JSON und kleiner als 5 MB → sonst „Das ist keine Juniorteam-Datei.“
2. `format` stimmt, `kind` bekannt.
3. `formatVersion` / `schemaVersion` nicht neuer als die App → sonst „Diese Datei stammt aus einer neueren App-Version. Bitte zuerst aktualisieren.“ Ältere Versionen werden migriert.
4. Prüfsumme stimmt → sonst „Die Datei ist beschädigt.“
5. Jeder Datensatz: Pflichtfelder, Typen, UUID-Format, Wertebereiche (`metric.min/max`), Zeitstempel plausibel (nicht mehr als 1 Tag in der Zukunft). Unbekannte Inhalts-IDs werden übernommen, aber als „unbekannte Challenge“ angezeigt.
6. Ungültige Einzeldatensätze werden übersprungen und gezählt; ist mehr als die Hälfte ungültig, wird der Import abgebrochen.

**Vorschau vor dem Übernehmen:** „Gefunden: 42 Ergebnisse, 12 Trainings, 5 Abzeichen. 3 davon sind schon vorhanden.“

**Zusammenführen (Standard):**

- Datensatz-ID neu → übernehmen.
- ID vorhanden → höheres `rev` gewinnt; bei Gleichstand späteres `updatedAt`; bei Gleichstand höhere `deviceId` (deterministisch).
- Löschmarkierungen werden wie normale Änderungen behandelt.
- Es wird nie etwas still gelöscht.

**Ersetzen (nur Sicherung):** nur nach ausdrücklicher Bestätigung („Alle Daten auf diesem Gerät werden durch die Sicherung ersetzt“). Vorher wird automatisch eine Sicherung des aktuellen Stands heruntergeladen bzw. in `meta` abgelegt.

**Profilzuordnung:** Enthält eine Sicherung ein anderes Profil als das Gerät, fragt die App: „Sicherung von *Kicker7* übernehmen und als dein Profil verwenden?“ In V1 (ein Profil je Gerät) wird das importierte Profil zum aktiven Profil, die bestehenden Daten werden ihm zugeordnet.

Der gesamte Import läuft in **einer IndexedDB-Transaktion**: entweder alles oder nichts.
