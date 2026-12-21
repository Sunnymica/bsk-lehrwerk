/* =========================================================
   BSK-Lehrwerk – gemeinsame Modul- und Aufgabenlogik
   Bereichsseite: Lehrwerk.bereich('grammatik')
   ========================================================= */

window.Lehrwerk = (function () {


  const WOERTER = [
    ['die Frist', 'der letzte Termin, bis zu dem etwas erledigt sein muss'],
    ['in Anspruch nehmen', 'etwas nutzen: Urlaub, Beratung, eine Leistung'],
    ['zeitnah', 'bald – im Büro oft höflicher Ersatz für „sofort“'],
    ['zur Kenntnis nehmen', 'etwas lesen und akzeptieren, ohne zu handeln'],
    ['der Sachverhalt', 'das, worum es geht – die Lage in einer Sache'],
    ['sich beziehen auf', 'sagen, worauf man antwortet'],
    ['die Rückmeldung', 'die Antwort, ob und wie etwas geklappt hat'],
    ['veranlassen', 'dafür sorgen, dass etwas gemacht wird'],
    ['abstimmen mit', 'sich absprechen, bevor man entscheidet'],
    ['der Vorgang', 'ein Fall in der Verwaltung, von Anfang bis Abschluss'],
    ['erforderlich', 'nötig – das Amtswort für „man braucht es“'],
    ['die Zuständigkeit', 'wer für etwas verantwortlich ist'],
    ['nachfassen', 'noch einmal nachfragen, wenn keine Antwort kam'],
    ['der Entwurf', 'die erste Fassung, die noch geändert wird'],
    ['unverzüglich', 'ohne schuldhaftes Zögern – juristisch: sehr schnell']
  ];

  const WOCHENTAG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const SCHLUESSEL = 'bsk-erledigt';

  /* ====== Merker ====== */

  function erledigt() {
    try { return JSON.parse(localStorage.getItem(SCHLUESSEL)) || []; } catch (e) { return []; }
  }

  function merken(liste) {
    try {
      localStorage.setItem(SCHLUESSEL, JSON.stringify(liste));
      window.dispatchEvent(new CustomEvent('bsk:progress-changed', { detail: liste }));
    } catch (e) {}
  }

  function geoeffnet() {
    try { return JSON.parse(localStorage.getItem(SCHLUESSEL + '-offen')) || []; } catch (e) { return []; }
  }

  function merkenOffen(liste) {
    try { localStorage.setItem(SCHLUESSEL + '-offen', JSON.stringify(liste)); } catch (e) {}
  }

  function anzahl(n, eins, viele) {
    return n + ' ' + (n === 1 ? eins : viele);
  }

  /* ====== Kursdaten und Countdown ====== */

  function kursLaden() {
    if (window.BSKPlatform && typeof window.BSKPlatform.getCourse === 'function') {
      return window.BSKPlatform.getCourse();
    }
    const wurzel = document.body.dataset.root || '';
    return fetch(wurzel + 'data/kurs.json', { cache: 'no-store' }).then(r => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
  }

  function countdown() {
    const uhr = document.getElementById('uhr');
    if (!uhr) return;

    kursLaden().then(daten => {
      const config = daten && daten.kurs;
      if (!config || !config.beginn || !config.von || !Array.isArray(config.tage)) return;

      const felder = {};
      uhr.querySelectorAll('.zahl').forEach(el => felder[el.dataset.feld] = el);
      const titel = document.getElementById('band-titel');
      const fuss  = document.getElementById('band-fussnote');

      const beginn = new Date(config.beginn);
      const ende   = config.ende ? new Date(config.ende) : null;
      const [std0, min0] = config.von.split(':').map(Number);

      function datumText(d) {
        return WOCHENTAG[d.getDay()] + ', ' +
               d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
      }

      function frei(datum) {
        const iso = datum.getFullYear() + '-' + String(datum.getMonth() + 1).padStart(2, '0') + '-' + String(datum.getDate()).padStart(2, '0');
        return (daten.freie_tage || []).some(eintrag => {
          if (eintrag.datum) return eintrag.datum === iso;
          return eintrag.von && eintrag.bis && iso >= eintrag.von && iso <= eintrag.bis;
        });
      }

      function naechsteSitzung(jetzt) {
        for (let i = 0; i < 180; i++) {
          const t = new Date(jetzt);
          t.setDate(t.getDate() + i);
          t.setHours(std0, min0, 0, 0);
          if (config.tage.includes(t.getDay()) && t > jetzt && !frei(t) && (!ende || t <= ende)) return t;
        }
        return null;
      }

      function ticken() {
        const jetzt = new Date();
        let ziel;

        if (jetzt < beginn) {
          ziel = beginn;
          if (titel) titel.textContent = 'Bis zum Kursbeginn';
          if (fuss) fuss.textContent = 'Erster Kurstag: ' + datumText(beginn) + ', ' + config.von + '–' + config.bis + ' Uhr';
        } else if (ende && jetzt > ende) {
          if (titel) titel.textContent = 'Kurs abgeschlossen';
          uhr.hidden = true;
          if (fuss) fuss.textContent = 'Die Module bleiben abrufbar.';
          return;
        } else {
          ziel = naechsteSitzung(jetzt);
          if (titel) titel.textContent = 'Bis zur nächsten Sitzung';
          if (fuss) fuss.textContent = ziel ? datumText(ziel) + ', ' + config.von + '–' + config.bis + ' Uhr'
                                        : 'Kein Termin gefunden – Kursdaten prüfen.';
        }
        if (!ziel) return;

        let rest = Math.max(0, ziel - jetzt) / 1000;
        const tage = Math.floor(rest / 86400); rest -= tage * 86400;
        const std  = Math.floor(rest / 3600);  rest -= std * 3600;
        const min  = Math.floor(rest / 60);
        const sek  = Math.floor(rest - min * 60);

        if (felder.tage) felder.tage.textContent = tage;
        if (felder.stunden) felder.stunden.textContent = String(std).padStart(2, '0');
        if (felder.minuten) felder.minuten.textContent = String(min).padStart(2, '0');
        if (felder.sekunden) felder.sekunden.textContent = String(sek).padStart(2, '0');
      }

      ticken();
      setInterval(ticken, 1000);

      if (ende) {
        const jetzt = new Date();
        if (jetzt >= beginn) {
          const anteil = Math.min(1, (jetzt - beginn) / (ende - beginn));
          const gesamt = Math.max(1, Math.round((ende - beginn) / (7 * 86400000)));
          const woche  = Math.min(gesamt, Math.floor((jetzt - beginn) / (7 * 86400000)) + 1);
          const box = document.getElementById('fortschritt');
          if (box) {
            box.hidden = false;
            const balken = document.getElementById('balken');
            const text = document.getElementById('fortschritt-text');
            if (balken) balken.style.width = (anteil * 100).toFixed(1) + '%';
            if (text) text.textContent = 'Woche ' + woche + ' von ' + gesamt;
          }
        }
      }
    }).catch(() => {});
  }

  /* ====== Wort des Tages ====== */

  function wortDesTages() {
    const box = document.getElementById('wort-des-tages');
    if (!box) return;
    const tag = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    const [wort, erklaerung] = WOERTER[tag % WOERTER.length];
    box.querySelector('.wort').textContent = wort;
    box.querySelector('.erklaerung').textContent = '– ' + erklaerung;
    box.hidden = false;
  }

  /* ====== Unterrichtsansicht ======
     Setzt die Grundschrift hoch. Weil alles in rem gebaut ist,
     wachsen Schrift, Kästen und Spaltenbreite gemeinsam mit. */

  const STUFEN = [
    { wert: '100%', name: 'Normal' },
    { wert: '130%', name: 'Groß' },
    { wert: '160%', name: 'Sehr groß' }
  ];

  function ansicht() {
    let nr = 0;
    try { nr = parseInt(localStorage.getItem('bsk-ansicht')) || 0; } catch (e) {}
    if (nr < 0 || nr >= STUFEN.length) nr = 0;

    function anwenden() {
      document.documentElement.style.fontSize = STUFEN[nr].wert;
      knopf.textContent = 'Aa ' + (nr + 1) + '/' + STUFEN.length;
      knopf.title = 'Schriftgröße: ' + STUFEN[nr].name;
      knopf.setAttribute('aria-label', 'Schriftgröße: ' + STUFEN[nr].name + '. Stufe ' + (nr + 1) + ' von ' + STUFEN.length + '. Klicken zum Wechseln.');
      try { localStorage.setItem('bsk-ansicht', nr); } catch (e) {}
    }

    const knopf = document.createElement('button');
    knopf.type = 'button';
    knopf.className = 'ansicht-knopf';
    knopf.addEventListener('click', () => { nr = (nr + 1) % STUFEN.length; anwenden(); });
    document.body.appendChild(knopf);
    anwenden();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ansicht);
  } else {
    ansicht();
  }

  /* =========================================================
     Modul-Bausteine
     Jedes Modul ruft nur noch auf:
       Lehrwerk.modul('konnektoren')      – Speicherschlüssel setzen
       Lehrwerk.reiter()                  – Reiterleiste aktivieren
       Lehrwerk.auswahl('quiz', fragen)   – Auswahlaufgaben bauen
       Lehrwerk.luecken('lt', config)     – Lückentext prüfen
       Lehrwerk.wortbank('wb', config)    – Lückentext mit sichtbarer Wortbank
       Lehrwerk.zuordnen('z1', config)    – Paare bilden
       Lehrwerk.gruppieren('g1', config)  – Wörter in Töpfe sortieren
       Lehrwerk.umformen('u1', config)   – Sätze umformen, einer nach dem anderen
       Lehrwerk.extern('x1', config)      – Quizlet, Kahoot, Wordwall oder Video, erst nach Klick
       Lehrwerk.frei('schreiben')         – freies Schreibfeld (speichert)
       Lehrwerk.abstimmung(config)         – lokale Plenumsabstimmung anzeigen
       Lehrwerk.ergebnis(config)           – beschriftete Eingaben als Text kopieren
       Lehrwerk.abschluss()               – Stand, Kopieren, Zurücksetzen
     ========================================================= */

  let M = { schluessel: null, stand: {}, teile: [] };

  function modul(name) {
    M = { schluessel: 'bsk-modul-' + name, stand: {}, teile: [] };
    try { M.stand = JSON.parse(localStorage.getItem(M.schluessel)) || {}; } catch (e) {}
    return M;
  }

  function speichern() {
    try { localStorage.setItem(M.schluessel, JSON.stringify(M.stand)); } catch (e) {}
  }

  /* Zu welchem Lernabschnitt gehört eine Aufgabe? Ermittelt über das
     umgebende .blatt. Ohne Reiter gibt es nur einen Abschnitt. */
  function blattVon(id) {
    const el = document.getElementById(id);
    const sec = el && el.closest ? el.closest('.blatt') : null;
    return sec ? sec.id : '';
  }

  function aktivesBlatt() {
    const offen = [...document.querySelectorAll('.blatt')].find(s => !s.hidden);
    return offen ? offen.id : '';
  }

  function reiter() {
    const knoepfe = [...document.querySelectorAll('.reiter button')];
    if (!knoepfe.length) return;

    function zeigen(knopf, optionen) {
      if (!knopf || knopf.disabled) return;
      knoepfe.forEach(x => {
        const aktiv = x === knopf;
        x.setAttribute('aria-selected', aktiv ? 'true' : 'false');
        x.tabIndex = aktiv ? 0 : -1;
      });
      document.querySelectorAll('.blatt').forEach(s => { s.hidden = true; });
      const id = 'blatt-' + knopf.dataset.blatt;
      const ziel = document.getElementById(id);
      if (ziel) ziel.hidden = false;
      if (optionen.hash !== false && location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
      standZeigen();
      if (optionen.scroll !== false) window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    knoepfe.forEach(b => {
      const id = 'blatt-' + b.dataset.blatt;
      b.setAttribute('aria-controls', id);
      b.addEventListener('click', () => zeigen(b, { hash: true, scroll: true }));
      b.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const aktuelle = knoepfe.indexOf(b);
        let naechste = aktuelle;
        if (event.key === 'ArrowLeft') naechste = (aktuelle - 1 + knoepfe.length) % knoepfe.length;
        if (event.key === 'ArrowRight') naechste = (aktuelle + 1) % knoepfe.length;
        if (event.key === 'Home') naechste = 0;
        if (event.key === 'End') naechste = knoepfe.length - 1;
        knoepfe[naechste].focus();
        zeigen(knoepfe[naechste], { hash: true, scroll: false });
      });
    });

    function ausHash() {
      const id = location.hash.slice(1);
      const knopf = knoepfe.find(b => 'blatt-' + b.dataset.blatt === id);
      if (knopf) zeigen(knopf, { hash: false, scroll: true });
    }

    if (location.hash) ausHash();
    else {
      const aktiv = knoepfe.find(b => b.getAttribute('aria-selected') === 'true') || knoepfe[0];
      zeigen(aktiv, { hash: false, scroll: false });
    }
    window.addEventListener('hashchange', ausHash);
  }

  /* fragen: [{ id, text, optionen: [], richtig: [] , erklaerung }]
     richtig ist IMMER eine Liste – auch bei nur einer Lösung.

     Erweitert (Ampel, seit 1.12.2026 – erster Einsatz modalverben-grundlagen):
       situation: Satz über der Aufgabe (wer, wo, was ist los)
       geht:      Optionen, die auch gehen (gelb) – zählen als gelöst
       hinweise:  { 'Option': 'Rückmeldung genau zu dieser Option' } (HTML erlaubt, z. B. Fehler mit Folgen)
       nochmal:   true – eine falsche Option wird nur gesperrt, man darf weiter wählen
       spalte:    true – Optionen untereinander (lange Sätze)
     optionen.aufdecken: Element-ID, die sichtbar wird, sobald alle Fragen gelöst sind. */
  function auswahl(zielId, fragen, optionen) {
    const box = document.getElementById(zielId);
    if (!box) return;
    M.teile.push({ art: 'auswahl', name: zielId, fragen: fragen, blatt: blattVon(zielId) });
    const aufdecken = optionen && optionen.aufdecken ? document.getElementById(optionen.aufdecken) : null;
    function pruefeAufdecken() {
      if (!aufdecken) return;
      if (fragen.every(f => { const w = M.stand[zielId + ':' + f.id]; return w && (f.richtig.includes(w) || (f.geht || []).includes(w)); })) aufdecken.hidden = false;
    }

    fragen.forEach(f => {
      const div = document.createElement('div');
      div.className = 'frage';
      div.innerHTML = (f.situation ? '<p class="situation">' + f.situation + '</p>' : '') + (f.text ? '<p>' + f.text + '</p>' : '');

      const wahl = document.createElement('div');
      wahl.className = 'wahl' + (f.spalte ? ' wahl--spalte' : '');
      const rueck = document.createElement('p');
      rueck.className = 'rueckmeldung';
      rueck.hidden = true;
      const ampel = !!(f.geht || f.hinweise || f.nochmal);

      f.optionen.forEach(opt => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = opt;
        b.addEventListener('click', () => {
          if (ampel) {
            const richtig = f.richtig.includes(opt), geht = (f.geht || []).includes(opt);
            const hinweis = (f.hinweise || {})[opt];
            rueck.hidden = false;
            if (richtig || geht) {
              wahl.querySelectorAll('button').forEach(x => {
                x.disabled = true;
                if (f.richtig.includes(x.textContent)) x.classList.add('richtig');
              });
              if (geht) {
                b.classList.add('geht');
                rueck.innerHTML = '<strong>Geht auch.</strong> ' + (hinweis || '') + (f.erklaerung ? ' ' + f.erklaerung : '');
              } else {
                const andere = f.richtig.filter(r => r !== opt);
                rueck.innerHTML = '<strong>' + (f.geht || f.hinweise ? 'Passt am besten.' : 'Richtig.') + '</strong> ' +
                  (hinweis || f.erklaerung || '') + (andere.length ? ' Ebenso möglich: ' + andere.join(' · ') : '');
              }
              M.stand[zielId + ':' + f.id] = opt;
              speichern();
              standZeigen();
              pruefeAufdecken();
            } else {
              b.classList.add('falsch');
              b.disabled = true;
              rueck.innerHTML = '<strong>Passt hier nicht.</strong> ' + (hinweis || 'Versuchen Sie es noch einmal.');
              if (!f.nochmal) {
                wahl.querySelectorAll('button').forEach(x => { x.disabled = true; if (f.richtig.includes(x.textContent)) x.classList.add('richtig'); });
                M.stand[zielId + ':' + f.id] = opt;
                speichern();
                standZeigen();
              }
            }
            return;
          }
          const ok = f.richtig.includes(opt);
          wahl.querySelectorAll('button').forEach(x => x.disabled = true);
          b.classList.add(ok ? 'richtig' : 'falsch');
          if (!ok) wahl.querySelectorAll('button').forEach(x => {
            if (f.richtig.includes(x.textContent)) x.classList.add('richtig');
          });
          let text;
          if (ok) {
            const andere = f.richtig.filter(r => r !== opt);
            text = 'Richtig. ' + (andere.length ? 'Ebenso möglich: ' + andere.join(', ') + '. ' : '') + (f.erklaerung || '');
          } else {
            text = 'Noch nicht. Richtig ' + (f.richtig.length > 1 ? 'sind: ' + f.richtig.join(', ') : 'ist: „' + f.richtig[0] + '“') + '. ' + (f.erklaerung || '');
          }
          rueck.hidden = false;
          rueck.textContent = text;
          M.stand[zielId + ':' + f.id] = opt;
          speichern();
          standZeigen();
        });
        wahl.appendChild(b);
      });

      div.appendChild(wahl);
      div.appendChild(rueck);
      box.appendChild(div);

      if (M.stand[zielId + ':' + f.id]) {
        const t = [...wahl.querySelectorAll('button')].find(x => x.textContent === M.stand[zielId + ':' + f.id]);
        if (t) t.click();
      }
      pruefeAufdecken();
    });
  }

  /* config: { felder: { id: [alternativen] }, pruefen: 'knopf-id',
               rueck: 'absatz-id', tipp: 'knopf-id', hinweis: 'absatz-id' } */
  function luecken(name, config) {
    const ids = Object.keys(config.felder);
    M.teile.push({ art: 'luecken', name: name, anzahl: ids.length, blatt: blattVon(ids[0]) });

    ids.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (M.stand[name + ':' + id]) el.value = M.stand[name + ':' + id];
      el.addEventListener('input', () => { M.stand[name + ':' + id] = el.value; speichern(); });
    });

    const knopf = document.getElementById(config.pruefen);
    const rueck = document.getElementById(config.rueck);
    if (knopf) knopf.addEventListener('click', () => {
      let richtig = 0;
      ids.forEach(id => {
        const el = document.getElementById(id);
        const wert = el.value.trim().replace(/\s+/g, ' ').toLowerCase();
        const ok = config.felder[id].map(x => x.toLowerCase()).includes(wert);
        el.classList.toggle('richtig', ok);
        el.classList.toggle('falsch', !ok && wert !== '');
        if (ok) richtig++;
      });
      if (rueck) {
        rueck.hidden = false;
        const mehrdeutig = !config.eindeutig;
        rueck.textContent = richtig === ids.length
          ? (mehrdeutig ? 'Alle richtig. Bei jeder Lücke wären auch andere Wörter möglich gewesen.' : 'Alle richtig.')
          : richtig + ' von ' + ids.length + ' richtig.' +
            (mehrdeutig ? ' Es gibt jeweils mehrere Möglichkeiten.' : ' Die falschen Felder sind rot markiert.');
      }
      M.stand['_' + name] = richtig;
      speichern();
      standZeigen();
    });

    const tipp = document.getElementById(config.tipp);
    const hinweis = document.getElementById(config.hinweis);
    if (tipp && hinweis) tipp.addEventListener('click', () => { hinweis.hidden = !hinweis.hidden; });
  }

  /* Freies Schreibfeld: speichert laufend, wird nicht bewertet. */
  function frei(feldId) {
    const el = document.getElementById(feldId);
    if (!el) return;
    if (M.stand[feldId]) el.value = M.stand[feldId];
    el.addEventListener('input', () => { M.stand[feldId] = el.value; speichern(); });
  }


  /* Lokale Plenumsabstimmung. Die Lehrkraft trägt die gezählten Stimmen ein.
     config: { felder: [{ id, balken, label }], balken, ergebnis,
               leer, gleichstand, mehrheit: { feldId: Text } } */
  function abstimmung(config) {
    const felder = (config.felder || []).map(f => ({ ...f, el: document.getElementById(f.id), anteil: document.getElementById(f.balken) })).filter(f => f.el);
    const balken = document.getElementById(config.balken);
    const ergebnis = document.getElementById(config.ergebnis);
    if (!felder.length || !balken || !ergebnis) return;

    function zeigen() {
      const werte = felder.map(f => Math.max(0, parseInt(f.el.value, 10) || 0));
      const summe = werte.reduce((a, b) => a + b, 0);
      if (!summe) {
        balken.hidden = true;
        ergebnis.textContent = config.leer || 'Noch keine Stimmen eingetragen.';
        return;
      }
      balken.hidden = false;
      werte.forEach((wert, i) => {
        const prozent = Math.round(wert / summe * 100);
        if (felder[i].anteil) {
          felder[i].anteil.style.width = prozent + '%';
          felder[i].anteil.textContent = prozent >= 15 ? felder[i].label + ' ' + prozent + ' %' : '';
        }
      });
      const max = Math.max(...werte);
      const sieger = werte.map((wert, i) => wert === max ? i : -1).filter(i => i >= 0);
      if (sieger.length !== 1) ergebnis.textContent = config.gleichstand || 'Gleichstand.';
      else ergebnis.textContent = (config.mehrheit || {})[felder[sieger[0]].id] || felder[sieger[0]].label + ' hat die Mehrheit.';
    }

    felder.forEach(f => f.el.addEventListener('input', zeigen));
    zeigen();
  }

  /* Beschriftete Eingaben in Dokumentreihenfolge als Text kopieren.
     Berücksichtigt nur Felder mit data-ergebnis-label im Quellbereich. */
  function ergebnis(config) {
    const quelle = document.getElementById(config.quelle);
    const knopf = document.getElementById(config.knopf);
    if (!quelle || !knopf) return;
    const standard = knopf.textContent;

    function textBauen() {
      const gruppen = new Map();
      quelle.querySelectorAll('[data-ergebnis-label]').forEach(feld => {
        const label = feld.dataset.ergebnisLabel.trim();
        let wert = '';
        if (feld.type === 'checkbox' || feld.type === 'radio') {
          if (!feld.checked) return;
          wert = feld.value || 'ja';
        } else if (feld.tagName === 'SELECT') {
          wert = feld.selectedOptions[0]?.textContent.trim() || '';
        } else {
          wert = feld.value.trim();
        }
        if (!label || !wert) return;
        if (!gruppen.has(label)) gruppen.set(label, []);
        gruppen.get(label).push(wert);
      });
      const abschnitte = [...gruppen].map(([label, werte]) => {
        const inhalt = werte.join(', ');
        return inhalt.includes('\n') ? label + ':\n' + inhalt : label + ': ' + inhalt;
      });
      const titel = config.titel || document.title.split(' –')[0];
      return [titel, ...abschnitte].join('\n\n');
    }

    knopf.addEventListener('click', () => {
      const text = textBauen();
      if (!text.includes('\n')) {
        knopf.textContent = 'Noch nichts eingetragen';
        setTimeout(() => { knopf.textContent = standard; }, 1800);
        return;
      }
      const fertig = () => {
        knopf.textContent = 'Kopiert';
        setTimeout(() => { knopf.textContent = standard; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(fertig, () => {
          window.prompt('Zum Kopieren markieren:', text);
          fertig();
        });
      } else {
        window.prompt('Zum Kopieren markieren:', text);
        fertig();
      }
    });
  }

  /* Hilfsfunktion: Reihenfolge mischen, ohne die Vorlage zu verändern. */
  function mischen(liste) {
    const a = liste.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const h = a[i]; a[i] = a[j]; a[j] = h;
    }
    return a;
  }

  /* Zuordnen: Paare bilden.
     config: { paare: [{ id, links, rechts, erklaerung }], rueck: 'absatz-id' }
     Links steht die Vorgabe in fester Reihenfolge, rechts gemischt.
     Erst links wählen, dann rechts. Keine Ziehbewegung, damit es auch
     auf dem Tablet und mit der Tastatur funktioniert. */
  function zuordnen(zielId, config) {
    const box = document.getElementById(zielId);
    if (!box) return;
    const paare = config.paare || [];
    M.teile.push({ art: 'zuordnen', name: zielId, anzahl: paare.length, blatt: blattVon(zielId) });

    const gitter = document.createElement('div');
    gitter.className = 'zuordnung';
    const links = document.createElement('div');
    const rechts = document.createElement('div');
    links.className = 'zuordnung-spalte';
    rechts.className = 'zuordnung-spalte';
    gitter.appendChild(links);
    gitter.appendChild(rechts);

    const rueck = config.rueck ? document.getElementById(config.rueck) : null;
    let aktiv = null;
    let geloest = 0;

    function melden(text) {
      if (!rueck) return;
      rueck.hidden = false;
      rueck.textContent = text;
    }

    function merken() {
      M.stand['_' + zielId] = geloest;
      speichern();
      standZeigen();
    }

    function abwaehlen() {
      if (!aktiv) return;
      aktiv.classList.remove('aktiv');
      aktiv.setAttribute('aria-pressed', 'false');
      aktiv = null;
    }

    paare.forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'paarteil paar-links';
      b.dataset.paar = p.id;
      b.textContent = p.links;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        if (aktiv === b) { abwaehlen(); return; }
        abwaehlen();
        aktiv = b;
        b.classList.add('aktiv');
        b.setAttribute('aria-pressed', 'true');
      });
      links.appendChild(b);
    });

    mischen(paare).forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'paarteil paar-rechts';
      b.dataset.paar = p.id;
      b.textContent = p.rechts;
      b.addEventListener('click', () => {
        if (!aktiv) { melden('Wählen Sie zuerst links einen Begriff aus.'); return; }
        const id = aktiv.dataset.paar;
        if (id === p.id) {
          const treffer = paare.find(x => x.id === id) || {};
          aktiv.classList.remove('aktiv');
          aktiv.classList.add('richtig');
          aktiv.disabled = true;
          aktiv.setAttribute('aria-pressed', 'false');
          aktiv = null;
          b.classList.add('richtig');
          b.disabled = true;
          geloest++;
          M.stand['z:' + zielId + ':' + id] = true;
          melden(geloest === paare.length
            ? 'Alle Paare gefunden. ' + (treffer.erklaerung || '')
            : 'Richtig. ' + (treffer.erklaerung || ''));
          merken();
        } else {
          b.classList.add('falsch');
          setTimeout(() => b.classList.remove('falsch'), 700);
          melden('Das gehört noch nicht zusammen. Lesen Sie beide Seiten noch einmal.');
        }
      });
      rechts.appendChild(b);
    });

    box.appendChild(gitter);

    paare.forEach(p => {
      if (!M.stand['z:' + zielId + ':' + p.id]) return;
      const l = links.querySelector('[data-paar="' + p.id + '"]');
      const r = rechts.querySelector('[data-paar="' + p.id + '"]');
      if (l) { l.classList.add('richtig'); l.disabled = true; }
      if (r) { r.classList.add('richtig'); r.disabled = true; }
      geloest++;
    });
    if (geloest) merken();
  }

  /* Lückentext mit Wortbank.
     config wie bei luecken(), zusätzlich:
       bank: ['Wort', …]   – die sichtbaren Wörter
       ziel: 'behaelter-id' – wohin die Wortbank gezeichnet wird
     Ein Klick auf ein Wort setzt es in das zuletzt berührte oder in das
     nächste leere Feld. Benutzte Wörter werden blass, bleiben aber klickbar,
     weil ein Wort mehrfach passen kann. */
  function wortbank(name, config) {
    const behaelter = document.getElementById(config.ziel);
    const ids = Object.keys(config.felder);
    let zuletzt = null;

    function feld(id) { return document.getElementById(id); }

    function naechstesLeeres() {
      for (let i = 0; i < ids.length; i++) {
        const el = feld(ids[i]);
        if (el && !el.value.trim()) return el;
      }
      return null;
    }

    function markieren() {
      if (!behaelter) return;
      const drin = ids.map(id => ((feld(id) || {}).value || '').trim().toLowerCase());
      behaelter.querySelectorAll('.wortmarke').forEach(b => {
        b.classList.toggle('benutzt', drin.indexOf(b.textContent.trim().toLowerCase()) !== -1);
      });
    }

    ids.forEach(id => {
      const el = feld(id);
      if (!el) return;
      el.addEventListener('focus', () => { zuletzt = el; });
      el.addEventListener('input', markieren);
    });

    if (behaelter) {
      behaelter.classList.add('wortbank');
      mischen(config.bank || []).forEach(w => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'wortmarke';
        b.textContent = w;
        b.addEventListener('click', () => {
          const ziel = (zuletzt && !zuletzt.value.trim()) ? zuletzt : naechstesLeeres();
          if (!ziel) return;
          ziel.value = w;
          ziel.classList.remove('richtig', 'falsch');
          M.stand[name + ':' + ziel.id] = w;
          speichern();
          markieren();
          ziel.focus();
        });
        behaelter.appendChild(b);
      });
    }

    luecken(name, config);
    markieren();
  }

  /* Gruppieren: Wörter in Töpfe sortieren.
     config: { woerter: [...], gruppen: [{ id, titel, woerter: [...] }],
               ziel: 'behaelter-id', pruefen: 'knopf-id', rueck: 'absatz-id' }
     Wort anklicken, dann Topf anklicken. Ein Wort im Topf geht per Klick
     zurück in den Vorrat. */
  function gruppieren(zielId, config) {
    const box = document.getElementById(zielId);
    if (!box) return;
    const gruppen = config.gruppen || [];
    const woerter = mischen(config.woerter || gruppen.reduce((a, g) => a.concat(g.woerter), []));
    M.teile.push({ art: 'gruppieren', name: zielId, anzahl: woerter.length, blatt: blattVon(zielId) });

    const schluessel = 'g:' + zielId;
    const lage = Object.assign({}, M.stand[schluessel] || {});
    const rueck = config.rueck ? document.getElementById(config.rueck) : null;
    let aktiv = null;

    const vorrat = document.createElement('div');
    vorrat.className = 'gruppier-vorrat';
    vorrat.setAttribute('aria-label', 'Vorrat');
    const toepfe = document.createElement('div');
    toepfe.className = 'gruppier-toepfe';

    function abwaehlen() {
      if (!aktiv) return;
      aktiv.classList.remove('aktiv');
      aktiv.setAttribute('aria-pressed', 'false');
      aktiv = null;
    }

    function marke(w) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wortmarke';
      b.textContent = w;
      b.dataset.wort = w;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        if (aktiv === b) { abwaehlen(); return; }
        if (lage[w]) { delete lage[w]; zeichnen(); return; }
        abwaehlen();
        aktiv = b;
        b.classList.add('aktiv');
        b.setAttribute('aria-pressed', 'true');
      });
      return b;
    }

    function zeichnen() {
      abwaehlen();
      vorrat.innerHTML = '';
      toepfe.innerHTML = '';

      woerter.filter(w => !lage[w]).forEach(w => vorrat.appendChild(marke(w)));
      if (!vorrat.children.length) {
        const p = document.createElement('p');
        p.className = 'vorrat-leer';
        p.textContent = 'Alle Wörter sind einsortiert.';
        vorrat.appendChild(p);
      }

      gruppen.forEach(g => {
        const topf = document.createElement('div');
        topf.className = 'gruppier-topf';
        const kopf = document.createElement('button');
        kopf.type = 'button';
        kopf.className = 'topf-kopf';
        kopf.textContent = g.titel;
        kopf.addEventListener('click', () => {
          if (!aktiv) {
            if (rueck) { rueck.hidden = false; rueck.textContent = 'Wählen Sie zuerst ein Wort aus dem Vorrat.'; }
            return;
          }
          lage[aktiv.dataset.wort] = g.id;
          M.stand[schluessel] = lage;
          speichern();
          zeichnen();
        });
        const inhalt = document.createElement('div');
        inhalt.className = 'topf-inhalt';
        woerter.filter(w => lage[w] === g.id).forEach(w => inhalt.appendChild(marke(w)));
        topf.appendChild(kopf);
        topf.appendChild(inhalt);
        toepfe.appendChild(topf);
      });
    }

    box.appendChild(vorrat);
    box.appendChild(toepfe);
    zeichnen();

    const knopf = document.getElementById(config.pruefen);
    if (knopf) knopf.addEventListener('click', () => {
      let richtig = 0;
      gruppen.forEach(g => g.woerter.forEach(w => { if (lage[w] === g.id) richtig++; }));
      toepfe.querySelectorAll('.wortmarke').forEach(b => {
        const w = b.dataset.wort;
        const soll = (gruppen.find(g => g.woerter.indexOf(w) !== -1) || {}).id;
        b.classList.toggle('richtig', lage[w] === soll);
        b.classList.toggle('falsch', lage[w] !== soll);
      });
      const offen = woerter.length - Object.keys(lage).length;
      if (rueck) {
        rueck.hidden = false;
        rueck.textContent = richtig === woerter.length
          ? 'Alle Wörter sitzen richtig.'
          : richtig + ' von ' + woerter.length + ' richtig.' +
            (offen ? ' ' + offen + ' Wörter liegen noch im Vorrat.' : ' Die falschen sind rot markiert.');
      }
      M.stand['_' + zielId] = richtig;
      speichern();
      standZeigen();
    });
  }


  /* Satzfolge: Satzbausteine per Klick oder Tastatur in eine Reihenfolge setzen.
     Kein Drag-and-drop: Die Aufgabe funktioniert auch auf Touchgeräten und mit
     der Tastatur. Ein gesetzter Baustein wandert per Klick zurück in den Vorrat.

     config: {
       frage: optionale Standardfrage,
       aufgaben: [{
         id, frage, kontext, anfang, ende,
         teile: [{ id, text, typ }],
         loesungen: [[id, ...], ...],
         erklaerung
       }]
     }
  */
  function satzfolge(zielId, config) {
    const box = document.getElementById(zielId);
    const aufgaben = (config && config.aufgaben) || [];
    if (!box || !aufgaben.length) return;

    M.teile.push({ art: 'satzfolge', name: zielId, anzahl: aufgaben.length, blatt: blattVon(zielId) });
    box.classList.add('satzfolge');

    const kopf = document.createElement('div');
    kopf.className = 'satzfolge-kopf';
    const fortschritt = document.createElement('p');
    fortschritt.className = 'satzfolge-fortschritt';
    const frage = document.createElement('h3');
    frage.className = 'satzfolge-frage';
    kopf.appendChild(fortschritt);
    kopf.appendChild(frage);

    const kontext = document.createElement('p');
    kontext.className = 'satzfolge-kontext';
    const bau = document.createElement('div');
    bau.className = 'satzfolge-bau';
    bau.setAttribute('aria-label', 'Gebauter Satz');
    const bankTitel = document.createElement('p');
    bankTitel.className = 'satzfolge-bank-titel';
    bankTitel.textContent = 'Satzbausteine';
    const bank = document.createElement('div');
    bank.className = 'satzfolge-bank';
    bank.setAttribute('aria-label', 'Verfügbare Satzbausteine');

    const knoepfe = document.createElement('div');
    knoepfe.className = 'knopfreihe';
    const pruefen = document.createElement('button');
    pruefen.type = 'button'; pruefen.className = 'knopf'; pruefen.textContent = 'Prüfen';
    const zurueck = document.createElement('button');
    zurueck.type = 'button'; zurueck.className = 'knopf'; zurueck.textContent = 'Schritt zurück';
    const neu = document.createElement('button');
    neu.type = 'button'; neu.className = 'knopf'; neu.textContent = 'Neu beginnen';
    const weiter = document.createElement('button');
    weiter.type = 'button'; weiter.className = 'knopf'; weiter.textContent = 'Nächste Aufgabe';
    knoepfe.appendChild(pruefen); knoepfe.appendChild(zurueck); knoepfe.appendChild(neu); knoepfe.appendChild(weiter);

    const rueck = document.createElement('p');
    rueck.className = 'rueckmeldung satzfolge-rueck';
    rueck.hidden = true;
    rueck.setAttribute('aria-live', 'polite');

    box.appendChild(kopf);
    box.appendChild(kontext);
    box.appendChild(bau);
    box.appendChild(bankTitel);
    box.appendChild(bank);
    box.appendChild(knoepfe);
    box.appendChild(rueck);

    let index = Math.max(0, Math.min(aufgaben.length - 1, parseInt(M.stand['sfi:' + zielId], 10) || 0));
    let gelegt = [];
    let bankfolge = [];

    function aufgabe() { return aufgaben[index]; }
    function schluessel(art, id) { return 'sf:' + zielId + ':' + art + ':' + id; }
    function teileMap(a) {
      const map = {};
      (a.teile || []).forEach(t => { map[t.id] = t; });
      return map;
    }
    const typNamen = {
      dativ: 'Dativ',
      akkusativ: 'Akkusativ',
      temporal: 'TE · Zeit',
      kausal: 'KA · Grund',
      modal: 'MO · Art',
      lokal: 'LO · Ort',
      subjekt: 'Subjekt',
      verb: 'Verb',
      ergaenzung: 'Ergänzung',
      praep: 'Präp.-Ergänzung',
      direktiv: 'Direktiv-Ergänzung'
    };
    function typName(typ) {
      return typNamen[String(typ || '').toLowerCase()] || '';
    }
    function klasse(typ) {
      return 'satzteil' + (typ ? ' satzteil--' + String(typ).replace(/[^a-z0-9\-]/gi, '') : '');
    }
    function fertigZahl() {
      return aufgaben.filter(a => M.stand[schluessel('ok', a.id)] === true).length;
    }
    function standSpeichern() {
      const a = aufgabe();
      M.stand[schluessel('folge', a.id)] = gelegt.slice();
      M.stand[schluessel('bank', a.id)] = bankfolge.slice();
      M.stand['sfi:' + zielId] = index;
      M.stand['_' + zielId] = fertigZahl();
      speichern();
      standZeigen();
    }
    function fest(text) {
      if (!text) return;
      const span = document.createElement('span');
      span.className = 'satzfolge-fest' + (/^[,.;:!?]/.test(text) ? ' satzfolge-fest--zeichen' : '');
      span.textContent = text;
      bau.appendChild(span);
    }
    /* Groß- und Kleinschreibung nach Position (seit 21.12.2026, Hinweis Leo):
       Am Satzanfang groß, sonst Artikel, Präpositionen, Pronomen und Adverbien klein.
       Namen, Nomen, „Sie“/„Ihr“ (Höflichkeitsform) und ganze Sätze bleiben, wie sie sind.
       Im Vorrat stehen die kleinen Wörter klein – sonst verrät die Großschreibung die Position. */
    const KLEIN = new Set(('der die das den dem des ein eine einen einem einer eines am im ins zum zur vom beim ' +
      'an auf aus bei mit nach seit von zu für um über unter vor hinter neben zwischen durch gegen ohne bis ' +
      'wegen trotz während laut gemäß bezüglich aufgrund heute gestern morgen vorgestern übermorgen zuerst dann danach ' +
      'jetzt sofort schon noch auch leider bitte deshalb deswegen daher trotzdem außerdem hier dort da gleich bald ' +
      'immer oft nie manchmal erst nur vielleicht inzwischen bereits wir ich er es man du mich mir dich dir ihn ihm ' +
      'uns euch alle viele jeder jede jedes jeden dieser diese dieses diesen diesem kein keine keinen keinem ' +
      'mein meine meinen meinem unser unsere unseren unserem sein seine seinen seinem nicht wann wo warum wie was ' +
      'wer wen wem welche welcher welches ob dass weil wenn als obwohl damit nachdem bevor').split(' '));
    function anzeige(text, ersterImSatz) {
      const s = String(text || '');
      if (!s || /[.!?]\s*$/.test(s)) return s;            /* ganze Sätze nicht anfassen */
      if (ersterImSatz) return s.charAt(0).toUpperCase() + s.slice(1);
      const wort = s.split(/\s+/)[0];
      return KLEIN.has(wort.toLowerCase()) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
    }
    function baustein(t, gesetzt, ersterImSatz) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = klasse(t.typ);
      b.dataset.id = t.id;
      const text = document.createElement('span');
      text.className = 'satzteil-text';
      text.textContent = anzeige(t.text, !!ersterImSatz);
      b.appendChild(text);
      const label = typName(t.typ);
      if (label) {
        const typ = document.createElement('span');
        typ.className = 'satzteil-typ';
        typ.textContent = label;
        b.appendChild(typ);
        b.dataset.typLabel = label;
      }
      b.title = gesetzt ? 'Zurück in den Vorrat' : 'An den Satz anhängen';
      b.setAttribute('aria-label', text.textContent + (label ? ', ' + label : '') + (gesetzt ? ' aus dem Satz entfernen' : ' an den Satz anhängen'));
      b.addEventListener('click', () => {
        bau.classList.remove('richtig', 'falsch');
        rueck.hidden = true;
        if (gesetzt) gelegt = gelegt.filter(id => id !== t.id);
        else if (!gelegt.includes(t.id)) gelegt.push(t.id);
        standSpeichern();
        zeichnen();
      });
      return b;
    }
    function zeichnen() {
      const a = aufgabe();
      const map = teileMap(a);
      fortschritt.textContent = 'Aufgabe ' + (index + 1) + ' von ' + aufgaben.length + ' · ' + fertigZahl() + ' richtig';
      frage.textContent = a.frage || config.frage || 'Bauen Sie den Satz in der neutralen Grundfolge.';
      kontext.textContent = a.kontext || '';
      kontext.hidden = !a.kontext;
      bau.innerHTML = '';
      fest(a.anfang);
      if (!gelegt.length) {
        const leer = document.createElement('span');
        leer.className = 'satzfolge-platzhalter';
        leer.textContent = 'Satzbausteine hier einsetzen';
        bau.appendChild(leer);
      } else {
        const ohneAnfang = !String(a.anfang || '').trim();
        gelegt.forEach((id, i) => { if (map[id]) bau.appendChild(baustein(map[id], true, ohneAnfang && i === 0)); });
      }
      fest(a.ende);

      bank.innerHTML = '';
      bankfolge.filter(id => !gelegt.includes(id)).forEach(id => {
        if (map[id]) bank.appendChild(baustein(map[id], false));
      });
      if (!bank.children.length) {
        const leer = document.createElement('span');
        leer.className = 'satzfolge-platzhalter';
        leer.textContent = 'Alle Bausteine sind eingesetzt.';
        bank.appendChild(leer);
      }
      weiter.textContent = index === aufgaben.length - 1 ? 'Zur ersten Aufgabe' : 'Nächste Aufgabe';
    }
    function laden() {
      const a = aufgabe();
      const ids = (a.teile || []).map(t => t.id);
      const gespeichert = M.stand[schluessel('folge', a.id)];
      gelegt = Array.isArray(gespeichert) ? gespeichert.filter(id => ids.includes(id)) : [];
      const gespeicherteBank = M.stand[schluessel('bank', a.id)];
      bankfolge = Array.isArray(gespeicherteBank) && gespeicherteBank.length === ids.length
        ? gespeicherteBank.filter(id => ids.includes(id))
        : mischen(ids);
      if (bankfolge.length !== ids.length) bankfolge = mischen(ids);
      bau.classList.remove('richtig', 'falsch');
      rueck.hidden = true;
      standSpeichern();
      zeichnen();
    }

    pruefen.addEventListener('click', () => {
      const a = aufgabe();
      const alle = (a.teile || []).map(t => t.id);
      if (gelegt.length !== alle.length) {
        bau.classList.remove('richtig');
        bau.classList.add('falsch');
        rueck.hidden = false;
        rueck.textContent = 'Es fehlen noch ' + (alle.length - gelegt.length) + ' Satzbausteine.';
        return;
      }
      const loesungen = (a.loesungen && a.loesungen.length) ? a.loesungen : [alle];
      const ok = loesungen.some(l => l.length === gelegt.length && l.every((id, i) => id === gelegt[i]));
      bau.classList.toggle('richtig', ok);
      bau.classList.toggle('falsch', !ok);
      rueck.hidden = false;
      if (ok) {
        M.stand[schluessel('ok', a.id)] = true;
        rueck.textContent = 'Richtig.' + (a.erklaerung ? ' ' + a.erklaerung : '');
      } else {
        rueck.textContent = a.hinweis || 'Noch nicht. Prüfen Sie zuerst Pronomen und Ergänzungen; ordnen Sie danach die Angaben.';
      }
      standSpeichern();
      zeichnen();
      rueck.hidden = false;
    });

    zurueck.addEventListener('click', () => {
      bau.classList.remove('richtig', 'falsch');
      rueck.hidden = true;
      gelegt.pop();
      standSpeichern();
      zeichnen();
    });

    neu.addEventListener('click', () => {
      const a = aufgabe();
      gelegt = [];
      bankfolge = mischen((a.teile || []).map(t => t.id));
      delete M.stand[schluessel('ok', a.id)];
      bau.classList.remove('richtig', 'falsch');
      rueck.hidden = true;
      standSpeichern();
      zeichnen();
    });

    weiter.addEventListener('click', () => {
      index = (index + 1) % aufgaben.length;
      laden();
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    laden();
  }

  /* Umformen: Ein Satz steht auf dem Bildschirm, die Lernenden schreiben ihn
     in eine andere Form (Aktiv → Passiv, Präsens → Perfekt …). Immer nur ein
     Satz, kein Zeitdruck. Nach einem Fehler kommt ein gezielter Hinweis. Ist der
     Fehler danach behoben und ein anderer übrig, kommt der nächste Hinweis; bleibt
     derselbe Fehler stehen, kommt die Lösung. Sätze, deren Lösung gezeigt wurde,
     kommen am Ende in einer Wiederholungsrunde noch einmal. Die Bilanz trennt:
     beim ersten Versuch richtig · nach Hinweis selbst korrigiert · noch einmal geübt.

     config: {
       anweisung: Standardauftrag unter dem Satz,
       meldungen: { <rolle>: Text, '<rolle>-artikel': Text, stellung, zuviel, gross, umlaut, optional },
       tipps:     { <typ>: Zusatztipp, wenn der Teil mit rolle 'kern' fehlt },
       aufgaben: [{
         id, satz,                       – Ausgangssatz
         loesung,                        – richtige Form (wird nach dem 2. Versuch gezeigt)
         weitere: [..],                  – optionale weitere richtige Fassungen
         optional: [..],                 – Wortgruppen, die zusätzlich stehen dürfen (etwa 'von Petra')
         teile: [{ text, rolle }],       – Teile der Lösung, in der Reihenfolge der Prüfung
         typ, anweisung, tipp            – optional
       }]
     }
     Fehlt ein Teil, meldet der Baustein die Rolle des ersten fehlenden Teils.
     Steht bei einer Wortgruppe nur das letzte Wort richtig da, gilt der Fehler
     als Artikelfehler ('<rolle>-artikel'). Groß- und Kleinschreibung sowie ae/oe/ue/ss
     statt ä/ö/ü/ß werden als richtig gewertet, aber freundlich angemerkt. */
  function umformen(zielId, config) {
    if (config && config.modus === 'etuede') return etuede(zielId, config);
    const box = document.getElementById(zielId);
    const aufgaben = (config && config.aufgaben) || [];
    if (!box || !aufgaben.length) return;

    M.teile.push({ art: 'umformen', name: zielId, anzahl: aufgaben.length, blatt: blattVon(zielId) });
    box.classList.add('umformen');
    const meld = Object.assign({
      stellung: 'Alle Wörter stimmen. Prüfen Sie die Reihenfolge.',
      zuviel: 'Da steht ein Wort zu viel.',
      gross: 'Denken Sie an die Großschreibung.',
      umlaut: 'Denken Sie an ä, ö, ü und ß.',
      optional: 'Geht auch.',
      komma: 'Denken Sie an das Komma.',
      leer: 'Schreiben Sie zuerst den ganzen Satz.',
      fehlt: 'Da fehlt noch etwas aus dem Ausgangssatz:',
      wort: 'Ein Wort stimmt noch nicht. Vergleichen Sie Wort für Wort mit dem Ausgangssatz.',
      optionalHinten: 'Die Wortgruppe „von …“ steht hier an der falschen Stelle. Am Ende stehen nur die Verben. Stellen Sie „von …“ vor das Partizip II oder lassen Sie es weg.'
    }, config.meldungen || {});
    const sprechen = config.modus === 'sprechen';
    const tipps = config.tipps || {};
    const nachId = {};
    aufgaben.forEach(a => { nachId[a.id] = a; });

    const kopf = document.createElement('p');
    kopf.className = 'umformen-fortschritt';
    const satz = document.createElement('p');
    satz.className = 'umformen-satz';
    const anweisung = document.createElement('p');
    anweisung.className = 'umformen-anweisung';
    const eingabe = document.createElement('input');
    eingabe.type = 'text';
    eingabe.className = 'luecke umformen-eingabe';
    eingabe.autocomplete = 'off';
    eingabe.spellcheck = false;
    eingabe.setAttribute('autocapitalize', 'off');
    eingabe.setAttribute('aria-label', 'Ihr Satz');
    const knoepfe = document.createElement('div');
    knoepfe.className = 'knopfreihe';
    const pruefen = document.createElement('button');
    pruefen.type = 'button'; pruefen.className = 'knopf'; pruefen.textContent = 'Prüfen';
    const weiter = document.createElement('button');
    weiter.type = 'button'; weiter.className = 'knopf'; weiter.textContent = 'Weiter';
    const vonvorn = document.createElement('button');
    vonvorn.type = 'button'; vonvorn.className = 'knopf umformen-vonvorn'; vonvorn.textContent = 'Von vorn beginnen';
    const geklappt = document.createElement('button');
    geklappt.type = 'button'; geklappt.className = 'knopf'; geklappt.textContent = 'Hat geklappt';
    const nochnicht = document.createElement('button');
    nochnicht.type = 'button'; nochnicht.className = 'knopf'; nochnicht.textContent = 'Noch einmal üben';
    if (sprechen) {
      pruefen.textContent = 'Lösung zeigen';
      knoepfe.appendChild(pruefen); knoepfe.appendChild(geklappt); knoepfe.appendChild(nochnicht);
    } else {
      knoepfe.appendChild(pruefen); knoepfe.appendChild(weiter);
    }
    knoepfe.appendChild(vonvorn);
    const rueck = document.createElement('p');
    rueck.className = 'rueckmeldung umformen-rueck';
    rueck.setAttribute('aria-live', 'polite');
    const ende = document.createElement('div');
    ende.className = 'umformen-ende';
    [kopf, satz, anweisung, eingabe, knoepfe, rueck, ende].forEach(el => box.appendChild(el));

    const SCHL = 'uf:' + zielId;
    function neuerStand() {
      return { phase: 'haupt', pos: 0, folge: aufgaben.map(a => a.id), ergebnis: {}, wdhErgebnis: {}, versuch: 0, stufe: -1, offen: false };
    }
    let S = M.stand[SCHL];
    if (!S || !Array.isArray(S.folge) || S.folge.some(id => !nachId[id])) S = neuerStand();
    if (!S.wdhErgebnis) S.wdhErgebnis = {};

    function speichernStand() {
      M.stand[SCHL] = S;
      M.stand['_' + zielId] = aufgaben.filter(a => S.ergebnis[a.id] === 'ok1' || S.ergebnis[a.id] === 'ok2' || S.wdhErgebnis[a.id] === 'ok').length;
      speichern();
      standZeigen();
    }

    /* Vergleich: Kleinbuchstaben, Umlaute ausgeschrieben, Satzzeichen am Ende weg. */
    function glatt(text) {
      return String(text || '').replace(/[.!?]+\s*$/, '').replace(/[„“"‚‘']/g, '').replace(/\s+/g, ' ').trim();
    }
    function ohneKomma(text) { return config.kommaOptional ? String(text).replace(/\s*,\s*/g, ' ').replace(/\s+/g, ' ') : text; }
    function vergleich(text) {
      return ohneKomma(glatt(text)).toLowerCase()
        .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
    }
    function richtigeFassungen(a) { return [a.loesung].concat(a.weitere || []); }
    /* Optionale Wortgruppe („von Petra“): erlaubt im Mittelfeld vor dem Partizip II und
       ganz vorn („Von Petra werden die Rechnungen geprüft“). Nicht erlaubt hinter dem
       Partizip II oder zwischen den Verben am Ende (seit 21.12.2026, Hinweis Leo). */
    function ohneOptional(text, a) {
      let t = ' ' + vergleich(text) + ' ';
      let gefunden = false, vorn = false, hinten = false;
      const part = (a.teile || []).find(x => x.rolle === 'partizip');
      (a.optional || []).forEach(o => {
        const v = ' ' + vergleich(o) + ' ';
        if (!t.includes(v)) return;
        if (t.endsWith(v)) return;                           /* am Satzende: bleibt stehen, Diagnose meldet es */
        if (t.startsWith(v)) { vorn = true; }
        else if (part) {
          const pi = t.indexOf(' ' + vergleich(part.text) + ' ');
          if (pi >= 0 && t.indexOf(v) > pi) hinten = true;
        }
        t = t.replace(v, ' '); gefunden = true;
      });
      return { text: t.replace(/\s+/g, ' ').trim(), gefunden: gefunden, vorn: vorn, hinten: hinten };
    }
    /* „Von Petra werden die Rechnungen geprüft“: Subjekt rückt hinter das konjugierte Verb. */
    function mitVorfeld(l, a) {
      const teile = a.teile || [];
      if (teile.length < 2 || teile[0].rolle !== 'subjekt') return null;
      const sub = vergleich(teile[0].text), verb = vergleich(teile[1].text), v = vergleich(l);
      if (!v.startsWith(sub + ' ' + verb + ' ')) return null;
      return verb + ' ' + sub + ' ' + v.slice((sub + ' ' + verb + ' ').length);
    }

    function bewerten(eingabeText, a) {
      if (!glatt(eingabeText)) return { ok: false, text: meld.leer, stufe: -1 };
      const roh = glatt(eingabeText);
      const o = ohneOptional(eingabeText, a);
      if (o.hinten) return { ok: false, text: meld.optionalHinten, stufe: (a.teile || []).length + 1 };
      const treffer = o.vorn
        ? richtigeFassungen(a).find(l => mitVorfeld(l, a) === o.text)
        : richtigeFassungen(a).find(l => vergleich(l) === o.text);
      if (treffer) {
        const zusatz = [];
        if (o.gefunden) zusatz.push(meld.optional);
        else if (roh !== glatt(treffer)) {
          if (config.kommaOptional && (roh.match(/,/g) || []).length < (glatt(treffer).match(/,/g) || []).length) zusatz.push(meld.komma);
          const ohne = x => ohneKomma(x).trim();
          const soll = ohne(glatt(treffer));
          const roh2 = ohne(roh);
          const ausgeschrieben = x => x.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss');
          if (roh2.toLowerCase() !== soll.toLowerCase()) zusatz.push(meld.umlaut);
          if (ausgeschrieben(roh2) !== ausgeschrieben(soll)) zusatz.push(meld.gross);
        }
        return { ok: true, text: zusatz.join(' ') };
      }
      /* Fallen: typische Fehlstellungen mit gezielter Meldung. */
      const falle = (a.fallen || []).find(f => vergleich(f.text) === o.text);
      if (falle) return { ok: false, text: falle.meldung, stufe: (a.teile || []).length + 1 };
      const d = diagnose(o.text, a);
      if (a.stellung && d.text === meld.stellung) d.text = a.stellung;
      return { ok: false, text: d.text, stufe: d.stufe };
    }

    function diagnose(t, a) {
      const s = ' ' + t + ' ';
      const teile = a.teile || [];
      /* stufe = Nummer des ersten fehlerhaften Teils; Stellung und Wort zu viel kommen danach.
         Steigt die Stufe von Versuch zu Versuch, wurde ein Fehler korrigiert und ein
         weiterer ist übrig – dann gibt es noch einen Hinweis statt der Lösung. */
      for (let i = 0; i < teile.length; i++) {
        const teil = teile[i];
        const v = vergleich(teil.text);
        if (s.includes(' ' + v + ' ')) continue;
        if (teil.meldung) return { stufe: i, text: teil.meldung };
        const woerter = v.split(' ');
        const kern = woerter[woerter.length - 1];
        if (woerter.length > 1 && s.includes(' ' + kern + ' ') && meld[teil.rolle + '-artikel']) return { stufe: i, text: meld[teil.rolle + '-artikel'] };
        let text = meld[teil.rolle] || meld.stellung;
        if (teil.rolle === config.tippRolle) {
          const extra = a.tipp || tipps[a.typ];
          if (extra) text += ' ' + extra;
        }
        return { stufe: i, text: text };
      }
      /* Alle Teile da: Fehlt etwas aus dem Ausgangssatz, steht etwas zu viel, oder stimmt nur die Reihenfolge nicht? */
      const sollW = vergleich(a.loesung).split(' ');
      const sollZeigen = glatt(ohneKomma(a.loesung)).split(' ');
      const rest = t.split(' ');
      const fehlt = [];
      sollW.forEach((w, i) => {
        const k = rest.indexOf(w);
        if (k >= 0) rest.splice(k, 1); else fehlt.push(sollZeigen[i] || w);
      });
      /* Stufen: fehlt/zu viel → teile.length, falsches Wort → +1, nur Reihenfolge → +2.
         So gibt es nach jeder Verbesserung noch einen Hinweis statt sofort der Lösung. */
      if (!fehlt.length && !rest.length) return { stufe: teile.length + 2, text: meld.stellung };
      if (fehlt.length && !rest.length) return { stufe: teile.length, text: meld.fehlt + ' „' + fehlt.join(' ').replace(/[,.;:!?]/g, '') + '“.' };
      if (!fehlt.length) return { stufe: teile.length, text: meld.zuviel };
      return { stufe: teile.length + 1, text: meld.wort };
    }

    function aktuelleListe() {
      return S.phase === 'wdh' ? S.wdh : S.folge;
    }
    function aktuelleAufgabe() { return nachId[aktuelleListe()[S.pos]]; }
    function richtigZahl() {
      return aufgaben.filter(a => S.ergebnis[a.id] === 'ok1').length;
    }

    function zeichnen() {
      const liste = aktuelleListe();
      const fertig = S.phase === 'ende';
      [satz, anweisung, eingabe, knoepfe].forEach(el => { el.hidden = fertig; });
      ende.hidden = !fertig;
      if (fertig) {
        rueck.hidden = true;
        const erst = richtigZahl();
        kopf.textContent = 'Geschafft';
        ende.innerHTML = '';
        const selbst = aufgaben.filter(a => S.ergebnis[a.id] === 'ok2').length;
        const geuebt = aufgaben.filter(a => S.ergebnis[a.id] === 'falsch').length;
        const p = document.createElement('p');
        p.className = 'umformen-bilanz';
        p.textContent = erst === aufgaben.length ? 'Alle ' + aufgaben.length + (sprechen ? ' Sätze auf Anhieb geklappt. Respekt!' : ' Sätze beim ersten Versuch richtig. Respekt!') : 'Ihre Bilanz';
        const liste = document.createElement('ul');
        liste.className = 'umformen-bilanzliste';
        if (erst < aufgaben.length) {
          (sprechen ? [[erst, 'auf Anhieb geklappt'], [geuebt, 'noch einmal geübt']]
                    : [[erst, 'beim ersten Versuch richtig'], [selbst, 'nach einem Hinweis selbst korrigiert'], [geuebt, 'noch einmal geübt']]).forEach(([n, text]) => {
            const li = document.createElement('li');
            const b = document.createElement('strong');
            b.textContent = n;
            li.appendChild(b);
            li.appendChild(document.createTextNode(' ' + text));
            liste.appendChild(li);
          });
        }
        const nochmal = document.createElement('button');
        nochmal.type = 'button'; nochmal.className = 'knopf'; nochmal.textContent = 'Noch einmal von vorn';
        nochmal.addEventListener('click', () => {
          S = neuerStand();
          S.folge = mischen(aufgaben.map(a => a.id));
          speichernStand(); zeichnen(); eingabe.focus();
        });
        ende.appendChild(p); if (liste.children.length) ende.appendChild(liste); ende.appendChild(nochmal);
        return;
      }
      const a = aktuelleAufgabe();
      kopf.textContent = (S.phase === 'wdh' ? 'Wiederholung · Satz ' : 'Satz ') + (S.pos + 1) + ' von ' + liste.length +
        (S.phase === 'wdh' ? '' : ' · ' + richtigZahl() + (sprechen ? ' auf Anhieb geklappt' : ' beim ersten Versuch richtig'));
      satz.textContent = a.satz;
      anweisung.textContent = a.anweisung || config.anweisung || '';
      anweisung.hidden = !anweisung.textContent;
      weiter.hidden = !S.offen;
      pruefen.hidden = S.offen;
      geklappt.hidden = nochnicht.hidden = !(sprechen && S.offen);
      if (sprechen) { eingabe.hidden = true; weiter.hidden = true; }
      vonvorn.hidden = S.phase === 'haupt' && S.pos === 0 && !S.versuch && !S.offen;
      eingabe.readOnly = S.offen;
    }

    function abschliessen(a, art) {
      if (S.phase === 'wdh') S.wdhErgebnis[a.id] = art === 'falsch' ? 'falsch' : 'ok';
      else S.ergebnis[a.id] = art;
      S.offen = true;
    }

    pruefen.addEventListener('click', () => {
      if (S.offen || S.phase === 'ende') return;
      const a = aktuelleAufgabe();
      if (sprechen) {
        S.offen = true;
        rueck.hidden = false;
        rueck.textContent = a.loesung;
        speichernStand(); zeichnen(); geklappt.focus();
        return;
      }
      const r = bewerten(eingabe.value, a);
      rueck.hidden = false;
      eingabe.classList.toggle('richtig', r.ok);
      eingabe.classList.toggle('falsch', !r.ok);
      if (r.ok) {
        abschliessen(a, S.versuch === 0 ? 'ok1' : 'ok2');
        rueck.textContent = 'Richtig.' + (r.text ? ' ' + r.text : '');
      } else if (!glatt(eingabe.value)) {
        rueck.textContent = r.text;
      } else if (S.versuch === 0) {
        S.versuch = 1; S.stufe = r.stufe;
        rueck.textContent = r.text + ' Versuchen Sie es noch einmal.';
      } else if (r.stufe > S.stufe) {
        S.versuch++; S.stufe = r.stufe;
        rueck.textContent = 'Gut, das stimmt jetzt. Aber: ' + r.text + ' Versuchen Sie es noch einmal.';
      } else {
        abschliessen(a, 'falsch');
        rueck.textContent = 'Noch nicht. Richtig ist: ' + a.loesung + ' Dieser Satz kommt am Ende noch einmal.';
        if (S.phase === 'wdh') rueck.textContent = 'Noch nicht. Richtig ist: ' + a.loesung;
      }
      speichernStand();
      zeichnen();
      if (S.offen) weiter.focus();
    });

    function naechste() {
      S.offen = false; S.versuch = 0; S.stufe = -1; S.pos++;
      eingabe.value = '';
      eingabe.classList.remove('richtig', 'falsch');
      rueck.hidden = true;
      if (S.pos >= aktuelleListe().length) {
        if (S.phase === 'haupt') {
          const wdh = S.folge.filter(id => S.ergebnis[id] === 'falsch');
          if (wdh.length) { S.phase = 'wdh'; S.wdh = wdh; S.pos = 0; }
          else S.phase = 'ende';
        } else S.phase = 'ende';
      }
    }
    function selbstEinschaetzung(ok) {
      if (!S.offen) return;
      const a = aktuelleAufgabe();
      if (S.phase === 'wdh') S.wdhErgebnis[a.id] = ok ? 'ok' : 'falsch';
      else S.ergebnis[a.id] = ok ? 'ok1' : 'falsch';
      naechste(); speichernStand(); zeichnen();
      if (S.phase !== 'ende') pruefen.focus();
    }
    geklappt.addEventListener('click', () => selbstEinschaetzung(true));
    nochnicht.addEventListener('click', () => selbstEinschaetzung(false));
    weiter.addEventListener('click', () => {
      if (!S.offen) return;
      naechste();
      speichernStand();
      zeichnen();
      if (S.phase !== 'ende') eingabe.focus();
    });

    /* Von vorn: zweimal klicken (Schutz vor versehentlichem Löschen), kein Browserdialog. */
    let vonvornScharf = null;
    vonvorn.addEventListener('click', () => {
      if (!vonvornScharf) {
        vonvorn.textContent = 'Wirklich alles löschen? Noch einmal klicken';
        vonvorn.classList.add('umformen-vonvorn--scharf');
        vonvornScharf = setTimeout(() => {
          vonvornScharf = null;
          vonvorn.textContent = 'Von vorn beginnen';
          vonvorn.classList.remove('umformen-vonvorn--scharf');
        }, 4000);
        return;
      }
      clearTimeout(vonvornScharf); vonvornScharf = null;
      vonvorn.textContent = 'Von vorn beginnen';
      vonvorn.classList.remove('umformen-vonvorn--scharf');
      S = neuerStand();
      eingabe.value = '';
      eingabe.classList.remove('richtig', 'falsch');
      rueck.hidden = true;
      speichernStand(); zeichnen(); eingabe.focus();
    });

    eingabe.addEventListener('input', () => { if (!S.offen) eingabe.classList.remove('richtig', 'falsch'); });
    eingabe.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      (S.offen ? weiter : pruefen).click();
    });

    rueck.hidden = true;
    if (S.offen && !sprechen) naechste();
    if (S.offen && sprechen) { rueck.hidden = false; rueck.textContent = aktuelleAufgabe() ? aktuelleAufgabe().loesung : ''; }
    speichernStand();
    zeichnen();
  }

  /* ====== Etüde: Umformen im Modus 'etuede' (Stangentraining) ======
     Lehrwerk.umformen('ziel-id', { modus: 'etuede', ... })
     Ganze Sätze selbst schreiben, immer wieder, bis es sitzt. Wer einen Fehler macht,
     sieht genau die Stelle und schreibt denselben Satz sofort noch einmal. Nach dem
     zweiten Fehler wird die Lösung gezeigt; sie verschwindet, sobald man tippt.
     Sätze mit Fehler kommen am Ende des Durchgangs wieder, bis sie sauber sitzen.
     Eine Stoppuhr läuft sichtbar mit (ohne Ton). Bestzeit zählt nur fehlerfrei.
     Zweiter Weg: laut sprechen im Takt (ruhig/mittel/zügig), die Lösung erscheint
     nach Ablauf des Takts.

     config: {
       anweisung:   Standardauftrag,
       rueckwaerts: Auftrag für die Gegenrichtung (optional; dann gibt es „Rückwärts“:
                    Lösung wird Ausgangssatz und umgekehrt),
       aufgaben: [{ id, satz, loesung, weitere: [..], anweisung, zurueck, fallen: [{ text, meldung }] }]
     }
     Kommas zählen (sie gehören zum Satz). Groß-/Kleinschreibung und ae/oe/ue/ss werden
     als richtig gewertet und freundlich angemerkt. Verbinder wie „deshalb“ dürfen nach
     Punkt oder Komma stehen; beide Fassungen werden automatisch akzeptiert. */
  function etuede(zielId, config) {
    const box = document.getElementById(zielId);
    const alle = (config && config.aufgaben) || [];
    if (!box || !alle.length) return;
    M.teile.push({ art: 'umformen', name: zielId, anzahl: alle.length, blatt: blattVon(zielId) });
    box.classList.add('umformen', 'etuede');
    const SCHL = 'et:' + zielId;
    const D = Object.assign({ durchgaenge: 0, sauber: 0, best: {}, letzte: null }, M.stand[SCHL] || {});
    if (!D.best) D.best = {};
    const kannZurueck = !!config.rueckwaerts;
    const nachId = {};
    alle.forEach(a => { nachId[a.id] = a; });
    const proRunde = config.proDurchgang && config.proDurchgang < alle.length ? config.proDurchgang : alle.length;

    /* Fehlerkiste (seitenübergreifend): Wer einen Satz falsch schreibt, bekommt ihn an späteren
       Tagen wieder. Heraus kommt er erst nach zwei richtigen Lösungen an zwei verschiedenen Tagen,
       die nicht der Fehlertag sind. Ein neuer Fehler setzt zurück. */
    const KISTE = 'lehrwerk-gym-kiste';
    function heute() {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    function kisteLesen() { try { return JSON.parse(localStorage.getItem(KISTE) || '{}') || {}; } catch (e) { return {}; } }
    function kisteSchreiben(k) { try { localStorage.setItem(KISTE, JSON.stringify(k)); } catch (e) { /* ohne Speicher geht es auch */ } }
    function kisteFehler(a) {
      if (config.kiste === false) return;
      const k = kisteLesen(), id = a.kisteId || a.id;
      k[id] = { seit: (k[id] && k[id].seit) || heute(), zuletzt: heute(), ok: [] };
      kisteSchreiben(k);
    }
    function kisteRichtig(a) {
      if (config.kiste === false) return;
      const k = kisteLesen(), id = a.kisteId || a.id, e = k[id], t = heute();
      if (!e || e.zuletzt === t) return;
      if (!e.ok.includes(t)) e.ok.push(t);
      if (e.ok.length >= 2) delete k[id];
      kisteSchreiben(k);
    }

    /* Strenge Trainerin Heike (zuschaltbar, gilt für alle Übungen): streng, nie entmutigend */
    const TRAINERIN = 'lehrwerk-gym-trainerin';
    function streng() { try { return localStorage.getItem(TRAINERIN) === 'streng'; } catch (e) { return false; } }
    const SPRUCH = {
      fehler1: ['Nä. Nochmal.', 'Konzentration. Nochmal.', 'Fast. Nochmal.', 'Dat war nix. Nochmal.'],
      fehler2: ['Ganz in Ruhe. Nochmal.', 'Genau hinschauen – dann klappt dat.', 'Lösung angucken, dann selber schreiben.'],
      gut: ['Gut.', 'Jawoll.', 'Weiter so.', 'Läuft.'],
      gutNachFehler: ['Na also! Geht doch!', 'Sehen Se. Geht doch.', 'Siehste – war gar nicht so schwer.'],
      sauber: ['Fehlerfrei! Jetzt gibt’s Kaffee.', 'Sauber. Morgen wieder.', 'Fehlerfrei. Da kann man nix sagen.']
    };
    function spruch(art) { const l = SPRUCH[art]; return l[Math.floor(Math.random() * l.length)]; }

    function el(tag, cls, text) {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text !== undefined) e.textContent = text;
      return e;
    }
    function knopf(text, cls) {
      const b = el('button', 'knopf' + (cls ? ' ' + cls : ''), text);
      b.type = 'button';
      return b;
    }
    function zeitText(ms) {
      const s = Math.round(ms / 1000);
      return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }

    /* ---- Vergleich ---- */
    const VERBINDER = ['deshalb', 'daher', 'deswegen', 'darum', 'trotzdem', 'dennoch', 'außerdem', 'sonst', 'dann', 'danach', 'vorher', 'seitdem', 'jedoch', 'also', 'folglich', 'zudem', 'stattdessen', 'inzwischen', 'anschließend'];
    function norm(w) {
      return String(w).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
    }
    function tokens(text) {
      return String(text || '').replace(/[„“"‚‘]/g, '').replace(/[.!?]+\s*$/, '')
        .replace(/([,;:.!?])/g, ' $1 ').split(/\s+/).filter(Boolean);
    }
    function varianten(text) {
      const out = [text];
      const p = text.match(/^(.*?[^.])\. (\S+)( .*)$/);
      if (p && VERBINDER.includes(p[2].toLowerCase())) out.push(p[1] + ', ' + p[2].charAt(0).toLowerCase() + p[2].slice(1) + p[3]);
      const k = text.match(/^(.*?), (\S+)( .*)$/);
      if (k && VERBINDER.includes(k[2].toLowerCase())) out.push(k[1] + '. ' + k[2].charAt(0).toUpperCase() + k[2].slice(1) + k[3]);
      return out;
    }
    function richtige(a, rw) {
      const basis = rw ? [a.zurueckLoesung || a.satz].concat(a.zurueckWeitere || []) : [a.loesung].concat(a.weitere || []);
      const out = [];
      basis.forEach(t => varianten(t).forEach(v => { if (!out.includes(v)) out.push(v); }));
      return out;
    }
    function quelle(a, rw) { return rw ? a.loesung : a.satz; }
    function auftrag(a, rw) { return rw ? (a.zurueck || config.rueckwaerts || '') : (a.anweisung || config.anweisung || ''); }
    function zeigeLoesung(a, rw) { return rw ? (a.zurueckLoesung || a.satz) : a.loesung; }

    function bewerten(text, a, rw) {
      const ist = tokens(text);
      if (!ist.length) return { leer: true };
      if (!rw) {
        const istJ = ist.map(norm).join(' ');
        const auch = (a.auchRichtig || []).find(x => tokens(x.text).map(norm).join(' ') === istJ);
        if (auch) return { ok: true, notiz: auch.notiz || '' };
      }
      let best = null;
      for (const l of richtige(a, rw)) {
        const soll = tokens(l);
        let i = 0;
        while (i < ist.length && i < soll.length && norm(ist[i]) === norm(soll[i])) i++;
        if (i === ist.length && i === soll.length) {
          let notiz = '';
          if (ist.some((w, j) => w.toLowerCase() !== soll[j].toLowerCase())) notiz = 'Denken Sie an ä, ö, ü und ß.';
          else if (ist.some((w, j) => w !== soll[j])) notiz = 'Denken Sie an die Großschreibung.';
          return { ok: true, notiz: notiz };
        }
        if (!best || i > best.i) best = { i: i, soll: soll };
      }
      const i = best.i, soll = best.soll;
      const istN = ist.map(norm), sollN = soll.map(norm);
      const gleich = istN.slice().sort().join(' ') === sollN.slice().sort().join(' ');
      const falle = !rw && (a.fallen || []).find(f => tokens(f.text).map(norm).join(' ') === istN.join(' '));
      let meldung;
      if (falle) meldung = falle.meldung;
      else if (gleich) meldung = 'Alle Wörter sind richtig. Ab hier stimmt die Reihenfolge nicht.';
      else if (i === ist.length) meldung = 'Bis hierher richtig. Es fehlt noch etwas.';
      else if (i === soll.length) meldung = 'Bis hierher richtig. Danach steht zu viel.';
      else if (soll[i] === ',') meldung = 'Hier fehlt ein Komma.';
      else if (ist[i] === ',' && soll.indexOf(',', i) > i) meldung = 'Hier fehlt noch etwas vor dem Komma.';
      else if (ist[i] === ',') meldung = 'Hier steht ein Komma zu viel.';
      else if (soll[i] === '.') meldung = VERBINDER.includes(sollN[i + 1] || '') ? 'Hier fehlt ein Punkt oder ein Komma.' : 'Hier endet der erste Satz. Es fehlt der Punkt.';
      else if (istN.slice(i + 1).includes(sollN[i])) meldung = 'Das Wort „' + soll[i] + '“ gehört hierher, nicht weiter hinten.';
      else meldung = 'Ab hier stimmt es nicht.';
      return { ok: false, i: i, ist: ist, meldung: meldung };
    }

    function markiert(ist, i) {
      const p = el('p', 'etuede-markiert');
      ist.forEach((w, j) => {
        if (j > 0 && !/^[,;:.!?]$/.test(w)) p.appendChild(document.createTextNode(' '));
        p.appendChild(el('span', j < i ? 'et-gut' : j === i ? 'et-hier' : 'et-rest', w));
      });
      if (i >= ist.length) {
        p.appendChild(document.createTextNode(' '));
        p.appendChild(el('span', 'et-hier et-luecke', '…'));
      }
      return p;
    }

    /* ---- Aufbau ---- */
    const start = el('div', 'etuede-start');
    const lauf = el('div', 'etuede-lauf');
    box.appendChild(start);
    box.appendChild(lauf);

    const kopf = el('div', 'etuede-kopf');
    const info = el('span', 'etuede-info');
    const uhr = el('span', 'etuede-uhr', '0:00');
    uhr.setAttribute('aria-label', 'Stoppuhr');
    kopf.appendChild(info); kopf.appendChild(uhr);
    const satzEl = el('p', 'umformen-satz');
    const auftragEl = el('p', 'umformen-anweisung');
    const eingabe = el('input', 'luecke umformen-eingabe');
    eingabe.type = 'text'; eingabe.autocomplete = 'off'; eingabe.spellcheck = false;
    eingabe.setAttribute('autocapitalize', 'off');
    eingabe.setAttribute('aria-label', 'Ihr Satz');
    const zeile = el('div', 'knopfreihe');
    const pruefen = knopf('Prüfen');
    const abbrechen = knopf('Abbrechen', 'etuede-leise');
    zeile.appendChild(pruefen); zeile.appendChild(abbrechen);
    const rueck = el('div', 'etuede-rueck');
    rueck.setAttribute('aria-live', 'polite');
    const takt = el('div', 'etuede-takt');
    const taktBalken = el('span');
    takt.appendChild(taktBalken);
    const loesungEl = el('p', 'etuede-sprech-loesung');
    const sprechZeile = el('div', 'knopfreihe');
    const pause = knopf('Pause');
    const stopp = knopf('Aufhören', 'etuede-leise');
    sprechZeile.appendChild(pause); sprechZeile.appendChild(stopp);
    [kopf, satzEl, auftragEl, takt, loesungEl, eingabe, zeile, sprechZeile, rueck].forEach(x => lauf.appendChild(x));
    lauf.hidden = true;

    /* ---- Startbild ---- */
    let gemischt = true;
    let tempo = 7000;
    let ergebnisText = null;
    function startZeichnen() {
      start.innerHTML = '';
      if (ergebnisText) {
        const e = el('div', 'etuede-ergebnis' + (ergebnisText.sauber ? ' etuede-ergebnis--sauber' : ''));
        e.appendChild(el('p', 'etuede-ergebnis-titel', ergebnisText.titel));
        if (ergebnisText.text) e.appendChild(el('p', '', ergebnisText.text));
        start.appendChild(e);
      }
      const st = el('p', 'etuede-stand');
      const teile = [(proRunde < alle.length ? proRunde + ' von ' + alle.length + ' Sätzen pro Durchgang' : alle.length + ' Sätze'), D.durchgaenge + (D.durchgaenge === 1 ? ' Durchgang' : ' Durchgänge'), D.sauber + ' fehlerfrei'];
      if (D.best.v) teile.push('Bestzeit ' + zeitText(D.best.v));
      if (D.best.r) teile.push('rückwärts ' + zeitText(D.best.r));
      st.textContent = teile.join(' · ');
      start.appendChild(st);

      const r1 = el('div', 'knopfreihe');
      const los = knopf(D.durchgaenge ? 'Noch einmal schreiben' : 'Schreiben – los');
      los.addEventListener('click', () => schreibenStarten(false));
      r1.appendChild(los);
      if (kannZurueck) {
        const zur = knopf('Rückwärts schreiben');
        zur.addEventListener('click', () => schreibenStarten(true));
        r1.appendChild(zur);
      }
      start.appendChild(r1);

      const r2 = el('div', 'knopfreihe etuede-optionen');
      const misch = el('label', 'etuede-schalter');
      const cb = el('input'); cb.type = 'checkbox'; cb.checked = gemischt;
      cb.addEventListener('change', () => { gemischt = cb.checked; });
      misch.appendChild(cb); misch.appendChild(document.createTextNode(' gemischte Reihenfolge'));
      r2.appendChild(misch);
      const tr = el('label', 'etuede-schalter');
      const cb2 = el('input'); cb2.type = 'checkbox'; cb2.checked = streng();
      cb2.addEventListener('change', () => { try { localStorage.setItem(TRAINERIN, cb2.checked ? 'streng' : 'freundlich'); } catch (e) { /* egal */ } });
      tr.appendChild(cb2); tr.appendChild(document.createTextNode(' Heike trainiert mit (streng, aber herzlich)'));
      r2.appendChild(tr);
      start.appendChild(r2);

      const r3 = el('div', 'knopfreihe etuede-sprechen');
      r3.appendChild(el('span', 'etuede-label', 'Laut im Takt:'));
      [['leicht', 10000], ['mittel', 7000], ['schwer', 5000], ['Schwergewicht', 3500]].forEach(([name, ms]) => {
        const b = knopf(name, 'etuede-tempo');
        b.setAttribute('aria-pressed', ms === tempo ? 'true' : 'false');
        b.addEventListener('click', () => { tempo = ms; sprechenStarten(false); });
        r3.appendChild(b);
      });
      if (kannZurueck) {
        const b = knopf('rückwärts', 'etuede-tempo');
        b.addEventListener('click', () => sprechenStarten(true));
        r3.appendChild(b);
      }
      start.appendChild(r3);
      start.hidden = false;
      lauf.hidden = true;
    }

    /* ---- Schreiben ---- */
    let R = null;
    let uhrTakt = null;
    function uhrZeigen() { if (R && R.start) uhr.textContent = zeitText(Date.now() - R.start); }
    function folgeNeu(ids) { return gemischt ? mischen(ids) : ids.slice(); }
    function runde() {
      const ids = alle.map(a => a.id);
      if (proRunde >= ids.length) return folgeNeu(ids);
      const wahl = mischen(ids).slice(0, proRunde);
      return gemischt ? wahl : ids.filter(id => wahl.includes(id));
    }

    function schreibenStarten(rw) {
      ergebnisText = null;
      R = { art: 'schreiben', rw: rw, liste: runde(), pos: 0, runde: 0, fehler: 0, fehlerIds: [], versuch: 0, start: null, offen: false };
      start.hidden = true; lauf.hidden = false;
      [takt, loesungEl, sprechZeile].forEach(x => { x.hidden = true; });
      [eingabe, zeile].forEach(x => { x.hidden = false; });
      uhr.textContent = '0:00';
      uhr.hidden = !D.sauber;
      satzZeigen();
    }
    function aktuelle() { return nachId[R.liste[R.pos]]; }
    function infoZeigen() {
      info.textContent = (R.runde ? 'Wiederholung · ' : '') + 'Satz ' + (R.pos + 1) + ' von ' + R.liste.length +
        (R.art === 'schreiben' ? ' · ' + R.fehler + (R.fehler === 1 ? ' Fehler' : ' Fehler') : '') + (R.rw ? ' · rückwärts' : '');
    }
    function satzZeigen() {
      const a = aktuelle();
      R.versuch = 0; R.offen = false;
      satzEl.textContent = quelle(a, R.rw);
      auftragEl.textContent = auftrag(a, R.rw);
      auftragEl.hidden = !auftragEl.textContent;
      eingabe.value = '';
      eingabe.readOnly = false;
      eingabe.classList.remove('richtig', 'falsch');
      rueck.innerHTML = '';
      infoZeigen();
      eingabe.focus();
    }
    function pruefenKlick() {
      if (!R || R.art !== 'schreiben' || R.offen) return;
      const a = aktuelle();
      const r = bewerten(eingabe.value, a, R.rw);
      if (r.leer) { rueck.innerHTML = ''; rueck.appendChild(el('p', 'etuede-meldung', 'Schreiben Sie den ganzen Satz.')); return; }
      if (!R.start) { R.start = Date.now(); uhrTakt = setInterval(uhrZeigen, 250); }
      rueck.innerHTML = '';
      if (r.ok) {
        R.offen = true;
        eingabe.classList.add('richtig'); eingabe.classList.remove('falsch');
        eingabe.readOnly = true;
        if (R.versuch === 0) kisteRichtig(a);
        const lob = streng() ? 'Heike: ' + spruch(R.versuch ? 'gutNachFehler' : 'gut') : (R.versuch ? 'Jetzt sitzt es.' : 'Sauber.');
        rueck.appendChild(el('p', 'etuede-meldung etuede-meldung--gut', lob + (r.notiz ? ' ' + r.notiz : '')));
        setTimeout(weiterSchreiben, R.versuch ? 900 : 550);
        return;
      }
      R.versuch++;
      R.fehler++;
      if (!R.fehlerIds.includes(a.id)) R.fehlerIds.push(a.id);
      kisteFehler(a);
      eingabe.classList.add('falsch'); eingabe.classList.remove('richtig');
      rueck.appendChild(markiert(r.ist, r.i));
      rueck.appendChild(el('p', 'etuede-meldung', r.meldung + ' ' + (streng() ? 'Heike: ' + spruch(R.versuch > 1 ? 'fehler2' : 'fehler1') : 'Noch einmal.')));
      if (R.versuch >= 2) {
        const l = el('p', 'etuede-loesung');
        l.appendChild(el('span', 'etuede-label', 'So heißt es: '));
        l.appendChild(document.createTextNode(zeigeLoesung(a, R.rw)));
        rueck.appendChild(l);
        rueck.appendChild(el('p', 'etuede-klein', 'Genau anschauen. Sobald Sie tippen, verschwindet die Lösung.'));
      }
      eingabe.value = '';
      infoZeigen();
      eingabe.focus();
    }
    function weiterSchreiben() {
      if (!R || R.art !== 'schreiben') return;
      R.pos++;
      if (R.pos < R.liste.length) { satzZeigen(); return; }
      const offen = R.fehlerIds.slice();
      if (offen.length && R.runde < 3) {
        R.runde++; R.liste = folgeNeu(offen); R.fehlerIds = []; R.pos = 0;
        satzZeigen();
        rueck.appendChild(el('p', 'etuede-meldung', offen.length === 1 ? 'Ein Satz kommt noch einmal.' : offen.length + ' Sätze kommen noch einmal.'));
        return;
      }
      schreibenEnde();
    }
    function schreibenEnde() {
      clearInterval(uhrTakt); uhrTakt = null;
      const zeit = R.start ? Date.now() - R.start : 0;
      const sauber = R.fehler === 0;
      const key = R.rw ? 'r' : 'v';
      D.durchgaenge++;
      let neu = false;
      if (sauber) {
        D.sauber++;
        if (!D.best[key] || zeit < D.best[key]) { D.best[key] = zeit; neu = true; }
      }
      D.letzte = { zeit: zeit, fehler: R.fehler, rw: R.rw };
      M.stand[SCHL] = D;
      M.stand['_' + zielId] = alle.length;
      speichern(); standZeigen();
      const erstesMal = sauber && D.sauber === 1;
      if (sauber && streng()) ergebnisText = { sauber: true, titel: 'Heike: ' + spruch('sauber'), text: 'Zeit: ' + zeitText(zeit) + (neu && !erstesMal ? ' – neue Bestzeit.' : '.') };
      else if (erstesMal) ergebnisText = { sauber: true, titel: 'Fehlerfrei! Genau das ist das Ziel.', text: 'Ab jetzt läuft die Stoppuhr mit. Wer möchte, wird beim nächsten Mal schneller – sicher bleibt wichtiger als schnell.' };
      else if (sauber) ergebnisText = { sauber: true, titel: 'Wieder fehlerfrei' + (neu ? ' – und neue Bestzeit: ' + zeitText(zeit) + '!' : ', in ' + zeitText(zeit) + '.'), text: neu ? 'Und morgen gleich noch einmal.' : 'Die Bestzeit liegt bei ' + zeitText(D.best[key]) + '. Langsam und sauber zählt genauso.' };
      else ergebnisText = { sauber: false, titel: streng() ? 'Heike: ' + R.fehler + ' Fehler. Den Durchgang machen wir noch mal.' : R.fehler + ' Fehler – kein Problem.', text: 'Noch einmal, bis der Durchgang fehlerfrei ist. Das Tempo ist dabei egal. Die Sätze mit Fehler kommen in den nächsten Tagen im Tagestraining wieder.' };
      R = null;
      startZeichnen();
    }
    pruefen.addEventListener('click', pruefenKlick);
    eingabe.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); pruefenKlick(); } });
    eingabe.addEventListener('input', () => {
      if (R && !R.offen) {
        eingabe.classList.remove('richtig', 'falsch');
        const l = rueck.querySelector('.etuede-loesung');
        if (l && eingabe.value) { l.remove(); const k = rueck.querySelector('.etuede-klein'); if (k) k.remove(); }
      }
    });
    abbrechen.addEventListener('click', () => { clearInterval(uhrTakt); uhrTakt = null; R = null; ergebnisText = null; startZeichnen(); });

    /* ---- Sprechen im Takt ---- */
    let taktZeit = null, pausiert = false, phase = null;
    function sprechenStarten(rw) {
      ergebnisText = null;
      R = { art: 'sprechen', rw: rw, liste: runde(), pos: 0, runde: 0, start: Date.now() };
      start.hidden = true; lauf.hidden = false;
      [eingabe, zeile].forEach(x => { x.hidden = true; });
      [takt, loesungEl, sprechZeile].forEach(x => { x.hidden = false; });
      rueck.innerHTML = '';
      pausiert = false; pause.textContent = 'Pause';
      uhr.hidden = false;
      clearInterval(uhrTakt); uhrTakt = setInterval(uhrZeigen, 250);
      sprechSatz();
    }
    function balken(ms) {
      taktBalken.style.transition = 'none';
      taktBalken.style.transform = 'scaleX(0)';
      void taktBalken.offsetWidth;
      taktBalken.style.transition = 'transform ' + ms + 'ms linear';
      taktBalken.style.transform = 'scaleX(1)';
    }
    function sprechSatz() {
      const a = aktuelle();
      satzEl.textContent = quelle(a, R.rw);
      auftragEl.textContent = auftrag(a, R.rw);
      auftragEl.hidden = !auftragEl.textContent;
      loesungEl.textContent = '';
      loesungEl.classList.remove('sichtbar');
      infoZeigen();
      phase = 'sprechen';
      balken(tempo);
      taktZeit = setTimeout(sprechAufloesen, tempo);
    }
    function sprechAufloesen() {
      const a = aktuelle();
      loesungEl.textContent = zeigeLoesung(a, R.rw);
      loesungEl.classList.add('sichtbar');
      phase = 'loesung';
      const ms = Math.max(2500, Math.round(tempo * 0.45));
      taktBalken.style.transition = 'none';
      taktZeit = setTimeout(sprechWeiter, ms);
    }
    function sprechWeiter() {
      R.pos++;
      if (R.pos < R.liste.length) { sprechSatz(); return; }
      clearInterval(uhrTakt); uhrTakt = null;
      const zeit = Date.now() - R.start;
      ergebnisText = { sauber: true, titel: 'Durchgang gesprochen: ' + R.liste.length + ' Sätze in ' + zeitText(zeit) + '.', text: 'Noch einmal – und dann einen Takt schneller.' };
      R = null;
      startZeichnen();
    }
    pause.addEventListener('click', () => {
      if (!R || R.art !== 'sprechen') return;
      if (!pausiert) {
        pausiert = true; clearTimeout(taktZeit); pause.textContent = 'Weiter';
        taktBalken.style.transition = 'none';
      } else {
        pausiert = false; pause.textContent = 'Pause';
        if (phase === 'sprechen') sprechAufloesen(); else sprechWeiter();
      }
    });
    stopp.addEventListener('click', () => { clearTimeout(taktZeit); clearInterval(uhrTakt); uhrTakt = null; R = null; ergebnisText = null; startZeichnen(); });

    startZeichnen();
  }

  /* Lückenklick: Ein Wort ist gegeben, die Lernenden klicken die Lücke an, in die es gehört.
     config: { frage: 'Wohin kommt', aufgaben: [{ id, einsetzen, woerter: [...], ende: '.', richtig: [Lückennummer],
               hinweis: 'Meldung bei falscher Lücke', erklaerung: 'ganzer Satz' }] }
     Lücke 0 steht vor dem ersten Wort, Lücke n nach dem letzten. */
  function lueckenklick(zielId, config) {
    const box = document.getElementById(zielId);
    const aufgaben = (config && config.aufgaben) || [];
    if (!box || !aufgaben.length) return;
    M.teile.push({ art: 'lueckenklick', name: zielId, anzahl: aufgaben.length, blatt: blattVon(zielId) });
    box.classList.add('lueckenklick');
    function zaehlen() {
      M.stand['_' + zielId] = aufgaben.filter(a => M.stand['lk:' + zielId + ':' + a.id]).length;
      speichern(); standZeigen();
    }
    aufgaben.forEach(a => {
      const div = document.createElement('div');
      div.className = 'frage';
      const kopf = document.createElement('p');
      kopf.className = 'situation';
      kopf.innerHTML = (config.frage || 'Wohin kommt') + ' <strong class="verb">' + a.einsetzen + '</strong>?';
      const satz = document.createElement('p');
      satz.className = 'lueckenklick-satz';
      const rueck = document.createElement('p');
      rueck.className = 'rueckmeldung';
      rueck.hidden = true;
      const slots = [];
      function slot(k) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'lueckenklick-slot'; b.textContent = '+';
        b.setAttribute('aria-label', 'Lücke ' + (k + 1));
        b.addEventListener('click', () => treffen(k, b));
        slots.push(b);
        return b;
      }
      function treffen(k, b) {
        if (div.dataset.fertig) return;
        rueck.hidden = false;
        if (a.richtig.includes(k)) {
          div.dataset.fertig = '1';
          slots.forEach(x => { if (x !== b) x.replaceWith(document.createTextNode(' ')); });
          b.textContent = a.einsetzen; b.classList.add('richtig'); b.disabled = true;
          rueck.innerHTML = '<strong>Richtig.</strong> ' + (a.erklaerung || '');
          M.stand['lk:' + zielId + ':' + a.id] = k;
          zaehlen();
        } else {
          b.classList.add('falsch');
          rueck.innerHTML = a.hinweis || 'Da nicht. Versuchen Sie eine andere Lücke.';
        }
      }
      a.woerter.forEach((w, k) => { satz.appendChild(slot(k)); satz.appendChild(document.createTextNode(' ' + w + ' ')); });
      satz.appendChild(slot(a.woerter.length));
      satz.appendChild(document.createTextNode(a.ende || '.'));
      div.appendChild(kopf); div.appendChild(satz); div.appendChild(rueck);
      box.appendChild(div);
      const gespeichert = M.stand['lk:' + zielId + ':' + a.id];
      if (gespeichert !== undefined && slots[gespeichert]) treffen(gespeichert, slots[gespeichert]);
    });
    zaehlen();
  }

  /* Würfelbude: Der Zufall setzt Person, Verb und Aufgabe zusammen; die Lernenden wählen die richtige Form.
     config: { verben: [['müssen', ['muss','musst','muss','müssen','müsst','müssen']], …],
               personen: [['Ich', 0, 'ich'], …],   // Anzeige, Formnummer 0–5, Erklärung
               aktionen: ['den Drucker hypnotisieren', …] }
     Ohne Lernstand: Es ist ein Spiel ohne Ende. */
  function wuerfelbude(zielId, config) {
    const box = document.getElementById(zielId);
    if (!box || !config) return;
    box.classList.add('wuerfelbude');
    box.innerHTML = '<p class="situation"></p><p class="wuerfelbude-satz" aria-live="polite"></p><div class="wahl"></div>' +
      '<p class="rueckmeldung" hidden aria-live="polite"></p><div class="knopfreihe"><button type="button" class="knopf">Würfeln 🎲</button></div><p class="wuerfelbude-stand"></p>';
    const info = box.querySelector('.situation'), satz = box.querySelector('.wuerfelbude-satz'),
      wahl = box.querySelector('.wahl'), rueck = box.querySelector('.rueckmeldung'),
      knopf = box.querySelector('.knopf'), stand = box.querySelector('.wuerfelbude-stand');
    const zufall = liste => liste[Math.floor(Math.random() * liste.length)];
    let letzte = '', fertig = false, versucht = false, gesamt = 0, erste = 0;
    function wuerfeln() {
      let p, v, a, schluessel;
      do { p = zufall(config.personen); v = zufall(config.verben); a = zufall(config.aktionen); schluessel = p[0] + v[0] + a; } while (schluessel === letzte);
      letzte = schluessel; fertig = false; versucht = false;
      const form = v[1][p[1]];
      info.textContent = 'Modalverb: ' + v[0] + (p[0] === 'Sie' ? ' · höfliche Anrede' : '');
      satz.textContent = p[0] + ' ___ ' + a + '.';
      rueck.hidden = true; wahl.replaceChildren();
      mischen([...new Set(v[1])]).forEach(f => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = f;
        b.addEventListener('click', () => {
          if (fertig) return;
          rueck.hidden = false;
          if (f === form) {
            fertig = true; gesamt++; if (!versucht) erste++;
            b.classList.add('richtig'); wahl.querySelectorAll('button').forEach(x => x.disabled = true);
            satz.textContent = p[0] + ' ' + form + ' ' + a + '.';
            rueck.textContent = 'Richtig! ' + p[2] + ' → ' + form + '.';
            stand.textContent = 'Beim ersten Versuch gelöst: ' + erste + ' von ' + gesamt;
            knopf.disabled = false;
          } else {
            versucht = true; b.classList.add('falsch'); b.disabled = true;
            rueck.textContent = 'Noch nicht. Die Person ist ' + p[2] + '. Welche Form passt dazu?';
          }
        });
        wahl.appendChild(b);
      });
      knopf.disabled = true;
    }
    knopf.addEventListener('click', wuerfeln);
    wuerfeln();
  }

  /* Externer Lernbaustein: Quizlet, Kahoot oder ein Video.
     Gemeinsam sind Platzhalter, bewusster Klick und Ausweichlink.
     Die Einbettungsadresse baut jeder Anbieter anders, deshalb steht die
     Umrechnung getrennt in ANBIETER.

     config: { anbieter: 'quizlet' | 'kahoot' | 'learningapps' | 'video',
               kennung:  Set-, Spiel- oder Video-Kennung,
               titel:    Überschrift,
               auftrag:  ein Satz, worauf zu achten ist,
               dauer:    optional, etwa '5 Min',
               modus:    optional, nur Quizlet: 'flashcards' | 'learn' | 'match' | 'test' }

     Vor dem Klick wird keine Verbindung zum Anbieter aufgebaut. */
  function kennung(wert) { return String(wert || '').replace(/[^\w\-]/g, ''); }
  function nurZiffern(wert) { return String(wert || '').replace(/\D/g, ''); }

  const ANBIETER = {
    quizlet: {
      name: 'Quizlet',
      /* Eingebettet wird über die reine Set-Nummer: /123456789/match/embed.
         Der öffentliche Link enthält zusätzlich den Set-Namen und lässt sich
         daraus nicht erraten, deshalb gehört er als fallbackUrl in die Konfiguration. */
      rahmen: c => 'https://quizlet.com/' + nurZiffern(c.kennung) +
                   '/' + (c.modus || 'flashcards') + '/embed?i=1&x=1jj1',
      offen: c => c.fallbackUrl || 'https://quizlet.com/' + nurZiffern(c.kennung),
      hoehe: 500
    },
    kahoot: {
      name: 'Kahoot',
      rahmen: c => 'https://embed.kahoot.it/' + kennung(c.kennung),
      offen: c => c.fallbackUrl || 'https://play.kahoot.it/v2/?quizId=' + kennung(c.kennung),
      hoehe: 560
    },
    /* Kahoot-Challenge: Die TN spielen allein, ohne Live-Spiel. Aus dem Einbettungscode
       von Kahoot braucht man die Spiel-PIN (kennung) und die challenge-id (challenge).
       Eine Challenge kann ein Ablaufdatum haben, das stellt man bei Kahoot ein. */
    'kahoot-challenge': {
      name: 'Kahoot',
      rahmen: c => 'https://kahoot.it/challenge/' + nurZiffern(c.kennung) +
                   '?challenge-id=' + encodeURIComponent(c.challenge || '') + '&embed=true',
      offen: c => c.fallbackUrl || 'https://kahoot.it/challenge/' + nurZiffern(c.kennung) +
                   '?challenge-id=' + encodeURIComponent(c.challenge || ''),
      hoehe: 600,
      breite: 440
    },
    learningapps: {
      name: 'LearningApps',
      rahmen: c => 'https://learningapps.org/watch?v=' + kennung(c.kennung),
      offen: c => c.fallbackUrl || 'https://learningapps.org/watch?v=' + kennung(c.kennung),
      hoehe: 500
    },
    /* Wordwall: kennung ist die lange Zeichenkette aus dem Einbettungscode
       (wordwall.net/de/embed/<kennung>?themeId=…&templateId=…). Thema und Vorlage
       stehen ebenfalls im Code und gehören als thema und vorlage in die Konfiguration. */
    wordwall: {
      name: 'Wordwall',
      rahmen: c => 'https://wordwall.net/de/embed/' + kennung(c.kennung) +
                   '?themeId=' + nurZiffern(c.thema || '1') + '&templateId=' + nurZiffern(c.vorlage || '') + '&fontStackId=0',
      offen: c => c.fallbackUrl || 'https://wordwall.net/de/embed/' + kennung(c.kennung) +
                   '?themeId=' + nurZiffern(c.thema || '1') + '&templateId=' + nurZiffern(c.vorlage || '') + '&fontStackId=0',
      hoehe: 480
    },
    video: {
      name: 'YouTube',
      /* youtube-nocookie und rel=0: kein Vorschlagskarussell fremder Kanäle */
      rahmen: c => 'https://www.youtube-nocookie.com/embed/' + kennung(c.kennung) +
                   '?rel=0&modestbranding=1' + (c.start ? '&start=' + Number(c.start) : '') +
                   (c.untertitel ? '&cc_load_policy=1&cc_lang_pref=de' : ''),
      offen: c => c.fallbackUrl || 'https://www.youtube.com/watch?v=' + kennung(c.kennung),
      hoehe: 0   // 0 bedeutet: Seitenverhältnis 16:9 statt fester Höhe
    }
  };

  function extern(zielId, config) {
    const box = document.getElementById(zielId);
    if (!box) return;
    const a = ANBIETER[config.anbieter];
    if (!a) return;

    box.classList.add('extern');
    const kopf = document.createElement('div');
    kopf.className = 'extern-kopf';
    kopf.innerHTML =
      '<span class="marke marke-extern">' + a.name + (config.dauer ? ' · ' + config.dauer : '') + '</span>' +
      '<h3>' + config.titel + '</h3>' +
      (config.auftrag ? '<p>' + config.auftrag + '</p>' : '');

    const flaeche = document.createElement('div');
    flaeche.className = 'extern-flaeche' + (a.hoehe ? '' : ' extern-video');
    if (a.hoehe) flaeche.style.minHeight = a.hoehe + 'px';

    const start = document.createElement('button');
    start.type = 'button';
    start.className = 'knopf';
    start.textContent = 'Bei ' + a.name + ' laden';
    start.addEventListener('click', () => {
      const rahmen = document.createElement('iframe');
      rahmen.src = a.rahmen(config);
      rahmen.title = config.titel + ' (' + a.name + ')';
      rahmen.loading = 'lazy';
      rahmen.setAttribute('allowfullscreen', '');
      rahmen.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      if (a.breite) { rahmen.style.maxWidth = a.breite + 'px'; rahmen.style.margin = '0 auto'; }
      flaeche.innerHTML = '';
      flaeche.appendChild(rahmen);
    });

    const hinweis = document.createElement('p');
    hinweis.className = 'extern-hinweis';
    hinweis.textContent = 'Beim Laden entsteht eine Verbindung zu ' + a.name + '. Vorher passiert nichts.';

    flaeche.appendChild(start);
    flaeche.appendChild(hinweis);

    const fuss = document.createElement('p');
    fuss.className = 'extern-fuss';
    const link = document.createElement('a');
    link.href = a.offen(config);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Stattdessen bei ' + a.name + ' öffnen';
    fuss.appendChild(link);

    box.appendChild(kopf);
    box.appendChild(flaeche);
    box.appendChild(fuss);
  }

  function teilStand(t) {
    if (t.art === 'auswahl') {
      return {
        richtig: t.fragen.filter(f => M.stand[t.name + ':' + f.id] && (f.richtig.includes(M.stand[t.name + ':' + f.id]) || (f.geht || []).includes(M.stand[t.name + ':' + f.id]))).length,
        gesamt: t.fragen.length
      };
    }
    return { richtig: M.stand['_' + t.name] || 0, gesamt: t.anzahl };
  }

  /* Gezählt wird nur der Lernabschnitt, der gerade offen ist. Eine Zahl über
     das ganze Modul hinweg wäre entmutigend und würde mit jedem neuen
     Abschnitt größer, ohne dass jemand etwas falsch gemacht hätte.
     Bis zu vier Aufgaben werden einzeln aufgeführt, danach nur die Summe. */
  function standText() {
    const jetzt = aktivesBlatt();
    const teile = jetzt ? M.teile.filter(t => t.blatt === jetzt) : M.teile;
    if (!teile.length) return '';
    if (teile.length > 4) {
      const summe = teile.reduce((a, t) => {
        const s = teilStand(t);
        a.richtig += s.richtig; a.gesamt += s.gesamt;
        return a;
      }, { richtig: 0, gesamt: 0 });
      return summe.richtig + ' von ' + summe.gesamt + ' Aufgaben in diesem Lernabschnitt';
    }
    return teile.map(t => {
      const s = teilStand(t);
      return s.richtig + ' von ' + s.gesamt;
    }).join(' · ');
  }

  function standZeigen() {
    const el = document.getElementById('stand');
    if (el && M.teile.length) el.textContent = 'Stand: ' + standText();
  }

  /* Erwartet optional die Knöpfe #zuruecksetzen und #kopieren sowie #stand. Einzelne Module können den Kopierknopf weglassen. */
  function abschluss() {
    standZeigen();

    const zurueck = document.getElementById('zuruecksetzen');
    if (zurueck) zurueck.addEventListener('click', () => {
      M.stand = {};
      speichern();
      location.reload();
    });

    const kopieren = document.getElementById('kopieren');
    if (kopieren) kopieren.addEventListener('click', () => {
      const text = document.title.split(' –')[0] + ', Stand vom ' +
        new Date().toLocaleDateString('de-DE') + '\n' + standText();
      navigator.clipboard.writeText(text).then(
        () => { kopieren.textContent = 'Kopiert'; },
        () => { window.prompt('Zum Kopieren markieren:', text); }
      );
    });
  }

  /* ====== Daten laden ====== */

  function laden(wurzel) {
    if (window.DATEN_INLINE) return Promise.resolve(window.DATEN_INLINE);
    if (window.BSKPlatform && typeof window.BSKPlatform.getContent === 'function') {
      return window.BSKPlatform.getContent().then(data => {
        if (!data) throw new Error('Inhaltsdatei nicht erreichbar');
        return data;
      });
    }
    return fetch(wurzel + 'inhalt.json').then(r => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
  }

  function fehler(box) {
    box.hidden = false;
    box.innerHTML = location.protocol === 'file:'
      ? '<p><strong>Lokale Vorschau:</strong> Beim Doppelklick darf der Browser keine Dateien nachladen. ' +
        'Im Ordner ein Terminal öffnen, <code>python3 -m http.server</code> starten und ' +
        '<code>http://localhost:8000</code> aufrufen. Auf GitHub Pages läuft es ohne diesen Schritt.</p>'
      : '<p><code>inhalt.json</code> fehlt oder enthält einen JSON-Fehler. ' +
        'Häufigste Ursache: ein Komma zu viel hinter dem letzten Eintrag.</p>';
  }

  /* ====== Bereichsseite ====== */

  /* Minutenangaben sagen bei mehrteiligen Modulen nichts Verlässliches und
     erscheinen deshalb nicht mehr auf der Karte. Andere Angaben, etwa
     „4 Lernabschnitte“ oder „Nachschlagen“, bleiben stehen. */
  function umfang(wert) {
    if (!wert || /^\s*\d+\s*Min\.?\s*$/i.test(wert)) return '';
    return '<span>' + wert + '</span>';
  }

  /* ====== Kurz erklärt ======
     Gruppen in inhalt.json dürfen eine Liste "videos" haben:
     { titel, beschreibung, datei, dauer, niveau } – datei ohne Endung,
     erwartet assets/video/<datei>.mp4 und assets/video/<datei>.jpg (Standbild).
     Kein Autoplay, Ton nur nach Klick; startet ein Video, halten die anderen an. */
  function videozeile(videos) {
    const wurzel = (document.body && document.body.dataset.root) || '';
    const zeile = document.createElement('section');
    zeile.className = 'kurz-erklaert';
    zeile.setAttribute('aria-label', 'Kurz erklärt: Videos');
    zeile.innerHTML = '<div class="kurz-erklaert__kopf"><span class="kurz-erklaert__marke">▶ ' + anzahl(videos.length, 'Video', 'Videos') + '</span>' +
      '<h3 class="kurz-erklaert__titel">Kurz erklärt</h3>' +
      '<p class="kurz-erklaert__unter">In gut einer Minute auf den Punkt.</p></div>';
    const raster = document.createElement('div');
    raster.className = 'videoreihe';
    videos.forEach(v => {
      const pfad = wurzel + 'assets/video/' + v.datei;
      const karte = document.createElement('article');
      karte.className = 'karte videokarte';
      karte.innerHTML = `
        <div class="videokarte__bild">
          <video preload="none" playsinline poster="${pfad}.jpg"><source src="${pfad}.mp4" type="video/mp4"></video>
          <button class="videokarte__play" type="button" aria-label="Video „${v.titel}“ abspielen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l15 8-15 8z"/></svg></button>
          ${v.dauer ? '<span class="videokarte__dauer">' + v.dauer + '</span>' : ''}
        </div>
        <h3>${v.titel}</h3>
        <p class="text">${v.beschreibung || ''}</p>
        <div class="meta"><span class="fk-Video">▶ Video</span>${v.niveau ? '<span>' + v.niveau + '</span>' : ''}</div>`;
      const bild = karte.querySelector('.videokarte__bild');
      const video = karte.querySelector('video');
      const los = () => {
        document.querySelectorAll('.videokarte video').forEach(a => { if (a !== video) a.pause(); });
        video.controls = true;
        bild.classList.add('laeuft');
        video.play();
      };
      karte.querySelector('.videokarte__play').addEventListener('click', ev => { ev.stopPropagation(); los(); });
      bild.addEventListener('click', () => { if (!bild.classList.contains('laeuft')) los(); });
      video.addEventListener('ended', () => { bild.classList.remove('laeuft'); video.controls = false; video.load(); });
      raster.appendChild(karte);
    });
    zeile.appendChild(raster);
    return zeile;
  }

  function bereich(id) {
    countdown();

    const ziel = document.getElementById('gruppen');
    const meldung = document.getElementById('meldung');
    document.body.dataset.bereich = id;

    laden('./').then(daten => {
      const b = daten.bereiche.find(x => x.id === id);
      if (!b) throw new Error('Bereich unbekannt');

      const titel = document.getElementById('bereich-titel');
      const text  = document.getElementById('bereich-text');
      if (titel) titel.innerHTML = '<em>' + b.label + '</em>';
      if (text) text.textContent = b.einleitung;
      document.title = b.label + ' – Berufssprachkurs';

      ziel.innerHTML = '';
      const offeneGruppen = geoeffnet();

      /* Was es noch nicht gibt, sehen die TN nicht. Mit ?lehrkraft=1 bleiben
         die Ankündigungen sichtbar, damit die Planung nicht verloren geht. */
      const lehrkraft = /[?&]lehrkraft=1/.test(location.search);
      const zeigbar = m => lehrkraft || m._available === true || (id === 'referenz' && m.pfad === 'hausaufgaben.html');
      let nr = -1;

      b.gruppen.forEach(g => {
        const module = g.module.filter(zeigbar);
        if (!module.length) return;
        nr++;
        const videos = Array.isArray(g.videos) ? g.videos : [];
        const sec = document.createElement('details');
        sec.className = 'gruppe';
        const gruppenId = id + '/' + g.titel;
        sec.open = offeneGruppen.includes(gruppenId);
        sec.addEventListener('toggle', () => {
          const liste = geoeffnet();
          const i = liste.indexOf(gruppenId);
          if (sec.open && i === -1) liste.push(gruppenId);
          if (!sec.open && i !== -1) liste.splice(i, 1);
          merkenOffen(liste);
        });

        /* Gezählt wird nur, was auch geöffnet werden kann. Sonst verspricht die
           Zeile Übungen, die es noch nicht gibt. */
        const zaehlung = {};
        g.module
          .filter(m => m._available === true || (id === 'referenz' && m.pfad === 'hausaufgaben.html'))
          .forEach(m => (m.fertigkeiten || []).forEach(f => zaehlung[f] = (zaehlung[f] || 0) + 1));
        const deckung = Object.keys(zaehlung).length
          ? ['Sprechen', 'Schreiben', 'Lesen', 'Hören']
              .filter(f => zaehlung[f]).map(f => f + ' ' + zaehlung[f]).join(' · ')
          : 'noch kein Material';

        sec.innerHTML = `
          <summary class="kopfzeile">
            <span class="nummer">${String(nr + 1).padStart(2, '0')}</span>
            <h2>${g.titel}</h2>
            <span class="anzahl">${anzahl(module.length, 'Modul', 'Module')}${videos.length ? ' · ' + anzahl(videos.length, 'Video', 'Videos') : ''}</span>
            <span class="deckung">${deckung}</span>
            <span class="pfeil" aria-hidden="true">▾</span>
          </summary>`;

        if (videos.length) sec.appendChild(videozeile(videos));

        const grid = document.createElement('div');
        grid.className = 'kartei';

        module.forEach(m => {
          const hausaufgabenBereich = id === 'referenz' && m.pfad === 'hausaufgaben.html';
          const offen = hausaufgabenBereich || m._available === true;
          const kennung = id + '/' + m.pfad;
          const fertig = erledigt().includes(kennung);

          const el = document.createElement(offen ? 'a' : 'div');
          el.className = 'karte' + (offen ? '' : ' in-arbeit') + (fertig ? ' erledigt' : '');
          if (offen) el.href = hausaufgabenBereich ? 'index.html#hausaufgaben' : id + '/' + m.pfad;

          const fk = (m.fertigkeiten || [])
            .map(f => '<span class="fk-' + f + '">' + f + '</span>').join('');

          const niveau = id === 'kurs' ? '' : `<span>${m.niveau}</span>`;
          el.innerHTML = `
            <h3>${m.titel}</h3>
            <p class="text">${m.beschreibung}</p>
            <div class="meta">${niveau}${umfang(m.dauer)}${fk}</div>
            ${offen ? (m._teilweise ? '<span class="status-hinweis">wächst noch</span>' : '') : '<span class="status-hinweis">Material wird ergänzt</span>'}`;

          if (offen && !hausaufgabenBereich && id !== 'kurs') {
            const haken = document.createElement('button');
            haken.type = 'button';
            haken.className = 'haken';
            haken.textContent = '✓';
            haken.title = m._teilweise ? 'Aktuellen Stand als erledigt markieren' : 'Als erledigt markieren';
            haken.setAttribute('aria-label', (m._teilweise ? 'Aktuellen Stand von Modul „' : 'Modul „') + m.titel + '“ als erledigt markieren');
            haken.addEventListener('click', ev => {
              ev.preventDefault(); ev.stopPropagation();
              const liste = erledigt();
              const i = liste.indexOf(kennung);
              if (i === -1) { liste.push(kennung); el.classList.add('erledigt'); }
              else { liste.splice(i, 1); el.classList.remove('erledigt'); }
              merken(liste);
            });
            el.appendChild(haken);
          }
          grid.appendChild(el);
        });

        sec.appendChild(grid);
        ziel.appendChild(sec);
      });

      const knopf = document.getElementById('alle-auf');
      if (knopf) {
        const stand = () => {
          const auf = [...ziel.querySelectorAll('details')].every(d => d.open);
          knopf.textContent = auf ? 'Alle zuklappen' : 'Alle aufklappen';
        };
        knopf.hidden = false;
        stand();
        knopf.addEventListener('click', () => {
          const zu = [...ziel.querySelectorAll('details')].some(d => !d.open);
          ziel.querySelectorAll('details').forEach(d => { d.open = zu; });
          stand();
        });
        ziel.addEventListener('toggle', stand, true);
      }
    }).catch(() => fehler(meldung));
  }

  /* ====== Gesprächsszene ======
     Lehrwerk.szene(zielId, zeilen) – zeilen: [{ wer:'nora', name:'Nora', text:'…', b:true }]
     wer = Dateiname in assets/figuren/, b:true = rechte Seite. text darf HTML enthalten.
     Gibt den HTML-Text zurück; mit zielId (oder Element) wird er gleich eingesetzt. */
  function szene(ziel, zeilen) {
    const wurzel = (document.body && document.body.dataset.root) || '';
    const html = '<div class="gespraech">' + zeilen.map(z =>
      '<div class="gespraech__zeile' + (z.b ? ' gespraech__zeile--b' : '') + '">' +
      (z.initial
        ? '<span class="gespraech__bild gespraech__bild--initial" aria-hidden="true">' + z.initial + '</span>'
        : '<img class="gespraech__bild" src="' + wurzel + 'assets/figuren/' + z.wer + '.webp" alt="">') +
      '<p class="gespraech__blase"><span class="gespraech__name">' + z.name + '</span>' + z.text + '</p></div>'
    ).join('') + '</div>';
    const el = typeof ziel === 'string' ? document.getElementById(ziel) : ziel;
    if (el) el.innerHTML = html;
    return html;
  }

  return { bereich, modul, reiter, auswahl, luecken, wortbank, zuordnen, gruppieren, satzfolge, umformen, lueckenklick, wuerfelbude, extern, frei, abstimmung, ergebnis, abschluss, szene };
})();
