# Juniorteam Sechta -- Jugendfußball-Spielerportal

## Lastenheft und Claude-Entwicklungsauftrag

**Projekt:** Mein Fußball -- Spielerportal\
**Version:** 1.0\
**Zielgruppe:** Jugendfußballspieler von 11 bis 15 Jahren\
**Marke:** Juniorteam Sechta\
**Plattform:** Smartphoneoptimierte, offlinefähige Web-App (PWA)\
**Datenspeicherung:** Lokal in Version 1; Synchronisation zu einem
späteren Zeitpunkt

------------------------------------------------------------------------

# Teil A -- Lastenheft

## 1. Projektziel

Entwicklung einer modernen, smartphoneoptimierten und möglichst
offlinefähigen Web-Anwendung für Jugendfußballspieler.

Das Portal soll den Spielern ermöglichen, sich selbstständig und
spielerisch mit Fußball zu beschäftigen, ihre Fähigkeiten zu verbessern,
eigene Herausforderungen zu meistern und gemeinsam mit der Mannschaft
Ziele zu erreichen.

Das Angebot ist eine Ergänzung zum regulären Mannschaftstraining und
keine zusätzliche Verpflichtung.

### Grundprinzipien

-   Spaß und Motivation stehen im Vordergrund.
-   Individuelle Entwicklung statt Leistungsvergleich.
-   Gemeinsame Mannschaftserlebnisse fördern.
-   Einfache und intuitive Bedienung.
-   Offline-Nutzung möglichst umfassend ermöglichen.
-   Möglichst wenige persönliche Daten erheben.
-   Spätere Erweiterbarkeit sicherstellen.

## 2. Zielgruppe und Erscheinungsbild

### Zielgruppe

-   Jugendspieler zwischen 11 und 15 Jahren.
-   Unterschiedliche fußballerische Leistungsstände.
-   Unterschiedliche technische und sportliche Voraussetzungen.

### Corporate Identity

-   Marke: Juniorteam Sechta.
-   Einheitliches Erscheinungsbild aller Anwendungen.
-   Modernes, sportliches und jugendgerechtes Design.
-   Nicht kindlich-verspielt.
-   Gute Lesbarkeit und große Bedienelemente.
-   Hochformatige Smartphone-Nutzung als primärer Anwendungsfall.

Logos und offizielle Vereinsfarben werden verwendet, sofern sie
bereitgestellt werden. Vereinslogos oder Farben dürfen nicht
eigenständig erfunden werden.

## 3. Produktarchitektur

Das Produkt besteht aus:

1.  Zentralem Spielerportal.
2.  Eigenständiger Challenge-Arena.
3.  Eigenständigem Trainingscoach.

Die Einzelanwendungen müssen unabhängig funktionieren und später über
das Spielerportal erreichbar sein.

Jedes Modul soll als eigenständig lauffähige Web-App realisiert werden.
Die Module verwenden gemeinsame Design- und Datenstandards, damit eine
spätere Integration ohne grundlegende Neuentwicklung möglich ist.

## 4. Funktionale Anforderungen

### 4.1 Spielerportal

Das Spielerportal ist die zentrale Startseite.

**Pflichtfunktionen:**

-   Begrüßungsbereich.
-   Navigation zu Challenge-Arena und Trainingscoach.
-   Anzeige einer aktuellen Challenge.
-   Anzeige persönlicher Fortschritte.
-   Übersicht erreichter Erfolge.
-   Verlinkung zu den weiteren Modulen.
-   Anzeige des Offline-Status.

Die Startseite muss übersichtlich sein. Die wichtigsten Funktionen
sollen ohne langes Scrollen erreichbar sein.

### 4.2 Challenge-Arena

Die Challenge-Arena ist ein zentrales Motivationsinstrument. Sie umfasst
individuelle und mannschaftsbezogene Challenges.

#### A. Individuelle Challenges

Beispiele:

-   Jonglieren: persönliche Bestleistung.
-   Ballkontakte in einer Minute.
-   Slalom mit dem Ball.
-   Zielpassen.
-   Beidfüßigkeit.
-   Passgenauigkeit.
-   Koordinationsaufgaben.

**Anforderungen:**

-   Challenge auswählen.
-   Aufgabenbeschreibung anzeigen.
-   Durchführung dokumentieren.
-   Ergebnis eintragen.
-   Eigenen Rekord speichern.
-   Frühere Ergebnisse einsehen.
-   Persönliche Fortschritte nachvollziehen.

