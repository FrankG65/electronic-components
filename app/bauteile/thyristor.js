/* Bauteil: Thyristor */
(() => {
  const UNETZ = 325;           // Scheitelwert der Netzspannung (230 V~)
  const F = 50;                // Netzfrequenz in Hz
  BT.register({
    id: 'thyristor', name: 'Thyristor',
    kurz: 'Der elektronische Schalter, der von selbst eingeschaltet bleibt: Ein kurzer Zündimpuls genügt, erst der Nulldurchgang löscht ihn.',
    suchwoerter: ['thyristor', 'scr', 'zündung', 'phasenanschnitt', 'dimmer', 'gleichrichter', 'anschnittsteuerung', 'haltestrom'],
    symbol(svg) {
      BT.draht(svg, [[68, 8], [68, 36]]);
      BT.el(svg, 'path', { d: 'M 50 36 L 86 36 L 68 64 Z', class: 'symbol' });
      BT.el(svg, 'line', { x1: 50, y1: 64, x2: 86, y2: 64, class: 'draht dick' });
      BT.draht(svg, [[68, 64], [68, 92]]);
      BT.draht(svg, [[86, 64], [112, 50]]);
      BT.text(svg, 60, 20, 'A', 'beschr', 'end');
      BT.text(svg, 60, 88, 'K', 'beschr', 'end');
      BT.text(svg, 122, 46, 'G', 'beschr', 'start');
    },
    abschnitte: {
      aufbau: `
        <p>Ein Thyristor (englisch <i>silicon controlled rectifier</i>, SCR) besteht aus <b>vier Halbleiterschichten</b> in der Folge P‑N‑P‑N – also aus drei PN‑Übergängen hintereinander. Herausgeführt sind drei Anschlüsse: <b>Anode</b> (A) an der äußeren P‑Schicht, <b>Kathode</b> (K) an der äußeren N‑Schicht und das <b>Gate</b> (G) an der inneren P‑Schicht.</p>
        <p>Man kann sich die vier Schichten als <b>zwei ineinander verschränkte Transistoren</b> vorstellen: einen PNP und einen NPN, bei denen jeweils der Kollektor des einen die Basis des anderen speist. Genau diese Rückkopplung erklärt das ganze Verhalten.</p>
        <p>Bauformen reichen von kleinen TO‑220‑Gehäusen für wenige Ampere bis zu <b>Scheibenzellen</b> (englisch <i>press pack</i>) von Handtellergröße für mehrere Kiloampere in der Energietechnik.</p>`,
      funktion: `
        <p>Im Ruhezustand sperrt der Thyristor in <b>beide Richtungen</b>. Ein kurzer Stromimpuls ins Gate startet die Rückkopplung: Der NPN‑Teil leitet, liefert damit Basisstrom für den PNP‑Teil, der wiederum den NPN‑Teil weiter aufsteuert. Innerhalb weniger Mikrosekunden kippt das Bauteil in den leitenden Zustand – und <b>bleibt dort von selbst</b>, auch wenn das Gate längst wieder stromlos ist.</p>
        <p class="merke">Das ist der entscheidende Unterschied zum Transistor: Der Thyristor <b>zündet</b> statt zu steuern. Er kennt nur „aus“ und „voll ein“. Ausschalten kann man ihn nicht über das Gate, sondern nur dadurch, dass der Laststrom unter den <b>Haltestrom</b> I<sub>H</sub> fällt – im Wechselstromnetz geschieht das bei jedem Nulldurchgang von selbst.</p>
        <p>Daraus ergibt sich die typische Anwendung, die <b>Phasenanschnittsteuerung</b>: In jeder Halbwelle wartet die Steuerung einen einstellbaren Winkel ab und zündet dann. Je später die Zündung, desto kleiner das verbleibende Spannungsstück und desto geringer die Leistung. Weil der Thyristor nur eine Polarität leitet, wirkt er dabei zugleich als Gleichrichter; für beide Halbwellen nimmt man zwei Thyristoren gegeneinander oder einen <a href="#triac">Triac</a>.</p>
        <p>Zwei Dinge muss man im Griff behalten: Ein zu steiler Spannungsanstieg kann den Thyristor ungewollt zünden (<b>du/dt‑Zündung</b>, deshalb oft ein RC‑Glied parallel, das <i>Snubber</i> heißt), und nach dem Löschen braucht er die <b>Freiwerdezeit</b>, bevor er wieder Spannung sperren kann.</p>`,
      formeln: `
        <span class="formel">u(t) = û · sin(2π·f·t) &nbsp;&nbsp; (Netzspannung, û ≈ 325 V bei 230 V~)</span>
        <span class="formel">U<sub>eff</sub> = û/2 · √(1 − α/π + sin(2α)/(2π)) &nbsp;&nbsp; (Effektivwert nach Anschnitt um den Winkel α, eine Halbwelle)</span>
        <span class="formel">P = U<sub>eff</sub>² / R &nbsp;&nbsp; (Leistung in einer ohmschen Last)</span>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th><th>typisch</th></tr>
          <tr><td>U<sub>DRM</sub> / U<sub>RRM</sub></td><td>Sperrspannung in Vorwärts- und Rückwärtsrichtung</td><td>400 V … 8 kV</td></tr>
          <tr><td>I<sub>T(AV)</sub></td><td>Dauerstrom (Mittelwert)</td><td>1 A … 5000 A</td></tr>
          <tr><td>I<sub>GT</sub></td><td>Zündstrom am Gate</td><td>0,2 … 50 mA</td></tr>
          <tr><td>I<sub>H</sub></td><td>Haltestrom – darunter löscht er</td><td>5 … 100 mA</td></tr>
          <tr><td>t<sub>q</sub></td><td>Freiwerdezeit nach dem Löschen</td><td>15 … 400 µs</td></tr>
          <tr><td>U<sub>T</sub></td><td>Durchlassspannung im leitenden Zustand</td><td>1 … 2 V</td></tr>
        </table>
        <p class="klein">Richtwerte. In der Animation: 230 V~, 50 Hz, Durchlassspannung 1,5 V.</p>`,
      anwendungen: `
        <ul>
          <li><b>Dimmer und Drehzahlsteller</b> für Lampen, Bohrmaschinen und Lüfter (meist als Triac)</li>
          <li><b>Sanftanlauf</b> großer Motoren, damit der Anlaufstrom begrenzt bleibt</li>
          <li><b>Gesteuerte Gleichrichter</b> in Galvanik, Schweißtechnik und Bahnstromrichtern</li>
          <li><b>Hochspannungs-Gleichstromübertragung</b> (HGÜ) mit Scheibenzellen in Reihe</li>
          <li><b>Crowbar-Schutz</b>: Bei Überspannung zündet ein Thyristor und schließt die Versorgung kurz, bis die Sicherung fällt</li>
          <li><b>Zündanlagen</b> und Blitzlichtgeräte, die einen Kondensator schlagartig entladen</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit <a href="#diac">Diac</a>:</b> klassische Dimmerschaltung – ein RC‑Glied verschiebt die Phase, der Diac kippt bei etwa 32 V und liefert den Zündimpuls.</li>
          <li><b>Mit <a href="#kondensator">Kondensator</a> und <a href="#widerstand">Widerstand</a> (Snubber):</b> begrenzt die Spannungssteilheit und verhindert ungewolltes Zünden.</li>
          <li><b>Mit <a href="#drossel">Drossel</a>:</b> entschärft die steilen Stromflanken, die beim Anschnitt entstehen und sonst als Störungen ins Netz gelangen.</li>
          <li><b>Mit Optokoppler:</b> trennt die Steuerelektronik galvanisch vom Netz – in jeder sicheren Dimmerschaltung Pflicht.</li>
          <li><b>Mit <a href="#triac">Triac</a>:</b> der Triac ist faktisch ein Thyristorpaar für beide Halbwellen.</li>
          <li><b>Mit <a href="#igbt">IGBT</a>:</b> der moderne Gegenspieler – abschaltbar, dafür weniger robust bei sehr großen Strömen.</li>
        </ul>`,
    },
    sims: [{
      titel: 'Phasenanschnitt: später zünden heißt weniger Leistung',
      beschreibung: 'Verschiebe den Zündwinkel und beobachte, welches Stück der Halbwelle an der Lampe ankommt. Der Thyristor leitet nur die positive Halbwelle – und er bleibt nach dem Zündimpuls von selbst leitend, bis die Spannung den Nulldurchgang erreicht. <i>Zeitlupe 25×.</i>',
      viewBox: '0 0 800 470',
      regler: [
        { id: 'alpha', label: 'Zündwinkel α', min: 0, max: 170, schritt: 1, wert: 60, einheit: '°' },
        { id: 'R', label: 'Lastwiderstand', min: 50, max: 1000, schritt: 10, wert: 230, einheit: 'Ω' },
      ],
      setup(c) {
        const s = c.svg; c.u = 0; c.i = 0; c.leitet = false;
        BT.zweipol(s, 'quelle', 70, 150, 70, 310, { wechsel: true, hilfe: [BT.T('Netz 230 V~', 'Mains, 230 V AC'), ''],
          hilfeText: () => BT.T(`Sinus mit 50 Hz, Scheitelwert 325 V. Gerade ${BT.fmt(c.unetz, 'V')}.`,
            `50 Hz sine wave, peak 325 V. Currently ${BT.fmt(c.unetz, 'V')}.`) });
        BT.text(s, 100, 238, '230 V~', 'beschr', 'start');
        BT.draht(s, [[70, 150], [70, 90], [250, 90]]);
        // Lampe als Last
        const lampe = BT.zweipol(s, 'lampe', 250, 90, 390, 90, { halb: 30, hilfe: [BT.T('Glühlampe', 'Light bulb'), ''],
          hilfeText: () => BT.T(`Ohmsche Last mit ${BT.fmt(c.p.R, 'Ω')}. Sie bekommt gerade ${BT.fmt(c.ueff, 'V')} effektiv, das sind ${BT.fmt(c.leistung, 'W')}.`,
            `Resistive load of ${BT.fmt(c.p.R, 'Ω')}. It currently receives ${BT.fmt(c.ueff, 'V')} RMS, which is ${BT.fmt(c.leistung, 'W')}.`) });
        c.lampe = lampe.sym.querySelector('circle');
        // Thyristor groß (Schaltzeichen aus der Symbolbibliothek, Gate auf der Kathodenseite)
        const thy = BT.thyristorSym(s, 520, 212, 36, { titel: 'Thyristor',
          hilfeText: () => BT.T(`Zündet beim Winkel ${c.p.alpha}° und bleibt dann von selbst leitend. Gerade ${c.leitet ? 'leitend' : 'gesperrt'}.`,
            `Fires at an angle of ${c.p.alpha}° and then stays on by itself. Currently ${c.leitet ? 'conducting' : 'blocking'}.`) });
        c.dreieck = thy.dreieck;
        BT.draht(s, [[390, 90], [520, 90], thy.a]);
        BT.text(s, 476, 172, 'A', 'beschr', 'end'); BT.text(s, 476, 252, 'K', 'beschr', 'end');
        // Zündsteuerung: die Gate-Leitung endet genau am Kreis der Steuerung
        c.gate = BT.el(s, 'circle', { cx: 640, cy: 234, r: 13, class: 'symbol' });
        BT.draht(s, [thy.gate, [627, 234]]);
        BT.text(s, 640, 208, 'G', 'beschr');
        BT.hilfe(BT.treffer(s, 614, 208, 56, 52), BT.T('Zündsteuerung', 'Gate control'),
          () => BT.T(`Gibt in jeder positiven Halbwelle bei ${c.p.alpha}° einen kurzen Impuls. Danach darf sie abschalten – der Thyristor hält sich selbst.`,
            `Sends a short pulse at ${c.p.alpha}° in every positive half-wave. After that it may switch off – the thyristor holds itself on.`));
        BT.text(s, 640, 272, BT.T('Zündimpuls', 'Gate pulse'), 'klein-beschr');
        BT.draht(s, [thy.k, [520, 350], [70, 350], [70, 310]]);
        c.fluss = new BT.Fluss(s, 'M70,310 L70,350 L520,350 L520,248 L520,230 L520,176 L520,90 L390,90 L250,90 L70,90 L70,150', 26);
        c.zustand = BT.text(s, 300, 330, '', 'beschr');
        c.graph = new BT.Zeitgraph(s, { x: 80, y: 380, b: 680, h: 70, spanne: 1.0, ymin: -340, ymax: 340,
          ymaxText: '+325 V', yminText: '−325 V', titel: BT.T('Netz und Last', 'Mains and load'),
          kurven: [{ klasse: 'kurve2', name: BT.T('Netz', 'mains') }, { klasse: 'kurve1', name: BT.T('an der Lampe', 'at the lamp') }] });
      },
      aenderung(c) {
        // Effektivwert und Leistung aus dem Anschnittwinkel (nur positive Halbwelle)
        const a = c.p.alpha * Math.PI / 180;
        c.ueff = UNETZ / 2 * Math.sqrt(Math.max(0, 1 - a / Math.PI + Math.sin(2 * a) / (2 * Math.PI)));
        c.leistung = c.ueff * c.ueff / c.p.R;
      },
      update(c, dt) {
        const n = 20, schritt = dt / 25 / n;
        for (let k = 0; k < n; k++) {
          const t = c.t / 25 + k * schritt;
          const phase = (2 * Math.PI * F * t) % (2 * Math.PI);
          c.unetz = UNETZ * Math.sin(phase);
          const positiv = phase < Math.PI;
          if (!positiv || c.unetz <= 0) c.leitet = false;            // Nulldurchgang löscht
          else if (phase >= c.p.alpha * Math.PI / 180) c.leitet = true; // Zündimpuls
          c.u = c.leitet ? Math.max(0, c.unetz - 1.5) : 0;
          c.i = c.u / c.p.R;
        }
        c.graph.add(c.t, [c.unetz, c.u]);
        // Helligkeit bezogen auf das Maximum einer Halbwelle, Anzeige bezogen auf die volle Sinusleistung
        const pVoll = UNETZ * UNETZ / 2 / c.p.R;
        const hell = BT.clamp(c.leistung / (pVoll / 2), 0, 1);
        BT.leuchte(c.lampe, [250, 204, 21], hell);
        c.dreieck.style.fill = c.leitet ? '#22c55e' : '';
        c.gate.style.fill = c.leitet ? '' : '#94a3b8';
        c.fluss.setV(c.leitet ? BT.vAusStrom(c.i, 0.5) : 0);
        BT.setText(c.zustand, c.leitet ? BT.T('gezündet – Strom fließt', 'fired – current flowing')
          : BT.T('gesperrt – wartet auf den Zündimpuls', 'blocking – waiting for the gate pulse'));
        c.anzeige(BT.T('Netzspannung (Momentanwert)', 'Mains voltage (instantaneous)'), BT.fmt(c.unetz, 'V'));
        c.anzeige(BT.T('Zustand', 'State'), c.leitet ? BT.T('leitend', 'conducting') : BT.T('gesperrt', 'blocking'), c.leitet);
        c.anzeige(BT.T('Spannung an der Lampe', 'Voltage at the lamp'), BT.fmt(c.u, 'V'));
        c.anzeige(BT.T('Strom', 'Current'), BT.fmt(c.i, 'A'));
        c.anzeige(BT.T('Effektivwert U_eff', 'RMS value U_eff'), BT.fmt(c.ueff, 'V'));
        c.anzeige(BT.T('Leistung', 'Power'), BT.fmt(c.leistung, 'W'));
        c.anzeige(BT.T('Anteil der vollen Sinusleistung', 'Share of the full sine power'), Math.round(c.leistung / pVoll * 100) + ' %');
        c.anzeige(BT.T('Negative Halbwelle', 'Negative half-wave'), BT.T('ungenutzt', 'unused'));
      },
    }],
  });
})();
