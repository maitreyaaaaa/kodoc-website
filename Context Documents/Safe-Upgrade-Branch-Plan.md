# Safe Upgrade Branch Plan

This branch is the working lane for changes that should not touch `main` until reviewed.

## Goal

- Keep `main` as the stable baseline.
- Build product upgrades in the `D:\Kodoc\website-upgrades` worktree.
- Review upgrades through a pull request before merging.

## Operating Rules

- Keep AI-agent actions draft-only unless an approval gate exists.
- Do not hardcode secrets or expose sensitive data in frontend code.
- Preserve current clinic workflows unless the PR clearly documents the change.
- Run `npm run build` before pushing meaningful app changes.

## First Upgrade Areas

- Replace remaining mock-only clinic data paths with safer persistence boundaries.
- Add approval states for automation workflows.
- Tighten dashboard language for non-technical clinic owners.
- Add focused tests for important business logic when practical.
