# Update 0.4.15 – Das Passiv · Folge 1

**Neu:** `grammatik/passiv-praesens.html` – Modul zum ersten KONTOR-Lernfilm (Passiv im Präsens), sechs Lernabschnitte:
1 · Der Film · 2 · Was hat sich verändert? (Dialoge Kaffeeküche/Flur/Chefbüro, Sortieren) · 3 · Passiv oder Futur? · 4 · Die Satzklammer (Satzfolge) · 5 · Jetzt sind Sie dran (wird/werden, Passiv bilden, Satzklammer, Detektivaufgabe Herr Bayer) · 6 · Bei Ihnen im Betrieb (Schreiben, Sprechen).

**Neue Dateien**
- `assets/video/passiv-folge1.mp4` (7:40 min, ca. 15 MB) und `assets/video/passiv-folge1.jpg` (Standbild)

**Geänderte Dateien**
- `assets/lehrwerk.css` – neuer Baustein `.modulvideo` (Lernfilm im Modul), rein additiv.
- `assets/lehrwerk.js` – Lückenprüfung fasst mehrfache Leerzeichen zusammen („werden  verpackt“ zählt jetzt als richtig).
- Alle 95 HTML-Seiten: Versionsnummer von `lehrwerk.css` und `lehrwerk.js` einheitlich auf `?v=20261129a` (laut VORLAGE, Abschnitt Zwischenspeicher). Sonst keine Änderung an diesen Seiten.
- `inhalt.json` – Eintrag in Grammatik › Verben in allen Zeiten, vor „Passiv“, Status `teilweise` (Folge 1 fertig, weitere Folgen kommen).
- `VORLAGE.md` – `.modulvideo` dokumentiert.

**Nicht enthalten:** `data/homework.js`.

**Gegenprüfung Leo (29.11.) eingearbeitet:** Subjekt-Probe ist keine Regel mehr, entscheidend ist die Verbform am Ende (mit Gegenbeispiel „Die Mitarbeiterin wird informiert/informieren“ und zwei neuen Aufgaben mit Person als Subjekt). „Alles andere steht dazwischen“ ist jetzt ausdrücklich auf den Aussagesatz bezogen.

**Zweite Gegenprüfung Leo (30.11.) eingearbeitet:** Detektivaufgabe Herr Bayer erkennt das Partizip II jetzt über das Perfekt („hat … repariert“, Verben auf -ieren ohne „ge-“), nicht mehr über die Position (die gilt auch fürs Futur). Satzklammer Aufgabe 4 akzeptiert alle sechs richtigen Stellungen. Anleitung „Passiv oder Futur?“ nur noch: Partizip II oder Grundform am Satzende. wird/werden mit Singular und Plural statt „eine Sache/viele Sachen“.

**Messe, Reiter 5 (`buero/messe.html`):** Nach „Und bei KONTOR?“ ein kurzes Telefonat zum Vorlesen zu dritt (Frau Melnyk, Nora, Pawel: „werden gedruckt“, „werden gebracht“, „wird geprüft“) und ein Merker „Moment mal …“ mit Link zum Film. Überleitung ins Passiv.

**Video-Upload:** 15 MB – liegt unter der Grenze für den Upload über die GitHub-Weboberfläche (25 MB) und weit unter der Push-Grenze (100 MB).

**Offen:** Porträt Herr Bayer fehlt noch (wird auf der Seite nicht gebraucht).
