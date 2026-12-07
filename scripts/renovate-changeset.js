#!/usr/bin/env node
// Renovate runs this after it updates a branch (postUpgradeTasks in
// renovate.json), in the repo with the updated files not yet committed:
//
//   node scripts/renovate-changeset.js <branch name>
//
// It writes .changeset/<branch>.md, a patch bump, when the update changes
// what consumers install: `dart pub global activate` resolves reach's
// dependencies from pubspec.yaml/pubspec.lock. Dev dependencies (lints, test),
// Actions and the npm release tooling get none: renovate.json puts dev
// dependencies on their own branch, renovate/dart-dev-dependencies, labelled
// no-changeset. The paths match .github/workflows/changeset-check.yml.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const SHIPPING = ['bin/', 'lib/', 'pubspec.yaml', 'pubspec.lock'];
const NOT_SHIPPING_BRANCH = /^renovate\/dart-dev-dependencies$/;

/// Whether any of [files] is shipped code.
function ships(files) {
  return files.some((f) => SHIPPING.some((p) => f === p || (p.endsWith('/') && f.startsWith(p))));
}

/// "renovate/dart-dependencies" -> "dart-dependencies"; "renovate/yaml-4.x" -> "yaml 4.x".
function describe(branch) {
  return branch.replace(/^renovate\//, '').replace(/-(v?\d+(\.\w+)*)$/, ' $1');
}

function changeset(branch, files) {
  if (NOT_SHIPPING_BRANCH.test(branch) || !ships(files)) return null;
  return `---\n"reach": patch\n---\n\nDependency update: ${describe(branch)}.\n`;
}

/// Paths git reports as changed (modified, added, renamed) in [cwd].
function changedFiles(cwd) {
  const out = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd, encoding: 'utf8' });
  return out.split('\n').filter(Boolean).map((l) => l.slice(3).split(' -> ').pop());
}

function main() {
  const branch = process.argv[2];
  if (!branch) {
    console.error('usage: renovate-changeset.js <branch name>');
    process.exit(2);
  }
  const root = path.resolve(__dirname, '..');
  const file = path.join(root, '.changeset', `${branch.replace(/[^\w.-]+/g, '-')}.md`);
  const files = changedFiles(root).filter((f) => !f.startsWith('.changeset/'));
  const body = changeset(branch, files);
  if (!body) {
    console.log('Nothing consumers install changed; no changeset.');
    return;
  }
  fs.writeFileSync(file, body);
  console.log(`Wrote ${path.relative(root, file)}`);
}

if (require.main === module) main();

module.exports = { ships, describe, changeset };
