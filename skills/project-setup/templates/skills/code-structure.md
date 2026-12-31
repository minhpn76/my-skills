---
name: code-structure
description: Where files go in [[FILL: project and its source folders]]. Use when creating or moving a file, adding a screen or an API module, or when unsure where a function, type or component belongs.
---

# Where files go

Reference screen: [[FILL: path]]. Reference module: [[FILL: path]]. New ones copy their shape.

## A screen

```
[[FILL: the route folder as this project does it, one line per file kind and what it holds:
  the thin page file, the client page that lays out the sections, reads, writes, hooks, components, types]]
```

Create a file only when the screen needs it.

- **Hooks hold data, components hold presentation.** A component gets data and callbacks, and never calls the API itself.
- **One direction**: [[FILL: the import chain, for example component → hook → queries → api]].
- **The URL holds what someone could share or reload**: search, filters, page, the open record. Text being typed and open menus stay in component state.

[[KEEP IF: the API is in this repo]]
## An API module

```
[[FILL: the module folder, one line per file kind: wiring, routes, input schemas, service, tests]]
```

- The route layer does HTTP only: path, permission, status code, one service call.
- The service holds the business rules and knows nothing about HTTP.
[[FILL: where tables live, how one module uses another, where tests sit]]
[[END]]

## Shared code

Ask what the code is **about**, not how many places use it:

| Code | Place |
| --- | --- |
| About one business area, even when several screens use it | that area's folder; the others import it |
| UI tied to no business area: shell, notices, tables, pickers | [[FILL]] |
| Hooks tied to no business area | [[FILL]] |
| HTTP client, number and date formatting, style constants | [[FILL]] |

- Shared folders never import from a screen.
- One shared component for all tables, one for search, filters and pages, one for pickers.
- Import the file you need. No `index.ts` that re-exports a folder.
