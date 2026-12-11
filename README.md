# Amer Karim - Internal Resistance

The emf and internal resistance part of the Thanawiya electricity course as a working page: the current a
cell drives through an external resistance, the voltage across its terminals while it works, where the
power goes, the internal resistance read off two measurements, and the external resistance that takes
the most power.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the
tests cannot drift apart.

## What it does

- **The circuit**: `I = emf / (R + r)`, the terminal voltage `V = emf - I r`, the power delivered
  outside `I^2 R`, the power lost inside `I^2 r`, the total `emf I`, and the efficiency as the share that
  reaches the outside. A twelve volt cell with one ohm inside and five outside gives two amps, ten volts
  at the terminals, twenty watts out and four watts lost, so 83.3 per cent.
- **The internal resistance from two readings**: `r = (V1 - V2) / (I2 - I1)` and then `emf = V1 + I1 r`,
  which is the gradient and intercept of the terminal voltage against current line. Readings that give a
  negative resistance are refused rather than printed.
- **The maximum power**: it happens when the external resistance equals the internal one, and it is
  `emf^2 / (4 r)`, which the tests check against the full circuit at that resistance.
- **A resistance from two readings**: volts over amps.
- Refusals: an emf, resistance or current of zero or less where it is divided by, a negative current, and
  two readings with the same current, which cannot give a gradient.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module and asserts the global the page
calls exists.

## Files

- `lib.js` - every calculation, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/internal-resistance.test.mjs` - the suite.

## License

MIT, Amer Karim.