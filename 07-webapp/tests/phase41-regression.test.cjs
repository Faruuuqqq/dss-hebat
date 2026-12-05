const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const crypto = require('node:crypto');
const ts = require('typescript');

// Exercise the real TS modules, using the same loader as the original tests.
const old = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(
  ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText, filename);
const A = require('../lib/analysis.ts');
const D = require('../lib/decision.ts');
const E = require('../lib/explain.ts');
const ahpModule = require('../lib/dss/ahp.ts');
const topsisModule = require('../lib/dss/topsis.ts');
const allocationModule = require('../lib/dss/allocation.ts');
if (old) require.extensions['.ts'] = old;
else delete require.extensions['.ts'];

const baseline = require('./phase41-baseline.json');
// Exact serialized output of Phase 4.0 on Node 22, excluding only timestamps.
const digest = (value) => crypto.createHash('sha256').update(
  JSON.stringify(value, (key, entry) => key === 'updated' ? 'TIMESTAMP' : entry),
).digest('hex');

test('compatibility exports point to the same modular implementations', () => {
  assert.equal(A.ahp, ahpModule.ahp);
  assert.equal(A.topsis, topsisModule.topsis);
  assert.equal(D.optimize, allocationModule.optimize);
});

test('Phase 4.0 workspace shape, IDs, costs and data are unchanged', () => {
  assert.equal(digest(A.initial()), baseline.workspace);
});

for (const scenario of A.initial().scenarios) {
  test(`Phase 4.0 complete numerical output unchanged: ${scenario.id}`, () => {
    const expected = baseline[scenario.id];
    const choices = E.eligibleChoices(scenario);
    const actual = {
      ahp: digest(A.ahp(scenario.criteria, scenario.pairs)),
      topsis: digest(A.topsis(scenario)),
      sensitivity: digest(A.sensitivity(scenario)),
      allocation: digest([
        D.phasePlan(choices, [15000000, 15000000], 'optimal'),
        D.phasePlan(choices, [15000000, 15000000], 'greedy'),
      ]),
      trace: digest(E.alternativeTrace(scenario, 'A3', 'C1')),
    };
    assert.deepEqual(actual, expected);
  });
}
