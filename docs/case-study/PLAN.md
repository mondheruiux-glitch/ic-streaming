# Case study plan: Islam Channel Streaming

> Superseded in part: the old site runs on placeholder content, so the case study compares the interface only.

Plan for `docs/case-study/CASE-STUDY.md`, following the supplied template. Nothing here is final copy.

- **Old:** https://streaming.islamchannel.tv/
- **New:** https://ic-streaming.wasmer.app/#home (its HTML matches a build of this repo)
- **Checked:** 22 December 2026, automated Chromium, 1440×900 and 390×844, signed out

## 1. The story

**Working title:** Making Islam Channel easy to browse, so that viewers find a programme by what it is about

**The moment that carries it:** the old Explore page lists *Steps To Allah*, a series of advice from sheikhs on becoming closer to Allah, under **Horror**.

**The one rule:** organise everything around the viewer's faith and day, not around a generic film catalogue.

**Job change:** from *"redesign the streaming site"* (confirm the real brief) to **"make the channel's own subjects the way in"**.

## 2. Evidence from the old site

| # | What the user sees | Use |
|---|---|---|
| 1 | Explore rows are Action, Adventure, Drama and Horror. *Steps To Allah* is in both Adventure and Horror; *Quran Factory* is in Action | Lead problem |
| 2 | *Steps To Allah* has an episode called "Test" and reviews such as "3 stars review" from "Deleted User" | Supporting problem |
| 3 | Prayer opens on "Location Required", with no times until a city or location is given | Supporting problem |
| 4 | Donate opens a separate site (`support.islamchannel.tv`) in a new tab | Donation decision |
| 5 | Sign-up asks for 5 fields, plus agreement to terms | Results table |

**Do not use:**
- Empty schedule, "Failed to load" messages or black video. My test network or load time caused them; the schedule does load.
- The 404 at `/donate`. I guessed that address; the site does not link to it.
- "3 titles before, 67 after". The old site reads a live catalogue and the new one has a built-in list, so this is not a design result.

**Check by hand first:** choosing London on the old Prayer page never showed times in my automated browser, even with location allowed. Try it in a normal browser before saying anything about it.

## 3. Decisions to write up

| | Decision, as a conclusion | Tension | Before → After | Trade-off to admit |
|---|---|---|---|---|
| 1 | **Subjects replace film genres** | Familiar streaming patterns vs. what this channel makes | Action, Horror → 11 subjects such as Quran & Reflections, Hajj & Umrah, History & Seerah | 11 subjects plus filters is a long row, and someone must tag every programme |
| 2 | **Prayer times appear before any question** | Accuracy vs. an immediate answer | Location gate → London times at once, location changeable | Wrong for viewers outside London until they change it |
| 3 | **Giving stays inside the product** | Trust and focus vs. a proven payment site | New tab → steps for frequency, amount, focus and review | No payment is taken; it records a pledge only |
| 4 | **Changed my mind: the live schedule** | Full guide vs. a clear picture | See below | To be confirmed by you |

**Decision 4 needs your memory.** Screenshots in `public/assets/aistudio` (7 December) show a multi-channel grid laid over the live video. The current design has a separate Live TV page with now, next and a day schedule. That looks like a real change of mind, but only you can say why. If it is not, choose another.

## 4. Section by section

| Template section | Content | Source |
|---|---|---|
| Intro and facts table | Product, Horror moment, rule, status "working prototype" | You: role, team, dates |
| Problem | Evidence 1 to 3 | Section 2 |
| How I worked | Audited the old site; studied references; built in code; checked on phone and desktop | You: confirm each step happened |
| What I had to keep | Logo and gold, live broadcast, five main destinations, real programme artwork | You: confirm constraints |
| Decisions 1 to 4 | Section 3 | Both sites |
| One set of parts | Charcoal plum surface `#131015`, spacing and radius tokens, Geist, with Cormorant Garamond on Donate | `index.html`, `src/index.css` |
| More of the work | My List and Continue Watching, search, articles, Qibla and adhkar, phone layouts | Repo |
| Results | Section 5 | Measured |
| Next steps | Test finding a programme; restore Urdu; connect payments and catalogue | Section 6 |
| What I learned | Two lessons in your own words | You |

Target 1,200 to 1,500 words.

## 5. Results table

No user testing or analytics were found, so the case study will claim none.

| Measure | Before | After | State |
|---|---|---|---|
| Browse categories | 4 film genres | 11 channel subjects | Counted |
| Prayer times visible on arrival | No | Yes, London by default | Seen |
| Sign-up fields | 5 | 3 | Counted |
| Donation | Separate site, new tab | Same site, pledge only | Seen |
| Clicks from Home to a chosen subject | | | To measure |
| Text contrast on key screens | | | To measure |
| Images without alt text, buttons without a name | | | To measure on matching pages |

The sign-up row needs a note: the new form shows no terms agreement, which the old one has.

## 6. What the case study must say openly

- **Prototype:** programmes, articles and schedule are built into the page, not connected to the channel's systems.
- **Simulated:** "950 watching", the starting Continue Watching items, and article comments from named "subscribers" are placeholders. Crop them out or label them.
- **Donations:** no money moves, although the flow ends in a "receipt".
- **Lost from the old site:** the Urdu channel switch, Podcasts and Facebook sign-in. Urdu matters most and belongs in Next steps.
- **How it was made:** the repo shows Google AI Studio traces, shadcn and 21st-style blocks, and generated-looking images. Confirm the wording and credit them.
- **References:** the project holds screenshots of Plex, Netflix, Apple Weather and The Athletic. Name them as inspiration; do not reproduce them.

## 7. Images

Saved to `docs/case-study/images/` as WebP, with alt text and a caption for each.

| File | Shows |
|---|---|
| `hero.webp` | New Explore, desktop |
| `problem.webp` | Old Explore with *Steps To Allah* under Horror |
| `d1-before.webp`, `d1-after.webp` | Genre rows → subject menu |
| `d2-before.webp`, `d2-after.webp` | Location gate → prayer times |
| `d3-before.webp`, `d3-after.webp` | Old Donate button → amount step |
| `d4-before.webp`, `d4-after.webp` | Schedule over video → Live TV page |
| `mobile.webp` | Three phone screens |

Live video cannot play in my environment, so any shot with the broadcast playing must come from you.

## 8. Order of work

1. You answer the questions below and check the old Prayer page.
2. Capture and crop the images.
3. Fill the three "to measure" rows, same method on both sites.
4. Write the draft in the template's order.
5. Run the template's publishing checklist and read it at phone width.

## 9. Questions for you

1. What was your role, who else was involved, and was this commissioned by Islam Channel or a self-started concept?
2. What were the dates? File names suggest at least 4 to 9 December 2026.
3. What was the brief, in one sentence?
4. Why did the schedule move off the live video?
5. May you publish the logo, programme artwork and article photos?
