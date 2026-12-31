// Backward-compatibility tests for strategy JSON export/import.
// Extracts the marked compat-core regions from ../index.html so the tests
// run the exact code the page ships. Run: node tests/compat.test.mjs
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '..', 'index.html'), 'utf8');
const regions = [...html.matchAll(/\/\/ <compat-core>([\s\S]*?)\/\/ <\/compat-core>/g)].map(m => m[1]);
assert.ok(regions.length >= 4, 'compat-core regions found');
const core = new Function(
  regions.join('\n') +
  '\nreturn { parseStrategyImport, buildExportObject, roundTripCheckData, normalizeNodeSchema, createNodeObject, CURRENT_SCHEMA_VERSION };'
)();
const fixture = name => JSON.parse(readFileSync(join(here, 'fixtures', name), 'utf8'));
const codes = r => r.warnings.map(w => w.code);

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('ok -', name); };

check('current schema is 2.0', () => assert.equal(core.CURRENT_SCHEMA_VERSION, '2.0'));

check('v2 fixture imports clean and round-trips identically', () => {
  const r = core.parseStrategyImport(fixture('v2-current.json'));
  assert.equal(r.ok, true);
  assert.equal(r.sourceVersion, '2.0');
  assert.equal(r.nodes.length, 3);
  assert.deepEqual(r.warnings, []);
  const rt = core.roundTripCheckData(r.strategyName, r.nodes, r.extraMeta);
  assert.equal(rt.ok, true, rt.detail);
});

check('legacy node types migrate to unified condition nodes', () => {
  const r = core.parseStrategyImport(fixture('legacy-node-types.json'));
  assert.equal(r.ok, true);
  assert.equal(r.sourceVersion, null);
  assert.deepEqual(r.nodes.map(n => n.type), ['condition', 'condition', 'condition', 'execution']);
  assert.equal(r.nodes[2].stepMode, 'var_op');
  assert.equal(r.nodes[0].enableCapture, true);
  assert.ok(r.nodes[0].captureVarName.length > 0, 'auto var name generated');
  assert.equal(codes(r).filter(c => c === 'warnLegacyNodeType').length, 3);
  assert.equal(core.roundTripCheckData(r.strategyName, r.nodes, r.extraMeta).ok, true);
});

check('bare node array imports, missing fields defaulted', () => {
  const r = core.parseStrategyImport(fixture('bare-array.json'));
  assert.equal(r.ok, true);
  assert.equal(r.container, 'array');
  assert.equal(r.nodes[0].indicator, 'MACD');
  assert.equal(r.nodes[0].leftSpot, 'close');
  assert.equal(r.nodes[1].slMode, '引用自定义变量公式');
});

check('alternate containers and name keys recognised', () => {
  const r = core.parseStrategyImport(fixture('alt-containers.json'));
  assert.equal(r.ok, true);
  assert.equal(r.strategyName, 'fixture_alt');
  assert.equal(r.nodes.length, 1);
  assert.ok(codes(r).includes('warnAltContainer'));
});

check('unknown/future content preserved, never dropped', () => {
  const r = core.parseStrategyImport(fixture('unknown-content.json'));
  assert.equal(r.ok, true);
  assert.ok(codes(r).includes('warnFutureVersion'));
  assert.ok(codes(r).includes('warnUnknownNodeType'));
  assert.ok(codes(r).includes('warnUnknownFields'));
  assert.ok(codes(r).includes('warnExtraMeta'));
  assert.ok(codes(r).includes('warnDuplicateId'));
  assert.ok(codes(r).includes('warnInvalidNode'));
  assert.deepEqual(r.nodes[0].futureField, [1, 2, 3]);
  assert.equal(r.nodes[1].type, 'quantum_gate');
  assert.equal(r.nodes[1].entanglement, 0.5);
  assert.deepEqual(r.extraMeta.futureTopLevel, { keep: true });
  const ids = r.nodes.map(n => n.id);
  assert.equal(new Set(ids).size, ids.length, 'ids unique after import');
  // Re-export writes preserved content back; round-trip stays identical.
  const exported = core.buildExportObject(r.strategyName, r.nodes, r.extraMeta);
  assert.deepEqual(exported.futureTopLevel, { keep: true });
  assert.equal(exported.schemaVersion, '2.0');
  assert.equal(core.roundTripCheckData(r.strategyName, r.nodes, r.extraMeta).ok, true);
});

check('new nodes export complete schema and round-trip', () => {
  const nodes = [core.createNodeObject('condition'), core.createNodeObject('condition_var_op'),
    core.createNodeObject('logic'), core.createNodeObject('execution')];
  assert.equal(core.roundTripCheckData('fresh', nodes, {}).ok, true);
});

check('garbage input rejected, not mangled', () => {
  assert.equal(core.parseStrategyImport({ hello: 'world' }).ok, false);
  assert.equal(core.parseStrategyImport(null).ok, false);
  assert.equal(core.parseStrategyImport('text').ok, false);
});

console.log(`\n${passed} compat checks passed`);
