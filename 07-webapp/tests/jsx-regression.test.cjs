const assert = require('node:assert/strict');
const test = require('node:test');
const ts = require('typescript');
const path = require('node:path');

test('project has no TS2695 or TS18007 comma-operator diagnostics', () => {
  const root = path.resolve(__dirname, '..');
  const config = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile);
  assert.equal(config.error, undefined);
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
  const program = ts.createProgram(parsed.fileNames, { ...parsed.options, incremental: false });
  const errors = ts.getPreEmitDiagnostics(program).filter(d => [2695, 18007].includes(d.code));
  assert.equal(errors.length, 0, ts.formatDiagnosticsWithColorAndContext(errors, {
    getCurrentDirectory: () => root, getCanonicalFileName: f => f, getNewLine: () => '\n',
  }));
  assert.equal(program.getSyntacticDiagnostics().length, 0);
});
