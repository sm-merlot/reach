// node --test scripts/renovate-changeset.test.js
const { test } = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { ships, describe, changeset } = require('./renovate-changeset');

test('ships: the Dart package and its resolution, nothing else', () => {
  assert.ok(ships(['pubspec.yaml', 'pubspec.lock']));
  assert.ok(ships(['lib/src/graph.dart']));
  assert.ok(ships(['bin/reach.dart']));
  assert.ok(!ships(['.github/workflows/ci.yml', 'package.json', 'package-lock.json']));
  assert.ok(!ships(['test/graph_test.dart', 'README.md']));
  assert.ok(!ships(['libx/a.dart']));
});

test('describe turns the branch into a changelog line', () => {
  assert.strictEqual(describe('renovate/dart-dependencies'), 'dart-dependencies');
  assert.strictEqual(describe('renovate/yaml-4.x'), 'yaml 4.x');
});

test('changeset is a patch, or null when nothing ships', () => {
  assert.strictEqual(
    changeset('renovate/dart-dependencies', ['pubspec.yaml', 'pubspec.lock']),
    '---\n"reach": patch\n---\n\nDependency update: dart-dependencies.\n',
  );
  assert.strictEqual(changeset('renovate/dart-dev-dependencies', ['pubspec.yaml', 'pubspec.lock']), null);
  assert.strictEqual(changeset('renovate/github-actions', ['.github/workflows/ci.yml']), null);
});

test('the script writes the changeset for the uncommitted changes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'renovate-cs-'));
  fs.mkdirSync(path.join(dir, 'scripts'));
  fs.mkdirSync(path.join(dir, '.changeset'));
  fs.copyFileSync(path.join(__dirname, 'renovate-changeset.js'), path.join(dir, 'scripts', 'renovate-changeset.js'));
  fs.writeFileSync(path.join(dir, 'pubspec.yaml'), 'name: reach\n');
  const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' });
  git('init', '-q');
  git('add', '.');
  git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'init');
  fs.writeFileSync(path.join(dir, 'pubspec.yaml'), 'name: reach\ndependencies:\n  yaml: ^3.2.0\n');

  execFileSync('node', ['scripts/renovate-changeset.js', 'renovate/dart-dependencies'], { cwd: dir });
  assert.strictEqual(
    fs.readFileSync(path.join(dir, '.changeset', 'renovate-dart-dependencies.md'), 'utf8'),
    '---\n"reach": patch\n---\n\nDependency update: dart-dependencies.\n',
  );
  fs.rmSync(dir, { recursive: true, force: true });
});
