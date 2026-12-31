---
name: implementing-api
description: The steps for adding or changing an API in [[FILL: project]], from the contract to the working screen. Use when adding or changing an endpoint, table, column or calculation, or when connecting the UI to the API.
---

# Building an API

Follow the order. Each step has a condition for being done; do not start the next one before it holds. File places: `code-structure`.

[[KEEP IF: the API is in this repo]]
1. **Settle the rule.** Read the design's logic and `docs/adr/`. Done when you can write down: input, output, formula, every error message, who may call it. A missing case is a question for the user.
2. **Tables.** [[FILL: schema file and migration command]]. Read the generated SQL. Existing migrations are never edited.
3. **Test first.** Over HTTP: the normal case, every error message, the wrong role. For money, take an example from the design and expect its exact numbers. Done when the test fails for the right reason.
4. **Endpoint.** [[FILL: the order of files]]. Done when the test passes.
5. **UI.** [[FILL: types, read function, write function, hook]].
6. **Verify.** The gate in `CLAUDE.md`, then try it in the browser.
[[END]]
[[KEEP IF: the backend is external]]
1. **Confirm the contract** from [[FILL: Swagger, Postman, or the backend owner]]: path, method, parameters, exact response, casing, enum values. Mock data is not a contract. Anything unknown: stop and ask.
2. **Compare with the screen.** List what the UI needs and the response lacks. Such a field renders empty and goes in the report. It never keeps a mock value.
3. **Types** for the response, then for what the UI adds.
4. **Read and write functions.** [[FILL: the HTTP client, the query or caching layer, the naming of keys]].
5. **UI**, then delete the mock that this replaces.
6. **Verify.** The gate in `CLAUDE.md`, then try it against the real backend: data, pages, filters, empty, error.
[[END]]

## Permission

[[FILL: how an endpoint declares who may call it, and the default]]

- The API decides. The UI hides buttons only to keep the screen tidy.
- An endpoint opened to a lower role has a test that this role cannot write, and does not receive fields it must not see.

## Data on the wire

- **Codes, not labels**: `status: "shipped"`. The UI turns codes into words. [[FILL: exception for business error messages, if the API sends them]]
- **Money**: [[FILL: integer in the smallest unit, or decimal string; column type; where rounding happens]]. Never a float. The API calculates, the UI shows.
- **Times** are ISO. "Today" and "this month" use [[FILL: time zone]].
- A fixed set of values is one closed enum, shared by the table and the validation.
- Choose the returned columns by name. Never return a whole row.
- Lists search, filter, sort and page in the API and return the total. The sort ends with the `id`, so pages never repeat a row.

[[KEEP IF: the UI uses React Query]]
## React Query

Reference: [[FILL: the screen that shows it best]].

- **Keys** of one screen live in one place, in layers: `ordersKeys.all`, then `ordersKeys.list(filters)`. A list's key holds search, filters, sort and page.
- **Reads** are declared with `queryOptions` in `queries.ts`. No hook goes in that file, so the server can import it too.
- **Filters or pages in the key**: `placeholderData: keepPreviousData`, so the old table stays while the next one loads.
- **Writes** use `useMutation` in the screen's hook, then `invalidateQueries` for everything the action changed, on other screens too.
- What must run even if the component is gone goes in `useMutation({ onSuccess })`. Callbacks passed to `mutate()` are skipped after unmount.
- `networkMode: "always"`: by default React Query waits silently while offline, and the user sees no error.
- The `QueryClientProvider` sits inside the signed-in part of the app, so signing out drops the cached data.
[[KEEP IF: the session is an httpOnly cookie on the web server]]
- The browser calls the API through [[FILL: the proxy route]], which adds the token. The proxy refuses every endpoint that returns a token, and refuses writes that come from another site.
[[END]]
[[KEEP IF: Next.js App Router]]
- `page.tsx` fetches the first data on the server and passes it on in `HydrationBoundary`.
[[END]]
[[END]]

## Writes

- Everything one action changes goes in one transaction. Checks that can race, such as stock or balance, run inside it with the row locked.
- A create can arrive twice: double click, network retry. The form makes one key per submission, the server stores it as unique and returns the first result for the second call.
- The button is disabled while sending. That is for the user; the key is what protects the data.
[[FILL: which records can never be edited or deleted, with the ADR]]

## Errors

[[FILL: table of status code, when it happens, what the UI does with it]]

## Stop when you notice yourself

- writing UI before the endpoint is proven
- adding up money, filtering or paging in the UI
- changing the expected number in a test to match the code
- adding a field "for later"
- guessing a response shape
