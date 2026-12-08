/* Bauteil: Diode – enthält außerdem die wiederverwendbare PN-Übergang-Animation BT.PN (auch für LED). */
(() => {
  const VT = 0.02585; // Temperaturspannung bei 27 °C

  /** Animierter PN-Übergang mit Löchern, Elektronen, Raumladungszone und optionalen Photonen. */
  BT.PN = class {
    constructor(s, o) {
      Object.assign(this, { photonen: false, farbe: '#ef4444', n: 34 }, o);
      const { x, y, b, h } = this;
      this.mitte = x + b / 2; this.w = 50; this.v = 0;
      const g = this.g = BT.el(s, 'g');
      BT.hilfe(BT.el(g, 'rect', { x, y, width: b / 2, height: h, class: 'p-zone' }), 'P-Gebiet (Anode)',
        'Silizium mit dreiwertigen Fremdatomen (z. B. Bor). Es fehlen Elektronen – die roten Punkte sind diese „Löcher“, sie wirken wie bewegliche positive Ladungen.');
      BT.hilfe(BT.el(g, 'rect', { x: x + b / 2, y, width: b / 2, height: h, class: 'n-zone' }), 'N-Gebiet (Kathode)',
        'Silizium mit fünfwertigen Fremdatomen (z. B. Phosphor). Es gibt freie Elektronen – die blauen Punkte.');
      this.zone = BT.hilfe(BT.el(g, 'rect', { y, height: h, class: 'sperr', opacity: 0.85 }), 'Sperrschicht (Raumladungszone)',
        () => BT.T(`Hier gibt es keine freien Ladungsträger, nur ortsfeste geladene Atomrümpfe (Kreise mit + und −). Sie wirkt wie ein Isolator. ${this.w > 20 ? 'Gerade ist sie breit: die Diode sperrt.' : 'Gerade ist sie fast verschwunden: die Diode leitet.'}`, `There are no free charge carriers here, only fixed charged atom cores (circles with + and −). It acts like an insulator. ${this.w > 20 ? 'Right now it is wide: the diode blocks.' : 'Right now it has almost disappeared: the diode conducts.'}`));
      BT.hilfe(BT.el(g, 'rect', { x: x - 14, y: y - 6, width: 14, height: h + 12, class: 'metall' }), 'Metallkontakt Anode', 'Anschluss an das P-Gebiet. Im Schaltzeichen die Seite des Dreiecks.');
      BT.hilfe(BT.el(g, 'rect', { x: x + b, y: y - 6, width: 14, height: h + 12, class: 'metall' }), 'Metallkontakt Kathode', 'Anschluss an das N-Gebiet. Im Schaltzeichen der Strich, auf dem Bauteil der Ring.');
      BT.text(g, x + 30, y + h + 24, 'P-Gebiet (Anode)', 'klein-beschr', 'start');
      BT.text(g, x + b - 30, y + h + 24, 'N-Gebiet (Kathode)', 'klein-beschr', 'end');
      this.zText = BT.text(g, this.mitte, y - 10, 'Sperrschicht', 'klein-beschr');
      // ortsfeste Ionen (sichtbar nur in der Raumladungszone)
      // Spalten spiegelsymmetrisch zur Grenze: links so viele Akzeptor- wie rechts Donator-Ionen
      // (die Raumladungszone trägt auf beiden Seiten gleich viel Ladung).
      this.ionen = [];
      const spalten = [];
      for (let d = 7.5; d < b / 2; d += 15) spalten.push(this.mitte - d, this.mitte + d);
      for (const ix of spalten) for (let iy = y + 14; iy < y + h; iy += 26) {
        const p = ix < this.mitte;
        const e = BT.el(g, 'g', { opacity: 0, class: 'deko' });
        BT.el(e, 'circle', { cx: ix, cy: iy, r: 6, class: p ? 'ion-p' : 'ion-n' });
        BT.el(e, 'line', { x1: ix - 3, y1: iy, x2: ix + 3, y2: iy, class: p ? 'ion-p' : 'ion-n' });
        if (!p) BT.el(e, 'line', { x1: ix, y1: iy - 3, x2: ix, y2: iy + 3, class: 'ion-n' });
        this.ionen.push({ x: ix, e });
      }
      this.teilchen = [];
      for (let i = 0; i < this.n * 2; i++) {
        const loch = i % 2 === 0;
        const t = { loch, el: BT.el(g, 'circle', { r: 4.5, class: (loch ? 'h' : 'e') + ' deko' }), leben: 0 };
        this.neu(t, true);
        this.teilchen.push(t);
      }
      this.blitze = BT.el(g, 'g', { class: 'deko' });
      this.photonen_liste = [];
    }
    neu(t, ueberall) {
      const { x, y, b, h } = this;
      t.y = y + 6 + Math.random() * (h - 12);
      t.x = ueberall ? (t.loch ? x + Math.random() * (b / 2 - 40) : this.mitte + 40 + Math.random() * (b / 2 - 40))
        : (t.loch ? x + Math.random() * 10 : x + b - Math.random() * 10);
      t.leben = 5 + Math.random() * 40;
    }
    /** U: Spannung an der Diode (Durchlass positiv), I: Strom in A */
    setZustand(U, I, Ufluss = 0.7) {
      this.w = U < Ufluss ? 46 * Math.sqrt((Ufluss + 0.05 - U) / (Ufluss + 0.05)) : 6;
      this.w = BT.clamp(this.w, 6, this.b * 0.8);
      this.v = I > 2e-5 ? BT.vAusStrom(I, 1e-3) * 0.55 : 0;
      this.zone.setAttribute('x', this.mitte - this.w / 2);
      this.zone.setAttribute('width', this.w);
      this.zText.textContent = this.w > 20 ? 'Sperrschicht (Raumladungszone)' : 'Sperrschicht abgebaut';
      for (const ion of this.ionen) ion.e.setAttribute('opacity', Math.abs(ion.x - this.mitte) < this.w / 2 ? 1 : 0);
    }
    blitz(x, y) {
      const c = BT.el(this.blitze, 'circle', { cx: x, cy: y, r: 3, fill: this.photonen ? this.farbe : '#facc15', opacity: 0.9 });
      c._t = 0;
      if (this.photonen && this.photonen_liste.length < 40) {
        const winkel = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const p = BT.el(this.blitze, 'circle', { cx: x, cy: y, r: 5, fill: this.farbe });
        p.style.filter = `drop-shadow(0 0 6px ${this.farbe})`;
        this.photonen_liste.push({ el: p, x, y, vx: Math.cos(winkel) * 220, vy: Math.sin(winkel) * 220, t: 0 });
      }
    }
    step(dt) {
      const links = this.mitte - this.w / 2, rechts = this.mitte + this.w / 2;
      for (const t of this.teilchen) {
        const zitter = (Math.random() - 0.5) * 60;
        t.y += (Math.random() - 0.5) * 50 * dt;
        t.y = BT.clamp(t.y, this.y + 5, this.y + this.h - 5);
        if (t.loch) {
          t.x += (this.v + zitter) * dt;
          if (this.v === 0 && t.x > links - 4) t.x = links - 4 - Math.random() * 6;
          if (t.x > this.mitte + t.leben) { this.blitz(t.x, t.y); this.neu(t, false); }
          if (t.x < this.x + 3) t.x = this.x + 3;
        } else {
          t.x -= (this.v + zitter) * dt;
          if (this.v === 0 && t.x < rechts + 4) t.x = rechts + 4 + Math.random() * 6;
          if (t.x < this.mitte - t.leben) { this.blitz(t.x, t.y); this.neu(t, false); }
          if (t.x > this.x + this.b - 3) t.x = this.x + this.b - 3;
        }
        t.el.setAttribute('cx', t.x.toFixed(1)); t.el.setAttribute('cy', t.y.toFixed(1));
      }
      for (const c of [...this.blitze.querySelectorAll('circle')]) {
        if (c._t === undefined) continue;
        c._t += dt;
        c.setAttribute('r', (3 + c._t * 40).toFixed(1));
        c.setAttribute('opacity', Math.max(0, 0.9 - c._t * 3).toFixed(2));
        if (c._t > 0.3) c.remove();
      }
      this.photonen_liste = this.photonen_liste.filter(p => {
        p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
        p.el.setAttribute('cx', p.x.toFixed(1)); p.el.setAttribute('cy', p.y.toFixed(1));
        p.el.setAttribute('opacity', Math.max(0, 1 - p.t / 0.9).toFixed(2));
        if (p.t > 0.9) { p.el.remove(); return false; }
        return true;
      });
    }
  };

  /** Shockley-Gleichung mit Emissionskoeffizient n. */
  BT.shockley = (U, Is = 1e-9, n = 2) => Is * (Math.exp(Math.min(U, 2) / (n * VT)) - 1);

  BT.register({
    id: 'diode',
    name: 'Diode',
    kurz: 'Ein elektrisches Ventil: lässt Strom nur in eine Richtung durch.',
    symbol(svg) {
      BT.zweipol(svg, 'D', 15, 50, 145, 50, { halb: 28 });
      BT.text(svg, 50, 30, 'A', 'beschr'); BT.text(svg, 110, 30, 'K', 'beschr');
    },
    abschnitte: {
      aufbau: `
        <p>Eine Halbleiterdiode besteht aus einem Siliziumkristall mit zwei unterschiedlich <b>dotierten</b> Bereichen:</p>
        <ul>
          <li><b>P-Gebiet</b> (Anode, A): mit dreiwertigen Fremdatomen (z.&nbsp;B. Bor) dotiert – es fehlen Elektronen, es gibt bewegliche <b>Löcher</b> (positive Ladungsträger).</li>
          <li><b>N-Gebiet</b> (Kathode, K): mit fünfwertigen Fremdatomen (z.&nbsp;B. Phosphor) dotiert – es gibt <b>freie Elektronen</b>.</li>
        </ul>
        <p>Die Grenze heißt <b>PN-Übergang</b>. Das Gehäuse (Glas, Kunststoff, SMD) trägt einen <b>Ring auf der Kathodenseite</b> – wie der Strich im Schaltzeichen.</p>
        <table>
          <tr><th>Typ</th><th>Durchlassspannung</th><th>Besonderheit</th></tr>
          <tr><td>Silizium-Gleichrichterdiode (1N4007)</td><td>≈ 0,7 V</td><td>bis 1000 V Sperrspannung, 1 A</td></tr>
          <tr><td>Kleinsignaldiode (1N4148)</td><td>≈ 0,7 V</td><td>schnell schaltend</td></tr>
          <tr><td>Schottky-Diode</td><td>≈ 0,2 … 0,4 V</td><td>Metall-Halbleiter-Übergang, sehr schnell</td></tr>
          <tr><td>Germaniumdiode</td><td>≈ 0,3 V</td><td>historisch, Detektorempfänger</td></tr>
        </table>`,
      funktion: `
        <p><b>Ohne Spannung:</b> Am Übergang wandern Elektronen aus dem N-Gebiet ins P-Gebiet und füllen dort Löcher (Rekombination). Zurück bleiben ortsfeste, geladene Atomrümpfe (Ionen): eine <b>Raumladungszone</b> ohne freie Ladungsträger – die <b>Sperrschicht</b>. Ihr Feld verhindert weiteres Wandern (Diffusionsspannung ≈ 0,7 V bei Silizium).</p>
        <p><b>Sperrrichtung</b> (Plus an der Kathode): Die äußere Spannung zieht die Ladungsträger vom Übergang weg – die Sperrschicht wird <b>breiter</b>, es fließt nur ein winziger Sperrstrom.</p>
        <p><b>Durchlassrichtung</b> (Plus an der Anode): Die Ladungsträger werden in den Übergang gedrückt, die Sperrschicht wird <b>schmaler</b>. Ab ≈ 0,6–0,7 V verschwindet sie praktisch, Elektronen und Löcher strömen ineinander und rekombinieren – der Strom steigt <b>exponentiell</b> an.</p>
        <p class="merke">Wird die maximale Sperrspannung überschritten, bricht die Diode durch. Bei normalen Dioden zerstört das das Bauteil – bei der Z-Diode ist es gewollt.</p>`,
      formeln: `
        <span class="formel">I = I<sub>S</sub> · (e<sup>U / (n · U<sub>T</sub>)</sup> − 1) &nbsp;&nbsp; (Shockley-Gleichung)</span>
        <span class="formel">U<sub>T</sub> = k · T / q ≈ 25,85 mV bei 27 °C</span>
        <p>I<sub>S</sub>: Sättigungssperrstrom (pA … nA), n: Emissionskoeffizient (1 … 2). Faustregel: Pro 60–120 mV mehr Spannung verzehnfacht sich der Strom.</p>
        <table>
          <tr><th>Kennwert</th><th>Bedeutung</th></tr>
          <tr><td>U<sub>F</sub></td><td>Durchlassspannung (Forward voltage) bei Nennstrom</td></tr>
          <tr><td>I<sub>F</sub></td><td>maximaler Dauer-Durchlassstrom</td></tr>
          <tr><td>U<sub>RRM</sub></td><td>maximale periodische Sperrspannung</td></tr>
          <tr><td>I<sub>R</sub></td><td>Sperrstrom (Reverse current)</td></tr>
          <tr><td>t<sub>rr</sub></td><td>Sperrverzögerungszeit beim Umschalten</td></tr>
        </table>`,
      anwendungen: `
        <ul>
          <li><b>Gleichrichter</b> (Einweg, Brückengleichrichter) in Netzteilen</li>
          <li><b>Verpolungsschutz</b>: schützt Geräte vor falsch eingelegten Batterien</li>
          <li><b>Freilaufdiode</b> parallel zu Relais- und Motorspulen</li>
          <li><b>Signal-Demodulation</b> (z.&nbsp;B. AM-Radio), Begrenzer, Logikgatter aus Dioden</li>
          <li><b>Temperaturmessung</b>: U<sub>F</sub> sinkt um ≈ 2 mV pro Kelvin</li>
        </ul>`,
      wechselwirkung: `
        <ul>
          <li><b>Mit Widerstand:</b> Ohne Strombegrenzung würde der exponentielle Anstieg die Diode zerstören – ein Vorwiderstand legt den Arbeitspunkt fest.</li>
          <li><b>Mit Kondensator:</b> Gleichrichter + Glättungskondensator = einfaches Netzteil; Spitzenwertgleichrichter.</li>
          <li><b>Mit Spule/Relais:</b> Freilaufdiode baut die Abschalt-Spannungsspitze ab (siehe „Relais“).</li>
          <li><b>Mit Transistor:</b> Basis-Emitter-Strecke eines Bipolartransistors ist selbst eine Diode; Dioden schützen Transistoren vor Gegenspannungen.</li>
          <li><b>Verwandte:</b> LED (leuchtet bei Rekombination), Z-Diode (nutzt den Durchbruch), Photodiode (Licht erzeugt Strom).</li>
        </ul>`,
    },
    sims: [
      {
        titel: 'Der PN-Übergang: Sperrschicht, Durchlass- und Sperrrichtung',
        beschreibung: 'Rote Punkte sind Löcher, blaue Elektronen. In der gelben Sperrschicht gibt es keine freien Ladungsträger, nur ortsfeste Ionen. Schiebe die Spannung in Durchlassrichtung über ≈ 0,6 V, und die Ladungsträger rekombinieren (gelbe Blitze).',
        viewBox: '0 0 800 470',
        regler: [
          { id: 'U', label: 'Spannung an der Diode U', min: -3, max: 0.9, schritt: 0.01, wert: 0, einheit: 'V' },
        ],
        setup(c) {
          const s = c.svg;
          c.pn = new BT.PN(s, { x: 70, y: 150, b: 440, h: 170 });
          // äußerer Stromkreis
          BT.draht(s, [[56, 235], [30, 235], [30, 70], [200, 70]]);
          BT.draht(s, [[524, 235], [550, 235], [550, 70], [380, 70]]);
          c.batG = BT.el(s, 'g');
          c.pol1 = BT.text(s, 220, 55, '', 'gross-beschr'); c.pol2 = BT.text(s, 360, 55, '', 'gross-beschr');
          c.richtung = BT.text(s, 290, 115, '', 'beschr');
          c.f = new BT.Fluss(s, 'M380,70 L550,70 L550,235 M30,235 L30,70 L200,70', 20);
          c.kl = new BT.Kennlinie(s, { x: 600, y: 140, b: 180, h: 200, xmin: -3.3, xmax: 1, ymin: -5, ymax: 40, xname: 'U in V', yname: 'I in mA', titel: 'Kennlinie', fn: u => BT.shockley(u) * 1000 });
          BT.text(s, 690, 380, 'Schwelle ≈ 0,6–0,7 V', 'klein-beschr');
        },
        aenderung(c) {
          const U = c.p.U, I = BT.shockley(U);
          c.pn.setZustand(U, I);
          c.kl.setPunkt(U, I * 1000);
          c.batG.remove(); c.batG = BT.el(c.svg, 'g');
          const bh = { halb: 20, hilfe: ['Spannungsquelle', ''], hilfeText: () => BT.T(`Liefert ${BT.fmt(Math.abs(c.p.U), 'V')}. ${c.p.U >= 0 ? 'Plus liegt an der Anode (P): Durchlassrichtung.' : 'Plus liegt an der Kathode (N): Sperrrichtung – die Ladungsträger werden vom Übergang weggezogen.'}`, `Supplies ${BT.fmt(Math.abs(c.p.U), 'V')}. ${c.p.U >= 0 ? 'Plus is connected to the anode (P): forward direction.' : 'Plus is connected to the cathode (N): reverse direction – the charge carriers are pulled away from the junction.'}`) };
          if (U >= 0) BT.zweipol(c.batG, 'bat', 200, 70, 380, 70, bh);
          else BT.zweipol(c.batG, 'bat', 380, 70, 200, 70, bh);
          BT.draht(c.batG, [[200, 70], [270, 70]]); BT.draht(c.batG, [[310, 70], [380, 70]]);
          BT.setText(c.pol1, U >= 0 ? '+' : '−'); BT.setText(c.pol2, U >= 0 ? '−' : '+');
          BT.setText(c.richtung, U > 0.55 ? 'Durchlassrichtung – Diode leitet' : U >= 0 ? 'Durchlassrichtung, aber unter der Schwelle' : 'Sperrrichtung – Diode sperrt');
          c.f.setV(I > 2e-5 ? BT.vAusStrom(I, 1e-3) : 0);
          c.anzeige('Strom I', BT.fmt(I, 'A'));
          c.anzeige('Zustand', U > 0.55 ? 'leitet' : 'sperrt', U > 0.55);
          c.anzeige('Breite Sperrschicht (rel.)', Math.round(c.pn.w / 46 * 100) + ' %');
          c.anzeige('Widerstand U/I', Math.abs(I) > 1e-12 ? BT.fmt(U / I, 'Ω') : '∞');
        },
        update(c, dt) { c.pn.step(dt); c.f.step(dt); },
      },
    ],
  });
})();
