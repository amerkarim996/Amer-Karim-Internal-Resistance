// Amer Karim Internal Resistance - emf, internal resistance, terminal voltage and where the power goes (no DOM)
(function (root) {
  'use strict';

  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  function positive(v, name) {
    var n = real(v, name);
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function tidy(x) { return Math.round(x * 1e9) / 1e9; }

  // The current a cell drives through an external resistance: I = emf / (R + r).
  function current(emf, externalResistance, internalResistance) {
    return tidy(positive(emf, 'القوة الدافعة') / (positive(externalResistance, 'المقاومة الخارجية') + positive(internalResistance, 'المقاومة الداخلية')));
  }

  // The voltage across the cell's terminals: V = emf - I r, which is always below the emf while it works.
  function terminalVoltage(emf, amps, internalResistance) {
    var e = positive(emf, 'القوة الدافعة');
    var i = real(amps, 'شدة التيار');
    if (i < 0) throw new Error('شدة التيار مينفعش تكون سالبة');
    return tidy(e - i * positive(internalResistance, 'المقاومة الداخلية'));
  }

  // The whole circuit at once, with where the power goes.
  function circuit(emf, externalResistance, internalResistance) {
    var e = positive(emf, 'القوة الدافعة');
    var R = positive(externalResistance, 'المقاومة الخارجية');
    var r = positive(internalResistance, 'المقاومة الداخلية');
    var i = e / (R + r);
    var v = e - i * r;
    var external = i * i * R;
    var internal = i * i * r;
    var total = e * i;
    return {
      current: tidy(i),
      terminalVoltage: tidy(v),
      externalPower: tidy(external),
      internalPower: tidy(internal),
      totalPower: tidy(total),
      efficiency: tidy(external / total * 100)
    };
  }

  // Two readings of terminal voltage and current give the internal resistance and the emf:
  // r = (V1 - V2) / (I2 - I1), then emf = V1 + I1 r.
  function fromTwoReadings(volts1, amps1, volts2, amps2) {
    var v1 = real(volts1, 'الجهد الأول'), i1 = real(amps1, 'التيار الأول');
    var v2 = real(volts2, 'الجهد الثاني'), i2 = real(amps2, 'التيار الثاني');
    if (i1 === i2) throw new Error('التيارين زي بعض، فمينفعش نحسب المقاومة الداخلية');
    var r = (v1 - v2) / (i2 - i1);
    if (r <= 0) throw new Error('القراءات دي بتطلع مقاومة داخلية سالبة، راجع الأرقام');
    return { internalResistance: tidy(r), emf: tidy(v1 + i1 * r) };
  }

  // The external resistance that takes the most power from the cell: R = r, giving emf^2 / (4 r).
  function maxPower(emf, internalResistance) {
    var e = positive(emf, 'القوة الدافعة');
    var r = positive(internalResistance, 'المقاومة الداخلية');
    return { externalResistance: r, power: tidy(e * e / (4 * r)) };
  }

  // A resistance from a voltage across it and the current through it.
  function resistance(volts, amps) {
    return tidy(positive(volts, 'الجهد') / positive(amps, 'شدة التيار'));
  }

  var api = {
    current: current,
    terminalVoltage: terminalVoltage,
    circuit: circuit,
    fromTwoReadings: fromTwoReadings,
    maxPower: maxPower,
    resistance: resistance
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.InternalResistance = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);