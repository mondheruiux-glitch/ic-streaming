# Making Islam Channel easier to browse, pray and give

A redesign of a Muslim broadcaster’s streaming site, so what a viewer came for is visible before they have to hunt for it.

[View the live prototype →](https://ic-streaming.wasmer.app/)

![The new Explore page on a phone](../public/case-study/assets/m-explore.webp)

![The new Prayer page on a phone](../public/case-study/assets/m-prayer.webp)

| Project         | Details                                                               |
|-----------------|-----------------------------------------------------------------------|
| My role         | Product designer: research, UI/UX and front-end build                 |
| Team            | Solo                                                                  |
| Timeline        | 4 to 23 Dec 2026                                                      |
| Status          | Working prototype. Catalogue, schedule and payments are not connected |
| How it was made | Figma + Claude Code                                                   |

## Project overview

Islam Channel is a UK Muslim broadcaster. Its streaming site brings live TV, programmes, articles, prayer times and donations together in one place.

**The brief:** make the interface easier and better to use, without changing what the channel offers.

### What I did

Site audit, Pattern review, User flows, UI design, Design tokens, Front-end build, Accessibility checks

## The problem

Key actions were a step out of sight. The old site runs on placeholder content, so I compared the interface only, not its programmes or categories.

### Sign-in was hidden

It sat at the top of a side menu, behind an unlabelled icon.

### Prayer times were blocked

The page asked for a location first and showed no times.

### Joining was long

Five fields, a list of password rules and a terms box on one form.

### Giving left the site

Donate opened a separate website in a new tab.

![Old design. “Guest Visitor, Tap to Login” is at the top of the side menu.](../public/case-study/assets/old-drawer.webp)

**Old** “Guest Visitor, Tap to Login” is at the top of the side menu.

So the job changed from “make it look better” to “put what people came for in plain view”.

## Goals

1.  **Show it before asking.** Prayer times appear without a question first.
2.  **Name the main actions.** Sign in and Donate are words, not icons, on desktop.
3.  **Describe the choices.** Every subject in the menu says what is inside.
4.  **Ask for less.** An account takes three fields.
5.  **Stay in one place.** Watching, reading, praying and giving share one interface.

**What had to stay:** the logo and its gold, live TV first on Home, the five main destinations and the channel’s programme artwork.

## Design process

I designed in Figma and built with Claude Code, so menus, schedules and donation steps could be tried, not only drawn.

### Audit

Walk every flow signed out, on desktop and phone.

### Define

Turn the findings into goals and one rule: show it first.

### Design

Set the shared parts, then each destination.

### Review

Use it as a first-time visitor, and remove what gets in the way.

### Verify

Run the same checks on the old site and the new one.

## Timeline

Under three weeks, from the first screens to the final checks.

**Home and browsing:** 4 Dec

**Explore and its menu:** 4–8 Dec

**Player and live schedule:** 6–7 Dec

**Prayer, Qibla and adhkar:** 7–8 Dec

**Donation flow:** 8 Dec

**Sign-in and sign-up:** 9 Dec

**Articles:** 10 Dec

**Checks and case study:** 22–23 Dec

## Desk research

Published studies helped me check the direction. They are other people’s research, so each one links to its source.

3.9m

people in England and Wales identified as Muslim in the 2021 Census, 6.5% of the population.

[Muslim Council of Britain, 2025](https://mcb.org.uk/wp-content/uploads/2025/03/Census-Report-Summary-2025-.pdf)

27

is their median age, against 40 for everyone. This audience grew up with streaming apps.

[ONS, Census 2021](https://www.ons.gov.uk/peoplepopulationandcommunity/culturalidentity/religion/articles/religionbyageandsexenglandandwales/census2021)

14 min

is the average time streaming viewers spend looking for something to watch, in a six-country survey that included the UK.

[Gracenote, 2025](https://gracenote.com/newsroom/new-gracenote-report-highlights-impact-of-ineffective-content-discovery-on-consumer-happiness-with-streaming/)

Almost half

of discoverability is lost when a site hides its main navigation.

[Nielsen Norman Group, 2016](https://www.nngroup.com/articles/hamburger-menus/)

### The finding that also tests my design

The hidden-navigation study supports naming actions in the desktop header. It also counts against my phone layout, which replaced the old bottom tab bar with a menu. I say more about that under Phone screens.

## Pattern review

I studied products that already solve one part of this well, and decided what to take and what to leave.

| Reference     | What it does well                              | What I took                                   | What I left out                       |
|---------------|------------------------------------------------|-----------------------------------------------|---------------------------------------|
| Plex          | Opens with a welcome line, then rows to browse | The welcome and rows on Home                  | Film genres as the way in             |
| Netflix       | A short sign-in card over a wall of posters    | The card and the poster wall                  | Brand red. The main button is white   |
| Apple Weather | The current state is huge, the hours sit below | Next prayer as the headline, times in a strip | Dense weather detail                  |
| The Athletic  | One lead story, then smaller picks             | Today’s Must-Read and Top picks               | A long row of section links           |
| TV guide grid | Many channels against a timeline               | My first schedule                             | All of it, after trying it on a phone |

## User personas

Two working personas, built from the audit and desk research. They are assumptions, not interviewed people, and testing will correct them.

### Maryam

Checks in during the day

### Context

Opens the site on her phone between other things, often for a prayer time.

### Needs

The next prayer at a glance, without setting anything up.

### Worries

Being asked for her location before she knows why.

### What the design does

Shows London times straight away, names the city and lets her change it.

### Yusuf

Watches with his family

### Context

Sits down in the evening to find something everyone can watch.

### Needs

To know what a section holds before opening it.

### Worries

Losing his place in a long series.

### What the design does

Describes each subject in the menu, and keeps progress and saved titles in My List.

## Empathy map

Maryam on the old Prayer page. These are my hypotheses from walking the flow.

### Asks

- When is Maghrib today?
- Why does it need my location?

### Thinks

- I only want one time.
- Other apps show me this at once.

### Does

- Looks for a city near her.
- Goes back to a prayer app she already has.

### Feels

- Hurried, because prayer has a window.
- Unsure about sharing where she is.

## User journey map

One evening visit to the old desktop site. The steps are real. The feelings are my reading of them, to be tested.

| Stage          | 1\. Arrive                       | 2\. Sign in                      | 3\. Check prayer                     | 4\. Give                          |
|----------------|----------------------------------|----------------------------------|--------------------------------------|-----------------------------------|
| Viewer does    | Opens Home                       | Looks for an account link        | Opens Prayer                         | Presses Donate                    |
| Old site shows | Live player and today’s schedule | A menu icon, then “Tap to Login” | A location panel, no times           | A different site in a new tab     |
| Likely feeling | Settled                          | Searching                        | Blocked                              | Unsure                            |
| New design     | Live player, then rows to browse | “Sign in” in the header          | Next prayer and all of today’s times | Amount and focus in the same site |

## Ideation

The ideas that changed most once I used them as a visitor would.

### Live schedule

**First:** A four-channel grid over the video.

**Problem:** On a phone, titles were cut to two letters.

**Kept:** One list for the day, below the player.

### Player controls

**First:** Large labelled buttons on the picture.

**Problem:** They covered the broadcast and its ticker.

**Kept:** Small icons at the edge of the frame.

### Explore opening

**First:** A text banner naming the page.

**Problem:** It gave nobody anything to watch.

**Kept:** A featured programme with a play button.

### Gift Aid

**First:** Ticked for every gift in pounds.

**Problem:** It is the donor’s statement to make.

**Kept:** Unticked until the donor chooses it.

## Information architecture

Everything on the site answers one of six intentions.

**Home**

- Live TV
- On now
- Up next
- Schedule
- Catch-up

&nbsp;

- Explore
- 11 subjects
- Filters
- Programme
- Player

&nbsp;

- Articles
- Must-Read
- Top picks
- Topics
- Article

&nbsp;

- Prayer
- Today’s times
- Reminders
- Qibla
- Adhkar

&nbsp;

- My List
- Continue
- Programmes
- Articles

&nbsp;

- Donate
- Amount
- Focus
- Review
- Receipt

## User flow

Finding something to watch, from Home to the player. No account is needed.

1.  **Home**
2.  **Open Explore:** 11 described subjects
3.  **Right subject?:** Switch, or search
4.  **Filter:** Type, length, order
5.  **Programme page:** Story and episodes
6.  **Watch now?:** Or save to My List
7.  **Player**

## Screen structure

The order of information on four key screens, simplified from the final design.

**Explore**  
Featured programme, subjects, grid

**Live TV**  
Player, now, next, today

**Prayer**  
City, next prayer, today’s strip

**Donate**  
Amount, total, one button

## 1. Put browsing and accounts in the header

### Tension

A quiet header leaves room for the video. A header that hides things makes people hunt.

### Before

Five links, then icons for search, casting and a side menu. Sign-in was inside that menu.

### After

Explore opens a menu where each subject has one line saying what is inside. **Sign in and Donate are named on the bar.**

### Trade-off

The header is busier, and someone has to write a line for every subject. My List is still only an icon.

![Old design. The header ends in three icons. The last one opens the side menu.](../public/case-study/assets/old-home.webp)

**Old** The header ends in three icons. The last one opens the side menu.

![New design. Two columns, one plain line per subject.](../public/case-study/assets/new-menu.webp)

**New** Two columns, one plain line per subject.

## 2. Show prayer times before asking anything

### Tension

Times are only right for the viewer’s city. But someone opening a prayer page wants a time, not a question.

### Before

A location panel sat alone on the page. **No times were visible.**

### After

London times show at once, with the next prayer and a countdown. The city is named at the top and can be changed.

### Trade-off

A viewer outside London sees the wrong times until they change it. This is the first default to test.

![Old design. With location off, the page shows no times.](../public/case-study/assets/old-prayer.webp)

**Old** With location off, the page shows no times.

![New design. The next prayer leads, with Qibla direction below.](../public/case-study/assets/new-prayer.webp)

**New** The next prayer leads, with Qibla direction below.

## 3. Ask for less to create an account

### Tension

More fields and visible rules prevent mistakes. They also make joining look like work.

### Before

First name, last name, email, password, password again, a rules box and a terms box.

### After

Full name, email and one password with a show button. Or Google.

### Trade-off

A typo in the password is easier to miss. The terms agreement also dropped out, and **it has to come back**.

![Old design. The form runs past the bottom of a 900 px screen.](../public/case-study/assets/old-register.webp)

**Old** The form runs past the bottom of a 900 px screen.

![New design. The whole form fits.](../public/case-study/assets/new-signup.webp)

**New** The whole form fits.

## 4. Keep giving inside the site

### Tension

A separate donation site already takes real money. Leaving the channel interrupts the moment that made someone want to give.

### Before

Donate opened another website in a new tab.

### After

Monthly or single, then amount, focus and review. A monthly gift also shows its yearly total.

### Trade-off

The new flow only records a pledge. No money moves until a payment provider is connected.

![New design. £10 a month, shown as £120 a year.](../public/case-study/assets/new-donate.webp)

**New** £10 a month, shown as £120 a year.

![New design. Where the gift goes. Gift Aid starts unticked.](../public/case-study/assets/new-donate-2.webp)

**New** Where the gift goes. Gift Aid starts unticked.

## 5. I dropped the TV guide over the video

My first schedule was a television guide laid over the live player: four channels in a grid. It looked like broadcasting.

On a phone it fell apart. The grid **covered the programme it described**, titles shrank to “Th…” and “Du…”, and it scrolled in two directions.

### Choice

The player comes first, then what is on now and next, then one list for the day with catch-up and reminders.

### Trade-off

Viewers can no longer scan several channels at once, or read the schedule in full screen.

![Earlier design. A channel grid over the live video on a phone, with cut-off titles and two scrollbars.](../public/case-study/assets/early-guide-phone.webp)

**Earlier** Cut titles, two scrollbars.

![New design. The broadcast schedule on a phone as one list with full titles.](../public/case-study/assets/m-schedule.webp)

**New** One column, full titles.

## Phone screens

The old site kept its five destinations in a bottom tab bar, within thumb reach. Mine moves them into a menu to give content the space. That is a real cost, and I would test it before launch.

![New design on a phone: Home](../public/case-study/assets/p-home.webp)

Home

![New design on a phone: Explore](../public/case-study/assets/m-explore.webp)

Explore

![New design on a phone: Programme](../public/case-study/assets/p-show.webp)

Programme

![New design on a phone: My List](../public/case-study/assets/p-mylist.webp)

My List

![New design on a phone: Prayer](../public/case-study/assets/m-prayer.webp)

Prayer

![New design on a phone: Qibla](../public/case-study/assets/p-qibla.webp)

Qibla

![New design on a phone: Donate](../public/case-study/assets/p-donate.webp)

Donate

![New design on a phone: Menu](../public/case-study/assets/p-menu.webp)

Menu

## More of the work

The same parts, used across the rest of the site.

![New design. Search.](../public/case-study/assets/d-search.webp)

### Search

Recent searches, trending titles, subjects and voice input on one screen.

![New design. Programme page.](../public/case-study/assets/d-show.webp)

### Programme page

Resume where you stopped, or pick an episode by season.

![New design. Articles.](../public/case-study/assets/d-articles.webp)

### Articles

One lead story, then top picks and topic tabs.

![New design. My List.](../public/case-study/assets/mylist.webp)

### My List

Saved programmes and articles, with progress. The progress shown is sample data.

## Style guide

Colour, spacing, corners and motion are shared values, so a button behaves the same on every page.

### Typography

Aa

**Geist**  
Interface, headings and text

Aa

**Cormorant Garamond**  
The donation flow, to set giving apart

| Style              | Size       |
|--------------------|------------|
| Donation heading   | 36–55 px   |
| Sign-up heading    | 30 px      |
| Body and buttons   | 14–15 px   |
| Labels and details | 12–13.5 px |

### Colour

**Charcoal plum**  
\#131015  
Page background **Card**  
\#1E1A22  
Raised surfaces **White**  
\#FFFFFF  
Main buttons and headings **Logo gold**  
\#FFC800  
The logo **Accent gold**  
\#DFB11B  
Selected states, small accents **Live red**  
\#F22949  
The live badge only

White on charcoal plum measures 18.9:1, and accent gold 9.4:1. White on live red measures 4.0:1, below the 4.5:1 that WCAG AA asks for small text, so the badge needs a darker red.

## Results

Counted on the old site and the new prototype on 22 December 2026. No viewer data exists yet, because the design has not launched.

0 → 6

prayer and sunrise times shown before any question

5 → 3

fields to create an account

3 → 0

icon buttons on Home with no name for screen readers

| Where                            | Old                      | New                                  |
|----------------------------------|--------------------------|--------------------------------------|
| Explore in the header            | ✕ A link                 | ✓ A menu that describes each subject |
| Sign in, desktop                 | ✕ Inside the side menu   | ✓ Named in the header                |
| Prayer on arrival                | ✕ Location panel         | ✓ London times, changeable           |
| Donate                           | ✕ Separate site, new tab | ✓ Same site, pledge only             |
| Page language for screen readers | ✕ Not set                | ✓ English                            |
| Main destinations on a phone     | ✓ Bottom tab bar         | ✕ Inside a menu                      |
| Urdu channel                     | ✓ Yes                    | ✕ Not yet                            |

## Next steps

### Usability testing

Five people, three tasks: find a programme about Hajj, say what is on at 3pm, and find Maghrib time where they live.

### Phone navigation

Compare the menu with a bottom tab bar, watching how often people change section.

### Restore

Bring back the Urdu channel and Podcasts. Urdu viewers would lose their broadcast, so it comes first.

### Before launch

Connect the catalogue, schedule and payments. Add terms to sign-up and [a proper Gift Aid declaration](https://www.gov.uk/claim-gift-aid/gift-aid-declarations). Replace sample viewer counts and comments.

## Key takeaways

### Show first, ask second

A sensible default with a clear way to change it does more than a well-designed question.

### A reference brings assumptions

I borrowed a multi-channel guide before asking how it would fit a phone.

### Say what got worse

Hiding the phone navigation gained space and lost reach. Writing that down makes it something to test.

## Thank you for reading

The prototype is live. Try finding something to watch, or today’s Maghrib time.

[View the live prototype →](https://ic-streaming.wasmer.app/)
