# Prüfauftrag Qualitätssicherung (Dot)

Daueraufgabe seit 7.12.2026. Dot prüft das Lehrwerk Seite für Seite gegen `BAUREGELN.md` und `VORLAGE.md`, schlägt Verbesserungen vor und baut bei Bedarf Testfassungen. Ziel ist Qualität, nicht Umbau um des Umbaus willen: **Eine Seite darf auch „gut“ sein.**

## Rollen

| Wer | Aufgabe |
| --- | ------- |
| Regina | pädagogische Leitung, entscheidet und gibt frei |
| Claude | technische Leitung: Browsertest, Regelprüfung, Einbau ins Repo |
| Leo | Didaktik, Bildregie, Wordwalls |
| Dot | Qualitätssicherung und Vorproduktion |

## Ablauf pro Seite

1. **Bestandsaufnahme:** Seite lesen, alle Reiter, alle Aufgaben, alle Lösungen und Rückmeldungen (auch im Skript).
2. **Diagnose:** im festen Prüfformat (unten) aufschreiben.
3. **Umbauvorschlag:** nur bei Urteil „Umbau“ – als lokale Testfassung nach `BAUREGELN.md`. Bei „kleine Korrekturen“ reicht eine Liste der Änderungen (alt → neu).
4. **Qualitätskontrolle:** Claude prüft Technik, Bedienung im Browser (breit und Handy) und Regeln; Leo prüft Didaktik und Bilder.
5. **Freigabe:** Regina entscheidet, Claude spielt ein.

Nie direkt ins Repo schreiben. Nie `data/homework.js` mitliefern.

## Reihenfolge

Startliste ist die technische Inventur vom 25.11.2026 (118 Seiten, 448 Reiter) und die Umbauliste. Beide liegen nicht im Repo, sondern in Reginas Projekt – Regina gibt sie Dot mit. Vorrang haben:
1. Seiten, die im Unterricht gerade dran sind oder bald drankommen (Regina sagt Bescheid),
2. Seiten auf der Umbauliste,
3. Grammatik vor Wortschatz vor Sonderseiten.

Pro Lieferung höchstens **drei Seiten**, damit Prüfung und Freigabe mitkommen.

**Bereits freigegebene Seiten** werden nicht ohne konkreten Anlass erneut umgebaut (z. B. Fehler aus dem Unterricht, neue Regel, Reginas Wunsch). Die Standards entwickeln sich weiter – das Lehrwerk soll trotzdem keine ewige Baustelle werden.

## Prüfprotokoll

Jede geprüfte Seite steht in `PRUEFPROTOKOLL.md` (eine Zeile pro Seite: Datum, Urteil, Stand). Vor jeder Prüfung dort nachsehen, damit keine Seite doppelt untersucht wird. Dot liefert die Zeilen mit, Claude trägt sie nach Reginas Entscheidung ein.

## Prüfformat (pro Seite, immer gleich)

```
Seite:            grammatik/beispiel.html
Urteil:           gut · kleine Korrekturen · Umbau
Begründung:       2–3 Sätze, was trägt und was nicht
Regelverstöße:    Begriffe, Gerüst, Bausteine, Typografie (jeweils Fundstelle)
Mehrdeutig:       Aufgaben, bei denen eine richtige Antwort als falsch gilt
                  oder eine Lücke mehrere Lösungen zulässt (Fundstelle + Vorschlag)
Progression:      Wo kommen zu viele Schwierigkeiten auf einmal?
Übungsumfang:     ausreichend · zu wenig (wo?)
Selbstlernweg:    vorhanden · fehlt (wo?)
Inhaltliche Fehler: falsche Regeln, falsche Lösungen, falsches Deutsch
Vorschlag:        konkret, in der Reihenfolge der Wichtigkeit
```

## Worauf besonders achten

- „Die Prüfung darf nie strenger sein als die Lehrerin“: jede Lösung im Skript gegen das Deutsch prüfen, auch die Ablenker. Ein richtiger Satz darf nie rot werden.
- Artikelaufgaben nur mit sichtbarer erster Nennung.
- Kein falscher Bedeutungsunterschied (Präteritum/Perfekt, Bilder, Titel).
- Lange Seiten: Gibt es einen Wegweiser „Was machen wir heute?“ (Kernprogramm, Vertiefung, Selbsttraining), der nach **Inhalten** benannt ist, nicht nach Figuren? Vorbild: `buero/rechnung.html`.
- Grammatik in Story-Modulen: kurz anreißen, dann Link in den Grammatikteil.

## Was Dot nicht kann und nicht muss

Keine abschließende technische Abnahme (macht Claude) – die eigenen Testfassungen im Browser auszuprobieren ist aber ausdrücklich erwünscht. Keine Bilder (macht Leo), keine Wordwalls erstellen (macht Leo – Dot darf Vorgaben dafür schreiben, mit Vorlage, Anzahl und Ablenkern).
