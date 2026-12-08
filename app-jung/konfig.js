/* Version „Jung“: nur Oberflächen-Einstellungen. Alle Inhalte (Texte, Animationen, Hilfetexte)
 * kommen unverändert aus ../app/core.js und ../app/bauteile/*.js. */
'use strict';
(() => {
  const EN = (document.documentElement.lang || 'de').startsWith('en');
  const T = (de, en) => (EN ? en : de);
  const EMOJI = { widerstand: '🔥', kondensator: '🔋', spule: '🌀', diode: '🚦', led: '💡', zdiode: '🛡️',
    transistor: '🎚️', mosfet: '🚪', potentiometer: '🎛️', relais: '🧲' };
  const SPRUCH = EN ? { widerstand: 'The bouncer of the circuit', kondensator: 'The flash battery', spule: 'Hates sudden changes',
    diode: 'A one-way street for current', led: 'Current in – light out', zdiode: 'Keeps the voltage cool',
    transistor: 'Small current, big effect', mosfet: 'Switches with pure voltage', potentiometer: 'The twist control',
    relais: 'Switching by magnet – click!' } : { widerstand: 'Der Türsteher im Stromkreis', kondensator: 'Der Blitz-Akku', spule: 'Hasst plötzliche Änderungen',
    diode: 'Die Einbahnstraße für Strom', led: 'Strom rein – Licht raus', zdiode: 'Hält die Spannung cool',
    transistor: 'Kleiner Strom, große Wirkung', mosfet: 'Schaltet mit purer Spannung', potentiometer: 'Der Dreh-Regler',
    relais: 'Schalten per Magnet – klick!' };
  const SCHLUESSEL = 'jung-erkundet';
  const lies = () => { try { return JSON.parse(localStorage.getItem(SCHLUESSEL) || '[]'); } catch (e) { return []; } };
  const merke = (id) => { const l = lies(); if (!l.includes(id)) l.push(id); try { localStorage.setItem(SCHLUESSEL, JSON.stringify(l)); } catch (e) { } return l; };
  const zeigeFortschritt = (liste) => {
    const el = document.getElementById('fortschritt');
    const n = window.BT ? BT.liste.length : 10, k = liste.filter(id => !window.BT || BT.finde(id)).length;
    if (el) el.textContent = (k >= n ? '🏆 ' : '🧭 ') + k + ' / ' + n + T(' erkundet', ' explored');
  };

  window.BT_KONFIG = {
    startTitel: T('Elektronik? Easy! ⚡', 'Electronics? Easy! ⚡'),
    startText: T('Schieb die Regler, leg Schalter um und schau zu, was in den Bauteilen abgeht. Zeig mit der Maus auf die Schaltungen – jedes Teil erklärt sich selbst. Wähl dein erstes Bauteil:',
      'Move the sliders, flip the switches and watch what happens inside the components. Point at the circuits with your mouse – every part explains itself. Pick your first component:'),
    abschnittTitel: EN ? { aufbau: '🔧 What’s inside?', funktion: '⚙️ How it works', formeln: '🧮 Formulas & numbers',
      anwendungen: '🚀 Where is it used?', wechselwirkung: '🤝 Teamwork with other components' }
      : { aufbau: '🔧 Was steckt drin?', funktion: '⚙️ So funktioniert’s', formeln: '🧮 Formeln & Zahlen',
      anwendungen: '🚀 Wo steckt’s drin?', wechselwirkung: '🤝 Teamwork mit anderen Bauteilen' },
    simPraefix: '🎮 ',
    hilfeTipp: T('Zeig mit der Maus auf die Schaltung – jedes Teil erklärt sich selbst! (Handy: antippen, Tastatur: Tab)', 'Point at the circuit with your mouse – every part explains itself! (Phone: tap, keyboard: Tab)'),
    titelZusatz: T('Elektronik? Easy!', 'Electronics? Easy!'),
    themaSchluessel: 'thema-jung',
    navName: (b) => (EMOJI[b.id] || '⚡') + ' ' + b.name,
    kachelExtra: (b) => {
      const f = document.createDocumentFragment();
      const e = document.createElement('span'); e.className = 'emoji'; e.textContent = EMOJI[b.id] || '⚡';
      const s = document.createElement('span'); s.className = 'spruch'; s.textContent = SPRUCH[b.id] || '';
      f.append(e, s);
      return f;
    },
    nachStart(main) {
      document.body.dataset.bauteil = '';
      const l = lies(); zeigeFortschritt(l);
      main.querySelectorAll('.kachel').forEach(k => { if (l.includes(k.dataset.id)) k.classList.add('erkundet'); });
    },
    nachBauteil(b, main) {
      document.body.dataset.bauteil = b.id;
      zeigeFortschritt(merke(b.id));
      const i = BT.liste.indexOf(b), weiter = BT.liste[(i + 1) % BT.liste.length], zurueck = BT.liste[(i - 1 + BT.liste.length) % BT.liste.length];
      const nav = document.createElement('div'); nav.className = 'weiter-leiste';
      nav.innerHTML = `<a class="knopf-gross zurueck" href="#${zurueck.id}">← ${EMOJI[zurueck.id] || ''} ${zurueck.name}</a>`
        + `<a class="knopf-gross" href="#${weiter.id}">${T('Weiter', 'Next')}: ${EMOJI[weiter.id] || ''} ${weiter.name} →</a>`;
      main.append(nav);
    },
  };
})();
