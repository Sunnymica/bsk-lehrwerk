# Bauregeln für das Lehrwerk „Deutsch fürs Büro“

Verbindlich für alle, die Seiten bauen oder überarbeiten: Claude, Leo, Dot und alle Neuen. Angelegt am 7.12.2026. Die technischen Einzelheiten stehen in `VORLAGE.md`; hier steht, **was** gebaut wird und **wie es klingen und funktionieren muss**. Regina gibt frei – nichts geht ohne ihre Abnahme live.

> **Über allem: Die Prüfung darf nie strenger sein als die Lehrerin.**

## 1. Technik in Kürze

- **Immer unser Gerüst.** Jede Seite bindet `assets/basis.css`, `platform.css`, `lehrwerk.css`, `aufgaben.css`, `platform.js` und `lehrwerk.js` ein und baut nach `VORLAGE.md`: `Lehrwerk.modul()`, `Lehrwerk.reiter()`, Reiter als `.blatt`. **Keine eigenständigen Seiten mit eigenem Design, eigener Reiterlogik oder eigenem Prüfskript.**
- **Unsere Bausteine benutzen** statt neu erfinden: `auswahl` (mit Gelb für „geht auch“), `luecken`, `satzfolge` (mehrere richtige Stellungen), `umformen` (Umformungsautomat mit Fallen und gezielten Hinweisen), `gruppieren`, `zuordnen`, `szene` (Dialog mit Porträts), `extern` (Wordwall, lädt erst nach Klick), `frei`, `ergebnis`. Fehlt etwas, wird der Baustein erweitert und in `VORLAGE.md` dokumentiert – keine zweite Mechanik daneben.
- `data/homework.js` gehört nie in ein Update-Paket. Felder brauchen `data-ergebnis-label`, wenn sie in die Ergebnisausgabe sollen.
- Neue Seiten bekommen in `inhalt.json` zuerst den Status `in-arbeit` (versteckt, Direktlink geht), nach Reginas Abnahme `teilweise`.
- Bilder: ohne Text im Bild, Sätze stehen im HTML (Bildunterschrift). KONTOR-Porträts aus `assets/figuren/` sind verbindlich; Figuren müssen am Gesicht erkennbar sein.
- **Links zu anderen Lernseiten öffnen im selben Tab** – kein `target="_blank"`, kein eigener Zurück-Knopf. Mit dem Browser-Zurück kommt man in den Reiter, aus dem man kam (seit 15.12.2026, Regina). Nur externe Seiten (Google Doc, Wordwall, LearningApps) öffnen im neuen Tab.
- Vor jedem Einbau im Browser durchklicken (alle Reiter, alle Übungen, Handybreite).

## 2. Begriffe (verbindlich)

| So | Nicht so |
| -- | -------- |
| konjugiertes Verb | finites Verb |
| Artikel (bestimmter/unbestimmter Artikel) | Begleiter |
| gehört zum Bauplan des Verbs | obligatorisch, weglassbar, verlangt |
| Zugeständnis | Einräumung |
| ADUSO (aber, denn, und, sondern, oder) | Konjunktionen auf Position 0 ohne Namen |
| Singular / Plural | eine Sache / viele Sachen |

Farben: Verb grün (`.verb`), Konnektor rot (`.kon`), Subjekt blau (`.subj`), Nebensatz lila (`.neb`).

## 3. Didaktik

**Leitsatz: Kleine Schritte, aber keine kleinen Lernziele.** Das Ziel nicht senken, den Weg kleinteiliger machen.

- **Erst erleben, dann verstehen, dann üben, dann anwenden.** Eine Situation bei KONTOR, danach die Regel mit optischen Markern (Feldertabelle, Rot-falsch/Grün-richtig-Paare, Leiter) – kein Fließtext.
- **Eine neue Schwierigkeit pro Übung.** Formen getrennt üben, bevor sie gemischt werden (Beispiel: Passiv Folge 2 – Präteritum, Perfekt, Zustand je eigener Reiter, erst am Ende gemischt).
- **Genug Übung.** Bei fünf TN muss jede Person oft drankommen. Ein Automat mit sieben Aufgaben ist für ein neues Thema zu wenig; Richtwert 10–30 Sätze, gestuft.
- **Auswahl reicht nicht.** Nach dem Erkennen kommt das Selberbilden (`umformen`, `satzfolge`, Sprechen).
- **Die Prüfung darf nie strenger sein als die Lehrerin.** Jede richtige Lösung wird akzeptiert oder gelb („geht auch“) markiert, nie rot. Lücken müssen eindeutig sein: Passt ein zweites Wort, ist die Aufgabe falsch gebaut. Die TN glauben dem Lehrwerk mehr als der Lehrerin.
- **Aufgaben nennen alles, was man zur Lösung braucht.** Jede Aufgabe ist auch für TN verständlich, die eine Stunde verpasst haben.
- **Keine Artikelaufgabe ohne sichtbare erste Nennung.** Bestimmter Artikel nur, wenn die Sache vorher genannt wurde.
- **Gerüst statt offener Fragen.** Die Gruppe braucht Vorgaben; freie Profi-Aufgaben nur zusätzlich und freiwillig.
- **Kein falscher Bedeutungsunterschied.** Was dasselbe bedeutet (z. B. Präteritum und Perfekt), darf weder in Bildern noch in Titeln noch in Übungen verschieden wirken. Unterschiede an der Situation festmachen (Schreiben – Sprechen), nicht an der Bedeutung.
- **Selbstlernweg.** Jede Übung muss auch ohne Lehrerin funktionieren: Lösungen aufklappbar, Beispiele auf der Seite.
- **Keine Anweisungen an Regina auf TN-Seiten.** Keine Töne, kein piepsender Timer, Konfetti nie bei jedem Klick.
- **Humor ja, Witzfiguren nein.** Jede Figur hat Würde und eine Stärke.

## 4. KONTOR-Welt

- Figuren: Kateryna Melnyk (Geschäftsführerin), Samira Haddad (Personal und Verwaltung), Nora Seidel (Einkauf), Jonas Becker (Verkauf), Pawel Nowak (Lager und Versand, ohne ł), Petra Lenz (Empfang), Finn Albers (Azubi, tritt erst ab Messe Reiter 4 auf), Herr Bayer (Hausmeister), Heike (Reinigung). Weitere in der Ideenkiste.
- Geschlossene Übungen spielen bei KONTOR, offene Übungen beim eigenen Arbeitsplatz der TN.
- Bei KONTOR duzen sich viele; Aufgaben dürfen „du“ und „ihr“ brauchen.
- Keine echten TN-Namen im öffentlichen Lehrwerk (Ausnahme: Einzelcoaching-Seiten, nur Vornamen).

## 5. Typografie

Deutsche Anführungszeichen „…“ (unten öffnend, oben schließend), Gedankenstrich als Halbgeviertstrich mit Leerzeichen ( – ), nie der lange Strich.

## 6. Arbeitsweise

- Ergebnis als **Testfassung** liefern (nicht direkt ins Repo), Claude baut ein, Regina nimmt ab.
- Am Anfang jeder Lieferung kurz sagen, welche Bausteine benutzt wurden und was neu ist.
- Wordwalls: Leo baut sie nach exakten Vorgaben (Vorlage, Anzahl, Ablenker), Claude bindet sie über `Lehrwerk.extern` ein.
- Laufende Qualitätssicherung: siehe `PRUEFAUFTRAG.md`.
