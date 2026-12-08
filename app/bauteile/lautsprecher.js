/* Bauteil: Lautsprecher (elektrodynamisch) */
(() => {
  // ---------- Physik: einfaches Modell nach Thiele/Small (Kolbenstrahler in unendlicher Schallwand) ----------
  const RHO = 1.2, C_LUFT = 343, SD = 0.02;            // Luftdichte, Schallgeschwindigkeit, Membranfläche (Ø 16 cm)
  const MMS = 0.01, QMS = 4;                           // bewegte Masse 10 g, mechanische Güte
  const K = (re, im = 0) => ({ re, im });
  const add = (a, b) => K(a.re + b.re, a.im + b.im);
  const mul = (a, b) => K(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
  const div = (a, b) => { const n = b.re * b.re + b.im * b.im; return K((a.re * b.re + a.im * b.im) / n, (a.im * b.re - a.re * b.im) / n); };
  const betrag = (a) => Math.hypot(a.re, a.im);
  const winkel = (a) => Math.atan2(a.im, a.re);
  /** Kenndaten eines Lautsprechers mit Nennimpedanz nenn (4 oder 8 Ω) und Resonanzfrequenz fs. */
  function daten(nenn, fs) {
    const Re = 0.8 * nenn, Le = nenn * 0.05e-3, Bl = Math.sqrt(Re * 36 / 6.4);
    const ws = 2 * Math.PI * fs, Kms = MMS * ws * ws, Rms = ws * MMS / QMS;
    return { Re, Le, Bl, Kms, Rms, fs, Qes: ws * MMS * Re / (Bl * Bl), Qts: 1 / (1 / QMS + Bl * Bl / (ws * MMS * Re)) };
  }
  /** Zeigergrößen bei Frequenz f und Scheitelspannung U: Impedanz, Strom, Hub, Schalldruck in 1 m. */
  function rechne(d, f, U) {
    const w = 2 * Math.PI * f;
    const Zm = K(d.Rms, w * MMS - d.Kms / w);                   // mechanische Impedanz
    const Z = add(K(d.Re, w * d.Le), div(K(d.Bl * d.Bl), Zm));
    const I = div(K(U), Z);
    const v = div(mul(K(d.Bl), I), Zm);                         // Membrangeschwindigkeit
    const X = div(v, K(0, w));                                  // Auslenkung
    const p = betrag(v) * w * RHO * SD / (2 * Math.PI);         // Schalldruck-Scheitelwert in 1 m (Halbraum)
    const prms = p / Math.SQRT2, pel = 0.5 * betrag(I) ** 2 * Z.re;   // Wirkleistung aus Scheitelwerten
    const pak = 2 * Math.PI * prms * prms / (RHO * C_LUFT);
    return { Z, I, X, p, spl: 20 * Math.log10(Math.max(prms, 1e-9) / 2e-5), pel, eta: pak / pel };
  }
  const lg = Math.log10;
  /** Zahl mit einer Nachkommastelle und Einheit (für dB und Prozent, die BT.fmt mit SI-Vorsatz versehen würde). */
  const zahl = (v, einheit, st = 1) => (BT.sprache === 'en' ? v.toFixed(st) : v.toFixed(st).replace('.', ',')).replace('-', '−') + ' ' + einheit;
  const fText = (f) => BT.fmt(f, 'Hz');
  /** Frequenzachse logarithmisch beschriften (20 Hz … 20 kHz). */
  function fAchse(kl) {
    for (const [f, t] of [[20, '20'], [100, '100'], [1000, '1 k'], [10000, '']]) {   // bei 10 kHz steht schon der Achsenname
      BT.el(kl.g, 'line', { x1: kl.xp(lg(f)), x2: kl.xp(lg(f)), y1: kl.y, y2: kl.y + kl.h, class: 'gitter' });
      if (t) BT.text(kl.g, kl.xp(lg(f)) + (f === 20 ? 6 : 0), kl.y + kl.h + 14, t, 'achse');
    }
  }

  BT.register({
    id: 'lautsprecher',
    name: 'Lautsprecher',
    kurz: 'Wandelt elektrische Schwingungen in Schall: Eine Schwingspule im Feld eines Dauermagneten bewegt eine Membran.',
    suchwoerter: ['lautsprecher', 'speaker', 'tieftöner', 'hochtöner', 'breitbandlautsprecher', 'schwingspule', 'membran', 'impedanz', 'resonanzfrequenz', 'thiele-small', 'schall', 'dynamischer lautsprecher'],
    symbol(svg) {
      BT.draht(svg, [[20, 42], [62, 42]]);
      BT.draht(svg, [[20, 58], [62, 58]]);
      BT.lautsprecherSym(svg, 62, 50, 64);
    },
    abschnitte: {
      aufbau: `
        <p>Der weitaus häufigste Lautsprecher ist der <b>elektrodynamische Lautsprecher</b> (Tauchspulenlautsprecher). Seine Teile:</p>
        <ul>
          <li><b>Magnetsystem:</b> ein ringförmiger <b>Dauermagnet</b> (Ferrit oder Neodym) zwischen zwei Eisenteilen – der hinteren Polplatte mit dem <b>Polkern</b> in der Mitte und der vorderen <b>Polplatte</b>. Zwischen Polkern und vorderer Polplatte bleibt ein schmaler <b>Ringspalt</b> (etwa 1 mm), in dem ein starkes, radial gerichtetes Magnetfeld herrscht (0,5 … 1,5 T).</li>
          <li><b>Schwingspule:</b> einige Meter dünner Kupfer- oder Aluminiumdraht auf einem leichten Spulenträger (Papier, Kapton, Aluminium). Sie taucht berührungsfrei in den Ringspalt.</li>
          <li><b>Membran</b> (Konus) aus Papier, Kunststoff oder Metall, fest mit dem Spulenträger verbunden, in der Mitte mit einer <b>Staubschutzkalotte</b>.</li>
          <li><b>Sicke</b> (außen) und <b>Zentrierspinne</b> (innen): zwei weiche Aufhängungen, die Membran und Spule führen und in die Ruhelage zurückholen.</li>
          <li><b>Korb</b>: das Gestell, das alles trägt, mit den Anschlussklemmen (Plus meist rot markiert).</li>
        </ul>
        <p>Je nach Frequenzbereich gibt es <b>Tieftöner</b> (große, schwere Membran, Ø 16 … 38 cm), <b>Mitteltöner</b>, <b>Hochtöner</b> (kleine Kalotte, Ø 2 … 3 cm) und <b>Breitbänder</b>. Andere Bauarten sind Piezo-Hochtöner, Bändchen- und elektrostatische Lautsprecher.</p>
        <p>Das Schaltzeichen nach DIN EN 60617 ist ein kleines Rechteck (der Antrieb) mit einem Trichter (der Membran).</p>`,
      funktion: `
        <p>Fließt Strom durch die Schwingspule, wirkt im Magnetfeld des Ringspalts die <b>Lorentzkraft</b> F = B · l · I auf den Draht. Weil das Feld überall radial steht und der Strom ringsum läuft, zeigt die Kraft entlang der Achse – je nach Stromrichtung nach vorn oder nach hinten. Ein Wechselstrom schiebt die Spule und mit ihr die Membran also im Takt des Signals vor und zurück.</p>
        <p>Die Membran schiebt die Luft vor sich her: Vor ihr entstehen abwechselnd <b>Verdichtungen</b> und <b>Verdünnungen</b>, die sich mit Schallgeschwindigkeit (343 m/s) ausbreiten. Das ist eine <b>Längswelle</b>: Die Luftteilchen schwingen nur hin und her, weiter wandert nur der Druck. Die Wellenlänge ist λ = c / f – bei 100 Hz 3,4 m, bei 10 kHz 3,4 cm.</p>
        <p><b>Resonanzfrequenz f<sub>s</sub>:</b> Membranmasse und Federsteife der Aufhängung bilden ein schwingfähiges System. Bei f<sub>s</sub> schwingt die Membran am leichtesten. Unterhalb von f<sub>s</sub> bestimmt die Feder die Bewegung, der Hub ist groß, aber der Schall leise. Oberhalb von f<sub>s</sub> bestimmt die Masse: Der Hub nimmt mit 1/f² ab, der Schalldruck bleibt aber gleich, weil er von der Beschleunigung der Membran abhängt. Deshalb ist der Frequenzgang über f<sub>s</sub> flach. Bei hohen Frequenzen fällt er wegen der Induktivität der Schwingspule und der Membranteilschwingungen wieder ab (im einfachen Modell der Animation nur durch die Induktivität).</p>
        <p><b>Impedanz:</b> Ein Lautsprecher ist kein fester Widerstand. Seine Nennimpedanz (4 Ω oder 8 Ω) gilt nur im Mittel. Bei f<sub>s</sub> steigt die Impedanz steil an, weil die bewegte Spule eine Gegenspannung induziert. Zu hohen Frequenzen steigt sie wegen der Spuleninduktivität langsam an.</p>
        <p><b>Wirkungsgrad:</b> Nur etwa 0,5 … 2 % der elektrischen Leistung werden zu Schall, der Rest wird in der Schwingspule zu Wärme. Ein Maß dafür ist der <b>Kennschalldruck</b> in dB bei 1 W in 1 m Abstand (typisch 85 … 95 dB).</p>
        <p class="merke">Strom durch die Schwingspule im Magnetfeld ergibt eine Kraft, die Membran bewegt die Luft, und es entsteht Schall. Oberhalb der Resonanzfrequenz ist der Schalldruck fast frequenzunabhängig, obwohl der Hub mit steigender Frequenz winzig wird.</p>`,
      formeln: `
        <span class="formel">F = B · l · I &nbsp;&nbsp; (Kraft auf die Schwingspule, B·l = Kraftfaktor in T·m)</span>
        <span class="formel">f<sub>s</sub> = 1 / (2π · √(m · n)) &nbsp;&nbsp; (Resonanz aus bewegter Masse m und Nachgiebigkeit n der Aufhängung)</span>
        <span class="formel">λ = c / f &nbsp;&nbsp; (c ≈ 343 m/s bei 20 °C)</span>
        <span class="formel">Z(f) = R<sub>e</sub> + jωL<sub>e</sub> + (B·l)² / Z<sub>mech</sub> &nbsp;&nbsp; (elektrische Impedanz)</span>
        <span class="formel">L<sub>p</sub> = 20 · lg(p / 20 µPa) dB &nbsp;&nbsp; (Schalldruckpegel)</span>
        <span class="formel">η = P<sub>akustisch</sub> / P<sub>elektrisch</sub></span>
        <p>Modell in der Animation: Membran Ø 16 cm, bewegte Masse 10 g, Gleichstromwiderstand R<sub>e</sub> = 0,8 · Nennimpedanz, Kraftfaktor B·l = 6 T·m (8 Ω), Schwingspulen-Induktivität 0,4 mH (8 Ω). Abstrahlung in den Halbraum (unendliche Schallwand).</p>
        <table>
          <tr><th>Kennwert</th><th>Breitbänder 10 cm</th><th>Tieftöner 20 cm</th><th>Kalotten-Hochtöner 25 mm</th></tr>
          <tr><td>Nennimpedanz</td><td>4 oder 8 Ω</td><td>4 oder 8 Ω</td><td>4 oder 8 Ω</td></tr>
          <tr><td>Gleichstromwiderstand R<sub>e</sub></td><td>3,2 / 6,4 Ω</td><td>3,3 / 6,5 Ω</td><td>3,0 / 6,0 Ω</td></tr>
          <tr><td>Resonanzfrequenz f<sub>s</sub></td><td>80 … 120 Hz</td><td>25 … 45 Hz</td><td>700 … 1500 Hz</td></tr>
          <tr><td>Frequenzbereich</td><td>80 Hz … 20 kHz</td><td>30 Hz … 3 kHz</td><td>2 … 25 kHz</td></tr>
          <tr><td>Belastbarkeit (Nenn)</td><td>10 … 30 W</td><td>50 … 100 W</td><td>50 … 100 W (mit Frequenzweiche)</td></tr>
          <tr><td>Kennschalldruck (1 W / 1 m)</td><td>85 … 88 dB</td><td>87 … 91 dB</td><td>88 … 92 dB</td></tr>
          <tr><td>Wirkungsgrad</td><td>≈ 0,3 … 0,5 %</td><td>≈ 0,5 … 1 %</td><td>≈ 0,6 … 1 %</td></tr>
          <tr><td>maximaler Hub X<sub>max</sub></td><td>± 2 mm</td><td>± 5 … 8 mm</td><td>± 0,2 mm</td></tr>
        </table>
        <p class="klein">Richtwerte. Faustregel: +3 dB Kennschalldruck entsprechen doppeltem Wirkungsgrad.</p>`,
      anwendungen: `
        <ul>
          <li><b>Hi-Fi- und Studio-Lautsprecherboxen:</b> Tief-, Mittel- und Hochtöner mit Frequenzweiche in einem Gehäuse</li>
          <li><b>Kopfhörer, Handys, Laptops:</b> Miniaturlautsprecher von wenigen Millimetern</li>
          <li><b>Beschallung</b> in Hallen und auf Konzerten, Durchsagen über 100-V-Anlagen (mit Übertrager)</li>
          <li><b>Signalgeber:</b> Türgong, Warntöne in Geräten und Fahrzeugen</li>
          <li><b>Umgekehrt als Mikrofon:</b> Ein bewegter Lautsprecher erzeugt eine Spannung – so arbeiten dynamische Mikrofone und manche Gegensprechanlagen</li>
          <li><b>Körperschallwandler</b> („Bass-Shaker“) und Vibrationsmotoren für fühlbare Tiefen</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#audioverstaerker">Audioverstärker</a>:</b> Der Verstärker muss die Nennimpedanz vertragen. An 4 Ω liefert er bei gleicher Spannung doppelt so viel Leistung wie an 8 Ω – und doppelt so viel Strom.</li>
          <li><b>Mit <a href="#elko">Elektrolytkondensator</a>:</b> Verstärker mit nur einer Versorgungsspannung koppeln den Lautsprecher über einen großen Elko an (einige hundert µF), damit keine Gleichspannung die Schwingspule aus der Mitte drückt.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a> und <a href="#spule">Spule</a>:</b> In der Frequenzweiche lässt ein Kondensator nur die Höhen zum Hochtöner, eine Spule nur die Tiefen zum Tieftöner.</li>
          <li><b>Mit <a href="#widerstand">Widerstand</a>:</b> Ein Zobel-Glied (R und C in Reihe parallel zum Lautsprecher) gleicht den Impedanzanstieg der Schwingspule aus.</li>
          <li><b>Mit <a href="#transformator">Transformator</a>:</b> Ein Übertrager passt Lautsprecher an 100-V-Beschallungsanlagen oder alte Röhrenverstärker an.</li>
          <li><b>Mit <a href="#elektromagnet">Elektromagnet</a>:</b> Das Prinzip ist verwandt – nur bewegt sich hier eine Spule im Feld eines Dauermagneten, statt Eisen anzuziehen.</li>
          <li><b>Gehäuse:</b> Ohne Gehäuse heben sich Vorder- und Rückwelle bei tiefen Frequenzen gegenseitig auf („akustischer Kurzschluss“). Schallwand, geschlossene Box oder Bassreflexgehäuse verhindern das.</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Schwingspule, Membran und Schallwellen',
        beschreibung: 'Ein Tonsignal treibt Strom durch die Schwingspule. Im Ringspalt des Dauermagneten wirkt eine Kraft auf sie, und die Membran schiebt die Luft vor sich her. Die Punkte rechts sind Luftteilchen: Verdichtungen und Verdünnungen wandern nach rechts. Bei tiefen Tönen ist der Hub groß, bei hohen Tönen winzig – der Schall ist trotzdem laut. <i>Zeitlupe, Wellenlänge nicht maßstäblich; der Hub ist 4-fach vergrößert.</i>',
        viewBox: '0 0 800 600',
        regler: [
          { id: 'lf', label: 'Frequenz', min: 1.3, max: 4.3, schritt: 0.01, wert: 1.9, format: (v) => fText(Math.pow(10, v)) },
          { id: 'U', label: 'Signalspannung (Scheitelwert)', min: 0, max: 5, schritt: 0.1, wert: 3, einheit: 'V' },
        ],
        setup(c) {
          const s = c.svg, Y = 220;
          c.th = 0; c.d = daten(8, 60);
          const leit = (x1, y1, x2, y2) => BT.el(s, 'path', { d: `M ${x1} ${y1} L ${x2} ${y2}`, class: 'deko', style: 'stroke:var(--gedimmt);stroke-width:1;fill:none' });
          // Korb (fest)
          BT.el(s, 'path', { d: 'M 244 112 L 300 112 L 446 52', class: 'deko', style: 'stroke:var(--metall);stroke-width:4;fill:none' });
          BT.el(s, 'path', { d: 'M 244 328 L 300 328 L 446 388', class: 'deko', style: 'stroke:var(--metall);stroke-width:4;fill:none' });
          BT.hilfe(BT.treffer(s, 300, 340, 140, 40), BT.T('Korb', 'Basket'), BT.T('Das Gestell trägt Magnetsystem, Zentrierspinne und Sicke – und damit die ganze bewegliche Einheit.', 'The frame carries the magnet system, spider and surround – and with them the whole moving assembly.'));
          // Magnetsystem
          const mag = BT.el(s, 'g');
          BT.el(mag, 'rect', { x: 120, y: 110, width: 20, height: 220, class: 'metall' });
          BT.el(mag, 'rect', { x: 140, y: Y - 24, width: 122, height: 48, class: 'metall' });
          for (const y of [110, 264]) {
            BT.el(mag, 'rect', { x: 140, y, width: 41, height: 66, style: 'fill:#16a34a' });
            BT.el(mag, 'rect', { x: 181, y, width: 41, height: 66, style: 'fill:#dc2626' });
            BT.el(mag, 'text', { x: 160, y: y + 39, 'text-anchor': 'middle', style: 'fill:#fff;font-weight:700;font-size:14px' }, 'S');
            BT.el(mag, 'text', { x: 201, y: y + 39, 'text-anchor': 'middle', style: 'fill:#fff;font-weight:700;font-size:14px' }, 'N');
          }
          BT.el(mag, 'rect', { x: 222, y: 110, width: 22, height: 74, class: 'metall' });
          BT.el(mag, 'rect', { x: 222, y: 256, width: 22, height: 74, class: 'metall' });
          BT.hilfe(BT.treffer(s, 120, 110, 124, 220), BT.T('Magnetsystem', 'Magnet system'), BT.T('Ringmagnet (links Süd-, rechts Nordpol) zwischen hinterer Polplatte mit Polkern und vorderer Polplatte. Im Ringspalt zwischen Polkern und vorderer Polplatte zeigt das Feld (etwa 1 T) radial nach innen.',
            'Ring magnet (south pole left, north pole right) between the back plate with pole piece and the front plate. In the ring gap between pole piece and front plate the field (about 1 T) points radially inwards.'));
          // bewegliche Teile
          c.beweg = BT.el(s, 'g');
          const b = c.beweg;
          BT.el(b, 'path', { d: 'M 226 186 L 296 186 M 226 254 L 296 254', class: 'deko', style: 'stroke:var(--gedimmt);stroke-width:2;fill:none' });   // Spulenträger
          c.spuleO = BT.el(b, 'rect', { x: 226, y: 185, width: 30, height: 10, rx: 2, style: 'fill:#b45309' });
          c.spuleU = BT.el(b, 'rect', { x: 226, y: 245, width: 30, height: 10, rx: 2, style: 'fill:#b45309' });
          c.symO = BT.el(b, 'g'); c.symU = BT.el(b, 'g');
          c.spuleHilfe = BT.hilfe(BT.treffer(b, 222, 180, 40, 80), BT.T('Schwingspule', 'Voice coil'),
            () => BT.T(`Strom gerade ${BT.fmt(c.i, 'A')}. ⊙ heißt: Strom kommt aus der Bildebene heraus, ⊗: fließt hinein. Mit dem radialen Feld ergibt das eine Kraft entlang der Achse: F = B·l·I = ${BT.fmt(c.d.Bl * Math.abs(c.i), 'N')}.`,
              `Current right now ${BT.fmt(c.i, 'A')}. ⊙ means: current comes out of the page, ⊗: it flows into the page. With the radial field this gives a force along the axis: F = B·l·I = ${BT.fmt(c.d.Bl * Math.abs(c.i), 'N')}.`));
          BT.el(b, 'path', { d: 'M 296 186 L 414 76 M 296 254 L 414 364', class: 'deko', style: 'stroke:var(--draht);stroke-width:4;fill:none' });   // Konus
          BT.el(b, 'path', { d: 'M 296 186 Q 326 220 296 254', style: 'fill:var(--symbol-fl);stroke:var(--draht);stroke-width:2' });      // Staubschutzkalotte
          BT.hilfe(BT.treffer(b, 296, 76, 118, 288), BT.T('Membran', 'Cone'), () => BT.T(`Leicht und steif, damit sie als Ganzes schwingt. Hub gerade ${BT.fmt(c.hub, 'm')} (Scheitelwert). In der Mitte die Staubschutzkalotte.`,
            `Light and stiff so that it moves as a whole. Excursion right now ${BT.fmt(c.hub, 'm')} (peak). In the middle the dust cap.`));
          // Zentrierspinne und Sicke: verformen sich mit
          c.spinne = BT.el(s, 'path', { class: 'deko', style: 'stroke:#a16207;stroke-width:2;fill:none' });
          c.sicke = BT.el(s, 'path', { class: 'deko', style: 'stroke:var(--draht);stroke-width:3;fill:none' });
          BT.hilfe(BT.treffer(s, 266, 112, 22, 70), BT.T('Zentrierspinne', 'Spider'), BT.T('Gewelltes Gewebe: führt die Schwingspule genau mittig im Spalt und holt sie in die Ruhelage zurück.', 'Corrugated fabric: keeps the voice coil exactly centred in the gap and pulls it back to the rest position.'));
          BT.hilfe(BT.treffer(s, 410, 44, 40, 36), BT.T('Sicke', 'Surround'), BT.T('Weicher Gummi- oder Schaumring am Membranrand: dichtet ab und lässt die Membran vor- und zurückschwingen.', 'Soft rubber or foam ring at the cone edge: seals and lets the cone move back and forth.'));
          // Beschriftungen mit Hinweislinien
          BT.text(s, 112, 146, BT.T('Dauermagnet', 'magnet'), 'klein-beschr', 'end'); leit(116, 142, 160, 142);
          BT.text(s, 112, 224, BT.T('Polkern', 'pole piece'), 'klein-beschr', 'end'); leit(116, 220, 160, 220);
          BT.text(s, 112, 302, BT.T('Polplatte', 'front plate'), 'klein-beschr', 'end'); leit(116, 298, 230, 298);
          BT.text(s, 214, 40, BT.T('Schwingspule', 'voice coil'), 'klein-beschr'); leit(222, 46, 236, 184);
          BT.text(s, 316, 26, BT.T('Zentrierspinne', 'spider'), 'klein-beschr'); leit(308, 32, 278, 118);
          BT.text(s, 424, 156, BT.T('Membran', 'cone'), 'klein-beschr'); leit(410, 146, 388, 112);
          BT.text(s, 452, 30, BT.T('Sicke', 'surround'), 'klein-beschr', 'start'); leit(456, 34, 436, 60);
          BT.text(s, 384, 398, BT.T('Korb', 'basket'), 'klein-beschr');
          // Luftteilchen
          c.luft = BT.el(s, 'g', { class: 'deko' }); c.punkte = [];
          for (let r = 0; r < 11; r++) for (let k = 0; k < 15; k++) {
            const x0 = 480 + k * 21 + (r % 2) * 10, y0 = 80 + r * 27;
            c.punkte.push([x0, BT.el(c.luft, 'circle', { cx: x0, cy: y0, r: 2.6, style: 'fill:var(--elektron)' })]);
          }
          BT.hilfe(BT.treffer(s, 470, 66, 320, 300), BT.T('Luft', 'Air'), () => BT.T(`Die Luftteilchen schwingen nur hin und her; weiter wandert die Verdichtung. Echte Wellenlänge λ = c/f = ${BT.fmt(C_LUFT / c.f, 'm')}. Schalldruck in 1 m: ${zahl(c.r.spl, 'dB')}.`,
            `The air particles only move back and forth; the compression travels on. Real wavelength λ = c/f = ${BT.fmt(C_LUFT / c.f, 'm')}. Sound pressure at 1 m: ${zahl(c.r.spl, 'dB')}.`));
          BT.text(s, 630, 392, BT.T('Luftteilchen: Verdichtung und Verdünnung', 'air particles: compression and rarefaction'), 'klein-beschr');
          // Schaltung
          BT.zweipol(s, 'quelle', 60, 440, 60, 540, { halb: 22, wechsel: true, hilfe: [BT.T('Tonsignal', 'Audio signal'), ''],
            hilfeText: () => BT.T(`Wechselspannung ${fText(c.f)} mit ${BT.fmt(c.p.U, 'V')} Scheitelwert, zum Beispiel vom Verstärker.`, `AC voltage ${fText(c.f)} with ${BT.fmt(c.p.U, 'V')} peak, for example from an amplifier.`) });
          BT.text(s, 84, 495, BT.T('Signal', 'signal'), 'klein-beschr', 'start');
          const ls = BT.lautsprecherSym(s, 150, 490, 36, { titel: BT.T('Lautsprecher (Schaltzeichen)', 'Loudspeaker (symbol)'),
            hilfeText: () => BT.T(`Nennimpedanz 8 Ω; bei ${fText(c.f)} gerade |Z| = ${BT.fmt(betrag(c.r.Z), 'Ω')}.`, `Nominal impedance 8 Ω; at ${fText(c.f)} right now |Z| = ${BT.fmt(betrag(c.r.Z), 'Ω')}.`) });
          BT.draht(s, [[60, 440], [60, 420], [130, 420], [130, ls.a[1]], ls.a]);
          BT.draht(s, [ls.b, [140, ls.b[1]], [140, 560], [60, 560], [60, 540]]);
          BT.text(s, 212, 550, BT.T('Lautsprecher', 'loudspeaker'), 'klein-beschr');
          c.g1 = new BT.Zeitgraph(s, { x: 300, y: 440, b: 470, h: 50, spanne: 3, ymin: -5, ymax: 5, ymaxText: '+5 V', yminText: '−5 V',
            titel: BT.T('Signalspannung u', 'Signal voltage u'), kurven: [{ klasse: 'kurve1' }] });
          c.g2 = new BT.Zeitgraph(s, { x: 300, y: 528, b: 470, h: 50, spanne: 3, ymin: -4e-3, ymax: 4e-3, ymaxText: '+4 mm', yminText: '−4 mm',
            titel: BT.T('Auslenkung x der Membran', 'Cone excursion x'), kurven: [{ klasse: 'kurve2' }] });
        },
        aenderung(c) {
          c.f = Math.pow(10, c.p.lf);
          c.r = rechne(c.d, c.f, c.p.U);
          c.hub = betrag(c.r.X);
          c.fVis = 0.35 + 1.0 * (c.p.lf - 1.3) / 3;                 // Zeitlupe: 0,35 … 1,35 Schwingungen pro Sekunde
          c.lamVis = 300 - 230 * (c.p.lf - 1.3) / 3;                // Wellenlänge im Bild (nicht maßstäblich)
          c.aLuft = Math.min(9, 4.5 * c.r.p);                       // Teilchenausschlag nach dem Schalldruck
        },
        update(c, dt) {
          c.th = (c.th + 2 * Math.PI * c.fVis * dt) % (2 * Math.PI);
          const u = c.p.U * Math.sin(c.th);
          c.i = betrag(c.r.I) * Math.sin(c.th + winkel(c.r.I));
          const x = c.hub * Math.sin(c.th + winkel(c.r.X));
          const dx = x * 1000 * 4;                                    // 4 Bildpunkte je mm
          c.beweg.setAttribute('transform', `translate(${dx.toFixed(2)},0)`);
          // Spinne und Sicke folgen der Membran
          let sp = `M ${(276 + dx).toFixed(1)} 186`;
          for (let k = 1; k <= 6; k++) sp += ` L ${(276 + dx * (1 - k / 6) + (k % 2 ? 5 : -5) * (k < 6 ? 1 : 0)).toFixed(1)} ${186 - k * 12}`;
          c.spinne.setAttribute('d', sp);
          c.sicke.setAttribute('d', `M ${(414 + dx).toFixed(1)} 76 Q ${(440 + dx / 2).toFixed(1)} 54 446 52 M ${(414 + dx).toFixed(1)} 364 Q ${(440 + dx / 2).toFixed(1)} 386 446 388`);
          // Stromrichtung in der Spule: ⊙ heraus, ⊗ hinein
          const sym = (g, cx, cy, heraus) => {
            g.innerHTML = '';
            if (Math.abs(c.i) < 1e-4) return;
            BT.el(g, 'circle', { cx, cy, r: 4.2, style: 'fill:#fff;stroke:#111;stroke-width:1' });
            if (heraus) BT.el(g, 'circle', { cx, cy, r: 1.4, style: 'fill:#111' });
            else BT.el(g, 'path', { d: `M ${cx - 2.6} ${cy - 2.6} L ${cx + 2.6} ${cy + 2.6} M ${cx + 2.6} ${cy - 2.6} L ${cx - 2.6} ${cy + 2.6}`, style: 'stroke:#111;stroke-width:1.2' });
          };
          sym(c.symO, 241, 190, c.i > 0); sym(c.symU, 241, 250, c.i < 0);
          // Luftteilchen: Längswelle, die nach rechts läuft
          const kw = 2 * Math.PI / c.lamVis, ph = c.th + winkel(c.r.X);
          for (const [x0, el] of c.punkte) el.setAttribute('cx', (x0 + c.aLuft * Math.sin(ph - kw * (x0 - 440))).toFixed(1));
          c.g1.add(c.t, [u]); c.g2.add(c.t, [x]);
          const phase = ((winkel(c.r.X) * 180 / Math.PI) % 360 + 360) % 360;
          c.anzeige(BT.T('Frequenz', 'Frequency'), fText(c.f));
          c.anzeige(BT.T('Wellenlänge λ = c/f', 'Wavelength λ = c/f'), BT.fmt(C_LUFT / c.f, 'm'));
          c.anzeige(BT.T('Impedanz |Z|', 'Impedance |Z|'), BT.fmt(betrag(c.r.Z), 'Ω'), Math.abs(c.f - c.d.fs) < 15);
          c.anzeige(BT.T('Strom (Scheitelwert)', 'Current (peak)'), BT.fmt(betrag(c.r.I), 'A'));
          c.anzeige(BT.T('Hub (Scheitelwert)', 'Excursion (peak)'), BT.fmt(c.hub, 'm'), c.hub > 3e-3);
          c.anzeige(BT.T('Membran hinkt nach um', 'Cone lags by'), Math.round(360 - phase === 360 ? 0 : 360 - phase) + '°');
          c.anzeige(BT.T('Schalldruckpegel in 1 m', 'Sound pressure level at 1 m'), c.p.U > 0 ? zahl(c.r.spl, 'dB') : '–');
          c.anzeige(BT.T('Resonanzfrequenz f_s', 'Resonant frequency f_s'), fText(c.d.fs));
        },
      },
      {
        titel: 'Impedanz und Frequenzgang',
        beschreibung: 'Oben die Impedanz über der Frequenz: Bei der Resonanzfrequenz f_s gibt es einen steilen Gipfel, zu hohen Frequenzen steigt sie durch die Induktivität der Schwingspule. Unten der Schalldruckpegel in 1 m Abstand: Unterhalb von f_s fällt er steil ab, darüber ist er fast flach. Ändere f_s, die Nennimpedanz und die Spannung des Verstärkers.',
        viewBox: '0 0 800 500',
        regler: [
          { id: 'lf', label: 'Frequenz', min: 1.3, max: 4.3, schritt: 0.01, wert: 3, format: (v) => fText(Math.pow(10, v)) },
          { id: 'fs', label: 'Resonanzfrequenz f_s', min: 25, max: 150, schritt: 1, wert: 60, einheit: 'Hz' },
          { id: 'nenn', label: 'Nennimpedanz', typ: 'auswahl', wert: '8', optionen: [['4', '4 Ω'], ['8', '8 Ω']] },
          { id: 'U', label: 'Verstärkerspannung (Effektivwert)', min: 0.5, max: 10, schritt: 0.1, wert: 2.83, einheit: 'V' },
        ],
        setup(c) {
          const s = c.svg;
          c.klZ = new BT.Kennlinie(s, { x: 90, y: 60, b: 420, h: 160, xmin: lg(20), xmax: lg(20000), ymin: 0, ymax: 60,
            xname: BT.T('f in Hz (logarithmisch)', 'f in Hz (logarithmic)'), yname: BT.T('|Z| in Ω (0 … 60)', '|Z| in Ω (0 … 60)'), fn: () => 0,
            hilfe: BT.T('Betrag der Impedanz über der Frequenz. Der Gipfel liegt bei der Resonanzfrequenz, das flache Minimum darüber ist etwa der Gleichstromwiderstand R_e. Der orange Punkt ist die eingestellte Frequenz.',
              'Magnitude of the impedance versus frequency. The peak is at the resonant frequency, the flat minimum above it is about the DC resistance R_e. The orange dot is the selected frequency.') });
          fAchse(c.klZ);
          c.nennLinie = BT.el(c.klZ.g, 'line', { x1: 90, x2: 510, class: 'kurve kurve3', 'stroke-dasharray': '5 4', 'stroke-width': 1.3 });
          c.nennText = BT.text(c.klZ.g, 250, 0, '', 'achse', 'start');
          c.klP = new BT.Kennlinie(s, { x: 90, y: 300, b: 420, h: 150, xmin: lg(20), xmax: lg(20000), ymin: 40, ymax: 120,
            xname: BT.T('f in Hz (logarithmisch)', 'f in Hz (logarithmic)'), yname: BT.T('Schalldruckpegel in 1 m in dB (40 … 120)', 'sound pressure level at 1 m in dB (40 … 120)'), fn: () => 0,
            hilfe: BT.T('Schalldruckpegel in 1 m Abstand bei der eingestellten Verstärkerspannung. Unter der Resonanz fällt er mit 12 dB pro Oktave ab; ganz oben sinkt er, weil die Induktivität der Schwingspule den Strom bremst.',
              'Sound pressure level at 1 m for the selected amplifier voltage. Below resonance it falls by 12 dB per octave; at the very top it drops because the voice-coil inductance reduces the current.') });
          fAchse(c.klP);
          c.fsLinien = BT.el(s, 'g', { class: 'deko' });
          // Schaltung: Verstärker und Lautsprecher
          BT.zweipol(s, 'quelle', 600, 90, 600, 190, { halb: 22, wechsel: true, hilfe: [BT.T('Verstärker', 'Amplifier'), ''],
            hilfeText: () => BT.T(`Liefert ${BT.fmt(c.p.U, 'V')} effektiv bei ${fText(c.f)}. 2,83 V an 8 Ω bzw. 2 V an 4 Ω entsprechen 1 W Nennleistung.`,
              `Supplies ${BT.fmt(c.p.U, 'V')} RMS at ${fText(c.f)}. 2.83 V into 8 Ω or 2 V into 4 Ω correspond to 1 W nominal power.`) });
          c.ls = BT.lautsprecherSym(s, 700, 140, 40, { titel: BT.T('Lautsprecher', 'Loudspeaker'),
            hilfeText: () => BT.T(`Nennimpedanz ${c.p.nenn} Ω, Gleichstromwiderstand R_e = ${BT.fmt(c.d.Re, 'Ω')}, Resonanz ${fText(c.d.fs)}, Gesamtgüte Q_ts = ${zahl(c.d.Qts, '', 2).trim()}.`,
              `Nominal impedance ${c.p.nenn} Ω, DC resistance R_e = ${BT.fmt(c.d.Re, 'Ω')}, resonance ${fText(c.d.fs)}, total Q_ts = ${zahl(c.d.Qts, '', 2).trim()}.`) });
          BT.draht(s, [[600, 90], [600, 70], [680, 70], [680, c.ls.a[1]], c.ls.a]);
          BT.draht(s, [c.ls.b, [690, c.ls.b[1]], [690, 210], [600, 210], [600, 190]]);
          BT.text(s, 600, 234, BT.T('Verstärker', 'amplifier'), 'klein-beschr');
          BT.text(s, 742, 200, BT.T('Lautsprecher', 'loudspeaker'), 'klein-beschr');
          c.t1 = BT.text(s, 670, 300, '', 'beschr');
          c.t2 = BT.text(s, 670, 324, '', 'klein-beschr');
          c.t3 = BT.text(s, 670, 344, '', 'klein-beschr');
          c.welle = BT.el(s, 'g', { class: 'deko' });
          for (let k = 0; k < 3; k++) BT.el(c.welle, 'path', { d: `M ${770 + k * 9} ${118 - k * 6} Q ${780 + k * 12} 140 ${770 + k * 9} ${162 + k * 6}`, style: 'stroke:var(--akzent);stroke-width:2;fill:none' });
          c.ph = 0;
        },
        aenderung(c) {
          c.d = daten(parseFloat(c.p.nenn), c.p.fs);
          c.f = Math.pow(10, c.p.lf);
          const Us = c.p.U * Math.SQRT2;
          c.klZ.setFn((x) => betrag(rechne(c.d, Math.pow(10, x), 1).Z));
          c.klP.setFn((x) => rechne(c.d, Math.pow(10, x), Us).spl);
          c.r = rechne(c.d, c.f, Us);
          c.klZ.setPunkt(c.p.lf, betrag(c.r.Z));
          c.klP.setPunkt(c.p.lf, c.r.spl);
          const yN = c.klZ.yp(parseFloat(c.p.nenn));
          c.nennLinie.setAttribute('y1', yN); c.nennLinie.setAttribute('y2', yN);
          c.nennText.setAttribute('y', yN - 4); BT.setText(c.nennText, BT.T(`Nennimpedanz ${c.p.nenn} Ω`, `nominal ${c.p.nenn} Ω`));
          c.fsLinien.innerHTML = '';
          for (const kl of [c.klZ, c.klP]) {
            const x = kl.xp(lg(c.d.fs));
            BT.el(c.fsLinien, 'line', { x1: x, x2: x, y1: kl.y, y2: kl.y + kl.h, class: 'kurve kurve2', 'stroke-dasharray': '4 4', 'stroke-width': 1.3 });
            BT.text(c.fsLinien, x + 4, kl.y + 14, 'f_s', 'achse', 'start');
          }
          // Kennschalldruck bei 1 W (Nennleistung) und 1 kHz
          const u1 = Math.sqrt(parseFloat(c.p.nenn)) * Math.SQRT2;
          c.kenn = rechne(c.d, 1000, u1).spl;
          c.pNenn = c.p.U * c.p.U / parseFloat(c.p.nenn);
          // kleinste Impedanz oberhalb der Resonanz
          let zmin = Infinity;
          for (let i = 0; i <= 200; i++) { const f = c.d.fs * 1.2 * Math.pow(20000 / (c.d.fs * 1.2), i / 200); zmin = Math.min(zmin, betrag(rechne(c.d, f, 1).Z)); }
          c.zmin = zmin;
        },
        update(c, dt) {
          c.ph = (c.ph + dt * 2) % 1;
          c.welle.style.opacity = c.r.spl > 60 ? (0.3 + 0.7 * c.ph).toFixed(2) : '0.1';
          c.welle.setAttribute('transform', `translate(${(c.ph * 8).toFixed(1)},0)`);
          const Ieff = betrag(c.r.I) / Math.SQRT2;
          BT.setText(c.t1, zahl(c.r.spl, 'dB'));
          BT.setText(c.t2, BT.T(`bei ${fText(c.f)} in 1 m`, `at ${fText(c.f)}, 1 m away`));
          BT.setText(c.t3, BT.T(`|Z| = ${BT.fmt(betrag(c.r.Z), 'Ω')}`, `|Z| = ${BT.fmt(betrag(c.r.Z), 'Ω')}`));
          c.anzeige(BT.T('Impedanz |Z|', 'Impedance |Z|'), BT.fmt(betrag(c.r.Z), 'Ω'));
          c.anzeige(BT.T('Kleinste Impedanz über f_s', 'Minimum impedance above f_s'), BT.fmt(c.zmin, 'Ω'));
          c.anzeige(BT.T('Strom (effektiv)', 'Current (RMS)'), BT.fmt(Ieff, 'A'));
          c.anzeige(BT.T('Wirkleistung', 'Real power'), BT.fmt(c.r.pel, 'W'));
          c.anzeige(BT.T('Schalldruckpegel in 1 m', 'Sound pressure level at 1 m'), zahl(c.r.spl, 'dB'));
          c.anzeige(BT.T('Wirkungsgrad η', 'Efficiency η'), c.r.eta < 1e-4 ? BT.T('unter 0,01 %', 'below 0.01 %') : zahl(c.r.eta * 100, '%', 2));
          c.anzeige(BT.T('Kennschalldruck (1 W, 1 m, 1 kHz)', 'Sensitivity (1 W, 1 m, 1 kHz)'), zahl(c.kenn, 'dB'));
          c.anzeige(BT.T('Hub (Scheitelwert)', 'Excursion (peak)'), BT.fmt(betrag(c.r.X), 'm'), betrag(c.r.X) > 5e-3);
        },
      },
    ],
  });
})();
