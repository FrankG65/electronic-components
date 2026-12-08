/* Symbolbibliothek: Schaltzeichen als wiederverwendbare Bausteine mit festen Anschlusspunkten.
 *
 * Warum: Werden Schaltzeichen in jeder Animation aus einzelnen Linien mit festen Koordinaten
 * zusammengesetzt, verrutschen Teile (ein Kernstrich saß einmal 80 px neben seiner Spule).
 * Jedes Symbol hier zeichnet sich selbst relativ zu seinem Bezugspunkt und meldet seine
 * Anschlüsse zurück. Leitungen werden an diese Anschlüsse gelegt, nicht an gemerkte Zahlen.
 *
 * Jede Funktion liefert ein Objekt mit der Gruppe g und den Anschlüssen als [x, y].
 * Alle Anschlüsse werden über BT.anschluss registriert; die Geometrieprüfung im Selbsttest
 * verlangt, dass jedes Leitungsende auf einem solchen Punkt liegt.
 */
'use strict';

/** Pfeilspitze mit der Spitze bei (x, y), zeigend in Richtung (dx, dy) – liegt immer genau auf ihrer Linie. */
function pfeil(g, x, y, dx, dy, laenge = 12, breite = 5) {
  const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const bx = x - ux * laenge, by = y - uy * laenge;
  const d = `M ${x.toFixed(1)} ${y.toFixed(1)} L ${(bx - uy * breite).toFixed(1)} ${(by + ux * breite).toFixed(1)} L ${(bx + uy * breite).toFixed(1)} ${(by - ux * breite).toFixed(1)} Z`;
  return BT.el(g, 'path', { d, class: 'pfeilspitze' });
}

BT.pfeil = pfeil;   // auch für Bauteildateien: Pfeilspitze genau auf einer Linie

/** Hilfe und Anschlüsse eines Symbols eintragen. */
function fertig(g, punkte, titel, text, treffer) {
  for (const p of punkte) BT.anschluss(g, p[0], p[1]);
  if (titel) BT.hilfe(treffer || g, titel, text || '');
  return g;
}

/* ---------- Bipolartransistoren ---------- */

/** NPN: Basis links bei (bx, by); Kollektor oben rechts, Emitter unten rechts. */
BT.npn = function (s, bx, by, r = 30, opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-npn' });
  const c = [bx + 34, by - 30], e = [bx + 34, by + 30], b = [bx, by];
  BT.el(g, 'circle', { cx: bx + 16, cy: by, r, class: 'symbol', style: 'fill:none' });
  BT.el(g, 'line', { x1: bx, y1: by - 18, x2: bx, y2: by + 18, class: 'draht dicker' });
  BT.el(g, 'line', { x1: bx, y1: by - 9, x2: bx + 34, y2: by - 30, class: 'draht' });
  BT.el(g, 'line', { x1: bx, y1: by + 9, x2: bx + 34, y2: by + 30, class: 'draht' });
  pfeil(g, bx + 30, by + 9 + 21 * 30 / 34, 34, 21);   // auf der Emitterlinie, zeigt hinaus
  fertig(g, [b, c, e], opt.titel, opt.hilfeText, BT.treffer(g, bx - 6, by - r - 4, r + 48, 2 * r + 8));
  return { g, b, c, e };
};

/** PNP: wie NPN, aber der Emitterpfeil zeigt zur Basis. Emitter oben, Kollektor unten. */
BT.pnp = function (s, bx, by, r = 30, opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-pnp' });
  const e = [bx + 34, by - 30], c = [bx + 34, by + 30], b = [bx, by];
  BT.el(g, 'circle', { cx: bx + 16, cy: by, r, class: 'symbol', style: 'fill:none' });
  BT.el(g, 'line', { x1: bx, y1: by - 18, x2: bx, y2: by + 18, class: 'draht dicker' });
  BT.el(g, 'line', { x1: bx, y1: by - 9, x2: bx + 34, y2: by - 30, class: 'draht' });
  BT.el(g, 'line', { x1: bx, y1: by + 9, x2: bx + 34, y2: by + 30, class: 'draht' });
  pfeil(g, bx + 14, by - 9 - 21 * 14 / 34, -34, 21);   // auf der Emitterlinie, zeigt zur Basis
  fertig(g, [b, c, e], opt.titel, opt.hilfeText, BT.treffer(g, bx - 6, by - r - 4, r + 48, 2 * r + 8));
  return { g, b, c, e };
};

