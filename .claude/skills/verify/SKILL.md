---
name: verify
description: Open the built site on phone and desktop, compare it with the approved "Pastel idol stage" design (#44), and check that the calendar leaks nothing private. Use after changing anything a visitor sees, or anything that touches calendar data.
---

From the repository root, on a fresh clone:

```sh
bun install --frozen-lockfile
bunx playwright install chromium   # add --with-deps on a bare Linux machine
bun run build
node scripts/site.ts --shots       # needs a logged-in `gh`, to fetch the approved pictures
```

It serves the built Worker with a fake Fastmail account, so no secrets are needed. It fails if private calendar text gets out.

Then look at the pictures in `.site/` (gitignored):

- `compare-home-*.png` and `compare-about-*.png`: approved on the left, now on the right, for phone and desktop in light and dark.
- `calendar-*.png`: there is no approved picture, because the page came after #44. It should look like it belongs with the others.

These differences are expected: the Calendar link on Home (added in #47), the placeholder track in the now-playing card, Thomas's current status and location, the flag emoji, and the theme icon.

The pictures show the pages at rest. If you changed something interactive (toggles, the calendar's day drawer, month and time zone controls), also use it in a browser: `bun run dev`.

If you write your own Playwright script, most of its time is usually waiting:

- Open pages with `waitUntil: "load"`, then wait for the element you need: `await page.locator("main > section:last-child a").nth(10).waitFor()`. Don't use `networkidle` with live data, because one slow API call holds it until it times out.
- Use a fixed `waitForTimeout` only to show that something does *not* appear or change, and wait once for all pages rather than once per page.
- Load pages that don't depend on each other together, up to about six at a time in one browser, each in its own context (`Promise.all`). Keep them one at a time when you measure speed or throttle the CPU, because they slow each other down.
- Try one or two loads before a long series, and give every wait a timeout.

Report what you compared and anything that differs. Attach the pictures to the PR as an artifact, not as files in the repository.