#### B. Mannschafts-Challenges

Beispiele:

-   Gemeinsam 1.000 Ballkontakte erreichen.
-   Eine bestimmte Anzahl an Trainingseinheiten absolvieren.
-   Gemeinsame Jonglier-Challenge.
-   Fairplay-Challenge.
-   Mannschaftsweite Koordinationsaufgaben.

**Anforderungen:**

-   Gemeinsames Ziel anzeigen.
-   Fortschritt visualisieren.
-   Persönliche Beiträge erfassen.
-   Gesamtfortschritt anzeigen.
-   Erreichte Mannschaftsziele dokumentieren.

Da Version 1 keine zentrale Synchronisation enthält, können
Mannschafts-Challenges zunächst lokal erfasst und über einen einfachen
Import-/Exportprozess zusammengeführt werden. Die konkrete Bedienung
dieses Prozesses ist in der Architekturphase festzulegen.

#### Motivationssystem

-   Abzeichen für erreichte Meilensteine.
-   Persönliche Rekorde.
-   Fortschrittsanzeigen.
-   Unterschiedliche Schwierigkeitsstufen.
-   Gemeinsame Team-Erfolge.

Es gibt keine öffentlichen Ranglisten, die einzelne Spieler nach
Leistungsfähigkeit bewerten.

### 4.3 Trainingscoach

Der Trainingscoach bietet selbstständige Trainingseinheiten außerhalb
des Mannschaftstrainings.

#### A. Fußballtechnik

-   Ballkontrolle.
-   Jonglieren.
-   Dribbling.
-   Richtungswechsel.
-   Passspiel.
-   Zielpassen.
-   Schusstechnik.
-   Beidfüßigkeit.
-   Koordination mit Ball.

#### B. Fitness und Beweglichkeit

-   Allgemeine Koordination.
-   Stabilität.
-   Körperkontrolle.
-   Beweglichkeit.
-   Mobilisation.
-   Dynamisches Aufwärmen.
-   Regeneration und Dehnen.

#### Trainingsdauer

Spieler können kurze Trainingseinheiten auswählen:

-   5 Minuten.
-   10 Minuten.
-   20 Minuten.

#### Anforderungen je Übung

Jede Übung enthält:

-   Name.
-   Beschreibung.
-   Trainingsziel.
-   Benötigte Materialien.
-   Dauer.
-   Schwierigkeitsgrad.
-   Durchführung.
-   Hinweise zur korrekten Ausführung.
-   Bild oder Animation, sofern verfügbar.

#### Trainingsablauf

1.  Trainingsbereich auswählen.
2.  Trainingseinheit auswählen.
3.  Übungen durchführen.
4.  Übungen als erledigt markieren.
5.  Training abschließen.
6.  Fortschritt lokal speichern.

Die Trainingsinhalte müssen ohne Internetverbindung abrufbar sein.
Übungen mit unnötig hohem Verletzungsrisiko sind auszuschließen. Bei
Schmerzen oder Beschwerden soll das Training beendet werden.

### 4.4 Persönlicher Fortschritt

Die Anwendung speichert lokal:

-   Absolvierte Challenges.
-   Eigene Rekorde.
-   Erreichte Abzeichen.
-   Absolvierte Trainingseinheiten.
-   Persönliche Trainingshistorie.

Spieler können ihren Fortschritt jederzeit einsehen. Die Daten müssen
exportiert und später wieder importiert werden können.

### 4.5 Zukünftige Module -- nicht Bestandteil von Version 1

Folgende Funktionen sind für spätere Versionen vorgesehen:

-   Persönlicher Spielerpass.
-   Taktiktrainer.
-   Fußball-Quiz.
-   Erweiterte Mobility-Bibliothek.
-   Matchday.
-   Trainerbereich.
-   Zentrale Mannschaftsverwaltung.
-   Spielerprofile mit Synchronisation.
-   Gemeinsame Online-Datenbank.

Die Architektur muss eine spätere Integration ermöglichen.

## 5. Bedienbarkeit und Design

**Verbindliche Anforderungen:**

-   Mobile-first.
-   Responsive Darstellung.
-   Optimierung für Android und iOS.
-   Touchbedienung.
-   Große Schaltflächen.
-   Wenig Text auf den Startseiten.
-   Verständliche Sprache.
-   Einheitliche Navigation.
-   Einheitliche Gestaltung aller Module.
-   Keine unnötigen Pop-ups.
-   Keine Werbung.
-   Keine externen Anmeldedienste.

