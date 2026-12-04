const assert = require('node:assert/strict')
const { test } = require('node:test')
const ts = require('typescript')
const fs = require('node:fs')
const path = require('node:path')
const source = fs.readFileSync(path.join(__dirname, '../lib/connectivity.ts'), 'utf8')
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
const mod = { exports: {} }
new Function('module', 'exports', compiled)(mod, mod.exports)
const { getOnlineSnapshot, getServerOnlineSnapshot, subscribeConnectivity } = mod.exports

test('SSR snapshot is stable and browser status reflects onLine', () => {
  assert.equal(getServerOnlineSnapshot(), true)
  assert.equal(getOnlineSnapshot({ onLine: true }), true)
  assert.equal(getOnlineSnapshot({ onLine: false }), false)
})

test('subscribes to both connectivity events and removes both listeners', () => {
  const target = new EventTarget()
  let updates = 0
  const unsubscribe = subscribeConnectivity(() => updates++, target)
  target.dispatchEvent(new Event('offline'))
  target.dispatchEvent(new Event('online'))
  assert.equal(updates, 2)
  unsubscribe()
  target.dispatchEvent(new Event('offline'))
  target.dispatchEvent(new Event('online'))
  assert.equal(updates, 2)
})

test('server subscription is safe without window', () => {
  assert.doesNotThrow(() => subscribeConnectivity(() => {})())
})
