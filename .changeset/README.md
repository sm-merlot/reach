# Changesets

Each PR that changes what consumers install (bin/, lib/, the dependencies in
pubspec.yaml and pubspec.lock) adds a changeset describing it for the
changelog:

```sh
npx changeset
```

Pick `patch` for fixes and dependency updates, `minor` for new options or
output, `major` for anything that changes what an existing workflow gets
(flags, outputs, reach.yaml). Tests, docs and CI need none.

Renovate's dependency PRs write their own (scripts/renovate-changeset.js).

On `main`, the release-pr workflow keeps a "chore: version packages" PR open
that collects the pending changesets. Merging it bumps `package.json` and
`pubspec.yaml`, writes `CHANGELOG.md` and tags `vX.Y.Z`. Consumers pin the
tag's commit, and their Renovate opens the PR that moves them to it.