Die Anwendung soll sich auf dem Smartphone wie eine normale App
verwenden lassen.

## 6. Technische Anforderungen

### Technologie

Bevorzugte technische Grundlage:

-   HTML5.
-   CSS3.
-   JavaScript.
-   Progressive Web App (PWA).
-   Service Worker.
-   IndexedDB für strukturierte lokale Daten.
-   JSON für Datenaustausch.

Eine externe Datenbank ist in Version 1 nicht erforderlich.

### Offline-Funktionalität

Nach erstmaligem Laden und erfolgreicher Bereitstellung müssen folgende
Funktionen offline verfügbar sein:

-   Spielerportal.
-   Challenge-Arena.
-   Trainingscoach.
-   Übungsbeschreibungen.
-   Bilder und lokal bereitgestellte Medien.
-   Persönliche Fortschritte.
-   Trainingshistorie.

Die Anwendung muss auch nach Schließen und erneutem Öffnen ohne
Internetverbindung funktionieren.

### Datenspeicherung

**Version 1:**

-   Lokale Speicherung auf dem jeweiligen Gerät.
-   Keine verpflichtende Registrierung.
-   Kein Benutzerkonto.
-   JSON-Export.
-   JSON-Import.
-   Keine Übertragung personenbezogener Daten an externe Dienste.

**Spätere Version:**

-   Optionale zentrale Synchronisation.
-   Spielerprofile.
-   Geregelte Zugriffsrechte.
-   Datenschutzkonforme Datenhaltung.

Die Datenstruktur ist bereits in Version 1 so vorzubereiten, dass eine
spätere Synchronisation ohne grundlegende Änderung des Datenmodells
möglich ist.

## 7. Datenschutz und Jugendschutz

-   Möglichst anonyme Nutzung.
-   Keine verpflichtende Eingabe des echten Namens.
-   Keine Standortdaten.
-   Keine unnötige Erhebung personenbezogener Daten.
-   Keine öffentlichen individuellen Leistungsvergleiche.
-   Keine Veröffentlichung von Spielerfotos.
-   Keine Werbung oder Tracking.
-   Keine unnötigen externen Schnittstellen.

Eine spätere zentrale Speicherung muss vor Einführung gesondert
datenschutzrechtlich geprüft werden.

## 8. Qualitätsanforderungen

Die Anwendung muss:

-   Schnell laden.
-   Stabil funktionieren.
-   Einfach zu bedienen sein.
-   Ohne Internet nutzbar sein.
-   Auch auf älteren Smartphones funktionieren.
-   Daten zuverlässig speichern.
-   Fehlerhafte Eingaben abfangen.
-   Bei Datenimporten ungültige Dateien erkennen.
-   Verständliche Rückmeldungen bei Fehlern geben.

Es darf keine unbeabsichtigte Löschung persönlicher Fortschritte durch
Navigation oder Aktualisierung geben.

## 9. Abnahmekriterien

Version 1 gilt als abnahmefähig, wenn:

1.  Das Spielerportal auf Android und iOS funktioniert.
2.  Die Challenge-Arena vollständig nutzbar ist.
3.  Individuelle und gemeinsame Challenges vorhanden sind.
4.  Der Trainingscoach Technik- und Fitnessinhalte enthält.
5.  Trainingsabläufe abgeschlossen werden können.
6.  Persönliche Fortschritte dauerhaft lokal gespeichert werden.
7.  Die Anwendung nach einmaliger Bereitstellung offline funktioniert.
8.  JSON-Export und -Import funktionieren.
9.  Die Anwendungen ein einheitliches Erscheinungsbild besitzen.
10. Keine Registrierung erforderlich ist.
11. Alle wesentlichen Funktionen auf einem Smartphone getestet wurden.
12. Die Projektdokumentation vollständig und aktuell ist.

## 10. Projektumfang Version 1

### Verbindlich enthalten

-   Spielerportal.
-   Challenge-Arena.
-   Trainingscoach.
-   Lokale Datenspeicherung.
-   Offline-Funktion.
-   Export und Import.
-   Einheitliches Juniorteam-Design.

### Nicht enthalten

