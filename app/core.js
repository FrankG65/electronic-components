/* Bauteil-Simulator – Kern: Registrierung, SVG-Hilfen, Animationsschleife, Seitenaufbau.
 * Läuft ohne Build-Schritt und ohne Internet (auch per file://). */
'use strict';

const NS = 'http://www.w3.org/2000/svg';

const BT = window.BT = {
  liste: [],
  register(b) { this.liste.push(BT.uebersetzeBauteil(b)); },
  finde(id) { return this.liste.find(b => b.id === id); },
};

/* ---------- Sprache (de/en) ----------
 * Deutsch ist die Quellsprache. Englische Texte stehen in app/sprache/en.js (BT.EN: kurze Texte,
 * BT.EN_BAUTEIL: Inhalte je Bauteil). Texte mit eingesetzten Werten nutzen BT.T('deutsch', 'english').
 * Der Selbsttest der englischen Seiten meldet jeden Text ohne englische Entsprechung als Fehler. */
BT.sprache = (document.documentElement.lang || 'de').slice(0, 2);
/** Gruppen: [id, name_de, name_en, [bauteil-ids]] – kommt aus app/laden.js. */
BT.GRUPPEN = (window.BT_GRUPPEN || []).filter(g => g[3].length);
BT.gruppeVon = (id) => BT.GRUPPEN.find(g => g[3].includes(id));
BT.gruppenName = (g) => (BT.sprache === 'en' ? g[2] : g[1]);
/** Bauteile einer Gruppe in der Reihenfolge der Liste. */
BT.gruppenBauteile = (g) => g[3].map(id => BT.finde(id)).filter(Boolean);
BT.EN = {};
BT.DATENBLATT = BT.DATENBLATT || {};
/** Tabelle mit geprüften Datenblattwerten eines Bauteils (oder '' wenn keine vorliegen). */
BT.datenblattHtml = function (id) {
  const werte = BT.DATENBLATT[id];
  if (!werte || !werte.length) return '';
  const en = BT.sprache === 'en';
  const quellen = [];
  const zeilen = werte.map(w => {
    if (w.url && !quellen.some(q => q.url === w.url)) quellen.push(w);
    const beleg = w.status === 'geprüft'
      ? `<a class="beleg geprueft" href="${w.url}" target="_blank" rel="noopener">${en ? 'verified' : 'geprüft'}</a>`
      : `<span class="beleg richtwert">${en ? 'typical value' : 'Richtwert'}</span>`;
    return `<tr><td>${BT.subNurHtml(en ? w.name_en : w.name)}</td><td>${BT.subNurHtml(en ? w.wert_en : w.wert)}</td><td>${w.typ || '–'}</td><td>${beleg}</td></tr>`;
  }).join('');
  const liste = quellen.map(q => `<li>${q.hersteller}: <a href="${q.url}" target="_blank" rel="noopener">${q.typ}</a> (${en ? 'retrieved' : 'abgerufen'} ${q.abgerufen})</li>`).join('');
  return (en
    ? '<p>Values taken from the manufacturers’ datasheets. “verified” links to the datasheet the value was read from; “typical value” means a common value from the literature without a datasheet reference.</p>'
    : '<p>Werte aus den Datenblättern der Hersteller. „geprüft“ verweist auf das Datenblatt, aus dem der Wert stammt; „Richtwert“ bedeutet einen üblichen Wert aus der Fachliteratur ohne Datenblattbeleg.</p>')
    + `<table class="datenblatt"><tr><th>${en ? 'Rating' : 'Kennwert'}</th><th>${en ? 'Value' : 'Wert'}</th><th>${en ? 'Type' : 'Typ'}</th><th>${en ? 'Source' : 'Beleg'}</th></tr>${zeilen}</table>`
    + `<p class="klein"><b>${en ? 'Sources' : 'Quellen'}:</b></p><ul class="klein datenblatt-quellen">${liste}</ul>`;
};
BT.EN_BAUTEIL = {};
BT.fehlend = new Set();
BT.gesammelt = new Set();
BT._sammeln = new URLSearchParams(location.search).has('sammeln');
BT._fertig = new Set();
BT.T = function (de, en) {
  if (BT.sprache !== 'en') return de;
  if (BT._fertig.size > 100000) BT._fertig.clear();   // grosszügig: beim Leeren gingen sonst einmalig übersetzte Texte verloren
  BT._fertig.add(String(en));
  return en;
};
/** Kurzen deutschen Text übersetzen (nur in der englischen Fassung). */
BT.tr = function (s) {
  if (s == null) return s;
  const str = String(s);
  if (BT._sammeln) BT.gesammelt.add(str);
  if (BT.sprache !== 'en') return str;
  if (Object.prototype.hasOwnProperty.call(BT.EN, str)) return BT.EN[str];
  if (BT._fertig.has(str)) return str;
  if (/[A-Za-zÄÖÜäöüß]{4,}/.test(str.replace(/<[^>]+>/g, ''))) BT.fehlend.add(str);
  return str;
};
/** Inhalte eines Bauteils in die Zielsprache übernehmen (Name, Kurztext, Abschnitte, Animationstitel). */
BT.uebersetzeBauteil = function (b) {
  const db = BT.datenblattHtml(b.id);
  if (db) b.abschnitte.datenblatt = db;
  if (BT.sprache !== 'en') return b;
  const e = BT.EN_BAUTEIL[b.id];
  if (!e) { BT.fehlend.add('Inhalt fehlt für Bauteil: ' + b.id); return b; }
  b.name = e.name; b.kurz = e.kurz;
  for (const k in b.abschnitte) {
    if (k === 'datenblatt') continue;
    if (e.abschnitte && e.abschnitte[k]) b.abschnitte[k] = e.abschnitte[k];
    else BT.fehlend.add(`Abschnitt „${k}“ fehlt für Bauteil: ${b.id}`);
  }
  b.sims.forEach((sim, i) => {
    const es = (e.sims || [])[i];
    if (!es) { BT.fehlend.add(`Animation ${i + 1} fehlt für Bauteil: ${b.id}`); return; }
    sim.titel = es.titel; sim.beschreibung = es.beschreibung;
  });
  return b;
};

/* ---------- kleine Hilfen ---------- */

/** SVG-Element erzeugen und anhängen. */
BT.el = function (parent, tag, attrs = {}, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
};

BT.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
BT.lerp = (a, b, t) => a + (b - a) * t;

/** Zahl mit SI-Vorsatz und deutschem Dezimalkomma formatieren, z. B. 0.0123 A → „12,3 mA“. */
BT.fmt = function (v, einheit = '', stellen = 3) {
  if (!isFinite(v)) return '–';
  const ohneAbstand = einheit === '°' || einheit === '%';
  if (v === 0) return '0' + (ohneAbstand ? '' : ' ') + einheit;
  if (Math.abs(v) < 1e-13) return '≈ 0 ' + einheit;   // unter 0,1 pA bzw. 0,1 pV: praktisch null
  // Winkel, Prozent, Pegel und Temperaturen ohne SI-Vorsatz (kein „m°“ oder „k%“)
  if (['°', '%', 'dB', 'dBV', '°C', 'K', 'U/min'].includes(einheit)) {
    const dez = Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2;
    let s0 = v.toFixed(dez);
    if (s0.includes('.')) s0 = s0.replace(/0+$/, '').replace(/\.$/, '');
    s0 = s0.replace(/^-/, '−');
    return (BT.sprache === 'en' ? s0 : s0.replace('.', ',')) + (ohneAbstand ? '' : ' ') + einheit;
  }
  const vorsatz = [['T', 1e12], ['G', 1e9], ['M', 1e6], ['k', 1e3], ['', 1], ['m', 1e-3], ['µ', 1e-6], ['n', 1e-9], ['p', 1e-12]];
  const a = Math.abs(v);
  let p = vorsatz.find(([, f]) => a >= f * 0.9995) || vorsatz[vorsatz.length - 1];
  const x = v / p[1];
  let s = x.toPrecision(stellen);
  if (s.includes('e')) s = String(Number(s));
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  s = s.replace(/^-/, '−');                                    // echtes Minuszeichen statt Bindestrich
  return (BT.sprache === 'en' ? s : s.replace('.', ',')) + ' ' + p[0] + einheit;
};

/* ---------- Maus-Hilfe (Tooltips) für Schaltungsteile ---------- */

