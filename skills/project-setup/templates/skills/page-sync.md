---
name: page-sync
description: Bring a screen from the design ([[FILL: where]]) into [[FILL: UI folder]], keep the copies of the design equal, and check whether code has drifted from it. Use for a new screen, when the design changed, when asked to sync the design, or when asked if a screen matches the design.
---

# From design to code

This is a **translation, not a transplant**. Looks, text and calculations stay the same. Names, files and data sources are rewritten for this project.

General design rules: `docs/rules/design-source-of-truth.md`.

[[KEEP IF: the design is on claude.ai with a local copy]]
## 0. Sync first

Always, even when only answering a question:

1. Call `list_files` of `claude-artifacts` with the `artifact` id from `.claude/page-sync.json`. A hook compares the result with the local copy and reports.
2. It says **claude.ai is newer**: call `read_file` with `paths`, copy the saved files into a temporary folder under their own names, then run `node .claude/skills/page-sync/scripts/sync-design.mjs --from <folder>`. It copies them and prints what changed.
3. It says **CONFLICT**: both sides changed. Show the user the difference and ask which one to keep. `--force` only after they chose.
4. Run `node .claude/skills/page-sync/scripts/sync-design.mjs` to see which screens changed since their code was written.

If claude.ai cannot be reached, say that you are using the local copy.
[[END]]

## 1. Read the whole screen

[[FILL: how to find one screen in the design, with a table from screen name to its place in the design]]

Read three things:

1. The screen's markup, to its end.
2. Where every dynamic value comes from, and every function it calls.
3. Every condition: empty, loading, error, disabled, role-only, opened parts.

Then open the design and press every button.

Done when you have a **source table**: one row per dynamic value, saying whether it is fixed text, API data, or computed, and from what.

## 2. Match it with the API

Every "API data" row needs a real field. Missing ones go through `implementing-api` first.

A value with no real source is a **gap**: report it. Names and amounts in the design are samples and never go into code. An element that shares a name with an existing component is the same thing only if both read the same data.

## 3. Write

- Each visible section of the design is one component. The usual cuts: totals, filter bar, table, form, empty state.
- Copy text word for word.
- Styling: [[FILL: how design styles become code here: design CSS as is, tokens, utility classes. What to do when no token fits.]]
- Shared parts to reuse before writing new ones: [[FILL: table, filters, picker, notice, dialog]].
- Search, filters, pages and every calculation on money move to the API.

Shape of the code: `react-standards`. Place of the files: `code-structure`.

## 4. Compare

Both sides at the same width, [[FILL: desktop width]] and [[FILL: phone width]]. Screenshot both and go through:

- first view: order, columns, text, spacing
- empty, nothing found, error
- every form, menu and list **while open**
- which buttons are disabled, and when
- each role
- the same input gives the same numbers

Done when every item matches, or the user agreed to the difference and the design was changed.
[[KEEP IF: the design is on claude.ai with a local copy]]
Then record it with `sync-design.mjs --done <screen>`. For a screen built in part, write what is missing in its `note` in `.claude/page-sync.json`.
[[END]]

## Drift check

Asked whether a screen matches: do steps 1 and 4, then return a table with the difference, the design, the code and `file:line`. Change nothing yet. A deliberate difference has a comment in the code saying why.

## Changing the design

[[KEEP IF: the design is on claude.ai with a local copy]]
1. Do step 0, so both copies are equal.
2. Edit the local copy and open it to check.
3. Send it with `publish_files`, `mode: "patch"`, each file `as: "project/<file>"` and `path` pointing at the local copy. The hook records that both sides match.

Changing claude.ai first also works: when Claude uses `publish_files` or `edit_version`, the hook copies the result here. Edits the user makes on the web show up at the next step 0.
[[END]]
[[KEEP IF: the design is somewhere else]]
[[FILL: how the design is edited here, and how both copies are kept equal if there are two]]
[[END]]
