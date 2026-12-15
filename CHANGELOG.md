# Changelog

## [0.1.7] - 2026-12-15

- Style file rows without `!important`, so themes and CSS snippets can override them; the default look is unchanged.

## 0.1.6 - 2026-11-16

- Maintenance verification for Obsidian 1.15.1 on macOS desktop.
- Preserve a visible inset keyboard focus outline even when the base row resets box shadows.
- Add reproducible official Obsidian lint checks.

## 0.1.5 - 2026-10-25

- Reveal the existing view when the sidebar is collapsed.
- Match the community directory repository identifier correctly.
- Allow the supported non-awaited revealLeaf call and remove the GitHub Actions preflight requirement.
- Make the production build command platform independent.

## 0.1.4

- Renamed the settings tab heading from `Newest Files` to `File list` to avoid repeating the plugin name in settings headings.
- Hardened `npm run community:check` to catch plugin-name settings headings before release.

## 0.1.3

- Stopped detaching custom view leaves during `onunload`, preserving user pane placement across plugin reloads.
- Removed `workspace.revealLeaf` usage so the plugin stays compatible with the declared `minAppVersion`.
- Replaced the settings tab HTML heading with `new Setting(containerEl).setName(...).setHeading()` for Community UI consistency.
- Hardened `npm run community:check` to catch these automatic-review failures before release.

## 0.1.2

- Debounced refresh work so repeated vault events update the view without excessive rerenders.
- Preserved newest-file behavior for Markdown and non-Markdown vault files.

## 0.1.1

- Repaired startup behavior in the Windows-local test vault.
- Added deterministic test-vault sync and Obsidian CDP smoke coverage.

## 0.1.0

- Initial Newest Files view.
- Listed Markdown files and attachments together from Obsidian's vault API.
- Added plugin-managed first-seen timestamps, settings, and vault event handling.