/* ---------- Feldeffekttransistoren ----------
 * Bezugspunkt (x, y) ist die Mitte des Kanalstrichs. Gate links, Drain oben, Source unten.
 * art: 'mosfet-n', 'mosfet-p', 'jfet-n', 'jfet-p', 'igbt'
 * MOSFETs sind Anreicherungstypen (unterbrochener Kanal); opt.verarmung zeichnet den durchgehenden Kanal,
 * opt.body die Body-Diode (Rückgabe: body.dreieck zum Aufleuchten).
 */
BT.fet = function (s, x, y, art = 'mosfet-n', opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-fet' });
  const h = opt.h || 34;                       // halbe Höhe des Kanals
  const gate = [x - 46, y], d = [x + 30, y - h], q = [x + 30, y + h];
  const igbt = art === 'igbt', jfet = art.startsWith('jfet'), p = art.endsWith('-p');
  BT.el(g, 'line', { x1: x - 46, y1: y, x2: x - 14, y2: y, class: 'draht' });            // Gate-Zuleitung
  BT.el(g, 'line', { x1: x - 14, y1: y - h, x2: x - 14, y2: y + h, class: 'draht dick' }); // Gate-Platte
  if (!jfet && (igbt || opt.verarmung)) BT.el(g, 'line', { x1: x, y1: y - h, x2: x, y2: y + h, class: 'draht dick' }); // durchgehender Kanal (IGBT, Verarmungstyp)
  else if (!jfet) {
    // Anreicherungstyp (selbstsperrend) nach DIN EN 60617: Kanal als drei getrennte Striche
    for (const [a, b] of [[y - h, y - 0.44 * h], [y - 0.28 * h, y + 0.28 * h], [y + 0.44 * h, y + h]])
      BT.el(g, 'line', { x1: x, y1: a, x2: x, y2: b, class: 'draht dick' });
  }
  else BT.el(g, 'line', { x1: x - 14, y1: y, x2: x - 14, y2: y, class: 'draht' });
  const kanal = jfet ? x - 14 : x;
  BT.el(g, 'line', { x1: kanal, y1: y - h, x2: x + 30, y2: y - h, class: 'draht' });     // zum Drain
  BT.el(g, 'line', { x1: kanal, y1: y + h, x2: x + 30, y2: y + h, class: 'draht' });     // zur Source
  // Pfeile nach DIN EN 60617: N-Kanal zeigt zum Kanal hin, P-Kanal vom Kanal weg.
  if (jfet) {
    // JFET: Pfeil auf der Gate-Zuleitung
    if (p) pfeil(g, x - 30, y, -1, 0); else pfeil(g, x - 15, y, 1, 0);
  } else if (igbt) {
    // IGBT: Pfeil am Emitter, zeigt hinaus
    pfeil(g, x + 24, y + h, 1, 0);
  } else {
    // MOSFET: Substratanschluss in der Mitte, mit der Source verbunden
    BT.el(g, 'line', { x1: x, y1: y, x2: x + 30, y2: y, class: 'draht' });
    BT.el(g, 'line', { x1: x + 30, y1: y, x2: x + 30, y2: y + h, class: 'draht' });
    if (p) pfeil(g, x + 18, y, 1, 0); else pfeil(g, x + 2, y, -1, 0);
  }
  fertig(g, [gate, d, q], opt.titel, opt.hilfeText, BT.treffer(g, x - 50, y - h - 8, 86, 2 * h + 16));
  // Body-Diode (Inversdiode) parallel zu Drain–Source, rechts neben dem Symbol.
  // Sie entsteht aus dem PN-Übergang zwischen Substrat und Drain: beim N-Kanal Anode an der Source,
  // beim P-Kanal Anode am Drain. opt.body = true zeichnet sie; opt.bodyHilfe = [Titel, Text oder Funktion].
  let body = null;
  if (opt.body && !jfet && !igbt) {
    const xb = x + 54;
    BT.el(g, 'line', { x1: x + 30, y1: y - h, x2: xb, y2: y - h, class: 'draht' });
    BT.el(g, 'line', { x1: x + 30, y1: y + h, x2: xb, y2: y + h, class: 'draht' });
    const [a1, a2] = p ? [y - h, y + h] : [y + h, y - h];             // von der Anode zur Kathode
    const [titel, text] = opt.bodyHilfe || [BT.T('Body-Diode', 'Body diode'),
      BT.T('Die Inversdiode im MOSFET: Sie entsteht beim Herstellen von selbst und leitet in Gegenrichtung, auch wenn der Transistor gesperrt ist.',
        'The MOSFET’s intrinsic diode: it is formed automatically during manufacture and conducts in the reverse direction even when the transistor is off.')];
    const zp = BT.zweipol(g, 'D', xb, a1, xb, a2, { halb: 12, hilfe: [titel, ''], hilfeText: text });
    body = Object.assign(zp, { dreieck: zp.sym.querySelector('path') });
    BT.knoten(g, x + 30, y - h); BT.knoten(g, x + 30, y + h);
  }
  return { g, gate, d, s: q, body };
};