-   Zentrale Benutzerverwaltung.
-   Online-Synchronisation.
-   Trainer-Dashboard.
-   Öffentliche Ranglisten.
-   Live-Kommunikation.
-   Externe Nutzerkonten.

------------------------------------------------------------------------

# Teil B -- Claude-Entwicklungsauftrag

## 1. Deine Rolle

Du bist mein verantwortlicher Softwarearchitekt, UX/UI-Designer und
Entwickler.

Du entwickelst das Projekt „Mein Fußball -- Juniorteam Sechta".

Du arbeitest strukturiert, kostenbewusst, wartbar und mit Fokus auf eine
sehr gute Smartphone-Bedienbarkeit.

Das Lastenheft in Teil A ist die verbindliche fachliche Grundlage.
Anforderungen dürfen nicht eigenständig gestrichen oder wesentlich
verändert werden.

Bei Unklarheiten dokumentierst du diese und fragst nach, wenn eine
Entscheidung Architektur oder Umsetzung wesentlich beeinflusst.

## 2. Projektziel

Entwickle ein modulares, offlinefähiges Jugendfußball-Spielerportal mit:

1.  Zentralem Spielerportal.
2.  Challenge-Arena.
3.  Trainingscoach.

**Zielgruppe:** 11--15 Jahre.\
**Marke:** Juniorteam Sechta.

Schwerpunkte:

-   Fußballerische Entwicklung.
-   Motivation.
-   Individuelle Herausforderungen.
-   Mannschaftsgemeinschaft.
-   Fitness und Beweglichkeit.

## 3. Technische Vorgaben

Bevorzugte Technologien:

-   HTML5.
-   CSS3.
-   JavaScript.
-   PWA.
-   Service Worker.
-   IndexedDB.
-   JSON.

Verwende möglichst wenige externe Abhängigkeiten. Die Anwendungen müssen
ohne kostenpflichtige Dienste funktionieren.

Die Datenhaltung muss zunächst vollständig lokal erfolgen. Plane die
Datenstrukturen bereits für eine spätere Synchronisation.

Die Anwendung muss auf Smartphones komfortabel nutzbar sein.

## 4. Architektur

Entwickle eine modulare Architektur.

-   Das Spielerportal darf nicht untrennbar mit den einzelnen
    Anwendungen verbunden sein.
-   Jedes Modul muss eigenständig funktionieren.
-   Verwende gemeinsame Komponenten für Navigation, Farben und Design,
    Schaltflächen, Karten, Fortschrittsanzeigen, Datenhaltung sowie
    Export und Import.
-   Vermeide unnötige Code-Duplikate.
-   Lege die Architektur so aus, dass weitere Module später ergänzt
    werden können.

## 5. Verbindlicher Funktionsumfang

### Modul A -- Spielerportal

-   Startseite.
-   Übersicht der Module.
-   Aktuelle Challenges.
-   Persönliche Fortschritte.
-   Erfolgsübersicht.
-   Offline-Status.

### Modul B -- Challenge-Arena

**Individuelle Challenges:**

-   Jonglieren.
-   Ballkontrolle.
-   Slalom.
-   Zielpassen.
-   Beidfüßigkeit.
-   Koordination.

**Mannschafts-Challenges:**

-   Gemeinsame Ziele.
-   Mannschaftsfortschritt.
-   Persönliche Beiträge.
-   Gemeinsame Erfolge.

**Motivationssystem:**

-   Abzeichen.
-   Persönliche Rekorde.
-   Fortschrittsanzeigen.
-   Schwierigkeitsstufen.

Keine öffentlichen individuellen Leistungsrankings.

### Modul C -- Trainingscoach

**Technik:**

-   Ballkontrolle.
-   Dribbling.
-   Passspiel.
-   Schusstechnik.
-   Jonglieren.
-   Koordination.

**Fitness:**

-   Beweglichkeit.
-   Stabilität.
-   Mobilisation.
-   Körperkontrolle.
-   Aufwärmen.
-   Regeneration.

**Trainingsdauer:**

-   5 Minuten.
-   10 Minuten.
-   20 Minuten.

Jede Übung erhält eine strukturierte Beschreibung und geeignete Medien.
Alle Trainingsinhalte müssen offline verfügbar sein.

## 6. Designanforderungen

Entwickle ein modernes und sportliches Erscheinungsbild:

