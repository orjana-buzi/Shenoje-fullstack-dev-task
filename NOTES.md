# Notes

Video walkthrough (about 2 minutes, no sound): https://www.loom.com/share/58e4f9ec9eec4730bd30bc0d6038d5c4

Everything required is done, and so are the three optional items: restoring or deleting several notes together in Koshi, the warning for unsaved changes, and the frontend tests.

## How to run

Same steps as in the README, with two things to know:

- The "API and database OK" text was part of the placeholder screen, so you won't see it anymore. If *Shënimet e mia* shows the notes, you're ready.
- Vite 7 needs Node 20.19+ or 22.12+.

Tests:

```bash
npm test --prefix backend     # needs Postgres running; creates its own users and notes
npm test --prefix frontend    # needs no API or database
```

## Libraries I added

All of them are in the frontend. The backend uses only what came with the starter.

| Library | Why |
|---|---|
| `react-router` | Each view has its own URL, so refresh and back work |
| `@tanstack/react-query` | Loading and error states, and reloading the lists after a change |
| `react-markdown` | Safe Markdown: HTML in a note shows as plain text, and links lose unsafe URLs like `javascript:` |
| `remark-gfm` | Tables and task lists, which some of the test notes have |
| `@tailwindcss/typography` | Styling for the rendered Markdown |
| `vitest`, `jsdom`, Testing Library | Frontend tests (dev only) |

## Assumptions

- Shared notes are sorted like your own notes, newest meeting first.
- In the trash endpoints, `:id` is the id of the note.
- Each request is checked in this order: the user (401), the input (400), then the note (404 or 403).
- A note can have an empty body, but not an empty title.
- The cards in the mockup show a preview, so the lists send a short plain-text excerpt taken from the first 300 characters. Most test notes are shorter than that, so it can look like the whole body is sent.
- Switching user keeps you on the same URL. If the new user can't see the open note, they get the "not found" message.

## Decisions

- The mockup doesn't show navigation on phones. I put the three views in tabs at the bottom and the user picker in the top bar. On desktop both are in the sidebar.
- Not everyone knows Markdown, so there are four formatting buttons above the text.
- If you have unsaved changes, the app asks before you follow a link, go back, switch user, reload with the keyboard or move the note to the trash. Browsers don't allow a custom dialog for the toolbar refresh or for closing the tab. In those cases the text is kept as a draft in `localStorage` and offered when you open the note again. The browser's own warning would work there, but I left it out because nothing is lost.
- Restoring or deleting several notes sends one request per note to the existing endpoints. If some fail, they stay in the trash and a message says how many.
- The mockup shows the title error under the body. I put each error under its own field, as the README asks.

## Problems in the starter

Before building on the starter, Claude Code and I tested its API with wrong and extreme input. The first two problems came from that, the third from going through the database code.

- A very large `X-User-Id` returned a 500 with the Postgres message, and `1e0` was accepted as user 1. Both now return 401.
- The 100 KB request limit rejected some valid notes, such as 50,000 `€` characters. It's now 1 MB.
- Losing an idle database connection could crash the API. Now the error is logged and the API keeps running.

## Trade-offs

- If the same note is open in two tabs or on two devices, the last save wins. Tabs also share one draft, so saving in one removes the draft of the other.
- The lists load all notes at once and search runs in the browser. That's fine for this data, but not for thousands of notes.
- I didn't add indexes. With 44 notes they make no difference.
- The formatting buttons use `execCommand`, which is deprecated. The newer `setRangeText` breaks undo, so I only use it as a fallback.
- I checked the app in Chromium only. I haven't tried Safari, Firefox or a real phone.

## With more time

- Save automatically when a lost connection comes back. Today the text stays on the page and is kept as a draft, but you have to press *Ruaj* again.
- Before that, check that the note wasn't changed somewhere else, so that an automatic save can't overwrite newer text.
- Prepare for a lot more data. Claude Code and I tried the queries with 200,000 notes: they stay under 50 ms, but a user with about 5,000 notes gets a 2 MB list. I would add pagination first, then search in the database, a separate request for the counts, and indexes.
- Load the Markdown renderer only on the note page, to make the first load smaller.

## How I used AI

I built this with Claude Code, step by step, with small commits along the way. Claude Code wrote most of the code and the tests. I decided what to build and what to leave out, tried the steps in the browser, and sent back what wasn't good enough.

These were my calls:

- Do everything required plus the three optional items, and nothing the README rules out.
- Use tabs on phones instead of the menu we had first, and make the trash rows follow the mockup.
- Make formatting easier for people who don't know Markdown. I chose the four buttons from a few options.
- Show our own dialog for unsaved changes instead of the browser's warning, wherever the browser allows it.
- If a note is opened again while it's still saving, wait for the save to finish, so nobody edits an old copy.
- Leave automatic saving out for now and write it down as a next step.

After each step, Claude Code also reviewed the changes. The last review found that moving a note to the trash dropped unsaved text without asking. That's fixed, and there's a test for it.

## Time spent

About 4 hours.
