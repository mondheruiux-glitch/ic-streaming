# Making Islam Channel easier to browse, pray and give

Islam Channel Streaming is the web home of a UK Muslim broadcaster: live TV, programmes, articles and prayer times. The old interface kept key actions out of sight: sign-in sat in a side menu, and the Prayer page opened on a location panel with no times. I redesigned it around one rule: what a viewer came for should be visible before they have to hunt for it. The result is a working prototype. It has not launched.

**[Live prototype](https://ic-streaming.wasmer.app/) · [Old site](https://streaming.islamchannel.tv/)**

| | |
|---|---|
| **My role** | Product designer: research, UI/UX and front-end build |
| **Team** | Solo |
| **Timeline** | 4 to 22 Dec 2026 |
| **Status** | Prototype. Catalogue, schedule and payments are not connected |
| **How it was made** | Figma + Claude Code |

![New: The new Explore page: a featured programme, subjects and filters in one view.](../public/case-study/assets/hero.webp)

*New. The new Explore page: a featured programme, subjects and filters in one view.*

## Key actions were a step out of sight

**The brief:** redesign the interface of streaming.islamchannel.tv so it is easier to use, keeping what the channel offers.

I walked the live site signed out, on desktop and phone. The old site currently runs on placeholder content, so this compares **the interface only**, not the programmes or categories in it.

- Sign-in sat inside a side menu, behind an icon.
- Browsing relied on **one row of identical text chips**.
- The Prayer page was a small panel on an empty screen, with **no times** until a location or city was given.
- Creating an account meant **five fields, password rules and a terms box** on one long form.
- Donate opened a separate site in a new tab.

So the job changed from *make it look better* to **put what people came for in plain view**.

![Old: The old Home page. The live player leads, and sign-in is inside the menu at top right.](../public/case-study/assets/old-home.webp)

*Old. The old Home page. The live player leads, and sign-in is inside the menu at top right.*

## How I worked

**Look around.** I studied Plex, Netflix, Apple Weather and The Athletic for browsing, sign-in, weather-style timing and editorial layout.

**Walk the flows.** I went through watching, browsing, prayer times, sign-up and giving as a first-time visitor.

**Design and build.** I designed in Figma and built with Claude Code, so menus, schedules and donation steps could be tried, not only drawn.

**Verify.** I checked both sites with the same script: controls, alt text, sideways scroll and what appears on arrival.

## What I had to keep

- The Islam Channel logo and its gold.
- The live broadcast as the first thing on Home.
- The same five destinations: Home, Live TV, Explore, Articles and Prayer.
- The channel's programme artwork.

## Put browsing and accounts in the header

**Tension.** A quiet header leaves room for the video. A header that hides things makes people guess where they are.

**Before.** Five links, then search, cast and menu icons. Explore was a single link.

**After.** Explore opens a menu where each subject has one line saying what is inside. My List, Sign in and Donate are named on the bar.

**Trade-off.** The header is busier, and the menu needs a short description written for every subject.

![New: The Explore menu: two columns, one plain line per subject.](../public/case-study/assets/new-menu.webp)

*New. The Explore menu: two columns, one plain line per subject.*

## Show prayer times before asking anything

**Tension.** Times are only right for the viewer's location. But someone opening a prayer page wants a time now, not a permission question.

**Before.** A location panel sat alone on the page. No times were visible.

**After.** London times show at once, with the next prayer and a countdown. The location is named at the top and can be changed.

**Trade-off.** A viewer outside London sees the wrong times until they change it. This is the first default to test.

![Old: No location, no times.](../public/case-study/assets/old-prayer.webp)

*Old. No location, no times.*

![New: The next prayer is the headline, with Qibla direction below.](../public/case-study/assets/new-prayer.webp)

*New. The next prayer is the headline, with Qibla direction below.*

## Ask for less to create an account

**Tension.** More fields and visible password rules prevent mistakes. They also make joining look like work.

**Before.** First name, last name, email, password, password again, a rules box and a terms checkbox.

**After.** Full name, email and one password with a show button, or Google, in one short card.

**Trade-off.** Without a second password field, a typo is easier to miss. The terms agreement also dropped out and must return.

![Old: The form runs past the bottom of a 900px-high screen.](../public/case-study/assets/old-register.webp)

*Old. The form runs past the bottom of a 900px-high screen.*

![New: The whole form fits on screen.](../public/case-study/assets/new-signup.webp)

*New. The whole form fits on screen.*

## Keep giving inside the site

**Before.** Donate opened a separate site in a new tab. **After.** Monthly or single, amount and focus are chosen in place, then reviewed, with the yearly total of a monthly gift stated.

**Trade-off.** The new flow only records a pledge. No money moves until a payment provider is connected.

![New: £10 a month, shown as £120 a year before going further.](../public/case-study/assets/new-donate.webp)

*New. £10 a month, shown as £120 a year before going further.*

![New: The second step: where the gift goes.](../public/case-study/assets/new-donate-2.webp)

*New. The second step: where the gift goes.*

## I dropped the TV guide over the video

My first schedule was a television guide laid over the live player: four channels in a grid, based on a guide pattern I had saved. It looked like broadcasting.

On a phone it fell apart. The grid **covered the programme it described**, titles shrank to "Th…" and "Du…", and it needed scrolling in two directions.

I replaced it with a Live TV page: the player first, then what is on now and next, then one list for the day with catch-up and reminders.

![Earlier: Titles cut to two letters, two scrollbars.](../public/case-study/assets/early-guide-phone.webp)

*Earlier. Titles cut to two letters, two scrollbars.*

![New: One column, full titles.](../public/case-study/assets/m-schedule.webp)

*New. One column, full titles.*

**Trade-off.** Viewers can no longer scan several channels at once, or read the schedule while watching full screen.

## One set of parts

A charcoal plum surface replaces near-black, so artwork carries the colour. Spacing, radius and motion are defined as shared values, and Geist is used for the interface. Gold stays on the logo and in small accents; white marks the main action, so the artwork and the button do not compete. The donation flow adds a serif, Cormorant Garamond, to set giving apart from browsing.

## On a phone

The old site had a bottom tab bar, which kept the five destinations within thumb reach. The new one moves them into a menu and gives the space to content. That is a real cost, and one I would test.

![Old: Home, with a bottom tab bar.](../public/case-study/assets/old-m-home.webp)

*Old. Home, with a bottom tab bar.*

![New: Explore.](../public/case-study/assets/m-explore.webp)

*New. Explore.*

![New: Prayer.](../public/case-study/assets/m-prayer.webp)

*New. Prayer.*

## More of the work

![New: My List. Saved programmes, saved articles and where you stopped. The progress shown is sample data.](../public/case-study/assets/mylist.webp)

*New. My List. Saved programmes, saved articles and where you stopped. The progress shown is sample data.*

- **Search:** recent searches, trending titles, subjects and voice input.
- **Articles:** a lead story, top picks and topic tabs.
- **Qibla and adhkar:** a compass and daily remembrances beside prayer times.

## Results

Counted on the old site and the new prototype on 22 December 2026. No users have tested it, so these describe the interface, not behaviour.

| Measure | Old | New |
|---|---|---|
| Prayer and sunrise times shown before any question | 0 | 6 |
| Fields to create an account | 5 | 3 |
| Unnamed icon buttons on the Home page | 3 | 0 |

| Where | Old | New |
|---|---|---|
| Explore in the header | A link | A menu with described subjects |
| Sign in | Inside the side menu | Named button in the header |
| Prayer on arrival | Location panel | London times, changeable |
| Donate | Separate site, new tab | Same site, pledge only |
| Page language set for screen readers | No | English |

## Next steps

**Test.** Five people, three tasks: find a programme about Hajj, say what is on at 3pm, and find today's Maghrib time where they live.

**Restore.** The Urdu channel switch and Podcasts from the old site are missing. Urdu viewers would lose their broadcast, so it comes first.

**Fix before launch.** Add terms agreement to sign-up, make Gift Aid an unticked choice with a proper declaration, and replace placeholder viewer counts and comments.

**Measure.** After launch, track time to first play, use of the Explore menu, reminders set and completed gifts.

## What I learned

Showing something is often a bigger improvement than restyling it. Prayer times and sign-in mattered more once they were in view.

A reference can bring its assumptions with it. I borrowed a multi-channel guide before asking how it would fit a phone.

---

Screens of streaming.islamchannel.tv were captured on 22 December 2026. Islam Channel names, logos and programme artwork belong to their owners.
