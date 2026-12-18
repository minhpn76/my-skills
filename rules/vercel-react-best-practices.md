# Skill: vercel-react-best-practices

## When invoked
When the user runs `/vercel-react-best-practices` or asks you to audit/review React code for performance and production readiness, execute the following steps against the current file or directory in scope:

## What to do

### Step 1 — Scan for rendering issues
Check every component for:
- Derived arrays/objects computed inline in JSX or directly in the component body without `useMemo`
- Callbacks passed as props to child components without `useCallback` (when child uses `React.memo`)
- `.map()` calls missing a `key` prop, using index as key, or using a keyless `<>` fragment as the outer wrapper
- Functions called *inside* a deps array (e.g. `[transform(data)]`) — move call into memo body, use `[data]` as dep

### Step 2 — Scan for data fetching issues
Check all hooks for:
- Query keys using inline objects `{}` — replace with flat arrays
- `isLoading` vs `isFetching` conflation — overlays should use `isLoading` only
- 3+ hooks with identical shape that should be a factory

### Step 3 — Scan for component design issues
Check for:
- Components that fetch data AND manage filter state AND render complex UI — flag for split
- Shared components extracted for only 1–2 callers — flag as premature
- Props drilled more than 2 levels through intermediaries that don't use them

### Step 4 — Scan for TypeScript issues
Check for:
- Exported functions with `any` in their signature — replace with generics
- Ternaries returning `TypeA[] | TypeB[]` passed to generic hooks — cast the whole expression
- `as` casts applied to individual branches of a ternary instead of the whole expression

### Step 5 — Scan for build issues
Check for:
- Unused imports or exports created by recent changes
- Hardcoded URLs, API keys, or environment-specific values
- Default imports of large libraries where named imports exist

### Step 6 — Run the checklist
Before reporting done, verify:
- [ ] No derived value computed inline — moved to `useMemo`
- [ ] All `.map()` calls have stable, meaningful `key` props
- [ ] No function called inside a deps array
- [ ] `tsc --noEmit` passes with zero errors
- [ ] No `any` at exported function boundaries
- [ ] Removed imports/variables made unused by your changes

## Output format
Report findings grouped by step. For each finding:
- File path and line number
- What the issue is
- The fix (show before/after if non-trivial)

If no issues found in a step, say "✓ clean" for that step.
After all steps, apply all fixes unless the user asked for audit-only.
