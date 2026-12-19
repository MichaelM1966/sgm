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

## Noch offen
- Test auf echtem Android- und iPhone-Gerät.
- Offline-Test (Phase 6).
- Abnahmekriterien aus dem Auftrag (Phasen 3–6).
