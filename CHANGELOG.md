# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- `CHANGELOG.md`.
- `skills/project-setup`: writes `CLAUDE.md`, rules, four project skills and a check hook into one project, plus a script that keeps a claude.ai design and its local copy equal. Installed by `core`.
- `skill . <name>` in a profile installs a skill from this repo's `skills/`.

## [1.0.0] - 2026-12-18

First release: set up the full Claude Code toolkit on a new machine with one command.

### Added

- `install.sh`: installs CLIs from the `Brewfile`, runs `rtk init -g`, then every line of the chosen profiles.
  Supports `--dry-run` and `--list`; failed commands are listed at the end and the script exits with code 1.
- Profile format, one item per line in `profiles/*.txt`: `plugin`, `skill`, `repo`, `rule`.
- Profiles:
  - `core` (always): caveman, mattpocock-skills, pstack, superpowers, claude-mem, find-skills, karpathy rule, RTK and its hook.
  - `frontend`: vercel-react-best-practices, vercel-composition-patterns, tanstack-query-best-practices, tanstack-table, react-hook-form, vercel-react-best-practices rule.
  - `backend`: nestjs (official plugin), nestjs-best-practices, python-development.
  - `design`: impeccable, taste-skill, figma, frontend-design.
  - `ai-sdlc`: clones the AI-SDLC kit to `~/.ai-sdlc` for per-project install.
- `Brewfile`: git, gh, jq, node, rtk.
- Rules: `karpathy.md`, `vercel-react-best-practices.md`, copied to `~/.claude/rules/`.
- `README.md`: prerequisites, profiles, install locations, AI-SDLC, checks, updates, troubleshooting.

### Notes

- Safe to re-run: existing marketplaces are skipped, installed plugins are reported, cloned repos are pulled, edited rules are never overwritten.
- Requires macOS with Homebrew, Claude Code signed in, and a GitHub SSH key with access to this repo and AI-SDLC.

[Unreleased]: https://github.com/minhpn76/my-skills/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/minhpn76/my-skills/releases/tag/v1.0.0