/* ---------- Thyristor, Triac, Diac ----------
 * Bezugspunkt (x, y) ist die Mitte des Symbols; Höhe 2*h.
 */
BT.thyristorSym = function (s, x, y, h = 32, opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-thyristor' });
  const a = [x, y - h], k = [x, y + h], gate = [x + h + 24, y + h - 14];
  const dreieck = BT.el(g, 'path', { d: `M ${x - h} ${y - h} L ${x + h} ${y - h} L ${x} ${y + h * 0.5} Z`, class: 'symbol' });
  BT.el(g, 'line', { x1: x - h, y1: y + h * 0.5, x2: x + h, y2: y + h * 0.5, class: 'draht dick' });
  BT.el(g, 'line', { x1: x, y1: y + h * 0.5, x2: x, y2: y + h, class: 'draht' });
  BT.el(g, 'line', { x1: x, y1: y - h, x2: x, y2: y - h, class: 'draht' });
  BT.el(g, 'line', { x1: x + h, y1: y + h * 0.5, x2: gate[0], y2: gate[1], class: 'draht' });
  fertig(g, [a, k, gate], opt.titel, opt.hilfeText, BT.treffer(g, x - h - 4, y - h - 4, 2 * h + 8, 2 * h + 8));
  return { g, a, k, gate, dreieck };
};

BT.triacSym = function (s, x, y, h = 32, opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-triac' });
  const mt2 = [x, y - h], mt1 = [x, y + h], gate = [x - h - 24, y + h - 10];
  const oben = BT.el(g, 'path', { d: `M ${x - h} ${y - h} L ${x - h} ${y + h} L ${x + h} ${y} Z`, class: 'symbol' });
  const unten = BT.el(g, 'path', { d: `M ${x + h} ${y - h} L ${x + h} ${y + h} L ${x - h} ${y} Z`, class: 'symbol' });
  BT.el(g, 'line', { x1: x - h, y1: y, x2: x + h, y2: y, class: 'draht dick' });
  BT.el(g, 'line', { x1: x - h, y1: y + h - 10, x2: gate[0], y2: gate[1], class: 'draht' });
  fertig(g, [mt1, mt2, gate], opt.titel, opt.hilfeText, BT.treffer(g, x - h - 4, y - h - 4, 2 * h + 8, 2 * h + 8));
  return { g, mt1, mt2, gate, oben, unten };
};

BT.diacSym = function (s, x, y, h = 28, opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-diac' });
  const a1 = [x, y - h], a2 = [x, y + h];
  const oben = BT.el(g, 'path', { d: `M ${x - h * 0.8} ${y - h} L ${x + h * 0.8} ${y - h} L ${x} ${y} Z`, class: 'symbol' });
  const unten = BT.el(g, 'path', { d: `M ${x - h * 0.8} ${y + h} L ${x + h * 0.8} ${y + h} L ${x} ${y} Z`, class: 'symbol' });
  fertig(g, [a1, a2], opt.titel, opt.hilfeText, BT.treffer(g, x - h - 4, y - h - 4, 2 * h + 8, 2 * h + 8));
  return { g, a1, a2, oben, unten };
};

/* ---------- Operationsverstärker ----------
 * Bezugspunkt (x, y) ist die Spitze des Dreiecks (der Ausgang).
 */
BT.opvSym = function (s, x, y, b = 140, h = 80, opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-opv' });
  const minus = [x - b, y - h / 2], plus = [x - b, y + h / 2], aus = [x, y];
  const dreieck = BT.el(g, 'path', { d: `M ${x - b} ${y - h} L ${x - b} ${y + h} L ${x} ${y} Z`, class: 'symbol' });
  BT.text(g, x - b + 20, y - h / 2 + 8, '−', 'gross-beschr', 'start');
  BT.text(g, x - b + 20, y + h / 2 + 8, '+', 'gross-beschr', 'start');
  const oben = [x - b / 2, y - h / 2], unten = [x - b / 2, y + h / 2];
  fertig(g, [minus, plus, aus, oben, unten], opt.titel, opt.hilfeText, BT.treffer(g, x - b - 4, y - h - 4, b + 8, 2 * h + 8));
  return { g, minus, plus, aus, vplus: oben, vminus: unten, dreieck };
};

