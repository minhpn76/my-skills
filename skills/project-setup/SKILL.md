---
name: project-setup
description: Set up a project's working standards - CLAUDE.md, rules, four project skills (code-structure, page-sync, implementing-api, react-standards) and a check hook, filled in from the real codebase. Use when starting a new project, when asked to standardize a project "like the other ones", or to refresh standards this skill wrote earlier.
---

# Project setup

Gives a project the same way of working: **design first, then the API, then the UI, then proof**. The files in `templates/` carry the rules that hold everywhere. Your job is to fill them with what is true in *this* project.

A slot looks like `[[FILL: what goes here]]`. A block marked `[[KEEP IF: condition]]` … `[[END]]` stays only when the condition is true. Remove the markers either way.

## 1. Survey

Read the README, package files, existing `CLAUDE.md` and `.claude/`, `docs/`, the design source, and one complete feature from UI to database. Answer every row, each from a file you opened:

| Fact | Notes |
| --- | --- |
| Folders and stack, with versions | framework, database, package manager, monorepo or not |
| Design source | folder, export, Figma, or none; whether a second copy exists |
| Backend | in this repo, or external; where its contract is written |
| How the UI reads and writes data | Server Components and server actions, a query library, something else |
| Styling | design CSS, Tailwind, component library, tokens |
| Roles | who exists, where permission is checked |
| Money, quantities, dates | types, rounding, time zone |
| Commands | lint, types, tests, build. Run each one now and note which pass |
| Reference feature | the screen and the module new code should copy |
| Languages | visible text, docs, code comments |

Done when every row has an answer or is marked unknown.

## 2. Settle the unknowns

Use these defaults without asking:

- The design wins over the code on looks, visible text, flow and calculations.
- Every identifier is English: variables, functions, files, routes, JSON fields, tables, columns. Visible text keeps the design's language.
- Docs, skills and comments use the language the user writes in.
- A new JavaScript project uses pnpm. An existing one keeps the package manager of its lockfile.
- A React UI reads and writes API data with React Query (TanStack Query). An existing project that does it another way keeps its way.
- Tests are part of the gate, unless they are broken today or the user has set them aside.
- Decisions live in `docs/adr/`. An ADR outranks the design.

Ask only what no file answers and what would change the files you write. One round, at most four questions, each with your recommendation. If nothing is open, ask nothing.

## 3. Pick the pieces

| Template | Goes to | When |
| --- | --- | --- |
| `CLAUDE.md` | `CLAUDE.md` | always |
| `rules/code-style.md` | `docs/rules/` | always |
| `rules/design-source-of-truth.md` | `docs/rules/` | there is a design |
| `skills/code-structure.md` | `.claude/skills/code-structure/SKILL.md` | always |
| `skills/page-sync.md` | `.claude/skills/page-sync/SKILL.md` | there is a design and a UI |
| `scripts/sync-design*.mjs` | `.claude/skills/page-sync/scripts/` | the design is on claude.ai with a local copy |
| `skills/implementing-api.md` | `.claude/skills/implementing-api/SKILL.md` | there is an API, own or external |
| `skills/react-standards.md` | `.claude/skills/react-standards/SKILL.md` | the UI is React |
| `hooks/check-component-rules.mjs` | `.claude/hooks/` | there is TypeScript or JavaScript |
| `settings.json` | `.claude/settings.json` | with the hook; its second entry only with `sync-design.mjs` |

A UI in another framework gets a `<framework>-standards` skill with the same headings as `react-standards`.

With `sync-design.mjs`, also create `.claude/page-sync.json`: `{"artifact": "<id in the design's claude.ai link>", "folder": "<local copy>"}`. Then:

- Adapt `readScreens` and its test if one design file holds several screens.
- Call `list_files` on the design once. The hook fills in the ledger and tells whether both copies are equal.
- Record the screens that are already built and match, with `--done`.

## 4. Write

- Write each file for this project: its paths, its names, its real examples. Point at the reference feature instead of pasting code from it.
- **Merge** into files that already exist. What the project already decided stays. Where it contradicts a template, keep the project's version and list it in the report.
- State each rule in one file. The others link to it.
- Leave out rules for things the project does not have. A shorter file gets followed.
- Carry nothing over from other projects: no names, ticket numbers, URLs or business rules.
- In a new, empty project, describe the layout you agreed on and say that the first finished screen and module become the reference. Update those lines when they exist.

Merge the hook entry into an existing `.claude/settings.json`; never replace the file.

## 5. Prove it

All five must hold:

1. `grep -rnE '\[\[(FILL|KEEP IF|END)' CLAUDE.md docs .claude` prints nothing.
2. Every path, command, class and function the new files mention exists. Check them one by one.
3. Every command in the gate has been run. One that fails today is written down as failing, with the reason.
4. The hook reports a bad file: pipe `{"tool_input":{"file_path":"<a temporary .tsx with 11 props>"}}` into it, then delete the file.
5. The hook fires on a real edit: break the formatting of one line with the Edit tool and see it come back formatted. If it does not, the settings load in the next session. Say so.

## 6. Existing code

List where today's code departs from the new rules, as `file:line`, worst first. Refactor only what the user asked for. When you do: behaviour and looks stay identical, the gate passes before and after, and you compare the screens with the design.

The hook only looks at files as they are written, so old files are not a problem until someone touches them.

## 7. Report

What was written, what was left out and why, what contradicts the templates, which gate commands fail, and where the existing code departs. Commit only when asked.

## Refreshing a project set up earlier

Compare each file with its template. Bring over rules that are new in the template, keep everything the project changed, and show the differences before writing.
