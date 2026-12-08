/* Bauteil: JFET (Sperrschicht-Feldeffekttransistor) */
(() => {
  const IDSS = 0.012, UP = -3.0;   // Sättigungsstrom bei U_GS = 0, Abschnürspannung
  const idJ = (ugs, uds) => {
    if (ugs <= UP) return { id: 0, bereich: 'gesperrt' };
    const isat = IDSS * Math.pow(1 - ugs / UP, 2);
    const usat = ugs - UP;
    if (uds < usat) return { id: isat * (2 * uds / usat - Math.pow(uds / usat, 2)), bereich: 'ohmscher Bereich' };
    return { id: isat, bereich: 'Konstantstrom' };   // kurz, damit es in die Anzeige passt
  };

  BT.register({
    id: 'jfet', name: 'JFET',
    kurz: 'Ein Feldeffekttransistor, der von sich aus leitet – die Steuerspannung schnürt den Kanal ab.',
    suchwoerter: ['sperrschicht', 'j113', 'bf245', 'selbstleitend', 'hochohmig', 'rauscharm'],
    symbol(svg) {
      BT.draht(svg, [[25, 50], [62, 50]]);
      BT.el(svg, 'path', { d: 'M 54 44 l 10 6 l -10 6 z', class: 'pfeilspitze' });
      BT.el(svg, 'line', { x1: 66, y1: 18, x2: 66, y2: 82, class: 'draht dick' });
      BT.draht(svg, [[66, 26], [110, 26], [110, 6]]);
      BT.draht(svg, [[66, 74], [110, 74], [110, 94]]);
      BT.text(svg, 20, 42, 'G', 'beschr'); BT.text(svg, 128, 18, 'D', 'beschr'); BT.text(svg, 128, 92, 'S', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Beim JFET (<i>junction field-effect transistor</i>, Sperrschicht-FET) führt ein durchgehender <b>Kanal</b> aus dotiertem Silizium von Source nach Drain. Seitlich sitzen entgegengesetzt dotierte <b>Gate-Gebiete</b>. Anders als beim MOSFET gibt es <b>kein Isolieroxid</b>: Das Gate ist ein PN-Übergang, der im Betrieb gesperrt bleibt.</p>
        <p>Es gibt N-Kanal-Typen (BF245, J113, 2N3819) und P-Kanal-Typen. Im Schaltzeichen zeigt der Gate-Pfeil beim N-Kanal zum Kanal hin.</p>`,
      funktion: `
        <p>Der entscheidende Unterschied zum MOSFET: Der JFET ist <b>selbstleitend</b> (Verarmungstyp). Ohne Steuerspannung fließt bereits der volle Strom I<sub>DSS</sub>. Legt man das Gate <b>negativ</b> gegenüber der Source, weitet sich die Sperrschicht des PN-Übergangs in den Kanal hinein und schnürt ihn ein. Bei der <b>Abschnürspannung U<sub>P</sub></b> (engl. pinch-off, typisch −1 bis −6 V) ist der Kanal zu und der Strom null.</p>
        <p>Weil das Gate gesperrt bleibt, fließt dort praktisch <b>kein Strom</b> – der Eingangswiderstand liegt im Bereich von Gigaohm. Das macht den JFET ideal für hochohmige Quellen.</p>
        <p class="merke">Wichtige Regel: Das Gate darf <b>nie positiv</b> werden (beim N-Kanal), sonst leitet der PN-Übergang und das Bauteil verhält sich wie eine Diode. Außerdem gilt: Ein JFET leitet im unbestromten Zustand – schaltet man die Steuerung ab, fließt Strom. Das ist in Schutzschaltungen manchmal erwünscht, manchmal gefährlich.</p>
        <p>JFETs sind besonders <b>rauscharm</b>. Deshalb sitzen sie am Eingang von Messverstärkern, Mikrofonen und Tonabnehmern.</p>`,
      formeln: `
        <span class="formel">I<sub>D</sub> = I<sub>DSS</sub> · (1 − U<sub>GS</sub>/U<sub>P</sub>)² &nbsp;&nbsp; (Abschnürbereich, Shockley-Gleichung des JFET)</span>
        <span class="formel">S = dI<sub>D</sub>/dU<sub>GS</sub> = −2·I<sub>DSS</sub>/U<sub>P</sub> · (1 − U<sub>GS</sub>/U<sub>P</sub>) &nbsp;&nbsp; (Steilheit)</span>
        <span class="formel">Selbstvorspannung: U<sub>GS</sub> = −I<sub>D</sub> · R<sub>S</sub> &nbsp;&nbsp; (Widerstand an der Source erzeugt die negative Gate-Spannung von selbst)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>I<sub>DSS</sub></td><td>Strom bei U<sub>GS</sub> = 0</td><td>2 … 20 mA</td></tr>
          <tr><td>U<sub>P</sub></td><td>Abschnürspannung</td><td>−1 … −6 V</td></tr>
          <tr><td>Eingangswiderstand</td><td>Gate gesperrt</td><td>&gt; 10⁹ Ω</td></tr>
          <tr><td>Rauschen</td><td>sehr gering</td><td>besser als Bipolartransistor</td></tr>
        </table>
        <p class="klein">Richtwerte; in der Animation: I_DSS = 12 mA, U_P = −3 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Eingangsstufe</b> rauscharmer Verstärker, Oszilloskop-Tastköpfe</li>
          <li><b>Impedanzwandler</b> für Piezo-Tonabnehmer und Elektretmikrofone (dort steckt ein winziger JFET im Mikrofon selbst)</li>
          <li><b>Analogschalter</b> und einstellbare Widerstände im ohmschen Bereich</li>
          <li><b>Konstantstromquellen</b>: Gate an Source gelegt, fertig ist eine Stromquelle mit I<sub>DSS</sub></li>
          <li><b>Hochfrequenzverstärker</b> in Empfängern</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Widerstand an der Source:</b> erzeugt die nötige negative Gate-Spannung von selbst (Selbstvorspannung) – deshalb kommt ein JFET-Verstärker mit einer einzigen Versorgungsspannung aus.</li>
          <li><b>Mit Bipolartransistor:</b> JFET als rauscharmer Eingang, Bipolar als kräftige Folgestufe.</li>
          <li><b>Mit Operationsverstärker:</b> Viele OPs haben JFET-Eingänge (z. B. TL071) – hoher Eingangswiderstand, kleiner Eingangsstrom.</li>
          <li><b>Mit Kondensator:</b> Koppelkondensator am Gate, weil der Arbeitspunkt vom Gleichanteil abhängt.</li>
          <li><b>Verwandte:</b> MOSFET (isoliertes Gate, meist selbstsperrend), MESFET und HEMT für sehr hohe Frequenzen.</li>
        </ul>`,
    },
    sims: [BT.simWiderstand({
      titel: 'Selbstleitend: die Steuerspannung schnürt den Kanal ab',
      beschreibung: 'Bei 0 V am Gate fließt bereits der volle Strom. Mach das Gate negativer: Die Sperrschichten wachsen in den Kanal hinein, bis bei −3 V nichts mehr durchkommt.',
      name: 'JFET', typ: 'R', U: 12, Rv: 470,
      regler: [{ id: 'Ugs', label: 'Gate-Source-Spannung', min: -4, max: 0, schritt: 0.02, wert: -1, einheit: 'V' }],
      rFn: (c) => {
        const r = idJ(c.p.Ugs, 6);
        c.bereich = r.bereich;
        return r.id > 1e-9 ? Math.max(1, (12 - r.id * 470) / r.id) : 1e9;
      },
      hilfeBauteil: (c) => BT.T(`Sperrschicht-FET, selbstleitend. Bei U_GS = ${BT.fmt(c.p.Ugs, 'V')} fließen ${BT.fmt(c.I, 'A')}. Das Gate ist ein gesperrter PN-Übergang – es fließt praktisch kein Steuerstrom.`,
        `Junction FET, normally on. At U_GS = ${BT.fmt(c.p.Ugs, 'V')} the current is ${BT.fmt(c.I, 'A')}. The gate is a reverse-biased PN junction – practically no control current flows.`),
      zeichne(c, g) {
        // Das Rechteck des allgemeinen Zweipols durch das JFET-Schaltzeichen ersetzen
        const rechteck = c.bauteil.sym.querySelector('rect.symbol');
        if (rechteck) rechteck.remove();
        const fet = BT.fet(g, 390, 200, 'jfet-n', { titel: BT.T('JFET (N-Kanal)', 'JFET (N channel)'), hilfeText: () => BT.T(
          `Gate links, Drain oben, Source unten. Der Pfeil am Gate zeigt zum Kanal (N-Kanal). Bei U_GS = ${BT.fmt(c.p.Ugs, 'V')} fließen ${BT.fmt(c.I, 'A')}.`,
          `Gate on the left, drain on top, source below. The gate arrow points towards the channel (N channel). At U_GS = ${BT.fmt(c.p.Ugs, 'V')} the current is ${BT.fmt(c.I, 'A')}.`) });
        // Gate-Vorspannung: eigener Zweig vom Gate zur Masseleitung
        BT.draht(g, [[344, 200], [300, 200], [300, 240]]);
        BT.zweipol(g, 'quelle', 300, 240, 300, 330, { halb: 22, hilfe: [BT.T('Gate-Spannung U_GS', 'Gate voltage U_GS'), ''],
          hilfeText: () => BT.T(`Gerade ${BT.fmt(c.p.Ugs, 'V')}. Sie liegt zwischen Gate und Source und schnürt den Kanal ein.`,
            `Currently ${BT.fmt(c.p.Ugs, 'V')}. It sits between gate and source and pinches off the channel.`) });
        BT.knoten(g, 300, 330);
        BT.text(g, 352, 184, 'G', 'beschr', 'end');
        // Kanal mit einschnürenden Sperrschichten – rechts unten, damit nichts überlappt
        BT.el(g, 'rect', { x: 480, y: 340, width: 280, height: 70, class: 'n-zone' });
        c.oben = BT.el(g, 'rect', { x: 525, y: 340, width: 190, height: 8, class: 'p-zone', style: 'stroke:var(--loch);stroke-width:1' });
        c.unten = BT.el(g, 'rect', { x: 525, y: 402, width: 190, height: 8, class: 'p-zone', style: 'stroke:var(--loch);stroke-width:1' });
        BT.text(g, 620, 430, BT.T('N-Kanal zwischen zwei Gate-Gebieten', 'N channel between two gate regions'), 'klein-beschr');
        BT.text(g, 470, 380, 'S', 'beschr', 'end'); BT.text(g, 772, 380, 'D', 'beschr', 'start');
        BT.hilfe(BT.treffer(g, 475, 335, 290, 80), BT.T('Kanal und Gate-Sperrschichten', 'Channel and gate depletion layers'),
          () => BT.T(`Die roten Zonen sind die Sperrschichten der Gate-Übergänge. Je negativer das Gate, desto weiter wachsen sie in den Kanal – bei ${BT.fmt(UP, 'V')} ist er zu.`,
            `The red zones are the depletion layers of the gate junctions. The more negative the gate, the further they grow into the channel – at ${BT.fmt(UP, 'V')} it is pinched off.`));
      },
      kennlinie: { xmin: -4, xmax: 0, ymin: 0, ymax: 0.014, xname: 'U_GS in V', yname: 'I_D', titel: BT.T('Steuerkennlinie', 'Transfer characteristic'),
        fn: (c, u) => idJ(u, 6).id, xWert: (c) => c.p.Ugs, yWert: (c) => c.I },
      aktualisiere(c) {
        const anteil = BT.clamp(c.p.Ugs / UP, 0, 1);   // 0 = offen, 1 = zu
        const dicke = 8 + 27 * anteil;
        c.oben.setAttribute('height', dicke.toFixed(1));
        c.unten.setAttribute('y', (410 - dicke).toFixed(1));
        c.unten.setAttribute('height', dicke.toFixed(1));
      },
      anzeigen(c) {
        c.anzeige(BT.T('Drainstrom', 'Drain current'), BT.fmt(c.I, 'A'));
        c.anzeige(BT.T('I_DSS (bei 0 V)', 'I_DSS (at 0 V)'), BT.fmt(IDSS, 'A'));
        c.anzeige(BT.T('Abschnürspannung U_P', 'Pinch-off voltage U_P'), BT.fmt(UP, 'V'));
        c.anzeige(BT.T('Bereich', 'Region'), c.bereich, c.I > 1e-6);
        c.anzeige(BT.T('Gatestrom', 'Gate current'), BT.T('≈ 0 A (gesperrter PN-Übergang)', '≈ 0 A (reverse-biased PN junction)'));
      },
      sim: { viewBox: '0 0 800 440' },
    })],
  });
})();
