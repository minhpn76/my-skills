# The design is the source of truth

The design in [[FILL: path or link]] decides the looks, the visible text, the flow and the calculations. Code follows the design, never the other way round.

## Where to read it

[[FILL: which file or frame holds the screens, which holds the shared parts, where the logic is, and how to open it running]]

## Always

1. Before writing or changing a screen or an endpoint, read the matching part of the design: the screen and its logic.
2. Keep text, colors, sizes, spacing, order, columns, filters, error messages and disabled states as designed.
3. The API returns the same numbers as the design for the same input.
4. When a screen is finished, compare it with the design at [[FILL: desktop width]] and [[FILL: phone width]].
5. To differ from the design, or when the design misses a case, stop and ask. Once agreed, change the design first, then the code.
[[KEEP IF: the design exists in two places]]
6. Change both copies of the design together: [[FILL: the two places]].
[[END]]

## What the design only imitates

- Sample data: names, amounts, accounts, and any button that fills in samples.
- Security: real sign-in and permission checks happen in the API.
- Search, filters and pages done in the browser: the real ones run in the API.
[[FILL: other parts the design fakes, and what replaces them]]

`docs/adr/` outranks the design when they disagree.