/** Gemeinsame Hilfetexte der Standard-Schaltsymbole (für beide Oberflächen). */
BT.HILFE_TYP = {
  R: [BT.T('Widerstand', 'Resistor'), BT.T('Begrenzt den Strom: Je größer R, desto kleiner der Strom (I = U / R). Dabei wird elektrische Energie in Wärme umgewandelt.', 'Limits the current: the larger R, the smaller the current (I = U / R). Electrical energy is turned into heat.')],
  C: [BT.T('Kondensator', 'Capacitor'), BT.T('Zwei leitende Platten, getrennt durch einen Isolator. Speichert Ladung im elektrischen Feld; Gleichstrom kann nicht hindurchfließen.', 'Two conducting plates separated by an insulator. Stores charge in the electric field; direct current cannot flow through it.')],
  L: [BT.T('Spule', 'Inductor (coil)'), BT.T('Aufgewickelter Draht. Erzeugt bei Stromfluss ein Magnetfeld und bremst jede Stromänderung (Selbstinduktion).', 'Coiled wire. A current through it creates a magnetic field, and it resists every change of current (self-induction).')],
  D: [BT.T('Diode', 'Diode'), BT.T('Elektrisches Ventil: leitet nur von der Anode (Dreieck) zur Kathode (Strich), und erst ab etwa 0,7 V.', 'Electrical valve: conducts only from the anode (triangle) to the cathode (bar), and only above about 0.7 V.')],
  LED: [BT.T('LED (Leuchtdiode)', 'LED (light-emitting diode)'), BT.T('Leuchtet, wenn Strom in Durchlassrichtung fließt (Dreieck → Strich). Braucht immer einen Vorwiderstand.', 'Lights up when current flows in the forward direction (triangle → bar). Always needs a series resistor.')],
  Z: [BT.T('Z-Diode', 'Zener diode'), BT.T('Wird in Sperrrichtung betrieben: Ab ihrer Z-Spannung leitet sie und hält so die Spannung fast konstant.', 'Operated in reverse direction: above its Zener voltage it conducts and keeps the voltage almost constant.')],
  bat: [BT.T('Batterie (Spannungsquelle)', 'Battery (voltage source)'), BT.T('Langer dünner Strich = Pluspol, kurzer dicker Strich = Minuspol. Sie treibt die Elektronen vom Minuspol durch den Stromkreis zum Pluspol.', 'Long thin line = positive terminal, short thick line = negative terminal. It drives the electrons from the negative terminal through the circuit to the positive terminal.')],
  lampe: [BT.T('Lampe', 'Lamp'), BT.T('Leuchtet, sobald Strom durch sie fließt.', 'Lights up as soon as current flows through it.')],
  quelle: [BT.T('Einstellbare Spannungsquelle', 'Adjustable voltage source'), BT.T('Liefert die Spannung, die du mit dem Regler einstellst.', 'Supplies the voltage you set with the slider.')],
  schalter: [BT.T('Schalter', 'Switch'), BT.T('Schließt oder unterbricht den Stromkreis. Nur bei geschlossenem Schalter kann Strom fließen.', 'Closes or opens the circuit. Current can only flow when the switch is closed.')],
};
BT.HILFE_DRAHT = [BT.T('Leitung (Kupferdraht)', 'Wire (copper)'), BT.T('Verbindet die Bauteile. Ihr Widerstand ist so klein, dass man ihn meist vernachlässigt.', 'Connects the components. Its resistance is so small that it can usually be neglected.')];
BT.HILFE_KNOTEN = [BT.T('Knotenpunkt', 'Junction'), BT.T('Hier verzweigt sich der Strom. Knotenregel: Was hineinfließt, fließt auch wieder hinaus.', 'The current splits here. Junction rule: whatever flows in also flows out.')];

/**
 * Hilfe an ein SVG-Element hängen. text darf eine Funktion sein (wird beim Anzeigen ausgewertet → aktuelle Werte).
 * opt.fokus = false: nicht per Tab-Taste anspringbar (z. B. für Leitungen).
 */
BT.hilfe = function (el, titel, text, opt = {}) {
  if (!el) return el;
  el._hilfe = { titel, text };
  el.classList.add('hat-hilfe');
  if (opt.fokus !== false) {
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', BT.tr(titel) + ': ' + (typeof text === 'function' ? '' : String(BT.tr(text)).replace(/<[^>]+>/g, '')));
  }
  return el;
};

/** Unsichtbare, größere Trefferfläche (damit dünne Teile leicht zu treffen sind). */
BT.treffer = (parent, x, y, b, h) => BT.el(parent, 'rect', { x, y, width: b, height: h, class: 'treffer' });

(function hilfeTooltip() {
  let tip = null, aktuell = null, touchTimer = null;
  const holeTip = () => {
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'hilfe-tip'; tip.setAttribute('role', 'tooltip');
      document.body.appendChild(tip);
    }
    return tip;
  };
  const zeige = (el, x, y) => {
    const t = holeTip(), hl = el._hilfe;
    const text = BT.tr(typeof hl.text === 'function' ? hl.text() : hl.text);
    t.innerHTML = `<b>${BT.subHtml(BT.tr(hl.titel))}</b><span>${BT.subNurHtml(text)}</span>`;
    t.classList.add('sichtbar');
    const b = t.offsetWidth, hoehe = t.offsetHeight;
    let left = x + 16, top = y + 18;
    if (left + b > innerWidth - 8) left = Math.max(8, x - b - 12);
    if (top + hoehe > innerHeight - 8) top = Math.max(8, y - hoehe - 12);
    t.style.left = left + 'px'; t.style.top = top + 'px';
    if (aktuell && aktuell !== el) aktuell.classList.remove('hilfe-aktiv');
    aktuell = el; el.classList.add('hilfe-aktiv');
  };
  const verstecke = () => {
    if (tip) tip.classList.remove('sichtbar');
    if (aktuell) aktuell.classList.remove('hilfe-aktiv');
    aktuell = null;
  };
  BT.hilfeZeigen = zeige; BT.hilfeVerstecken = verstecke;
  BT.hilfeTipText = () => (tip && tip.classList.contains('sichtbar') ? tip.textContent : '');
  const finde = (z) => (z && z.closest ? z.closest('.hat-hilfe') : null);
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const el = finde(e.target);
    if (el) zeige(el, e.clientX, e.clientY); else if (aktuell && !aktuell.matches(':focus')) verstecke();
  }, { passive: true });
  document.addEventListener('pointerdown', (e) => {
    const el = finde(e.target);
    if (e.pointerType !== 'touch') return;
    clearTimeout(touchTimer);
    if (el) { zeige(el, e.clientX, e.clientY); touchTimer = setTimeout(verstecke, 4000); } else verstecke();
  });
  document.addEventListener('focusin', (e) => {
    const el = finde(e.target);
    if (el && el._hilfe) { const r = el.getBoundingClientRect(); zeige(el, r.left + r.width / 2, r.bottom); }
  });
  document.addEventListener('focusout', (e) => { if (finde(e.target)) verstecke(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') verstecke(); });
  addEventListener('scroll', () => { if (aktuell && !aktuell.matches(':focus')) verstecke(); }, { passive: true });
})();

/* ---------- Schaltsymbole als Zweipole ---------- */

/**
 * Zeichnet einen Zweipol (Symbol nach DIN EN 60617) zwischen zwei Punkten inkl. Zuleitungen.
 * typ: R, C, Cel, L, D, LED, Z, bat, lampe, schalter, quelle
 * Rückgabe: { g, sym } – sym ist die Gruppe des eigentlichen Symbols (für Hervorhebungen).
 */
BT.zweipol = function (parent, typ, x1, y1, x2, y2, opt = {}) {
  const g = BT.el(parent, 'g', { class: 'zweipol ' + (opt.klasse || '') });
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const h = opt.halb || 20; // halbe Symbollänge
  BT.el(g, 'line', { x1, y1, x2: mx - ux * h, y2: my - uy * h, class: 'draht' });
  BT.el(g, 'line', { x1: mx + ux * h, y1: my + uy * h, x2, y2, class: 'draht' });
  const winkel = Math.atan2(dy, dx) * 180 / Math.PI;
  const s = BT.el(g, 'g', { transform: `translate(${mx},${my}) rotate(${winkel})` });
  const L = (a) => BT.el(s, 'line', Object.assign({ class: 'draht' }, a));
  switch (typ) {
    case 'R':
      BT.el(s, 'rect', { x: -h, y: -8, width: 2 * h, height: 16, class: 'symbol' });
      break;
    case 'C':
      L({ x1: -h, y1: 0, x2: -4, y2: 0 }); L({ x1: 4, y1: 0, x2: h, y2: 0 });
      L({ x1: -4, y1: -15, x2: -4, y2: 15, class: 'draht dick' });
      L({ x1: 4, y1: -15, x2: 4, y2: 15, class: 'draht dick' });
      break;
    case 'L':
      BT.el(s, 'rect', { x: -h, y: -7, width: 2 * h, height: 14, class: 'symbol gefuellt' });
      break;
    case 'Cel':   // gepolter Elektrolytkondensator: Pluspol (x1-Seite) offen, Minuspol gefüllt, „+“ am Pluspol
      L({ x1: -h, y1: 0, x2: -4, y2: 0 }); L({ x1: 4, y1: 0, x2: h, y2: 0 });
      L({ x1: -4, y1: -15, x2: -4, y2: 15, class: 'draht dick' });
      BT.el(s, 'rect', { x: 3, y: -15, width: 5, height: 30, class: 'symbol gefuellt' });
      BT.el(s, 'text', { x: -10, y: -18, class: 'klein-beschr', 'text-anchor': 'middle', transform: `rotate(${-Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI} -10 -18)` }, '+');
      break;
    case 'D': case 'LED': case 'Z':
      L({ x1: -h, y1: 0, x2: h, y2: 0 });
      BT.el(s, 'path', { d: 'M -9 -11 L 9 0 L -9 11 Z', class: 'symbol' });
      L({ x1: 9, y1: -11, x2: 9, y2: 11, class: 'draht dick' });
      if (typ === 'Z') L({ x1: 9, y1: 11, x2: 4, y2: 11, class: 'draht dick' });
      if (opt.varicap) L({ x1: 15, y1: -11, x2: 15, y2: 11, class: 'draht dick' });   // Kapazitätsdiode: zweite Platte
      if (typ === 'LED') {
        for (const o of [0, 8]) {
          L({ x1: -1 + o, y1: -14, x2: 7 + o, y2: -23, class: 'draht duenn' });
          BT.el(s, 'path', { d: `M ${7 + o} -23 l -6 1 l 3 4 z`, class: 'pfeilspitze' });
        }
      }
      break;
    case 'bat':
      L({ x1: -h, y1: 0, x2: -3, y2: 0 }); L({ x1: 4, y1: 0, x2: h, y2: 0 });
      L({ x1: -3, y1: -16, x2: -3, y2: 16, class: 'draht dick' }); // Pluspol (lang)
      L({ x1: 4, y1: -8, x2: 4, y2: 8, class: 'draht dicker' });   // Minuspol (kurz)
      break;
    case 'lampe':
      BT.el(s, 'circle', { cx: 0, cy: 0, r: h * 0.7, class: 'symbol' });
      L({ x1: -h * 0.5, y1: -h * 0.5, x2: h * 0.5, y2: h * 0.5 });
      L({ x1: -h * 0.5, y1: h * 0.5, x2: h * 0.5, y2: -h * 0.5 });
      L({ x1: -h, y1: 0, x2: -h * 0.7, y2: 0 }); L({ x1: h * 0.7, y1: 0, x2: h, y2: 0 });
      break;
    case 'quelle':
      BT.el(s, 'circle', { cx: 0, cy: 0, r: h * 0.7, class: 'symbol' });
      if (opt.wechsel) {
        // Wechselspannungsquelle nach DIN EN 60617: Sinuslinie im Kreis, quer zur Leitung lesbar
        const r = h * 0.45;
        BT.el(s, 'path', { d: `M ${-r} 0 C ${-r / 2} ${-r * 1.1}, 0 ${-r * 1.1}, 0 0 S ${r / 2} ${r * 1.1}, ${r} 0`,
          class: 'draht', fill: 'none', transform: 'rotate(90)' });
      } else {
        L({ x1: -h * 0.7, y1: 0, x2: h * 0.7, y2: 0 });   // Gleichspannungsquelle: Strich in Leitungsrichtung
      }
      L({ x1: -h, y1: 0, x2: -h * 0.7, y2: 0 }); L({ x1: h * 0.7, y1: 0, x2: h, y2: 0 });
      break;
    case 'schalter': {
      BT.el(s, 'circle', { cx: -h, cy: 0, r: 3, class: 'knoten' });
      BT.el(s, 'circle', { cx: h, cy: 0, r: 3, class: 'knoten' });
      const hebel = L({ x1: -h, y1: 0, x2: h, y2: -14, class: 'draht dick schalthebel' });
      s.setAttribute('data-h', h);
      g.setzen = (zu) => hebel.setAttribute('y2', zu ? 0 : -14);
      break;
    }
  }
  // Zusatzteile gehören zum Symbol und werden deshalb in dessen eigenem Koordinatensystem
  // gezeichnet (Mitte = 0, Symbol reicht von −h bis +h). So können sie nicht verrutschen.
  // kern: 1 oder 2 Striche über dem Symbol (Eisen- bzw. Ferritkern einer Spule).
  if (opt.kern) {
    const anzahl = opt.kern === true ? 1 : opt.kern;
    for (let i = 0; i < anzahl; i++) L({ x1: -h, y1: -12 - i * 6, x2: h, y2: -12 - i * 6, class: 'draht' });
  }
  BT.treffer(s, -h - 4, -24, 2 * h + 8, 48);
  if (opt.hilfe !== false) {
    const [titel, text] = opt.hilfe || BT.HILFE_TYP[typ] || [typ, ''];
    BT.hilfe(g, titel, opt.hilfeText || text);
  }
  BT.anschluss(g, x1, y1); BT.anschluss(g, x2, y2);
  return { g, sym: s, a: [x1, y1], b: [x2, y2] };
};

/* ---------- Anschlusspunkte: Grundlage der automatischen Geometrieprüfung ---------- */

/** Merkt einen Anschlusspunkt (Pin, Knoten, Leitungsende) am zugehörigen SVG.
 *  Die Prüfung im Selbsttest verlangt, dass jedes Leitungsende auf einem solchen Punkt liegt. */
BT.anschluss = function (el, x, y) {
  const alt = el.dataset.pins ? el.dataset.pins + ';' : '';
  el.dataset.pins = alt + x.toFixed(2) + ',' + y.toFixed(2);
  return el;
};

/** Alle Anschlusspunkte eines Bildes aus dem fertigen SVG einsammeln (immer der aktuelle Stand). */
BT.punkteSammeln = function (svg) {
  const punkte = [];
  for (const el of svg.querySelectorAll('[data-pins]'))
    for (const p of el.dataset.pins.split(';')) { const [x, y] = p.split(',').map(Number); punkte.push([x, y]); }
  for (const k of svg.querySelectorAll('circle.knoten')) punkte.push([+k.getAttribute('cx'), +k.getAttribute('cy')]);
  return punkte;
};

/** Lötpunkt/Knoten zeichnen. */
BT.knoten = (parent, x, y) => BT.anschluss(BT.hilfe(BT.el(parent, 'circle', { cx: x, cy: y, r: 3.5, class: 'knoten' }), ...BT.HILFE_KNOTEN, { fokus: false }), x, y);

/** Text (Beschriftung) zeichnen. */
BT.text = function (parent, x, y, t, klasse = 'beschr', anker = 'middle') {
  const e = BT.el(parent, 'text', { x, y, class: klasse, 'text-anchor': anker });
  BT.setText(e, t);
  return e;
};

/** Text setzen; „X_Y“ wird als X mit tiefgestelltem Y dargestellt (z. B. R_V, U_aus). */
BT.setText = function (e, t) {
  t = String(BT.tr(t));
  if (e._t === t) return;
  e._t = t;
  if (!t.includes('_')) { e.textContent = t; return; }
  e.textContent = '';
  t.split(/(_[A-Za-z0-9äöüÄÖÜ,]+)/).forEach(teil => {
    if (!teil) return;
    if (teil[0] === '_') BT.el(e, 'tspan', { 'baseline-shift': 'sub', 'font-size': '75%' }, teil.slice(1));
    else BT.el(e, 'tspan', {}, teil);
  });
};

/** Gleiche Umwandlung für HTML-Text. */
/** Nur Tiefstellung, HTML bleibt erhalten (für Beschreibungstexte). */
BT.subNurHtml = (t) => String(t || '').replace(/([A-Za-zβτ])_([A-Za-z0-9,]+)/g, '$1<sub>$2</sub>');
BT.subHtml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/_([A-Za-z0-9äöüÄÖÜ,]+)/g, '<sub>$1</sub>');

