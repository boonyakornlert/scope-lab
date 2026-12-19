// Runs the DOM-free modules of index.html and their tests in Node: node tests/run.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
for (const name of ['util', 'solver', 'netlist', 'flow', 'scope', 'meter', 'bench', 'mains', 'tests']) {
  const m = html.match(new RegExp(`<script data-module="${name}">([\\s\\S]*?)</script>`));
  if (!m) throw new Error(`module ${name} not found`);
  vm.runInThisContext(m[1], { filename: name });
}

const results = Lab.tests.run();
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  [${r.detail}]` : ''}`);
const b = Lab.tests.benchmark();
console.log(`steps/s: linear ${Math.round(b.linear)}, diode ${Math.round(b.diode)}`);
process.exitCode = results.every(r => r.ok) ? 0 : 1;
