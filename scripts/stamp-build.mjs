// Stamps a build version into src/buildInfo.json before every build.
import { execSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

function git(cmd, fallback) {
  try { return execSync(`git ${cmd}`, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); }
  catch { return fallback; }
}

const commit = process.env.GITHUB_SHA?.slice(0, 7) || git('rev-parse --short HEAD', 'local');
const dirty = git('status --porcelain', '') !== '';
const buildNumber = (Number(git('rev-list --count HEAD', '0')) || 0) + 1;
const builtAt = new Date().toISOString();

const info = {
  name: pkg.name,
  version: `${pkg.version}.${buildNumber}`,
  commit,
  dirty,
  buildNumber,
  builtAt,
  label: `v${pkg.version}.${buildNumber}+${commit}${dirty ? '.dirty' : ''}`,
};

writeFileSync(join(root, 'src', 'buildInfo.json'), JSON.stringify(info, null, 2) + '\n');
console.log(`[stamp] build ${info.label} @ ${builtAt}`);