/** Linienzug aus Punktliste. */
BT.draht = function (parent, punkte, klasse = 'draht') {
  const g = BT.el(parent, 'g');
  const pts = punkte.map(p => p.join(',')).join(' ');
  const linie = BT.el(g, 'polyline', { points: pts, class: klasse, fill: 'none' });
  BT.el(g, 'polyline', { points: pts, class: 'treffer-linie', fill: 'none' });
  // Enden merken: Die Geometrieprüfung verlangt, dass sie auf einem Anschlusspunkt liegen.
  linie.dataset.enden = JSON.stringify([punkte[0], punkte[punkte.length - 1]]);
  BT.anschluss(g, ...punkte[0]); BT.anschluss(g, ...punkte[punkte.length - 1]);
  return BT.hilfe(g, ...BT.HILFE_DRAHT, { fokus: false });
};

/* ---------- Teilchenfluss entlang eines Pfades ---------- */

BT.Fluss = class {
  /** d: SVG-Pfad, n: Anzahl Teilchen, opt.teilchen: CSS-Klasse (e = Elektron, h = Loch) */
  constructor(parent, d, n, opt = {}) {
    this.g = BT.el(parent, 'g', { class: 'fluss' });
    this.pfad = BT.el(this.g, 'path', { d, fill: 'none', stroke: 'none' });
    this.len = this.pfad.getTotalLength() || 1;
    this.n = n; this.pos = 0; this.v = 0;
    this.punkte = [];
    for (let i = 0; i < n; i++) this.punkte.push(BT.el(this.g, 'circle', { r: opt.r || 3.6, class: opt.teilchen || 'e' }));
    this.step(0);
  }
  /** Geschwindigkeit in Pixel/Sekunde (negativ = rückwärts). */
  setV(v) { this.v = v; }
  step(dt) {
    this.pos = (this.pos + this.v * dt) % this.len;
    if (this.pos < 0) this.pos += this.len;
    const ab = this.len / this.n;
    for (let i = 0; i < this.n; i++) {
      const p = this.pfad.getPointAtLength((this.pos + i * ab) % this.len);
      this.punkte[i].setAttribute('cx', p.x.toFixed(1));
      this.punkte[i].setAttribute('cy', p.y.toFixed(1));
    }
  }
  sichtbar(an) { this.g.style.opacity = an ? 1 : 0.12; }
};

/** Elektronengeschwindigkeit (Pixel/s) aus Strom, logarithmisch gestaucht, damit kleine und große Ströme sichtbar bleiben. */
BT.vAusStrom = function (I, Iref = 0.01) {
  const a = Math.abs(I);
  if (a < Iref * 1e-4) return 0;
  const v = 40 * (1 + Math.log10(a / Iref) / 2) + 40;
  return Math.sign(I) * BT.clamp(v, 6, 260);
};

/* ---------- Diagramme ---------- */

