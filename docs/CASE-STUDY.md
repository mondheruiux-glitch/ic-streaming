# Making Islam Channel easy to browse by faith, not film genre

Islam Channel Streaming is the web home of a UK Muslim broadcaster: live TV, programmes, articles and prayer times. When I browsed it, a series of sheikhs' advice on getting closer to Allah was filed under **Horror**. I redesigned the site around one rule: organise it around the viewer's faith and day, not a generic video catalogue. The result is a working prototype. It has not launched.

**[Live prototype](https://ic-streaming.wasmer.app/) · [Old site](https://streaming.islamchannel.tv/)**

| | |
|---|---|
| **My role** | Product designer: research, UI/UX and front-end build |
| **Team** | Solo |
| **Timeline** | 4 to 22 Dec 2026 |
| **Status** | Prototype. Catalogue, schedule and payments are not connected |
| **How it was made** | Code-first in Google AI Studio, with AI assistance |

![New: The new Explore page leads with a programme, then the channel's own subjects.](../public/case-study/assets/hero.webp)

*New. The new Explore page leads with a programme, then the channel's own subjects.*

## A religious broadcaster, sorted like a video app

**The brief:** redesign streaming.islamchannel.tv so it is easier to use, keeping what the channel offers.

I walked the live site signed out, on desktop and phone. The problem was bigger than how it looked.

- The Explore filter bar opened with 23 general video categories, including **Videogames, Auto and Webcam**.
- It then settled on four rows: Action, Adventure, Drama and Horror. **Steps To Allah appeared under Horror.**
- The Prayer page showed **no times** until the visitor shared a location or picked a city.
- Inside a programme, one episode was still titled **"Test"**.

So the job changed from *make it look better* to **make the channel's own subjects the way in**.

![Old: The filter bar while the page loads. None of these words describe what an Islamic channel makes.](../public/case-study/assets/old-explore.webp)

*Old. The filter bar while the page loads. None of these words describe what an Islamic channel makes.*

## How I worked

**Look around.** I studied Plex, Netflix, Apple Weather and The Athletic for browsing, sign-in, weather-style timing and editorial layout.

**Walk the flows.** I went through watching, finding a programme, prayer times, sign-up and giving as a first-time visitor.

**Build to decide.** I built in working code, so menus, schedules and donation steps could be tried, not only drawn.

**Verify.** I checked both sites with the same script: controls, alt text, sideways scroll and what appears on arrival.

## What I had to keep

- The Islam Channel logo and its gold.
- The live broadcast as the first thing on Home.
- The same five destinations: Home, Live TV, Explore, Articles and Prayer.
- The channel's programme artwork.

## Sort by what a programme is about

**Tension.** Film genres are familiar from every streaming app. They say nothing about a tafsir, a Hajj guide or a halal money show.

**Before.** Action, Adventure, Drama, Horror. A viewer had to guess which genre the channel had used.

**After.** Eleven subjects, from Quran & Reflections to Kids & Family. On desktop each has one line saying what is inside.

**Trade-off.** Eleven is a long list, and someone has to tag every new programme. Some fit two subjects.

![New: The Explore menu: two columns, one plain line per subject. The prototype has 5 to 8 programmes in each.](../public/case-study/assets/new-menu.webp)

*New. The Explore menu: two columns, one plain line per subject. The prototype has 5 to 8 programmes in each.*

## Show prayer times before asking anything

**Tension.** Times are only right for the viewer's location. But someone opening a prayer page wants a time now, not a permission question.

**Before.** A location panel filled the page. No times were visible.

**After.** London times show at once, with the next prayer and a countdown. The location is named at the top and can be changed.

**Trade-off.** A viewer outside London sees the wrong times until they change it. This is the first default to test.

![Old: No location, no times.](../public/case-study/assets/old-prayer.webp)

*Old. No location, no times.*

![New: The next prayer is the headline, with Qibla direction below.](../public/case-study/assets/new-prayer.webp)

*New. The next prayer is the headline, with Qibla direction below.*

## Keep giving inside the site

**Tension.** A separate donation site is proven and already takes money. Leaving the channel to give breaks the moment that made someone want to.

**Before.** Donate opened a different site in a new tab.

**After.** Monthly or single, the amount and the focus are chosen in place, then reviewed. The yearly total of a monthly gift is stated.

**Trade-off.** The new flow only records a pledge. No money moves until a payment provider is connected.

![New: £10 a month, shown as £120 a year before going further.](../public/case-study/assets/new-donate.webp)

*New. £10 a month, shown as £120 a year before going further.*

![New: Where the gift goes, in the channel's own subjects.](../public/case-study/assets/new-donate-2.webp)

*New. Where the gift goes, in the channel's own subjects.*

## I dropped the TV guide over the video

My first schedule was a television guide laid over the live player: four channels in a grid, based on a guide pattern I had saved. It looked like broadcasting.

On a phone it fell apart. The grid **covered the programme it described**, titles shrank to "Th…" and "Du…", and it needed scrolling in two directions. The four channels were also my placeholders, not the broadcaster's line-up.

I replaced it with a Live TV page: the player first, then what is on now and next, then one list for the day with catch-up and reminders.

![Earlier: Titles cut to two letters, two scrollbars.](../public/case-study/assets/early-guide-phone.webp)

*Earlier. Titles cut to two letters, two scrollbars.*

![New: One channel, one column, full titles.](../public/case-study/assets/m-schedule.webp)

*New. One channel, one column, full titles.*

**Trade-off.** Viewers can no longer scan several channels at once, or read the schedule while watching full screen.

## One set of parts

A charcoal plum surface replaces near-black, so artwork carries the colour. Spacing, radius and motion are defined as shared values, and Geist is used for the interface. Gold stays on the logo and in small accents; white marks the main action, so the artwork and the button do not compete. The donation flow adds a serif, Cormorant Garamond, to set giving apart from browsing.

## On a phone

Subjects become a swipeable row, and the next prayer fills the first screen.

![New: Explore](../public/case-study/assets/m-explore.webp)

*New. Explore*

![New: Prayer](../public/case-study/assets/m-prayer.webp)

*New. Prayer*

![New: Schedule](../public/case-study/assets/m-schedule.webp)

*New. Schedule*

## More of the work

![New: My List. Saved programmes, saved articles and where you stopped. The progress shown is sample data.](../public/case-study/assets/mylist.webp)

*New. My List. Saved programmes, saved articles and where you stopped. The progress shown is sample data.*

![New: Sign-up. Full name, email and password, or Google.](../public/case-study/assets/new-signup.webp)

*New. Sign-up. Full name, email and password, or Google.*

- **Search:** recent searches, trending titles, subjects and voice input.
- **Articles:** a lead story, top picks and topic tabs.
- **Qibla and adhkar:** a compass and daily remembrances beside prayer times.

## Results

Counted on the old site and the new prototype on 22 December 2026. No users have tested it, so these describe the interface, not behaviour.

| Measure | Old | New |
|---|---|---|
| Categories offered for browsing | 23 | 11 |
| Prayer and sunrise times shown before any question | 0 | 6 |
| Fields to create an account | 5 | 3 |
| Unnamed icon buttons on the Home page | 3 | 0 |

| Where | Old | New |
|---|---|---|
| Explore | Film and video categories | Channel subjects |
| Prayer on arrival | Location panel | London times, changeable |
| Donate | Separate site, new tab | Same site, pledge only |
| Sign-up | First name, last name, email, password twice, terms | Full name, email, password |
| Page language set for screen readers | No | English |

The shorter sign-up also dropped the agreement to terms. That has to come back.

## Next steps

**Test.** Five people, three tasks: find a programme about Hajj, say what is on at 3pm, and find today's Maghrib time where they live.

**Restore.** The Urdu channel and Podcasts from the old site are missing. Urdu viewers would lose their broadcast, so it comes first.

**Fix before launch.** Add terms agreement to sign-up, make Gift Aid an unticked choice with a proper declaration, and replace placeholder viewer counts and comments.

**Measure.** After launch, track time to first play, use of each subject, reminders set and completed gifts.

## What I learned

A familiar pattern is only useful when the words inside it fit. Streaming rows worked; film genres did not.

A reference can bring its assumptions with it. I borrowed a multi-channel guide before asking how many channels I was designing for.

---

Screens of streaming.islamchannel.tv were captured on 22 December 2026. Islam Channel names, logos and programme artwork belong to their owners.
