#!/usr/bin/env node
// Copies package.json's version (set by `changeset version`) into
// pubspec.yaml, so the Dart package and its tag agree. Run by
// `npm run version`.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const { version } = require(path.join(root, 'package.json'));
const file = path.join(root, 'pubspec.yaml');
const text = fs.readFileSync(file, 'utf8');
if (!/^version: .*$/m.test(text)) {
  console.error('pubspec.yaml has no top-level version');
  process.exit(1);
}
fs.writeFileSync(file, text.replace(/^version: .*$/m, `version: ${version}`));
console.log(`pubspec.yaml version ${version}`);
