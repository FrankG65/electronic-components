/* Bauteil: Spannungsregler (Linearregler) */
(() => {
  const UAUS = 5, DROPOUT = 2;      // 7805: 5 V Ausgang, etwa 2 V Mindestdifferenz
  BT.register({
    id: 'spannungsregler', name: 'Spannungsregler',
    kurz: 'Macht aus einer schwankenden Spannung eine feste – und verheizt den Rest als Wärme.',
    suchwoerter: ['spannungsregler', '7805', 'ldo', 'linearregler', 'festspannungsregler', 'netzteil', 'dropout', 'verlustleistung', 'kühlkörper'],
    symbol(svg) {
      BT.el(svg, 'rect', { x: 34, y: 24, width: 72, height: 52, rx: 6, class: 'symbol' });
      BT.text(svg, 70, 46, '7805', 'klein-beschr');
      BT.text(svg, 70, 64, 'IN  GND  OUT', 'klein-beschr');
      BT.draht(svg, [[14, 40], [34, 40]]);
      BT.draht(svg, [[106, 40], [126, 40]]);
      BT.draht(svg, [[70, 76], [70, 94]]);
    },
    abschnitte: {
      aufbau: `
        <p>Ein Linearregler ist im Kern ein <b>geregeltes Ventil</b>: ein Längstransistor zwischen Eingang und Ausgang, dessen Widerstand ständig so nachgestellt wird, dass die Ausgangsspannung konstant bleibt. Dazu gehören eine <b>Referenzspannung</b> (meist eine Bandgap-Referenz mit 1,25 V), ein <b>Fehlerverstärker</b>, der die Ausgangsspannung mit der Referenz vergleicht, sowie Schutzschaltungen gegen Überstrom und Übertemperatur.</p>
        <p>Der Klassiker ist die <b>78xx</b>-Reihe mit fester Ausgangsspannung (7805 = 5 V, 7812 = 12 V) im TO‑220-Gehäuse mit drei Beinen: Eingang, Masse, Ausgang. Einstellbar ist der <b>LM317</b>: Zwei Widerstände legen die Ausgangsspannung zwischen 1,25 V und 37 V fest.</p>
        <p>Moderne <b>LDO</b>-Regler (<i>low dropout</i>, etwa AMS1117 oder MCP1700) brauchen statt zwei Volt nur noch 0,2 bis 1,2 V Unterschied zwischen Ein- und Ausgang, weil sie statt eines Darlington-Pärchens einen P-Kanal-MOSFET als Ventil verwenden.</p>`,
      funktion: `
        <p>Der Regelkreis arbeitet unablässig: Ein Spannungsteiler führt einen Teil der Ausgangsspannung zum Fehlerverstärker zurück, der sie mit der Referenz vergleicht. Sinkt der Ausgang, öffnet das Ventil weiter; steigt er, schließt es. Weil das sehr schnell geht, bleibt die Ausgangsspannung auch bei schwankender Last und schwankender Eingangsspannung stabil.</p>
        <p class="merke">Der Preis dafür ist <b>Wärme</b>: Der Regler verbrennt die ganze überschüssige Spannung mal dem Strom. Aus 12 V auf 5 V bei 1 A sind das 7 W – mehr als die 5 W, die beim Verbraucher ankommen. Der Wirkungsgrad ist einfach U<sub>aus</sub>/U<sub>ein</sub>.</p>
        <p>Nach unten gibt es die <b>Dropout-Grenze</b>: Fällt die Eingangsspannung bis auf etwa zwei Volt über die Ausgangsspannung (beim 7805 also unter 7 V), kann der Regler nicht mehr nachregeln – die Ausgangsspannung bricht ein und folgt der Eingangsspannung.</p>
        <p>Zwei Schutzmechanismen sind eingebaut: die <b>Strombegrenzung</b> (etwa 1,5 A beim 7805) und die <b>Temperaturabschaltung</b> bei etwa 150 °C Chiptemperatur. Ein überlasteter Regler wird deshalb nicht zerstört, sondern schaltet sich in Intervallen ab.</p>
        <p>Wo der Wirkungsgrad zählt, nimmt man stattdessen einen <b>Schaltregler</b>: Er zerhackt die Spannung und formt sie über Spule und Kondensator um, erreicht 85 bis 95 % – ist aber lauter im elektrischen Sinn und braucht mehr Bauteile.</p>`,
      formeln: `
        <span class="formel">P<sub>Verlust</sub> = (U<sub>ein</sub> − U<sub>aus</sub>) · I<sub>aus</sub></span>
        <span class="formel">η = U<sub>aus</sub> / U<sub>ein</sub> &nbsp;&nbsp; (Wirkungsgrad des Linearreglers)</span>
        <span class="formel">U<sub>ein</sub> ≥ U<sub>aus</sub> + U<sub>dropout</sub> &nbsp;&nbsp; (sonst bricht die Regelung ab)</span>
        <span class="formel">LM317: &nbsp; U<sub>aus</sub> = 1,25 V · (1 + R<sub>2</sub>/R<sub>1</sub>)</span>
        <span class="formel">ϑ<sub>Chip</sub> = ϑ<sub>Umgebung</sub> + P<sub>Verlust</sub> · R<sub>th</sub></span>
        <table>
          <tr><th>Kennwert</th><th>7805</th><th>LM317</th><th>MCP1700 (LDO)</th></tr>
          <tr><td>Ausgangsspannung</td><td>5 V fest</td><td>1,25 … 37 V</td><td>2,5 / 3,0 / 3,3 V</td></tr>
          <tr><td>Strom</td><td>1 A (1,5 A kurz)</td><td>1,5 A</td><td>250 mA</td></tr>
          <tr><td>Dropout</td><td>2 V</td><td>3 V</td><td>0,18 V</td></tr>
          <tr><td>Eigenverbrauch</td><td>3,2 mA</td><td>3,5 mA</td><td>1,6 µA</td></tr>
          <tr><td>Wärmewiderstand</td><td colspan="2">TO‑220 ohne Kühlkörper ≈ 65 K/W, mit Kühlkörper 3 … 10 K/W</td><td>SOT‑23</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: 7805 mit 5 V Ausgang, Dropout 2 V, Umgebung 25 °C.</p>`,
      anwendungen: `
        <ul>
          <li><b>Netzteile</b> für Bastelschaltungen, Mikrocontroller und Messgeräte</li>
          <li><b>Saubere Versorgung</b> empfindlicher Analogschaltungen – ein Linearregler rauscht viel weniger als ein Schaltregler</li>
          <li><b>Spannung aus der Autobatterie</b> (12 bis 14 V) auf 5 V für Zusatzgeräte</li>
          <li><b>Konstantstromquelle</b> mit dem LM317: ein einziger Widerstand genügt</li>
          <li><b>Nachregelung</b> hinter einem Schaltregler, wenn dessen Restwelligkeit stört</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#elko">Elektrolytkondensator</a>:</b> am Eingang 330 nF, am Ausgang 100 µF – ohne sie neigt der Regler zum Schwingen.</li>
          <li><b>Mit <a href="#brueckengleichrichter">Brückengleichrichter</a> und Ladekondensator:</b> die klassische Netzteilkette Trafo → Gleichrichter → Siebung → Regler.</li>
          <li><b>Mit Kühlkörper:</b> ab etwa einem Watt Verlustleistung zwingend; die Wärme muss weg, sonst schaltet die Temperatursicherung ab.</li>
          <li><b>Mit <a href="#diode">Diode</a>:</b> eine Schutzdiode vom Ausgang zum Eingang verhindert, dass ein geladener Ausgangskondensator den Regler rückwärts belastet.</li>
          <li><b>Mit <a href="#drossel">Drossel</a> und <a href="#mosfet">MOSFET</a>:</b> Bestandteile des Schaltreglers, der denselben Zweck mit höherem Wirkungsgrad erfüllt.</li>
          <li><b>Mit <a href="#zdiode">Z-Diode</a>:</b> die einfache Vorstufe – sie stabilisiert ebenfalls, aber ohne Regelkreis und nur für kleine Ströme.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Feste Spannung, bezahlt mit Wärme',
      beschreibung: 'Schiebe die Eingangsspannung und den Laststrom. Beobachte, wie der Ausgang stur bei 5 V bleibt – bis die Eingangsspannung unter die Dropout-Grenze fällt. Das Thermometer zeigt, was der Regler dabei verheizt.',
      viewBox: '0 0 800 450',
      regler: [
        { id: 'uein', label: 'Eingangsspannung', min: 4, max: 20, schritt: 0.1, wert: 12, einheit: 'V' },
        { id: 'I', label: 'Laststrom', min: 0.01, max: 1.2, schritt: 0.01, wert: 0.5, einheit: 'A' },
        { id: 'kuehl', label: 'Kühlkörper', typ: 'schalter', wert: false, an: 'montiert', aus: 'ohne' },
      ],
      setup(c) {
        const s = c.svg;
        BT.zweipol(s, 'quelle', 70, 150, 70, 300, { hilfe: [BT.T('Eingangsspannung', 'Input voltage'), ''],
          hilfeText: () => BT.T(`Gerade ${BT.fmt(c.p.uein, 'V')} – etwa aus Trafo und Gleichrichter.`, `Currently ${BT.fmt(c.p.uein, 'V')} – e.g. from a transformer and rectifier.`) });
        c.einText = BT.text(s, 32, 232, '', 'beschr');
        BT.draht(s, [[70, 150], [70, 100], [200, 100]]);
        BT.knoten(s, 200, 100);
        BT.zweipol(s, 'C', 200, 100, 200, 330, { halb: 26, hilfe: [BT.T('Eingangskondensator 330 nF', 'Input capacitor, 330 nF'), ''],
          hilfeText: BT.T('Stützt die Eingangsspannung bei schnellen Laständerungen und verhindert Schwingen.',
            'Supports the input voltage during fast load changes and prevents oscillation.') });
        BT.draht(s, [[200, 100], [300, 100], [300, 150]]);
        // Regler als Block
        c.block = BT.el(s, 'rect', { x: 300, y: 150, width: 180, height: 120, rx: 10, class: 'symbol' });
        BT.text(s, 390, 186, '7805', 'gross-beschr');
        c.zustand = BT.text(s, 390, 214, '', 'klein-beschr');
        BT.text(s, 390, 244, BT.T('IN   GND   OUT', 'IN   GND   OUT'), 'klein-beschr');
        BT.hilfe(BT.treffer(s, 300, 150, 180, 120), BT.T('Spannungsregler 7805', 'Voltage regulator 7805'),
          () => BT.T(`Hält den Ausgang bei 5 V, solange der Eingang mindestens 7 V liefert. Gerade fallen ${BT.fmt(c.p.uein - c.uaus, 'V')} am Regler ab, das sind ${BT.fmt(c.pv, 'W')} Wärme.`,
            `Holds the output at 5 V as long as the input provides at least 7 V. Currently ${BT.fmt(c.p.uein - c.uaus, 'V')} drops across the regulator, which is ${BT.fmt(c.pv, 'W')} of heat.`));
        BT.draht(s, [[390, 270], [390, 350]]);
        BT.draht(s, [[70, 300], [70, 350], [390, 350]]);
        BT.knoten(s, 390, 350);
        // Ausgang
        BT.draht(s, [[480, 210], [560, 210]]);
        BT.knoten(s, 560, 210);
        BT.zweipol(s, 'C', 560, 210, 560, 290, { halb: 22, hilfe: [BT.T('Ausgangskondensator 100 µF', 'Output capacitor, 100 µF'), ''],
          hilfeText: BT.T('Fängt schnelle Stromsprünge ab, bis der Regelkreis nachgezogen hat.',
            'Catches fast current steps until the control loop has caught up.') });
        BT.draht(s, [[560, 290], [560, 350]]);
        BT.draht(s, [[560, 210], [660, 210], [660, 250]]);
        BT.zweipol(s, 'R', 660, 250, 660, 320, { halb: 26, hilfe: [BT.T('Verbraucher', 'Load'), ''],
          hilfeText: () => BT.T(`Zieht ${BT.fmt(c.p.I, 'A')} und bekommt ${BT.fmt(c.pLast, 'W')}.`, `Draws ${BT.fmt(c.p.I, 'A')} and receives ${BT.fmt(c.pLast, 'W')}.`) });
        BT.draht(s, [[660, 320], [660, 350], [390, 350]]);
        BT.el(s, 'rect', { x: 600, y: 60, width: 130, height: 60, rx: 8, class: 'graph-flaeche' });
        BT.text(s, 665, 82, BT.T('Ausgang', 'Output'), 'klein-beschr');
        c.ausText = BT.text(s, 665, 110, '', 'gross-beschr');
        // Wärme
        c.therm = BT.thermometer(s, 740, 150, 140);
        BT.hilfe(BT.treffer(s, 715, 140, 60, 190), BT.T('Chiptemperatur', 'Chip temperature'),
          () => BT.T(`${Math.round(c.temp)} °C. Ab etwa 150 °C schaltet der Regler ab, bis er abgekühlt ist.`,
            `${Math.round(c.temp)} °C. At about 150 °C the regulator shuts down until it has cooled.`));
        c.tempText = BT.text(s, 740, 330, '', 'beschr');
        c.kuehlG = BT.el(s, 'g');
        c.warnung = BT.text(s, 360, 410, '', 'beschr');
      },
      aenderung(c) {
        c.uaus = c.p.uein >= UAUS + DROPOUT ? UAUS : Math.max(0, c.p.uein - DROPOUT);
        c.dropout = c.p.uein < UAUS + DROPOUT;
        c.pv = (c.p.uein - c.uaus) * c.p.I;
        c.pLast = c.uaus * c.p.I;
        const rth = c.p.kuehl ? 6 : 65;                      // K/W mit und ohne Kühlkörper
        c.temp = 25 + c.pv * rth;
        c.zuHeiss = c.temp > 150;
        c.kuehlG.remove(); c.kuehlG = BT.el(c.svg, 'g');
        if (c.p.kuehl) {
          for (let i = 0; i < 7; i++) BT.el(c.kuehlG, 'rect', { x: 306 + i * 25, y: 112, width: 10, height: 36, rx: 2, class: 'symbol gefuellt' });
          BT.el(c.kuehlG, 'rect', { x: 300, y: 142, width: 180, height: 10, rx: 3, class: 'symbol gefuellt' });
          BT.hilfe(BT.treffer(c.kuehlG, 300, 108, 180, 46), BT.T('Kühlkörper', 'Heat sink'),
            BT.T('Senkt den Wärmewiderstand von etwa 65 K/W auf 6 K/W – erst damit sind mehr als ein bis zwei Watt möglich.',
              'Lowers the thermal resistance from about 65 K/W to 6 K/W – only then are more than one or two watts possible.'));
        }
      },
      update(c) {
        BT.setText(c.einText, BT.fmt(c.p.uein, 'V'));
        BT.setText(c.ausText, BT.fmt(c.uaus, 'V'));
        BT.setText(c.tempText, Math.round(c.temp) + ' °C');
        c.therm.setz(BT.clamp((c.temp - 20) / 160, 0, 1));
        // halbdurchsichtig, damit die Beschriftung in Hell und Dunkel lesbar bleibt
        c.block.style.fill = c.zuHeiss ? 'rgba(239,68,68,.32)' : c.dropout ? 'rgba(234,179,8,.3)' : '';
        BT.setText(c.zustand, c.zuHeiss ? BT.T('zu heiß', 'too hot') : c.dropout ? BT.T('Dropout', 'dropout') : BT.T('regelt', 'regulating'));
        BT.setText(c.warnung, c.zuHeiss
          ? BT.T('Temperatursicherung spricht an – Kühlkörper nötig oder Strom verringern', 'Thermal shutdown kicks in – a heat sink is needed, or less current')
          : c.dropout ? BT.T('Eingang zu niedrig: unter 7 V kann der Regler nicht mehr nachregeln', 'Input too low: below 7 V the regulator can no longer regulate')
            : BT.T('Der Ausgang bleibt fest bei 5 V', 'The output stays fixed at 5 V'));
        c.anzeige(BT.T('Eingangsspannung', 'Input voltage'), BT.fmt(c.p.uein, 'V'));
        c.anzeige(BT.T('Ausgangsspannung', 'Output voltage'), BT.fmt(c.uaus, 'V'), c.dropout);
        c.anzeige(BT.T('Spannung am Regler', 'Voltage across the regulator'), BT.fmt(c.p.uein - c.uaus, 'V'));
        c.anzeige(BT.T('Leistung am Verbraucher', 'Power at the load'), BT.fmt(c.pLast, 'W'));
        c.anzeige(BT.T('Verlustleistung (Wärme)', 'Power lost as heat'), BT.fmt(c.pv, 'W'), c.pv > 2);
        c.anzeige(BT.T('Wirkungsgrad', 'Efficiency'), Math.round(c.uaus / c.p.uein * 100) + ' %', c.uaus / c.p.uein < 0.4);
        c.anzeige(BT.T('Chiptemperatur', 'Chip temperature'), Math.round(c.temp) + ' °C', c.zuHeiss);
        c.anzeige(BT.T('Ein Schaltregler schaffte', 'A switching regulator would reach'), '≈ 90 %');
      },
    }],
  });
})();
