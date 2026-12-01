<!-- generated from rule.config.ts by `rule docs`: edit the .rule.ts, not this file -->

# Workspace assumptions

The structural assumptions in `rule.config.ts`, checked across the whole workspace.

- Source lives in `src/` and `test/` of each workspace root: `packages/*`, `apps/*`.
- `src/` holds only `main.ts`, `feature/<name>/**`, `platform/<name>/**`.
- Names are kebab-case.
- Every source file must be a declared file kind.
- A feature never imports another feature.
- Rules live at `+rule/<id>/<id>.rule.ts` and export exactly one `Rule.make(…)`.

## Lints

| id | runs in | message |
| :-- | :-- | :-- |
| `config/layout` | tree | src/ holds only main.ts, feature/<name>/**, platform/<name>/**. |
| `config/naming` | tree | File and folder names are kebab-case. |
| `config/file-kind` | tree | Every source file is a declared file kind. |
| `config/feature-isolation` | check | A feature never imports another feature: move shared code to platform/. |