/** Zeitverlauf (wie ein Oszilloskop). */
BT.Zeitgraph = class {
  constructor(parent, o) {
    Object.assign(this, { spanne: 10, ymin: 0, ymax: 1, kurven: [{ klasse: 'kurve1' }] }, o);
    this.g = BT.el(parent, 'g', { class: 'graph' });
    const { x, y, b, h } = this;
    BT.el(this.g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    for (let i = 1; i < 4; i++) BT.el(this.g, 'line', { x1: x, x2: x + b, y1: y + h * i / 4, y2: y + h * i / 4, class: 'gitter' });
    if (this.titel) BT.text(this.g, x, y - 6, this.titel, 'graph-titel', 'start');   // über dem Rahmen, damit die Kurven frei bleiben
    BT.text(this.g, x - 4, y + 10, this.ymaxText ?? String(this.ymax), 'achse', 'end');
    BT.text(this.g, x - 4, y + h, this.yminText ?? String(this.ymin), 'achse', 'end');
    BT.text(this.g, x + b, y + h + 14, 't →', 'achse', 'end');
    if (this.ymin < 0 && this.ymax > 0) {
      const y0 = this.yp(0);
      BT.el(this.g, 'line', { x1: x, x2: x + b, y1: y0, y2: y0, class: 'nulllinie' });
    }
    this.linien = this.kurven.map(k => BT.el(this.g, 'polyline', { class: 'kurve ' + k.klasse, fill: 'none' }));
    BT.hilfe(this.g, this.hilfeTitel || BT.T('Zeitdiagramm', 'Time diagram'), this.hilfe || BT.T('Zeigt wie ein Oszilloskop, wie sich die Werte mit der Zeit ändern. Rechts ist „jetzt“, links liegt die Vergangenheit. Kurven: ' + this.kurven.map(k => k.name).filter(Boolean).join(', ') + '.', 'Like an oscilloscope, it shows how the values change over time. “Now” is on the right, the past is on the left. Curves: ' + this.kurven.map(k => BT.tr(k.name)).filter(Boolean).join(', ') + '.'));
    this.daten = [];
    let lx = x + b - 6;
    for (let i = this.kurven.length - 1; i >= 0; i--) {
      const k = this.kurven[i];
      if (!k.name) continue;
      const t = BT.text(this.g, lx, y - 6, k.name, 'legende ' + k.klasse, 'end');
      lx -= k.name.length * 7 + 14;
    }
  }
  yp(v) { return this.y + this.h - (BT.clamp(v, this.ymin, this.ymax) - this.ymin) / (this.ymax - this.ymin) * this.h; }
  add(t, werte) {
    this.daten.push([t, werte]);
    while (this.daten.length && this.daten[0][0] < t - this.spanne) this.daten.shift();
    const t0 = t - this.spanne;
    this.linien.forEach((l, k) => {
      l.setAttribute('points', this.daten.map(([ti, w]) =>
        (this.x + (ti - t0) / this.spanne * this.b).toFixed(1) + ',' + this.yp(w[k]).toFixed(1)).join(' '));
    });
  }
  leeren() { this.daten = []; }
};

/** Statische Kennlinie y = fn(x) mit beweglichem Arbeitspunkt. */
BT.Kennlinie = class {
  constructor(parent, o) {
    Object.assign(this, { n: 200 }, o);
    this.g = BT.el(parent, 'g', { class: 'graph' });
    const { x, y, b, h } = this;
    BT.el(this.g, 'rect', { x, y, width: b, height: h, class: 'graph-flaeche' });
    const x0 = this.xp(0), y0 = this.yp(0);
    if (this.xmin < 0 && this.xmax > 0) BT.el(this.g, 'line', { x1: x0, x2: x0, y1: y, y2: y + h, class: 'nulllinie' });
    if (this.ymin < 0 && this.ymax > 0) BT.el(this.g, 'line', { x1: x, x2: x + b, y1: y0, y2: y0, class: 'nulllinie' });
    // Titel über dem Rahmen, Achsenname darüber – sonst überlagern sie sich
    if (this.titel) BT.text(this.g, x, y - 6, this.titel, 'graph-titel', 'start');
    if (this.xname) BT.text(this.g, x + b, y + h + 15, this.xname, 'achse', 'end');
    if (this.yname) BT.text(this.g, x, this.titel ? y - 26 : y - 6, this.yname, 'achse', 'start');   // Abstand reicht auch für Tiefstellungen
    this.kurve = BT.el(this.g, 'polyline', { class: 'kurve kurve1', fill: 'none' });
    this.punkt = BT.el(this.g, 'circle', { r: 6, class: 'arbeitspunkt' });
    BT.hilfe(this.g, this.hilfeTitel || (this.titel ? BT.T('Kennlinie: ' + this.titel, 'Characteristic: ' + BT.tr(this.titel)) : BT.T('Kennlinie', 'Characteristic curve')), this.hilfe || BT.T('Zeigt den Zusammenhang zweier Größen des Bauteils. Der orange Punkt ist der aktuelle Arbeitspunkt – er wandert mit, wenn du die Regler bewegst.', 'Shows how two quantities of the component are related. The orange dot is the current operating point – it moves when you change the sliders.'));
    this.setFn(this.fn);
  }
  xp(v) { return this.x + (v - this.xmin) / (this.xmax - this.xmin) * this.b; }
  yp(v) { return this.y + this.h - (BT.clamp(v, this.ymin, this.ymax) - this.ymin) / (this.ymax - this.ymin) * this.h; }
  setFn(fn) {
    this.fn = fn;
    const p = [];
    // Die Kurve endet dort, wo sie den Rahmen verlässt – statt als Waagerechte am Rand weiterzulaufen
    let draussen = false;
    for (let i = 0; i <= this.n; i++) {
      const xv = this.xmin + (this.xmax - this.xmin) * i / this.n;
      const yv = fn(xv);
      const aus = !(yv >= this.ymin && yv <= this.ymax);
      if (aus && draussen) continue;          // schon außerhalb: nichts zeichnen
      p.push(this.xp(xv).toFixed(1) + ',' + this.yp(yv).toFixed(1));
      if (aus && p.length > 1) break;         // gerade hinausgelaufen: am Rand enden
      draussen = aus;
    }
    this.kurve.setAttribute('points', p.join(' '));
  }
  setPunkt(xv, yv) {
    // Der Punkt (Radius 6) bleibt ganz im Rahmen, auch am Anschlag eines Reglers
    const r = 6;
    this.punkt.setAttribute('cx', BT.clamp(this.xp(BT.clamp(xv, this.xmin, this.xmax)), this.x + r, this.x + this.b - r));
    this.punkt.setAttribute('cy', BT.clamp(this.yp(yv), this.y + r, this.y + this.h - r));
  }
};

/** Glühen/Leuchten: Farbe mit Helligkeit 0…1 als Füllung setzen. */
BT.leuchte = function (el, rgb, hell) {
  hell = BT.clamp(hell, 0, 1);
  el.style.fill = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(0.08 + 0.92 * hell).toFixed(3)})`;
  el.style.filter = hell > 0.05 ? `drop-shadow(0 0 ${(4 + 18 * hell).toFixed(1)}px rgba(${rgb[0]},${rgb[1]},${rgb[2]},${hell.toFixed(2)}))` : 'none';
};

/* ---------- Animationsschleife ---------- */

BT.aktiv = [];
BT.schleife = function (jetzt) {
  const dt = BT._letzte ? Math.min(0.05, (jetzt - BT._letzte) / 1000) : 0.016;
  BT._letzte = jetzt;
  for (const ctx of BT.aktiv) {
    if (ctx.pause) continue;
    ctx.t += dt * ctx.tempo;
    try { ctx.sim.update(ctx, dt * ctx.tempo); }
    catch (err) { ctx.pause = true; BT.fehler(err); }
  }
  requestAnimationFrame(BT.schleife);
};

BT.fehlerliste = [];
BT.fehler = function (err) {
  console.error(err);
  BT.fehlerliste.push(String(err && err.stack || err));
};
window.addEventListener('error', e => BT.fehler(e.error || e.message));

/* ---------- Seitenaufbau ---------- */

const ABSCHNITTE = [
  ['aufbau', BT.T('Aufbau', 'Construction')],
  ['funktion', BT.T('Funktionsweise', 'How it works')],
  ['formeln', BT.T('Formeln und Kennwerte', 'Formulas and ratings')],
  ['anwendungen', BT.T('Typische Anwendungen', 'Typical applications')],
  ['wechselwirkung', BT.T('Wechselwirkung mit anderen Bauteilen', 'Interaction with other components')],
  ['datenblatt', BT.T('Datenblattwerte und Quellen', 'Datasheet values and sources')],
];
BT.ABSCHNITTE = ABSCHNITTE;

/** Oberflächen-Einstellungen; Version „jung“ überschreibt sie über window.BT_KONFIG (Inhalte bleiben gleich). */
const K = BT.K = Object.assign({
  startTitel: BT.T('Elektronische Bauteile verstehen', 'Understanding electronic components'),
  startText: BT.T('Aufbau, Funktionsweise, Formeln und Wechselwirkungen – mit interaktiven Animationen, die zeigen, was im Inneren passiert. Wähle ein Bauteil:', 'Construction, operation, formulas and interactions – with interactive animations that show what happens inside. Choose a component:'),
  abschnittTitel: {},
  simPraefix: '▶ ',
  hilfeTipp: BT.T('Tipp: Zeige mit der Maus auf Teile der Schaltung – dann erscheint eine Erklärung. (Touch: antippen, Tastatur: Tab-Taste.)', 'Tip: point at parts of the circuit with the mouse to see an explanation. (Touch: tap, keyboard: Tab key.)'),
  navName: (b) => b.name,
  kachelExtra: () => null,
  nachBauteil: () => {},
  nachStart: () => {},
  titelZusatz: BT.T('Bauteil-Simulator', 'Component Simulator'),
  themaSchluessel: 'thema',
}, window.BT_KONFIG || {});

function h(tag, attrs = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === 'html') e.innerHTML = attrs[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
    else e.setAttribute(k, attrs[k]);
  }
  for (const k of kinder) if (k != null) e.append(k);
  return e;
}
BT.h = h;

/** Schaltzeichen eines Bauteils als SVG-Element. */
BT.symbolSvg = function (b, klasse = 'symbol-svg') {
  const svg = BT.el(null, 'svg', { viewBox: '0 0 160 100', class: klasse, role: 'img', 'aria-label': BT.T('Schaltzeichen ', 'Circuit symbol ') + b.name });
  b.symbol(svg);
  return svg;
};

/** Eine Simulation (Animation mit Reglern) aufbauen. */
BT.baueSim = function (sim, container) {
  const svg = BT.el(null, 'svg', { viewBox: sim.viewBox || '0 0 800 440', class: 'sim-svg', role: 'img', 'aria-label': sim.titel });
  const anzeigen = h('div', { class: 'anzeigen' });
  const regler = h('div', { class: 'regler' });
  const ctx = { sim, svg, p: {}, t: 0, tempo: 1, pause: false, felder: {} };
  ctx.anzeige = (name, wert, hinweis) => {
    let f = ctx.felder[name];
    if (!f) {
      f = h('div', { class: 'anzeige' }, h('span', { class: 'anz-name', html: BT.subHtml(BT.tr(name)) }), h('span', { class: 'anz-wert' }));
      ctx.felder[name] = f; anzeigen.append(f);
    }
    f.lastChild.innerHTML = BT.subHtml(BT.tr(wert));
    f.classList.toggle('hinweis', !!hinweis);
  };
  // Regler mit „aktivWenn: (p) => …“ sind nur wirksam, solange die Bedingung gilt; sonst ausgegraut.
  const aktivSetzen = () => {
    for (const r of sim.regler || []) {
      if (!r.aktivWenn || !r._zeile) continue;
      const an = !!r.aktivWenn(ctx.p);
      r._zeile.classList.toggle('inaktiv', !an);
      r._zeile.querySelectorAll('input, select, button').forEach(e => { e.disabled = !an; });
    }
  };
  const aend = (id) => { if (sim.aenderung) sim.aenderung(ctx, id); aktivSetzen(); };
  for (const r of sim.regler || []) {
    ctx.p[r.id] = r.wert;
    const id = 'r-' + Math.random().toString(36).slice(2, 8);
    if (r.typ === 'knopf') {
      const knopf = h('button', { class: 'schalter-knopf', type: 'button', id }, BT.tr(r.text || r.label));
      knopf.addEventListener('click', () => aend(r.id));
      r._zeile = regler.appendChild(h('div', { class: 'regler-zeile' }, h('label', { for: id, html: BT.subHtml(BT.tr(r.label)) }), knopf));
      r._setze = () => aend(r.id);
    } else if (r.typ === 'schalter') {
      const knopf = h('button', { class: 'schalter-knopf', type: 'button', id, 'aria-pressed': String(!!r.wert) });
      const setz = () => { knopf.textContent = BT.tr((ctx.p[r.id] ? r.an : r.aus) || (ctx.p[r.id] ? BT.T('Ein', 'On') : BT.T('Aus', 'Off'))); knopf.classList.toggle('an', !!ctx.p[r.id]); knopf.setAttribute('aria-pressed', String(!!ctx.p[r.id])); };
      knopf.addEventListener('click', () => { ctx.p[r.id] = !ctx.p[r.id]; setz(); aend(r.id); });
      setz();
      r._zeile = regler.appendChild(h('div', { class: 'regler-zeile' }, h('label', { for: id, html: BT.subHtml(BT.tr(r.label)) }), knopf));
      r._setze = (v) => { ctx.p[r.id] = v; setz(); aend(r.id); };
    } else if (r.typ === 'auswahl') {
      const sel = h('select', { id });
      r.optionen.forEach(([wert, text]) => sel.append(h('option', { value: wert }, BT.tr(text))));
      sel.value = r.wert;
      sel.addEventListener('change', () => { ctx.p[r.id] = sel.value; aend(r.id); });
      r._zeile = regler.appendChild(h('div', { class: 'regler-zeile' }, h('label', { for: id, html: BT.subHtml(BT.tr(r.label)) }), sel));
      r._setze = (v) => { sel.value = v; ctx.p[r.id] = v; aend(r.id); };
    } else {
      const wertAnz = h('output', { for: id });
      const inp = h('input', { type: 'range', id, min: r.min, max: r.max, step: r.schritt || 'any', value: r.wert });
      const zeige = () => wertAnz.textContent = r.format ? BT.tr(r.format(ctx.p[r.id])) : BT.fmt(ctx.p[r.id], r.einheit || '');
      inp.addEventListener('input', () => { ctx.p[r.id] = parseFloat(inp.value); zeige(); aend(r.id); });
      zeige();
      r._zeile = regler.appendChild(h('div', { class: 'regler-zeile' }, h('label', { for: id, html: BT.subHtml(BT.tr(r.label)) }), inp, wertAnz));
      r._setze = (v) => { inp.value = v; ctx.p[r.id] = parseFloat(inp.value); zeige(); aend(r.id); };
    }
  }
  aktivSetzen();
  const pauseKnopf = h('button', { type: 'button', class: 'klein' }, BT.T('Pause', 'Pause'));
  pauseKnopf.addEventListener('click', () => { ctx.pause = !ctx.pause; pauseKnopf.textContent = ctx.pause ? BT.T('Weiter', 'Resume') : BT.T('Pause', 'Pause'); });
  const tp = BT.T('Tempo', 'Speed');
  const tempoSel = h('select', { 'aria-label': BT.T('Abspieltempo', 'Playback speed') },
    h('option', { value: '0.25' }, tp + ' ¼'), h('option', { value: '0.5' }, tp + ' ½'),
    h('option', { value: '1', selected: '' }, tp + ' 1×'), h('option', { value: '2' }, tp + ' 2×'));
  tempoSel.addEventListener('change', () => ctx.tempo = parseFloat(tempoSel.value));
  const neuKnopf = h('button', { type: 'button', class: 'klein' }, BT.T('Neu starten', 'Restart'));
  neuKnopf.addEventListener('click', () => {
    while (svg.firstChild) svg.firstChild.remove();
    anzeigen.innerHTML = ''; ctx.felder = {}; ctx.t = 0;
    sim.setup(ctx); sim.aenderung && sim.aenderung(ctx);
  });

  container.append(h('section', { class: 'sim karte' },
    h('h3', {}, K.simPraefix + sim.titel),
    sim.beschreibung ? h('p', { class: 'sim-beschr', html: BT.subNurHtml(sim.beschreibung) }) : null,
    h('p', { class: 'sim-tipp' }, K.hilfeTipp),
    h('div', { class: 'sim-layout' },
      h('div', { class: 'sim-buehne' }, svg),
      h('div', { class: 'sim-seite' }, regler, anzeigen,
        h('div', { class: 'sim-knoepfe' }, pauseKnopf, tempoSel, neuKnopf)))));
  try { sim.setup(ctx); sim.aenderung && sim.aenderung(ctx); }
  catch (err) { BT.fehler(err); }
  BT.aktiv.push(ctx);
  return ctx;
};

function zeigeStart(main) {
  main.append(h('section', { class: 'kopf-start' },
    h('h1', {}, K.startTitel),
    h('p', { class: 'lead' }, K.startText)));
  const kachel = (b) => h('a', { class: 'kachel karte', href: '#' + b.id, 'data-id': b.id },
    K.kachelExtra(b), BT.symbolSvg(b), h('strong', {}, b.name), h('span', {}, b.kurz));
  for (const g of BT.GRUPPEN) {
    const bs = BT.gruppenBauteile(g);
    if (!bs.length) continue;
    const raster = h('div', { class: 'raster' });
    bs.forEach(b => raster.append(kachel(b)));
    main.append(h('section', { class: 'gruppe', id: 'gruppe-' + g[0] },
      h('h2', { class: 'gruppen-titel' }, BT.gruppenName(g), h('span', { class: 'anzahl' }, bs.length)), raster));
  }
  main.append(h('section', { class: 'karte legende-karte' },
    h('h3', {}, BT.T('So liest du die Animationen', 'How to read the animations')),
    h('ul', { html: BT.T(
      '<li><span class="punkt e"></span> <b>Elektronen</b> (negativ geladen) bewegen sich vom Minus- zum Pluspol. Die <i>technische Stromrichtung</i> ist per Vereinbarung umgekehrt: von Plus nach Minus.</li>' +
      '<li><span class="punkt h"></span> <b>Löcher</b> (Defektelektronen) sind fehlende Elektronen im Halbleiter und verhalten sich wie positive Ladungen.</li>' +
      '<li>Die Teilchen-Geschwindigkeit ist zur besseren Sichtbarkeit <b>logarithmisch gestaucht</b>: doppelte Geschwindigkeit bedeutet nicht doppelten Strom. Die echten Werte stehen in den Messanzeigen.</li>' +
      '<li>Schnelle Vorgänge (z.&nbsp;B. Schwingungen) laufen in <b>Zeitlupe</b> – das ist jeweils angegeben.</li>' +
      '<li><b>Maus-Hilfe:</b> Zeige mit der Maus auf ein Teil einer Schaltung (Batterie, Widerstand, Leitung, Diagramm …) – eine Erklärung erscheint. Auf Touchgeräten antippen, mit der Tastatur per Tab-Taste.</li>',
      '<li><span class="punkt e"></span> <b>Electrons</b> (negatively charged) move from the negative to the positive terminal. By convention, the <i>conventional current</i> flows the other way: from plus to minus.</li>' +
      '<li><span class="punkt h"></span> <b>Holes</b> are missing electrons in a semiconductor and behave like positive charges.</li>' +
      '<li>For better visibility, particle speed is <b>compressed logarithmically</b>: twice the speed does not mean twice the current. The real values are shown in the meters.</li>' +
      '<li>Fast processes (e.g. oscillations) run in <b>slow motion</b> – this is always stated.</li>' +
      '<li><b>Mouse help:</b> point at any part of a circuit (battery, resistor, wire, diagram …) and an explanation appears. On touch devices tap it, with the keyboard use the Tab key.</li>') })));
  K.nachStart(main);
}

function zeigeBauteil(main, b) {
  const kopf = h('header', { class: 'bauteil-kopf' },
    BT.symbolSvg(b, 'symbol-gross'),
    h('div', {}, K.kachelExtra(b),
      BT.gruppeVon(b.id) ? h('a', { class: 'gruppen-marke', href: '#' }, BT.gruppenName(BT.gruppeVon(b.id))) : null,
      h('h1', {}, b.name), h('p', { class: 'lead' }, b.kurz)));
  main.append(kopf);
  const sims = h('div', { class: 'sims' });
  main.append(sims);
  for (const sim of b.sims) BT.baueSim(sim, sims);
  const inhalt = h('div', { class: 'abschnitte' });
  for (const [k, titel] of ABSCHNITTE) {
    if (!b.abschnitte[k]) continue;
    inhalt.append(h('section', { class: 'karte abschnitt abschnitt-' + k, id: b.id + '-' + k },
      h('h2', {}, K.abschnittTitel[k] || titel), h('div', { html: b.abschnitte[k] })));
  }
  main.append(inhalt);
  K.nachBauteil(b, main);
}

function navigation() {
  const nav = document.getElementById('nav');
  nav.innerHTML = '';
  const suche = h('input', { type: 'search', id: 'nav-suche', class: 'nav-suche',
    placeholder: BT.T('Bauteil suchen …', 'Search component …'), 'aria-label': BT.T('Bauteil suchen', 'Search component') });
  const treffer = h('div', { class: 'nav-treffer', hidden: '' });
  const liste = h('div', { class: 'nav-liste' });
  // Die Bauteilliste wird mit jedem Paket länger. Sie steckt deshalb in einem eigenen,
  // für sich scrollbaren Bereich, der sich dort, wo die Liste viel Platz bräuchte
  // (schmale Fenster, Oberfläche „Jung“), über einen Schalter zuklappen lässt.
  const panel = h('div', { class: 'nav-panel' });
  const schalter = h('button', { type: 'button', class: 'nav-schalter', 'aria-expanded': 'false', 'aria-controls': 'nav-panel' });
  liste.append(h('a', { href: '#', class: 'nav-start' }, BT.T('Übersicht', 'Overview')));
  for (const g of BT.GRUPPEN) {
    const bs = BT.gruppenBauteile(g);
    if (!bs.length) continue;
    liste.append(h('p', { class: 'nav-gruppe' }, BT.gruppenName(g)));
    for (const b of bs) liste.append(h('a', { href: '#' + b.id, 'data-id': b.id }, K.navName(b)));
  }
  const suchen = () => {
    const q = suche.value.trim().toLowerCase();
    treffer.innerHTML = '';
    treffer.hidden = !q;
    liste.hidden = !!q;
    if (!q) return;
    const gefunden = BT.liste.filter(b => (b.name + ' ' + b.kurz + ' ' + (b.suchwoerter || []).join(' ')).toLowerCase().includes(q));
    if (!gefunden.length) treffer.append(h('p', { class: 'nav-leer' }, BT.T('Nichts gefunden', 'Nothing found')));
    for (const b of gefunden) treffer.append(h('a', { href: '#' + b.id, 'data-id': b.id }, K.navName(b)));
  };
  suche.addEventListener('input', suchen);
  suche.addEventListener('keydown', e => {
    if (e.key === 'Escape') { suche.value = ''; suchen(); }
    if (e.key === 'Enter') { const a = treffer.querySelector('a'); if (a) { location.hash = a.getAttribute('href'); suche.value = ''; suchen(); suche.blur(); } }
  });
  panel.id = 'nav-panel';
  panel.append(treffer, liste);
  const sichtbar = () => getComputedStyle(schalter).display !== 'none';   // nur wo das Zuklappen etwas bringt
  const setzen = (offen) => {
    nav.classList.toggle('zu', !offen);
    schalter.setAttribute('aria-expanded', offen ? 'true' : 'false');
    const pfeil = offen ? '▴' : '▾';
    BT.setText(schalter, BT.T(`${pfeil} Bauteile (${BT.liste.length})`, `${pfeil} Components (${BT.liste.length})`));
  };
  schalter.addEventListener('click', () => setzen(nav.classList.contains('zu')));
  // Nach der Wahl eines Bauteils wieder zuklappen, damit der Inhalt frei liegt
  nav.addEventListener('click', e => { if (e.target.closest('a[data-id]') && sichtbar()) setzen(false); });
  nav.append(suche, schalter, panel);
  setzen(new URLSearchParams(location.search).has('nav'));   // ?nav=1: aufgeklappt (für Bilder und Tests)
  addEventListener('resize', () => { if (!sichtbar()) setzen(true); });
  if (!sichtbar()) setzen(true);
}

BT.zeige = function () {
  BT.aktiv = [];
  const main = document.getElementById('inhalt');
  main.innerHTML = '';
  const id = decodeURIComponent(location.hash.slice(1));
  const b = BT.finde(id);
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('aktiv', (a.dataset.id || '') === (b ? b.id : '')));
  if (BT.hilfeVerstecken) BT.hilfeVerstecken();
  if (b) { zeigeBauteil(main, b); document.title = b.name + ' – ' + K.titelZusatz; }
  else { zeigeStart(main); document.title = K.titelZusatz; }
  window.scrollTo(0, 0);
};

/* ---------- Sondermodi für Tests und Dokumentation ---------- */

/** ?test=1: alle Bauteile aufbauen, Regler auf Min/Max setzen, Simulation rechnen; Ergebnis als JSON in #testergebnis. */
/* ---------- Automatische Geometrieprüfung der Zeichnungen ----------
 * Prüft, was sich rechnerisch prüfen lässt: lose Leitungsenden, Linien quer durch Beschriftungen
 * und Teile außerhalb der Zeichenfläche. Läuft im Selbsttest in jeder Reglerstellung.
 * Was sie nicht kann (fachliche Richtigkeit, Normgerechtigkeit der Symbole, Lesbarkeit),
 * bleibt der Sichtprüfung vorbehalten. */
BT.pruefeGeometrie = function (svg, id) {
  const meldungen = [];
  const ctm = svg.getScreenCTM && svg.getScreenCTM();
  if (!ctm) return meldungen;
  const inv = ctm.inverse();
  const punkt = (el, x, y) => {                      // lokale Koordinaten -> Zeichenfläche
    const m = el.getScreenCTM && el.getScreenCTM();
    if (!m) return { x, y };
    const p = svg.createSVGPoint(); p.x = x; p.y = y;
    const q = p.matrixTransform(m).matrixTransform(inv);
    return { x: q.x, y: q.y };          // einfaches Objekt: ein SVGPoint lässt sich nicht kopieren
  };
  const kasten = (el) => {                           // Umriss in Koordinaten der Zeichenfläche
    let r; try { r = el.getBBox(); } catch (e) { return null; }
    const a = punkt(el, r.x, r.y), b = punkt(el, r.x + r.width, r.y + r.height);
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) };
  };
  const egal = (el) => !!el.closest('.graph, .fluss, .legende') || el.classList.contains('treffer')
    || el.classList.contains('treffer-linie') || el.classList.contains('gitter') || el.classList.contains('nulllinie');

  // ---- Leitungen und Anschlusspunkte einsammeln ----
  const leitungen = [];
  for (const el of svg.querySelectorAll('polyline.draht, polyline.draht.dick')) {
    if (egal(el)) continue;
    const roh = (el.getAttribute('points') || '').trim().split(/\s+/).map(s => s.split(',').map(Number));
    if (roh.length < 2) continue;
    leitungen.push({ el, p: roh.map(([x, y]) => punkt(el, x, y)) });
  }
  const pins = [];
  for (const el of svg.querySelectorAll('[data-pins]')) {
    if (egal(el)) continue;
    for (const s of el.dataset.pins.split(';')) {
      const [x, y] = s.split(',').map(Number);
      pins.push({ el, ...punkt(el, x, y) });
    }
  }
  for (const k of svg.querySelectorAll('circle.knoten'))
    pins.push({ el: k, ...punkt(k, +k.getAttribute('cx'), +k.getAttribute('cy')) });
  // Einzelne Linien (Schaltzeichen von Hand) gelten ebenfalls als Anschlussmöglichkeit
  for (const el of svg.querySelectorAll('line.draht, line.draht.dick, line.draht.dicker, line.draht.duenn')) {
    if (egal(el)) continue;
    const a = punkt(el, +el.getAttribute('x1'), +el.getAttribute('y1'));
    const b = punkt(el, +el.getAttribute('x2'), +el.getAttribute('y2'));
    leitungen.push({ el, p: [a, b], hilfslinie: true });
  }
  // Umrisse der Schaltzeichen und Beschriftungen: Leitungen dürfen an ihnen enden
  // (eine Zuleitung zu einer Anschlussbeschriftung wie „Gate (G)“ ist kein loses Ende).
  const koerper = [];
  for (const el of svg.querySelectorAll('.symbol, .metall, .glas, .n-zone, .p-zone, rect.graph-flaeche, text')) {
    if (egal(el)) continue;
    const r = kasten(el);
    if (!r || r.width <= 1 || r.height <= 1) continue;
    if (el.tagName === 'text') { r.x -= 6; r.y -= 4; r.width += 12; r.height += 8; }   // kleiner Rand um Beschriftungen
    koerper.push(r);
  }
  const aufStrecke = (q, a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
    if (!l2) return Math.hypot(q.x - a.x, q.y - a.y) <= 0.5;
    let s = ((q.x - a.x) * dx + (q.y - a.y) * dy) / l2;
    s = Math.max(0, Math.min(1, s));
    return Math.hypot(q.x - (a.x + s * dx), q.y - (a.y + s * dy)) <= 0.5;
  };
  for (const l of leitungen) {
    if (l.hilfslinie) continue;                       // nur gezeichnete Verbindungen prüfen
    for (const q of [l.p[0], l.p[l.p.length - 1]]) {
      const anPin = pins.some(p => p.el !== l.el && p.el !== l.el.parentElement && Math.hypot(p.x - q.x, p.y - q.y) <= 0.5);
      const anLeitung = leitungen.some(m => m.el !== l.el && m.p.some((_, i) => i && aufStrecke(q, m.p[i - 1], m.p[i])));
      // Auch ein Schaltzeichen selbst ist ein gültiger Anschluss, solange das Ende es berührt
      const anSymbol = koerper.some(r => q.x >= r.x - 0.5 && q.x <= r.x + r.width + 0.5 && q.y >= r.y - 0.5 && q.y <= r.y + r.height + 0.5);
      if (!anPin && !anLeitung && !anSymbol)
        meldungen.push(`${id}: Leitungsende ohne Anschluss bei ${Math.round(q.x)},${Math.round(q.y)}`);
    }
  }

  // ---- Kreuzende Leitungen: entweder verbunden (Knoten) oder mit Leitungsbrücke ----
  // Zwei gezeichnete Leitungen, die sich gerade kreuzen, sehen aus wie eine Verbindung oder lassen
  // es offen. Erlaubt sind nur ein Knotenpunkt (verbunden) oder BT.leitungsbruecke (nicht verbunden).
  const knotenPunkte = [...svg.querySelectorAll('circle.knoten')].map(k => punkt(k, +k.getAttribute('cx'), +k.getAttribute('cy')));
  const echte = leitungen.filter(l => !l.hilfslinie);
  const kreuzung = (a, b, c, d) => {
    const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
    if (Math.abs(den) < 1e-9) return null;                                  // parallel
    const s = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / den;
    const u = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / den;
    const rand = 0.02;                                                      // Enden zählen nicht als Kreuzung
    if (s <= rand || s >= 1 - rand || u <= rand || u >= 1 - rand) return null;
    return { x: a.x + s * (b.x - a.x), y: a.y + s * (b.y - a.y) };
  };
  for (let i = 0; i < echte.length; i++) {
    for (let j = i + 1; j < echte.length; j++) {
      const A = echte[i].p, Bp = echte[j].p;
      for (let m = 1; m < A.length; m++) for (let n = 1; n < Bp.length; n++) {
        const k = kreuzung(A[m - 1], A[m], Bp[n - 1], Bp[n]);
        if (k && !knotenPunkte.some(q => Math.hypot(q.x - k.x, q.y - k.y) <= 2))
          meldungen.push(`${id}: Leitungen kreuzen sich ohne Knoten und ohne Leitungsbrücke bei ${Math.round(k.x)},${Math.round(k.y)}`);
      }
    }
  }

  // ---- Keine Leitung darf durch eine Beschriftung laufen ----
  const schneidet = (a, b, r) => Math.max(a.x, b.x) > r.x && Math.min(a.x, b.x) < r.x + r.width
    && Math.max(a.y, b.y) > r.y && Math.min(a.y, b.y) < r.y + r.height;
  for (const t of svg.querySelectorAll('text')) {
    if (egal(t) || !t.textContent.trim()) continue;
    const r = kasten(t);
    if (!r || r.width < 3 || r.height < 3) continue;
    const eng = { x: r.x + 3, y: r.y + 3, width: r.width - 6, height: r.height - 6 };
    if (eng.width <= 0 || eng.height <= 0) continue;
    for (const l of leitungen) {
      let treffer = false;
      for (let i = 1; i < l.p.length && !treffer; i++) treffer = schneidet(l.p[i - 1], l.p[i], eng);
      if (treffer) { meldungen.push(`${id}: Leitung läuft durch die Beschriftung „${t.textContent.trim().slice(0, 24)}“`); break; }
    }
  }

  // ---- Nichts darf aus der Zeichenfläche ragen ----
  const vb = (svg.getAttribute('viewBox') || '0 0 800 400').split(/\s+/).map(Number);
  for (const el of svg.querySelectorAll('text, rect.symbol, circle.symbol, path.symbol, rect.glas')) {
    if (egal(el)) continue;
    const r = kasten(el);
    if (!r || (r.width < 1 && r.height < 1)) continue;
    if (r.x < vb[0] - 1 || r.y < vb[1] - 1 || r.x + r.width > vb[0] + vb[2] + 1 || r.y + r.height > vb[1] + vb[3] + 1)
      meldungen.push(`${id}: Teil ragt aus der Zeichenfläche (${el.tagName}${el.textContent ? ' „' + el.textContent.trim().slice(0, 20) + '“' : ''})`);
  }
  return [...new Set(meldungen)];
};

BT.selbsttest = function () {
  const main = document.getElementById('inhalt');
  const ergebnis = { bauteile: [], fehler: [] };
  for (const b of BT.liste) {
    const eintrag = { id: b.id, sims: b.sims.length, abschnitte: Object.keys(b.abschnitte).length, ok: true, meldungen: [] };
    const vorher = BT.fehlerliste.length;
    try {
      location.hash = b.id; main.innerHTML = ''; BT.aktiv = [];
      zeigeBauteil(main, b);
      for (const ctx of BT.aktiv) {
        const pruefe = () => {
          for (let i = 0; i < 120; i++) { ctx.t += 1 / 60; ctx.sim.update(ctx, 1 / 60); }
          ctx.svg.querySelectorAll('[cx],[cy],[points],[d],[x],[y]').forEach(el => {
            for (const a of ['cx', 'cy', 'points', 'd', 'x', 'y']) {
              const v = el.getAttribute(a);
              if (v && /NaN|Infinity/.test(v)) throw new Error(`${b.id}: ungültiger Wert in <${el.tagName} ${a}="${v.slice(0, 40)}">`);
            }
          });
          for (const f of Object.values(ctx.felder)) if (/NaN|undefined/.test(f.textContent)) throw new Error(`${b.id}: Anzeige ungültig: ${f.textContent}`);
          if (!BT._ohneGeometrie) for (const m of BT.pruefeGeometrie(ctx.svg, b.id)) eintrag.meldungen.push(m);
        };
        // Maus-Hilfe: genügend Teile mit Hilfe, und jeder Hilfetext lässt sich anzeigen
        const hilfen = [...ctx.svg.querySelectorAll('.hat-hilfe')];
        const bauteilHilfen = hilfen.filter(el => el.getAttribute('tabindex') === '0');
        if (bauteilHilfen.length < 3) throw new Error(`${b.id}: zu wenige Teile mit Maus-Hilfe (${bauteilHilfen.length})`);
        for (const el of hilfen) {
          BT.hilfeZeigen(el, 100, 100);
          const t = BT.hilfeTipText();
          if (!t || t.length < 15 || /undefined|NaN/.test(t)) throw new Error(`${b.id}: Hilfetext fehlerhaft: „${t}“`);
        }
        BT.hilfeVerstecken();
        eintrag.hilfen = (eintrag.hilfen || 0) + bauteilHilfen.length;
        pruefe();
        for (const r of ctx.sim.regler || []) {
          const werte = r.typ === 'knopf' ? [null] : r.typ === 'schalter' ? [!r.wert, r.wert] : r.typ === 'auswahl' ? r.optionen.map(o => o[0]).concat([r.wert]) : [r.min, r.max, r.wert];
          for (const w of werte) { r._setze(w); pruefe(); }
        }
      }
      for (const k of ['aufbau', 'funktion', 'formeln', 'anwendungen', 'wechselwirkung'])
        if (!b.abschnitte[k]) eintrag.meldungen.push('Abschnitt fehlt: ' + k);
      if (!b.sims.length) eintrag.meldungen.push('keine Animation');
    } catch (err) { BT.fehler(err); }
    if (BT.fehlerliste.length > vorher) { eintrag.ok = false; eintrag.meldungen.push(...BT.fehlerliste.slice(vorher)); }
    if (eintrag.meldungen.length) eintrag.ok = false;
    ergebnis.bauteile.push(eintrag);
  }
  ergebnis.ok = ergebnis.bauteile.every(e => e.ok);
  ergebnis.version = document.documentElement.dataset.version || 'klassisch';
  ergebnis.sprache = BT.sprache;
  ergebnis.fehlende_uebersetzungen = [...BT.fehlend];
  if (ergebnis.fehlende_uebersetzungen.length) ergebnis.ok = false;
  if (BT._sammeln) ergebnis.gesammelt = [...BT.gesammelt];
  ergebnis.anzahl = BT.liste.length;
  const pre = h('pre', { id: 'testergebnis' }, JSON.stringify(ergebnis, null, 1));
  document.body.append(pre);
};

/** ?export=1: alle Inhalte als HTML für die Dokumentation ausgeben (wird von tools/build_docs.py gelesen). */
BT.export = function () {
  const wurzel = h('div', { id: 'export' });
  const eins = (b) => {
    const s = h('section', { class: 'bauteil-export', 'data-id': b.id, 'data-sims': b.sims.length });
    s.append(h('h3', { id: 'bt-' + b.id }, b.name));
    s.append(h('div', { class: 'export-kopf' }, BT.symbolSvg(b, 'symbol-doku'), h('p', { class: 'lead' }, b.kurz)));
    const sl = h('div', { class: 'export-sims' }, h('h4', {}, BT.T('Interaktive Animationen', 'Interactive animations')));
    const ul = h('ul');
    for (const sim of b.sims) {
      const regler = (sim.regler || []).map(r => BT.tr(r.label)).join(', ');
      ul.append(h('li', { html: BT.subNurHtml(`<b>${sim.titel}</b> – ${sim.beschreibung || ''}${regler ? ` <i>${BT.T('Bedienelemente', 'Controls')}: ${regler}.</i>` : ''}`) }));
    }
    sl.append(ul); s.append(sl);
    for (const [k, titel] of ABSCHNITTE) if (b.abschnitte[k]) s.append(h('h4', {}, titel), h('div', { html: b.abschnitte[k] }));
    return s;
  };
  for (const g of BT.GRUPPEN) {
    const bs = BT.gruppenBauteile(g);
    if (!bs.length) continue;
    wurzel.append(h('div', { class: 'export-gruppe', 'data-gruppe': g[0] },
      h('h3', { class: 'nur-gruppe', id: 'gr-' + g[0] }, BT.gruppenName(g)), ...bs.map(eins)));
  }
  document.body.innerHTML = '';
  document.body.append(document.createComment('EXPORT-START'), wurzel, document.createComment('EXPORT-ENDE'));
};

/* ---------- Bausteine für einfache Bauteil-Animationen ----------
 * Viele passive Bauteile lassen sich als „Widerstand, der von einer Größe abhängt“ zeigen:
 * Spannungsquelle – Vorwiderstand – Bauteil, dazu eine Kennlinie. BT.simWiderstand erzeugt eine
 * solche Animation; jedes Bauteil liefert nur noch seine R(x)-Funktion und seine eigene Zeichnung. */

/** Thermometer zeichnen; liefert setz(temperaturAnteil 0…1). */
BT.thermometer = function (s, x, y, h, opt = {}) {
  const g = BT.el(s, 'g');
  BT.el(g, 'rect', { x: x - 9, y, width: 18, height: h, rx: 9, class: 'glas' });
  BT.el(g, 'circle', { cx: x, cy: y + h + 10, r: 15, class: 'glas' });
  const saeule = BT.el(g, 'rect', { x: x - 4, width: 8, style: 'fill:#ef4444' });
  BT.el(g, 'circle', { cx: x, cy: y + h + 10, r: 11, style: 'fill:#ef4444' });
  for (let i = 0; i <= 4; i++) BT.el(g, 'line', { x1: x + 9, y1: y + h * i / 4, x2: x + 15, y2: y + h * i / 4, class: 'draht duenn' });
  const setz = (anteil) => {
    const hh = BT.clamp(anteil, 0.02, 1) * h;
    saeule.setAttribute('y', (y + h - hh).toFixed(1)); saeule.setAttribute('height', hh.toFixed(1));
  };
  setz(0.5);
  return { g, setz };
};

/** Glühbirne/Leuchte als Lichtquelle; liefert setz(helligkeit 0…1). */
BT.lichtquelle = function (s, x, y, r, opt = {}) {
  const g = BT.el(s, 'g');
  const strahlen = BT.el(g, 'g');
  for (let i = 0; i < 8; i++) {
    const w = i * Math.PI / 4;
    BT.el(strahlen, 'line', { x1: x + Math.cos(w) * (r + 5), y1: y + Math.sin(w) * (r + 5),
      x2: x + Math.cos(w) * (r + 16), y2: y + Math.sin(w) * (r + 16), style: 'stroke:#facc15;stroke-width:3;stroke-linecap:round' });
  }
  const kreis = BT.el(g, 'circle', { cx: x, cy: y, r, class: 'glas' });
  const setz = (hell) => {
    BT.leuchte(kreis, [250, 204, 21], hell);
    strahlen.setAttribute('opacity', BT.clamp(hell, 0, 1).toFixed(2));
  };
  setz(0.5);
  return { g, setz, kreis };
};

/**
 * Standard-Animation: Quelle – Vorwiderstand – Bauteil (Zweipol) mit Kennlinie.
 * opt: { typ, name, einheitX, regler:[…], rFn(ctx)->Ω, zeichne(ctx, g), kennlinie:{xmin,xmax,ymin,ymax,xname,yname,titel,fn(ctx,x)},
 *        U (Quellenspannung), Rv (Vorwiderstand), anzeigen(ctx, {R,I,U}), hilfeBauteil }
 */
BT.simWiderstand = function (opt) {
  return Object.assign({
    titel: opt.titel, beschreibung: opt.beschreibung, regler: opt.regler || [],
    viewBox: '0 0 800 430',
    setup(c) {
      const s = c.svg;
      const uq = () => (typeof opt.U === 'function' ? opt.U(c) : opt.U);
      BT.zweipol(s, 'bat', 70, 120, 70, 300, { hilfeText: () => BT.T(`Liefert ${BT.fmt(uq(), 'V')}.`, `Supplies ${BT.fmt(uq(), 'V')}.`) });
      c.uqText = BT.text(s, 34, 215, '', 'beschr');
      BT.draht(s, [[70, 120], [70, 80], [160, 80]]);
      BT.zweipol(s, 'R', 160, 80, 300, 80, { halb: 34, hilfe: [BT.T('Vorwiderstand', 'Series resistor'), ''],
        hilfeText: BT.T(`R_V = ${BT.fmt(opt.Rv, 'Ω')} begrenzt den Strom und macht die Widerstandsänderung als Spannung messbar.`,
          `R_V = ${BT.fmt(opt.Rv, 'Ω')} limits the current and turns the change of resistance into a measurable voltage.`) });
      BT.text(s, 230, 62, 'R_V = ' + BT.fmt(opt.Rv, 'Ω'), 'klein-beschr');
      BT.draht(s, [[300, 80], [420, 80], [420, 130]]);
      c.bauteil = BT.zweipol(s, opt.typ || 'R', 420, 130, 420, 270, { halb: 34, hilfe: [opt.name, ''],
        hilfeText: () => opt.hilfeBauteil(c) });
      BT.text(s, 468, 205, opt.name, 'beschr', 'start');
      BT.draht(s, [[420, 270], [420, 330], [70, 330], [70, 300]]);
      c.fluss = new BT.Fluss(s, 'M70,300 L70,330 L420,330 L420,270 L420,130 L420,80 L160,80 L70,80 L70,120', 32);
      c.extra = BT.el(s, 'g');
      if (opt.zeichne) opt.zeichne(c, c.extra);
      c.kl = new BT.Kennlinie(s, Object.assign({ x: 580, y: 90, b: 190, h: 200 }, opt.kennlinie, { fn: (x) => opt.kennlinie.fn(c, x) }));
    },
    aenderung(c) {
      // Quellenspannung fest oder – z. B. bei Dioden – über einen Regler einstellbar
      const Uq = typeof opt.U === 'function' ? opt.U(c) : opt.U;
      BT.setText(c.uqText, BT.fmt(Uq, 'V'));
      const R = Math.max(1e-3, opt.rFn(c));
      const I = Uq / (opt.Rv + R), U = I * R;
      c.R = R; c.I = I; c.U = U;
      c.kl.setFn((x) => opt.kennlinie.fn(c, x));
      c.kl.setPunkt(opt.kennlinie.xWert(c), opt.kennlinie.yWert(c, R, I, U));
      c.fluss.setV(BT.vAusStrom(I, 1e-3));
      if (opt.aktualisiere) opt.aktualisiere(c);
      c.anzeige(BT.T('Widerstand des Bauteils', 'Resistance of the component'), BT.fmt(R, 'Ω'));
      c.anzeige(BT.T('Strom I', 'Current I'), BT.fmt(I, 'A'));
      c.anzeige(BT.T('Spannung am Bauteil', 'Voltage across the component'), BT.fmt(U, 'V'));
      c.anzeige(BT.T('Spannung an R_V', 'Voltage across R_V'), BT.fmt(Uq - U, 'V'));
      if (opt.anzeigen) opt.anzeigen(c);
    },
    update(c, dt) { c.fluss.step(dt); if (opt.schritt) opt.schritt(c, dt); },
  }, opt.sim || {});
};

window.addEventListener('DOMContentLoaded', () => {
  const q = new URLSearchParams(location.search);
  if (q.has('export')) return BT.export();
  if (q.has('bild')) document.body.classList.add('bildmodus');
  navigation();
  if (q.has('test')) { BT.selbsttest(); return; }
  BT.zeige();
  window.addEventListener('hashchange', BT.zeige);
  if (q.has('hilfe')) setTimeout(() => { // Vorführmodus: Maus-Hilfe des n-ten Schaltungsteils zeigen (für Doku-Bilder)
    const el = document.querySelectorAll('.sim-svg .hat-hilfe[tabindex="0"]')[parseInt(q.get('hilfe'), 10) || 0];
    if (el) { const r = el.getBoundingClientRect(); BT.hilfeZeigen(el, r.left + r.width / 2, r.top + r.height / 2); }
  }, 300);
  // ?vorlauf=N: N Bilder der Animation vorab rechnen. Nötig für Bildschirmfotos, weil ein
  // Browser im Hintergrund kaum Bilder zeichnet und Zeitdiagramme sonst leer blieben.
  if (q.has('vorlauf')) {
    const n = BT.clamp(parseInt(q.get('vorlauf'), 10) || 120, 1, 5000);
    setTimeout(() => {
      for (const ctx of BT.aktiv) {
        for (let i = 0; i < n; i++) {
          ctx.t += 1 / 60 * ctx.tempo;
          try { ctx.sim.update(ctx, 1 / 60 * ctx.tempo); } catch (e) { break; }
        }
      }
    }, 100);
  }
  requestAnimationFrame(BT.schleife);
  // Sprach- und Versionswechsel: aktuelles Bauteil (#hash) mitnehmen
  document.querySelectorAll('a[data-mit-hash]').forEach(a => a.addEventListener('click', () => { a.href = a.href.split('#')[0] + location.hash; }));
  const thema = document.getElementById('thema');
  if (thema) thema.addEventListener('click', () => {
    const r = document.documentElement;
    const dunkel = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    r.dataset.theme = dunkel ? 'light' : 'dark';
    try { localStorage.setItem(K.themaSchluessel, r.dataset.theme); } catch (e) { }
  });
  try { const t = localStorage.getItem(K.themaSchluessel); if (t) document.documentElement.dataset.theme = t; } catch (e) { }
  // ?thema=dark|light: feste Farbdarstellung für Bildschirmfotos und Tests
  if (q.has('thema')) document.documentElement.dataset.theme = q.get('thema') === 'dark' ? 'dark' : 'light';
});

