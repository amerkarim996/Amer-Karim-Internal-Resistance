import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const C = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("the current a cell drives", () => {
  close(C.current(12, 5, 1), 2, 1e-12, "twelve volts through five and one");
  close(C.current(6, 2, 1), 2, 1e-12, "six volts through two and one");
  close(C.current(1.5, 2.9, 0.1), 0.5, 1e-12, "a dry cell");
  assert.throws(() => C.current(0, 5, 1), /أكبر من صفر/);
  assert.throws(() => C.current(12, 0, 1), /أكبر من صفر/);
});

test("the terminal voltage is below the emf while the cell works", () => {
  close(C.terminalVoltage(12, 2, 1), 10, 1e-12, "twelve volts less two amps through one ohm");
  close(C.terminalVoltage(12, 0, 1), 12, 1e-12, "no current, no drop, the full emf");
  assert.throws(() => C.terminalVoltage(12, -1, 1), /سالبة/);
});

test("the whole circuit and where the power goes", () => {
  const c = C.circuit(12, 5, 1);
  close(c.current, 2, 1e-12, "two amps");
  close(c.terminalVoltage, 10, 1e-12, "ten volts at the terminals");
  close(c.externalPower, 20, 1e-12, "twenty watts outside");
  close(c.internalPower, 4, 1e-12, "four watts lost inside");
  close(c.totalPower, 24, 1e-12, "and twenty four altogether");
  close(c.efficiency, 83.333333333, 1e-6, "so five sixths of it reaches the outside");
  assert.throws(() => C.circuit(12, 5, 0), /أكبر من صفر/);
});

test("the internal resistance and emf from two readings", () => {
  const r = C.fromTwoReadings(1.9, 0.1, 1.8, 0.2);
  close(r.internalResistance, 1, 1e-12, "a tenth of a volt lost per extra tenth of an amp");
  close(r.emf, 2, 1e-12, "and an emf of two volts");
  const other = C.fromTwoReadings(3, 1, 2, 2);
  close(other.internalResistance, 1, 1e-12);
  close(other.emf, 4, 1e-12);
  assert.throws(() => C.fromTwoReadings(1.9, 0.1, 1.8, 0.1), /زي بعض/);
  assert.throws(() => C.fromTwoReadings(1.8, 0.1, 1.9, 0.2), /سالبة/);
});

test("the resistance that takes the most power, and a resistance from two readings", () => {
  const m = C.maxPower(12, 1);
  close(m.externalResistance, 1, 1e-12, "matching the internal resistance");
  close(m.power, 36, 1e-12, "twelve squared over four");
  const c = C.circuit(12, 1, 1);
  close(c.externalPower, 36, 1e-9, "which is what the circuit gives at that resistance");
  close(C.resistance(10, 2), 5, 1e-12, "ten volts across two amps");
  assert.throws(() => C.resistance(10, 0), /أكبر من صفر/);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.InternalResistance, "object");
  assert.equal(context.InternalResistance.circuit(12, 5, 1).current, 2);
});