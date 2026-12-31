---
name: react-standards
description: How React components and hooks are written in [[FILL: UI folder]]. Use when creating, changing, splitting or reviewing a component, hook, form or table.
---

# React standards

This file covers shape, comments, state and accessibility. [[FILL: the performance skill to use with it, for example `vercel-react-best-practices`, if installed]]

## Three hard rules

1. **One component, one job.** If describing it needs "and", split it.
2. **At most 10 own props.** Inherited pass-through props do not count. Above that, split, or group callbacks that belong together into one named object. A `config` bag is cheating.
3. **At most 400 lines per file.** Split where a reader sees a section, never in the middle of markup.

`.claude/hooks/check-component-rules.mjs` reports rules 2 and 3 on every write. Fix what it reports in the same turn. Rule 1 is on you.

[[FILL: folders exempt from rule 2 because their props come from a design system. Delete if none.]]

## Shape of a file

- Function declarations and named exports. `export default` only where the framework requires it.
- One exported component per file, with `export interface <Component>Props` right above it.
- Constants and fixed data outside the component.
- Inside: hooks, derived values, handlers, `return`.

## Comments

In [[FILL: language]], for someone new to the file:

- Every export has a `/** … */`: what it is for, and what to watch out for.
- A prop has a line when its name does not say enough.
- Inside a function, only **why**: an outside constraint, a required order, a deliberate difference from the design.

Do not repeat what the name says. Do not leave old code in comments. Add comments to what you touch, not to the whole repo.

[[KEEP IF: Next.js App Router]]
## Server and client

- Server Components by default. `"use client"` goes in the lowest file that needs state or events.
- Everything passed to a client component can be read in the browser. Pass only the fields it shows.
- `params` and `searchParams` are Promises.
[[END]]

## State

- What can be computed from props or state is computed while rendering. No copy in `useState`, no `useEffect` to keep it in step.
- Effects are for systems outside React, and clean up after themselves.
- `key` is the record's `id`.

## Writes

[[FILL: the shared hook or library every write goes through]]

- The button is disabled while sending.
- When sending fails, **what the user typed stays**. Clear the form only after the server accepted it.
- Show a result early only for things that can be undone. Money and documents wait for the server.
[[KEEP IF: the design has dialogs or drawers]]
- A dialog cannot be closed while it is sending, by button, Escape or outside click.
[[END]]

## Loading, error, empty

Check in this order: loading, error, empty, content.

- A failed read never shows "nothing here", `0` or an empty table. It says it failed, with a way to try again: [[FILL: the component or error page]].
- "Nothing yet" and "nothing found" are two different messages.
- "Not found" is only for a 404.

## Accessibility

- Clickable means `<button>`, navigation means a link.
- Every input has a label. Controls repeated in rows name their row.
- Icon-only buttons have a label that says what they do.
[[KEEP IF: the design has dialogs or drawers]]
- A dialog closes with Escape and gives focus back to what opened it.
[[END]]
- Results that appear by themselves are announced: [[FILL: the notice component, or `role="status"` and `role="alert"`]].

## Before finishing

- Does any component need "and"?
- Is any state computable?
- Can any button send twice?
- Does it work with the keyboard alone?
- Was it compared with the design?
