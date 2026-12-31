# [[FILL: project name]]

[[FILL: one bullet per top-level folder that matters: what it is and its stack. Say where the run instructions are.]]
- `docs/adr/`: decisions. An ADR outranks the design.

[[KEEP IF: there is a design]]
@docs/rules/design-source-of-truth.md
[[END]]
@docs/rules/code-style.md

## Project skills

Read the skill before writing the first line of that kind of work:

| Work | Skill |
| --- | --- |
| Create or move a file, add a screen or a module | `code-structure` |
| Bring a screen from the design into code, compare the two, or sync the design | `page-sync` |
| Add or change an endpoint, table or column, and the UI code that calls it | `implementing-api` |
| Write or change a component or hook | `react-standards` |

[[FILL: delete the rows whose skill was not installed]]

A new screen goes in this order: `page-sync` to learn what the design needs, `implementing-api` to have the data, `react-standards` while writing the UI.

## Before saying it is done

Run these in the folder you changed. All must pass:

[[FILL: one line per package with the exact commands: lint, types, tests, build. A command that fails today is listed with the reason and is not a reason to stop.]]

If a command could not be run, say so. Do not report the work as done.

[[FILL: gotchas that no config file shows, one line each. Delete this line if there are none.]]
