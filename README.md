# my-skills

Set up the Claude Code toolkit on a new machine with one command.

## Prerequisites

- macOS with [Homebrew](https://brew.sh). The script installs everything else from the `Brewfile` (git, gh, jq, node, rtk).
- [Claude Code](https://claude.com/claude-code) installed and signed in (`claude` works in a terminal).
- An SSH key added to GitHub with access to the private my-skills and AI-SDLC repos.
  Check with `ssh -T git@github.com`.

## Quick start

```bash
git clone git@github.com:minhpn76/my-skills.git ~/my-skills && cd ~/my-skills
./install.sh --dry-run            # preview every command first
./install.sh                      # core only
./install.sh frontend backend     # core + extra profiles
./install.sh --list               # show available profiles
```

`core` is always installed; extra profiles are added on top. Restart Claude Code afterwards.

## Profiles

| Profile | Installs |
|---|---|
| `core` (always) | plugins: caveman, mattpocock-skills, pstack, superpowers, claude-mem · skills: find-skills, project-setup (this repo) · rule: karpathy · plus RTK and its hook |
| `frontend` | skills: vercel-react-best-practices, vercel-composition-patterns, tanstack-query-best-practices, tanstack-table, react-hook-form · rule: vercel-react-best-practices |
| `backend` | plugins: nestjs (official), python-development · skill: nestjs-best-practices |
| `design` | plugins: impeccable, taste-skill, figma · skill: frontend-design |
| `ai-sdlc` | clones the AI-SDLC kit to `~/.ai-sdlc` (see below) |

## Where things go

| What | Installed to |
|---|---|
| CLIs | Homebrew |
| RTK hook | `~/.claude/settings.json` (`PreToolUse`) + `~/.claude/RTK.md`, via `rtk init -g` |
| Plugins | user scope, managed by `claude plugin` |
| Skills | `~/.agents/skills/`, linked into `~/.claude/skills/` by `npx skills` |
| Rules | `~/.claude/rules/` (Claude Code loads every `.md` there in every session) |
| Repos | `~/.<name>`, e.g. `~/.ai-sdlc` |

## Set up a project

`project-setup` gives one project the way of working used in the others: design first, then the API, then the UI, then proof.
Open Claude Code in the project and run:

```
/project-setup
```

It reads the project, asks at most one round of questions, then writes into that project:

- `CLAUDE.md`: folders, which skill to read for which work, the commands that must pass.
- `docs/rules/`: the design is the source of truth; names in code are English.
- `.claude/skills/`: `code-structure`, `page-sync`, `implementing-api`, `react-standards`, filled in with the project's real paths.
- `sync-design.mjs`, when the design is on claude.ai: copies the design into the project each time Claude updates it, and lists the screens whose code is behind.
- `.claude/hooks/` and `.claude/settings.json`: format each file Claude writes and report files over 400 lines or 10 props.

Existing files are merged, not replaced. Pieces the project has no use for are left out. Run it again later to bring in new rules.
Change the rules for future projects in `skills/project-setup/templates/`.

## AI-SDLC

[AI-SDLC](https://github.com/minhpn76/AI-SDLC) is a per-project kit, so it is not installed globally.
`./install.sh ai-sdlc` clones it to `~/.ai-sdlc`, then apply it to each project:

```bash
~/.ai-sdlc/kit/install.sh /path/to/project
```

Then open Claude Code in that project and run `/sdlc-init`.
Re-running `./install.sh ai-sdlc` pulls the latest kit; run the kit installer again with `--force` to update a project
(it never touches `constitution.md` or `modules/`).

## Check the install

```bash
claude plugin list          # plugins from the profiles you chose
ls ~/.claude/skills         # skills installed by npx skills
ls ~/.claude/rules          # karpathy.md, ...
rtk gain                    # RTK is installed and its hook is active
```

## Update

```bash
cd ~/my-skills && git pull && ./install.sh <same profiles>   # new lines in the profiles get installed
claude plugin marketplace update                            # refresh all marketplaces
claude plugin update <name@marketplace>                     # update one plugin
npx skills update -g                                        # update skills installed by npx skills
```

Rules are never overwritten. To take a new version of a rule, delete it from `~/.claude/rules/` and re-run.

## Add or remove things

Each profile is a plain text file, one item per line:

```
plugin <name@marketplace> <github-repo>   # Claude Code plugin
skill  <github-repo> <skill-name>         # installed via `npx skills`; "." means skills/ in this repo
repo   <git-url> <name>                   # cloned to ~/.<name>, pulled on re-run
rule   <file in rules/>                   # copied to ~/.claude/rules/
```

- New item: add a line. Comment one out with `#` to skip it.
- New group: create `profiles/<name>.txt`, then `./install.sh <name>`.
- New skill of your own: create `skills/<name>/SKILL.md`, then add `skill . <name>` to a profile.
- New rule: put the `.md` file in `rules/` and add a `rule` line to a profile.

Removing a line does not uninstall anything. Uninstall by hand with `claude plugin uninstall <name@marketplace>`,
`npx skills remove <skill> -g`, or by deleting the file from `~/.claude/rules/`.

## Safe to re-run

- Existing marketplaces are skipped; already-installed plugins report "already installed"; cloned repos are pulled.
- Rules already in `~/.claude/rules/` are never overwritten.
- A failing command does not stop the script; failures are listed at the end and the script exits with code 1.

## Troubleshooting

- **`Missing 'brew'` / `Missing 'claude'`**: install the prerequisite shown, then re-run.
- **AI-SDLC clone fails with `Permission denied (publickey)`**: add your SSH key to GitHub (`ssh -T git@github.com` must greet you).
- **`rtk gain` fails**: another tool named `rtk` may be on your `PATH`; check `which rtk` points to Homebrew's.
- **A rule loads twice**: on a machine that already `@import`s the same file from `~/.claude/CLAUDE.md`, remove that import line.

## Not in this repo

Project-specific skills (Transwap, Wixo…) live in that project's own `.claude/skills/` and ship with the project repo.
