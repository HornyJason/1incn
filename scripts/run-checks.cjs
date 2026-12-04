const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const checks = fs.readdirSync(__dirname).filter(name => /^check-.*\.cjs$/.test(name)).sort();
let passed = 0;
for (const name of checks) {
  const result = spawnSync(process.execPath, [path.join(__dirname, name)], { stdio: 'inherit' });
  if (result.status === 0) passed++;
  else console.error(name + ' failed', result.error?.message || '');
}
console.log(passed + '/' + checks.length + ' checks passed');
if (passed !== checks.length) process.exitCode = 1;