/* ---------- Integrierte Schaltung als Block ----------
 * pins: { name: ['links'|'rechts'|'oben'|'unten', anteil 0…1] }
 * Liefert für jeden Namen den Anschlusspunkt auf dem Rand.
 */
BT.block = function (s, x, y, b, h, beschriftung, pins = {}, opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-block' });
  const rahmen = BT.el(g, 'rect', { x, y, width: b, height: h, rx: 10, class: 'symbol' });
  if (beschriftung) BT.text(g, x + b / 2, y + 30, beschriftung, 'gross-beschr');
  const aus = { g, rahmen };
  const punkte = [];
  for (const [name, [seite, anteil]] of Object.entries(pins)) {
    const p = seite === 'links' ? [x, y + h * anteil]
      : seite === 'rechts' ? [x + b, y + h * anteil]
        : seite === 'oben' ? [x + b * anteil, y]
          : [x + b * anteil, y + h];
    aus[name] = p; punkte.push(p);
  }
  fertig(g, punkte, opt.titel, opt.hilfeText, BT.treffer(g, x, y, b, h));
  return aus;
};

/* ---------- Leitungsbrücke ---------- */

/** Leitungsbrücke: waagerechte oder senkrechte Leitung, die an den Stellen `ueber` (Liste von x- bzw. y-Werten)
 *  mit einem kleinen Halbkreis über eine kreuzende Leitung springt: Die Leitungen berühren sich dort nicht.
 *  Überall verwenden, wo sich Leitungen ohne Verbindung kreuzen müssen – nie zwei gerade Linien kreuzen lassen.
 *  Die Geometrieprüfung behandelt den Bogen als erlaubte Kreuzung (er ist kein Knoten). */
BT.leitungsbruecke = function (parent, a, b, ueber, r = 8) {
  const g = BT.el(parent, 'g');
  const waag = a[1] === b[1];
  const lauf = waag ? 0 : 1, fest = waag ? 1 : 0;
  const richtung = Math.sign(b[lauf] - a[lauf]) || 1;
  const stellen = [...ueber].sort((u, v) => (u - v) * richtung);
  const pt = (l, f) => (waag ? `${l} ${f}` : `${f} ${l}`);
  let d = `M ${a[0]} ${a[1]}`;
  for (const s of stellen) {
    d += ` L ${pt(s - r * richtung, a[fest])}`;
    // Bogen nach oben (waagerecht) bzw. nach links (senkrecht)
    d += ` A ${r} ${r} 0 0 ${richtung > 0 ? (waag ? 1 : 0) : (waag ? 0 : 1)} ${pt(s + r * richtung, a[fest])}`;
  }
  d += ` L ${b[0]} ${b[1]}`;
  BT.el(g, 'path', { d, class: 'draht', fill: 'none' });
  BT.el(g, 'path', { d, class: 'treffer-linie', fill: 'none' });
  BT.anschluss(g, a[0], a[1]); BT.anschluss(g, b[0], b[1]);
  return BT.hilfe(g, ...BT.HILFE_DRAHT, { fokus: false });
};

/* ---------- Motor, Generator, Lautsprecher, Masse ---------- */

/** Motor (M) oder Generator (G) als Kreis; Anschlüsse oben und unten. Liefert {g, oben, unten, kreis}. */
BT.maschineSym = function (s, x, y, r = 28, buchstabe = 'M', opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-maschine' });
  const kreis = BT.el(g, 'circle', { cx: x, cy: y, r, class: 'symbol' });
  BT.text(g, x, y + 8, buchstabe, 'gross-beschr');
  if (opt.gleich) BT.el(g, 'line', { x1: x - 10, y1: y + 14, x2: x + 10, y2: y + 14, class: 'draht duenn' });   // Gleichstrommaschine
  if (opt.wechsel) {   // Wechselstrommaschine: kleine Sinuslinie unter dem Buchstaben
    const r2 = 9;
    BT.el(g, 'path', { d: `M ${x - r2} ${y + 15} C ${x - r2 / 2} ${y + 8}, ${x} ${y + 8}, ${x} ${y + 15} S ${x + r2 / 2} ${y + 22}, ${x + r2} ${y + 15}`, class: 'draht duenn', fill: 'none' });
  }
  const oben = [x, y - r], unten = [x, y + r];
  fertig(g, [oben, unten], opt.titel, opt.hilfeText, BT.treffer(g, x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8));
  return { g, oben, unten, kreis };
};