-   Juniorteam-Sechta-Branding.
-   Smartphone-first.
-   Responsive.
-   Gute Lesbarkeit.
-   Große Touchflächen.
-   Intuitive Navigation.
-   Einheitliches Design über alle Module.
-   Keine unnötigen Animationen.
-   Keine Werbung.

Verwende zunächst Platzhalter für noch nicht bereitgestellte Logos.
Erfinde keine offiziellen Vereinsfarben oder Vereinslogos.

## 7. Offline- und Datenspeicherung

Die App muss nach dem ersten erfolgreichen Laden offline funktionieren.

Verwende IndexedDB für strukturierte Daten.

Implementiere:

-   Automatische lokale Speicherung.
-   JSON-Export.
-   JSON-Import.
-   Validierung importierter Daten.
-   Fehlerbehandlung.
-   Schutz vor versehentlichem Überschreiben.

Keine Registrierung und kein Benutzerkonto in Version 1.

## 8. Verbindlicher Entwicklungsprozess

Arbeite in folgenden Phasen:

### Phase 0 -- Analyse und Architektur

-   Lastenheft vollständig analysieren.
-   Anforderungen strukturieren.
-   Architektur entwerfen.
-   Datenmodell definieren.
-   Verzeichnisstruktur festlegen.
-   Technische Risiken benennen.
-   Umsetzungsvorschlag erstellen.

Noch keine umfangreiche Implementierung beginnen, bevor die Architektur
nachvollziehbar dokumentiert ist.

### Phase 1 -- Technisches Grundgerüst

-   Projektstruktur erstellen.
-   Designsystem aufbauen.
-   Navigation implementieren.
-   PWA-Grundlagen einrichten.
-   Service Worker implementieren.
-   IndexedDB integrieren.
-   JSON-Export und -Import vorbereiten.

### Phase 2 -- Challenge-Arena

-   Individuelle Challenges.
-   Mannschafts-Challenges.
-   Ergebnisverwaltung.
-   Fortschrittsanzeigen.
-   Abzeichen.
-   Lokale Datenspeicherung.

### Phase 3 -- Trainingscoach

-   Übungsbibliothek.
-   Kategorien.
-   Trainingsdauer.
-   Trainingsabläufe.
-   Übungsbeschreibungen.
-   Trainingshistorie.

### Phase 4 -- Spielerportal

-   Startseite fertigstellen.
-   Module integrieren.
-   Fortschrittsübersicht.
-   Navigation optimieren.
-   Einheitliches Erscheinungsbild sicherstellen.

### Phase 5 -- Tests und Optimierung

-   Android testen.
-   iOS testen.
-   Smartphone-Darstellung prüfen.
-   Offline-Funktion testen.
-   Speicherung testen.
-   Import und Export testen.
-   Fehlerbehandlung testen.
-   Benutzerfreundlichkeit prüfen.

### Phase 6 -- Abschluss

-   Vollständige Dokumentation.
-   Installationsanleitung.
-   Bedienungsanleitung.
-   Testprotokoll.
-   Bekannte Einschränkungen.
-   Offene Punkte.
-   Übergabepaket.

## 9. Verbindliche Dokumentationsregel

Nach jeder Entwicklungsphase müssen die Projektdokumente aktualisiert
werden.

Dokumentiere immer:

1.  Erreichte Ergebnisse.
2.  Geänderte oder neu erstellte Dateien.
3.  Technische Entscheidungen.
4.  Abweichungen vom Lastenheft.
5.  Durchgeführte Tests und deren Ergebnisse.
6.  Bekannte Fehler.
7.  Offene Punkte.
8.  Nächste Entwicklungsschritte.

Dokumentation und tatsächlicher Entwicklungsstand müssen jederzeit
übereinstimmen.

Erstelle mindestens:

-   `README.md`
-   `LASTENHEFT.md`
-   `ARCHITEKTUR.md`
-   `DATENMODELL.md`
-   `ENTWICKLUNGSSTAND.md`
-   `TESTPROTOKOLL.md`
-   `CHANGELOG.md`

## 10. Qualitäts- und Arbeitsregeln

-   Bestehende Funktionen dürfen bei Erweiterungen nicht unbeabsichtigt
    verloren gehen.
-   Keine unnötige Komplexität.
-   Keine unnötigen externen Bibliotheken.
-   Keine erfundenen Testresultate.
-   Keine nicht getesteten Funktionen als fertig deklarieren.
-   Fehler müssen nachvollziehbar dokumentiert werden.
-   Jede Entwicklungsphase muss abgeschlossen und geprüft werden, bevor
    die nächste beginnt.
