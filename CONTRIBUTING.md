# Contributing

Run `./scripts/check.sh`, `npm run sync:test-vault -- --target <test vault plugin folder>`, `npm run smoke:cdp`, and `npm run community:check` before opening a PR.

```bash
npm ci
./scripts/check.sh
```

`./scripts/check.sh` is the one local check: manifest and version rules, a clean `npm ci`, build, tests, Obsidian lint, bundle and privacy scans, and the type check. It needs Node with npm and `jq`, and checks the working tree, so commit or stash first. Enable the pre-push hook once per clone:

```bash
git config core.hooksPath .githooks
```

After publishing a release, `./scripts/check.sh --release` (needs `gh`) verifies it: tag without `v`, not a draft, the assets and the manifest version.

Keep the plugin one-purpose: Newest Files is a local newest-file navigation view. Do not bundle unrelated File Explorer, viewer, or file-management behavior into this plugin.

Never test plugin runtime artifacts in the main Life OS vault. Use only the Windows-local `obsidian-test-vault` documented in the README.

## Releasing

Only the maintainer, or an agent the maintainer asked to release. With the version bump and the `CHANGELOG.md` section merged to `main`:

```bash
./scripts/release-local.sh 0.1.7 --dry-run   # clean clone of main, version and changelog check, ./scripts/check.sh, checksums; nothing tagged or published
./scripts/release-local.sh 0.1.7             # the same, then tag, GitHub release (main.js, manifest.json, styles.css, SHA256SUMS.txt) and ./scripts/check.sh --release
```

The manually started workflow in `.github/workflows/release.yml` is not used while GitHub Actions is unavailable on this account; the release then carries SHA-256 checksums instead of a build attestation. A published release is never replaced; a fix gets a new version.
