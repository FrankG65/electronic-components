/* Bauteil: Varistor (VDR) */
(() => {
  const UN = 430, ALPHA = 30;            // Varistorspannung bei 1 mA, Nichtlinearitätsexponent
  const iVar = (u) => Math.sign(u) * 1e-3 * Math.pow(Math.abs(u) / UN, ALPHA);

  BT.register({
    id: 'varistor', name: 'Varistor (VDR)',
    kurz: 'Ein spannungsabhängiger Widerstand, der Überspannungsspitzen kurzschließt.',
    suchwoerter: ['vdr', 'überspannung', 'blitzschutz', 'mov', 'metalloxid'],
    symbol(svg) {
      BT.zweipol(svg, 'R', 15, 55, 145, 55, { halb: 32 });
      BT.el(svg, 'polyline', { points: '44,80 72,80 116,30', class: 'draht', fill: 'none' });
      BT.text(svg, 120, 88, 'U', 'klein-beschr', 'end');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Varistor (<i>variable resistor</i>, auch MOV = <i>metal oxide varistor</i>) ist eine Scheibe aus gesintertem <b>Zinkoxid</b> mit Beimischungen, beidseitig metallisiert und meist in Lack getaucht. Im Inneren liegen Millionen winziger Zinkoxid-Körner; an jeder Korngrenze sitzt eine dünne Sperrschicht, die wie zwei gegeneinander geschaltete Z-Dioden wirkt. Alle Korngrenzen zusammen ergeben das typische, symmetrische Verhalten.</p>
        <p>Die Baugröße (z.&nbsp;B. 7, 14 oder 20 mm Durchmesser) bestimmt, wie viel Energie der Varistor aufnehmen kann.</p>`,
      funktion: `
        <p>Unterhalb der <b>Varistorspannung</b> fließt fast kein Strom – der Varistor ist praktisch nicht vorhanden. Steigt die Spannung darüber, bricht eine Korngrenze nach der anderen durch und der Strom steigt extrem steil an: Der Varistor „klemmt“ die Spannung fest und leitet die Energie der Störung ab.</p>
        <p>Das Verhalten ist <b>symmetrisch</b> (für beide Polaritäten gleich) und damit ideal für Wechselspannung. Die Kennlinie beschreibt man mit I = k·U<sup>α</sup>; α liegt bei 25…50, also weit jenseits eines ohmschen Widerstands (α = 1).</p>
        <p class="merke"><b>Verschleiß:</b> Jeder abgeleitete Impuls schädigt den Varistor ein wenig, sein Leckstrom steigt. Am Ende kann er dauerhaft leitend werden und sich entzünden – deshalb gehört vor jeden Netz-Varistor eine <b>Sicherung</b> oder ein thermischer Abtrenner, wie er in Steckdosenleisten mit Überspannungsschutz verbaut ist.</p>`,
      formeln: `
        <span class="formel">I = k · U<sup>α</sup> &nbsp;&nbsp; (α ≈ 25 … 50; bei einem Widerstand wäre α = 1)</span>
        <span class="formel">U<sub>N</sub> = Varistorspannung, gemessen bei I = 1 mA</span>
        <span class="formel">W = ∫ u · i dt &nbsp;&nbsp; (aufgenommene Energie je Impuls, in Joule)</span>
        <p>Auswahl für 230 V Netz: U<sub>N</sub> etwa 385–470 V, damit der Varistor die Netzspitzen (≈ 325 V) nicht ständig belastet. In der Animation: U<sub>N</sub> = 430 V, α = 30.</p>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th></tr>
          <tr><td>U<sub>N</sub> (1 mA)</td><td>Varistorspannung – ab hier leitet er merklich</td></tr>
          <tr><td>U<sub>c</sub></td><td>maximale Dauer-Betriebsspannung (AC bzw. DC)</td></tr>
          <tr><td>U<sub>Klemm</sub></td><td>Restspannung beim Prüfimpuls, deutlich über U<sub>N</sub></td></tr>
          <tr><td>I<sub>max</sub></td><td>Stoßstrom-Festigkeit, geprüft mit dem Normimpuls 8/20 µs</td></tr>
          <tr><td>W<sub>max</sub></td><td>maximale Energie je Impuls in Joule</td></tr>
        </table>
        <p class="klein">Der Normimpuls 8/20 µs bedeutet 8 µs Anstiegszeit und 20 µs bis zum Abfall auf den halben Wert.</p>`,
      anwendungen: `
        <ul>
          <li><b>Überspannungsschutz</b> in Steckdosenleisten, Netzteilen und an Geräteeingängen</li>
          <li><b>Funkenlöschung</b> parallel zu Relaiskontakten und Motorwicklungen</li>
          <li><b>Schutz von Mess- und Datenleitungen</b> (kleine Varistoren)</li>
          <li><b>Kfz-Elektronik</b>: schützt vor Spannungsspitzen des Bordnetzes</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Sicherung oder PTC:</b> Pflicht. Der Varistor altert und kann am Ende kurzschließen; die Sicherung trennt ihn dann vom Netz.</li>
          <li><b>Mit Drossel und Kondensator:</b> gemeinsam als mehrstufiger Netzfilter – der Varistor nimmt die Spitze, der Filter die hochfrequenten Reste.</li>
          <li><b>Mit TVS-Diode:</b> Der Varistor verträgt viel Energie, reagiert aber langsamer und klemmt weicher. Die TVS-Diode ist schneller und präziser, aber empfindlicher. Oft werden beide kombiniert.</li>
          <li><b>Mit Relais:</b> bei Wechselspannung übernimmt ein Varistor die Rolle der Freilaufdiode.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Überspannungsspitze wird abgeschnitten',
      beschreibung: 'Löse eine Spannungsspitze aus und vergleiche: Ohne Varistor erreicht sie das Gerät voll, mit Varistor wird sie auf die Klemmspannung begrenzt. <i>Zeitlupe 20 000×.</i>',
      viewBox: '0 0 800 520',   // Platz für das Zeitdiagramm bis y = 504
      regler: [
        { id: 'schutz', label: 'Varistor eingebaut', typ: 'schalter', wert: true, an: 'ja', aus: 'nein' },
        { id: 'hoehe', label: 'Höhe der Störspitze', min: 400, max: 2000, schritt: 10, wert: 1200, einheit: 'V' },
        { id: 'puls', label: 'Störimpuls auslösen', typ: 'knopf', text: 'Blitz-Impuls ⚡' },
      ],
      setup(c) {
        const s = c.svg; c.t0 = -99; c.spitze = 0;
        BT.zweipol(s, 'quelle', 80, 120, 80, 300, { wechsel: true, hilfe: [BT.T('Netz mit Störung', 'Mains with disturbance'), ''],
          hilfeText: BT.T('Liefert 230 V Wechselspannung (Spitzenwert ≈ 325 V). Beim Blitz-Impuls kommt eine kurze, hohe Spitze dazu.',
            'Supplies 230 V AC (peak ≈ 325 V). The surge button adds a short, high spike.') });
        BT.text(s, 40, 215, '230 V~', 'beschr');
        BT.draht(s, [[80, 120], [80, 70], [330, 70]]);
        BT.zweipol(s, 'L', 330, 70, 430, 70, { halb: 26, hilfe: [BT.T('Leitungsinduktivität', 'Line inductance'), ''],
          hilfeText: BT.T('Jede Leitung hat etwas Induktivität. Sie begrenzt, wie schnell der Strom in den Varistor fließen kann.',
            'Every cable has some inductance. It limits how fast the current can flow into the varistor.') });
        BT.draht(s, [[430, 70], [670, 70], [670, 130]]);
        BT.draht(s, [[80, 300], [80, 350], [670, 350], [670, 290]]);
        c.varG = BT.el(s, 'g'); // Knoten entstehen erst mit dem Varistor (siehe aenderung)
        BT.el(s, 'rect', { x: 608, y: 130, width: 124, height: 160, rx: 10, class: 'graph-flaeche' });
        BT.text(s, 670, 155, BT.T('Gerät', 'Device'), 'beschr');
        c.uText = BT.text(s, 670, 200, '', 'gross-beschr');
        c.zustand = BT.text(s, 670, 240, '', 'klein-beschr');
        BT.hilfe(BT.treffer(s, 608, 130, 124, 160), BT.T('Geschütztes Gerät', 'Protected device'),
          () => BT.T(`Hier liegt gerade ${BT.fmt(c.u, 'V')} an. Ohne Varistor bekommt das Gerät die volle Spitze ab, mit Varistor nur die Klemmspannung.`,
            `${BT.fmt(c.u, 'V')} is present here. Without a varistor the device sees the full spike, with one only the clamping voltage.`));
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 380, b: 680, h: 120, spanne: 3, ymin: -2200, ymax: 2200,
          ymaxText: '+2200 V', yminText: '−2200 V', titel: BT.T('Spannung am Gerät', 'Voltage at the device'),
          kurven: [{ klasse: 'kurve1', name: BT.T('Spannung', 'Voltage') }] });
      },
      aenderung(c, was) {
        if (was === 'puls') { c.t0 = c.t; c.spitze = 0; }
        c.varG.remove(); c.varG = BT.el(c.svg, 'g');
        if (c.p.schutz) {
          BT.zweipol(c.varG, 'R', 520, 110, 520, 310, { halb: 36, hilfe: ['Varistor', ''],
            hilfeText: () => BT.T(`Zinkoxid-Scheibe, Varistorspannung ${UN} V. Unter dieser Spannung sperrt er; darüber leitet er plötzlich und begrenzt die Spitze. Gerade fließen ${BT.fmt(Math.abs(c.iv || 0), 'A')} durch ihn.`,
              `Zinc-oxide disc, varistor voltage ${UN} V. Below it he blocks; above it he suddenly conducts and limits the spike. Right now ${BT.fmt(Math.abs(c.iv || 0), 'A')} flows through it.`) });
          BT.draht(c.varG, [[520, 70], [520, 110]]); BT.draht(c.varG, [[520, 310], [520, 350]]);
          BT.knoten(c.varG, 520, 70); BT.knoten(c.varG, 520, 350);
          // Spannungsabhängigkeit: Schrägstrich quer durch den Widerstandskörper (512…528 / 174…246)
          BT.el(c.varG, 'line', { x1: 495, y1: 174, x2: 495, y2: 202, class: 'draht' });
          BT.el(c.varG, 'line', { x1: 495, y1: 202, x2: 545, y2: 246, class: 'draht' });
          BT.text(c.varG, 556, 258, 'U', 'klein-beschr');
        } else {
          BT.text(c.varG, 520, 215, BT.T('kein Schutz', 'no protection'), 'klein-beschr');
        }
      },
      update(c, dt) {
        const dtr = dt / 20000;
        const netz = 325 * Math.sin(2 * Math.PI * 50 * c.t / 20000 * 1000);
        const alter = (c.t - c.t0) * 1000;   // „µs“ seit dem Impuls (gestaucht)
        const stoer = c.t0 > -1 && alter >= 0 && alter < 80
          ? c.p.hoehe * (Math.exp(-alter / 24) - Math.exp(-alter / 3.5)) * 1.28 : 0;
        const roh = netz + stoer;
        let u = roh, iv = 0;
        if (c.p.schutz) {
          // Varistor begrenzt: Spannung so, dass Varistorstrom dem Störstrom entspricht (vereinfachte Klemmung)
          const uk = UN * Math.pow(Math.max(Math.abs(roh) / 300, 1e-6), 1 / ALPHA) * 1.0;
          u = Math.sign(roh) * Math.min(Math.abs(roh), Math.max(UN, uk * 1.6));
          iv = iVar(u);
        }
        c.u = u; c.iv = iv;
        c.spitze = Math.max(c.spitze, Math.abs(u));
        BT.setText(c.uText, BT.fmt(u, 'V', 3));
        BT.setText(c.zustand, Math.abs(u) > 700 ? BT.T('Überspannung!', 'overvoltage!') : BT.T('im grünen Bereich', 'within limits'));
        c.graph.add(c.t, [u]);
        c.anzeige(BT.T('Spannung am Gerät', 'Voltage at the device'), BT.fmt(u, 'V', 3), Math.abs(u) > 700);
        c.anzeige(BT.T('Höchste Spitze seit Start', 'Highest peak since start'), BT.fmt(c.spitze, 'V', 3), c.spitze > 700);
        c.anzeige(BT.T('Strom durch den Varistor', 'Current through the varistor'), c.p.schutz ? BT.fmt(Math.abs(iv), 'A') : BT.T('kein Varistor', 'no varistor'));
        c.anzeige(BT.T('Varistorspannung U_N', 'Varistor voltage U_N'), UN + ' V (1 mA)');
      },
    }],
  });
})();