/** Lautsprecher nach DIN EN 60617: Rechteck mit Trichter; Anschlüsse links oben und links unten. */
BT.lautsprecherSym = function (s, x, y, h = 24, opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-lautsprecher' });
  BT.el(g, 'rect', { x, y: y - h / 2, width: h * 0.6, height: h, class: 'symbol' });
  const membran = BT.el(g, 'path', { d: `M ${x + h * 0.6} ${y - h / 2} L ${x + h * 1.3} ${y - h} L ${x + h * 1.3} ${y + h} L ${x + h * 0.6} ${y + h / 2} Z`, class: 'symbol' });
  const a = [x, y - h / 4], b = [x, y + h / 4];
  fertig(g, [a, b], opt.titel, opt.hilfeText, BT.treffer(g, x - 4, y - h - 4, h * 1.4 + 8, 2 * h + 8));
  return { g, a, b, membran };
};

/** Masse-Symbol nach DIN EN 60617-2 am Punkt (x, y), nach unten.
 *  art: 'masse' (drei kürzer werdende Striche), 'gehaeuse' (Strich mit Schraffur), 'getrennt' (offenes Dreieck). */
BT.masseSym = function (s, x, y, art = 'masse', opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-masse' });
  BT.el(g, 'line', { x1: x, y1: y, x2: x, y2: y + 10, class: 'draht' });
  if (art === 'getrennt') {
    BT.el(g, 'path', { d: `M ${x - 12} ${y + 10} L ${x + 12} ${y + 10} L ${x} ${y + 24} Z`, class: 'symbol', style: 'fill:none' });
  } else if (art === 'gehaeuse') {
    BT.el(g, 'line', { x1: x - 12, y1: y + 10, x2: x + 12, y2: y + 10, class: 'draht dick' });
    for (let i = 0; i < 4; i++) BT.el(g, 'line', { x1: x - 10 + i * 7, y1: y + 10, x2: x - 15 + i * 7, y2: y + 18, class: 'draht duenn' });
  } else {
    [12, 8, 4].forEach((b, i) => BT.el(g, 'line', { x1: x - b, y1: y + 10 + i * 5, x2: x + b, y2: y + 10 + i * 5, class: 'draht' }));
  }
  fertig(g, [[x, y]], opt.titel || BT.T('Masse', 'Ground'), opt.hilfeText || BT.T('Bezugspunkt aller Spannungen (0 V).', 'Reference point of all voltages (0 V).'), BT.treffer(g, x - 14, y, 28, 26));
  return { g, punkt: [x, y] };
};

/* ---------- Messgerät und Stromquelle ---------- */

/** Messgerät nach DIN EN 60617 (Kreis mit Kennbuchstabe, z. B. 'V', 'mV', 'A'); Anschlüsse oben und unten. */
BT.messgeraetSym = function (s, x, y, r = 20, zeichen = 'V', opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-messgeraet' });
  const kreis = BT.el(g, 'circle', { cx: x, cy: y, r, class: 'symbol' });
  const text = BT.text(g, x, y + 6, zeichen, 'beschr');
  const oben = [x, y - r], unten = [x, y + r];
  fertig(g, [oben, unten], opt.titel, opt.hilfeText, BT.treffer(g, x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8));
  return { g, oben, unten, kreis, text };
};

/** Ideale Stromquelle nach DIN EN 60617 (Kreis mit Strich quer zur Leitung) zwischen zwei Punkten. */
BT.stromquelleSym = function (s, x1, y1, x2, y2, opt = {}) {
  const g = BT.el(s, 'g', { class: 'sym-stromquelle' });
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, r = opt.r || 16;
  const w = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  const t = BT.el(g, 'g', { transform: `translate(${mx},${my}) rotate(${w})` });
  BT.el(t, 'line', { x1: -Math.hypot(x2 - x1, y2 - y1) / 2, y1: 0, x2: -r, y2: 0, class: 'draht' });
  BT.el(t, 'line', { x1: r, y1: 0, x2: Math.hypot(x2 - x1, y2 - y1) / 2, y2: 0, class: 'draht' });
  BT.el(t, 'circle', { cx: 0, cy: 0, r, class: 'symbol' });
  BT.el(t, 'line', { x1: 0, y1: -r, x2: 0, y2: r, class: 'draht' });
  fertig(g, [[x1, y1], [x2, y2]], opt.titel, opt.hilfeText, BT.treffer(t, -r - 4, -r - 4, 2 * r + 8, 2 * r + 8));
  return { g };
};
