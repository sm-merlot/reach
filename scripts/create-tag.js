#!/usr/bin/env node
// Creates and pushes the tag v<package.json version>, the changesets
// publish step (release-pr.yml) after a Version Packages PR is merged.
// Idempotent: exits cleanly if the tag already exists. A new tag is written to
// $GITHUB_OUTPUT as `tag`, so the workflow can run the release for it: a tag
// pushed with GITHUB_TOKEN starts no workflows on its own.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const { version } = require(path.join(__dirname, '..', 'package.json'));
const tag = `v${version}`;
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

if (git('tag', '--list', tag).trim() === tag) {
  console.log(`Tag ${tag} already exists, nothing to do.`);
  process.exit(0);
}

git('tag', tag);
git('push', 'origin', tag);
console.log(`Created and pushed tag ${tag}`);
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `tag=${tag}\n`);