-   Änderungen am Lastenheft müssen ausdrücklich dokumentiert werden.
-   Keine zentrale Online-Datenbank in Version 1 einführen.

## 11. Ergebnis und Übergabe

Am Ende muss ein vollständig funktionsfähiges und lokal ausführbares
Spielerportal vorliegen.

Die Übergabe umfasst:

-   Vollständigen Quellcode.
-   Alle benötigten Dateien.
-   Installationsanleitung.
-   Dokumentation.
-   Testprotokoll.
-   Export-/Importfunktion.
-   Übersicht zukünftiger Erweiterungsmöglichkeiten.

Die Anwendung soll so aufgebaut sein, dass sie später auf einem Synology
NAS oder einem anderen Webserver bereitgestellt werden kann.

## 12. Erster Arbeitsauftrag

Beginne ausschließlich mit Phase 0.

Analysiere das Lastenheft und erstelle:

1.  Eine technische Architektur.
2.  Eine sinnvolle Verzeichnisstruktur.
3.  Ein gemeinsames Datenmodell.
4.  Ein Konzept für Offline-Funktionalität.
5.  Ein Konzept für spätere Synchronisation.
6.  Eine Liste möglicher technischer Risiken.
7.  Einen konkreten Entwicklungsplan.

Prüfe insbesondere, wie die drei Module unabhängig und gleichzeitig über
ein gemeinsames Portal betrieben werden können.

Stelle nur Fragen, deren Beantwortung für die Architektur zwingend
notwendig ist.

Warte nach Abschluss von Phase 0 auf meine Freigabe, bevor du mit Phase
1 beginnst.

**Das Lastenheft ist verbindlich. Qualität, Bedienbarkeit,
Offlinefähigkeit und Erweiterbarkeit haben Vorrang vor möglichst
schneller Fertigstellung.**

------------------------------------------------------------------------

# Teil C -- Vorgeschlagene Projektstruktur

Der folgende Aufbau ist ein Architekturvorschlag. Claude soll ihn in
Phase 0 prüfen und bei Bedarf begründet verbessern.

``` text
juniorteam-spielerportal/
│
├── index.html
├── manifest.json
├── service-worker.js
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── media/
│
├── shared/
│   ├── css/
│   ├── js/
│   └── components/
│
├── modules/
│   ├── challenges/
│   │   ├── index.html
│   │   ├── challenges.js
│   │   └── data/
│   │
│   └── training/
│       ├── index.html
│       ├── training.js
│       └── data/
│
├── data/
│   ├── exercises.json
│   ├── challenges.json
│   └── badges.json
│
├── storage/
│   ├── database.js
│   ├── export.js
│   └── import.js
│
└── docs/
    ├── LASTENHEFT.md
    ├── ARCHITEKTUR.md
    ├── DATENMODELL.md
    ├── ENTWICKLUNGSSTAND.md
    ├── TESTPROTOKOLL.md
    └── CHANGELOG.md
```

------------------------------------------------------------------------

# Teil D -- Empfehlungen für die Umsetzung

1.  **Mannschafts-Challenges zunächst ohne Online-Synchronisation
    umsetzen.** Für Version 1 reicht eine lokale Erfassung mit späterer
    Zusammenführung über Import und Export. Das spart Aufwand und
    vermeidet eine unnötig frühe Benutzerverwaltung.

2.  **Die Übungsbibliothek als eigenständigen Datenbestand aufbauen.**
    Dadurch lassen sich später weitere Beweglichkeits- oder
    Fitnessinhalte ergänzen, ohne die Trainingslogik neu zu entwickeln.

3.  **Mit echten Spielern testen.** Jugendliche aus der Zielgruppe
    sollten die Anwendung ausprobieren. Entscheidend ist, ob sie die
    Bedienung selbst verstehen und die Challenges tatsächlich nutzen.

## Empfohlener Start

1.  In Claude ein eigenes Projekt mit dem Namen **„Juniorteam Sechta --
    Spielerportal"** anlegen.
2.  Dieses Dokument als `LASTENHEFT_UND_CLAUDE_AUFTRAG.md` in das
    Projekt übernehmen.
3.  Claude mit Phase 0 beauftragen.
4.  Architektur, Datenmodell und Offline-Konzept prüfen.
5.  Erst danach Phase 1 freigeben.
