# CHANGELOG – REAL LIFE Prototyp 1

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
