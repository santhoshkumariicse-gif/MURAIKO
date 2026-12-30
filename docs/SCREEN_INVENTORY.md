# Screen Inventory — MURAIKO (LifePilot 2027 Reference)

> Every screen is classified strictly as **Confirmed** (seen directly in the reference video), **Partially Visible** (cropped peek card on `Today`), or **Inferred / Unseen** (linked from visible nav/buttons, not opened in the video).

## Summary Table

| ID | Screen / Surface | Evidence Status | Entry Point | Video Timestamps |
|---|---|---|---|---|
| `SCR-01` | **Today Dashboard** | Confirmed | Default route / `Today` tab | `00:00–00:08.25`, `00:11–00:12` |
| `SCR-02` | **Insights** | Confirmed | `Insights` top nav tab | `00:08.5–00:10.5` |
| `SCR-03` | **Insights — Loading/Transition State** | Confirmed | Switching to `Insights` | `00:08.5` |
| `SCR-04` | **Today — All Caught Up Empty State** | Confirmed (card state) | Complete all open tasks in `Today's tasks` | `00:06.75–00:12` |
| `SCR-05` | **Undo Toast Overlay** | Confirmed (transient) | Water `+` / Move `+10 min` actions | `00:04–00:06.5`, `00:08.5` |
| `SCR-06` | **Plan completion · 7 days** card | Partially Visible | Scroll down on `Today` | `00:00–00:08`, `00:11–00:12` |
| `SCR-07` | **Journal** card / page | Partially Visible (card) / Unseen (page) | Scroll `Today` / `More` tab | `00:00–00:08`, `00:11–00:12` |
| `SCR-08` | **Monthly balance** (Finance) card / page | Partially Visible (card) / Unseen (page) | Scroll `Today` / `More` tab | `00:00–00:08`, `00:11–00:12` |
| `SCR-09` | **Calendar** | Unseen (nav tab exists) | `Calendar` top nav tab / `Open day` | Not shown |
| `SCR-10` | **Tasks** | Unseen (nav tab exists) | `Tasks` top nav tab / `Review overdue` | Not shown |
| `SCR-11` | **More** (Hub: Journal, Finance, Goals, Habits, Settings) | Unseen (nav tab exists) | `More` top nav tab | Not shown |
| `SCR-12` | **Quick Add Modal** | Unseen (CTA exists) | `+ Quick add` top-right button | Not shown |
| `SCR-13` | **Plan My Day Flow** | Unseen (CTA exists) | `Plan my day` hero button | Not shown |
| `SCR-14` | **Quick Capture Modal** | Unseen (CTA exists) | `Quick capture` hero button | Not shown |
| `SCR-15` | **Daily Review Modal/View** | Unseen (CTA exists) | `Daily review` hero button | Not shown |
| `SCR-16` | **Weekly Brief Drawer/Modal** | Unseen (CTA exists) | `Weekly brief` Insights button / banner `>` | Not shown |
| `SCR-17` | **Global Search Palette** | Unseen (icon exists) | Top bar magnifying glass | Not shown |
| `SCR-18` | **Settings & Data Management** | Unseen (utility/More implied) | Top bar utility icon / `More` / `AM` menu | Not shown |
| `SCR-19` | **Demo vs. Personal Plan Switcher** | Unseen (pill exists) | `• Demo · Open my plan` top-bar pill | Not shown |

---

## Detailed Wireframes of Confirmed Screens

### `SCR-01` — Today Dashboard (Confirmed)

```text
+---------------------------------------------------------------------------------------------------+
| [Pilot Logo] LifePilot [2027] |  (Today)  Calendar  Tasks  Insights  More | •Demo·Open | 🔍 ☀ ⚙ [+Quick add] [AM] |
+---------------------------------------------------------------------------------------------------+
|                                                                        | Schedule            <  > |
| +--------------------------------------------------------------------+ | Wed, January 6           |
| | Wednesday, January 6, 2027                     [airplane]  ( 56% ) | | Su  Mo  Tu [We] Th Fr Sa |
| | Good morning, Alex.                             sunset    Day plan | |  3   4   5 [ 6]  7  8  9 |
| | • In 1h · Design review 10:00 AM                  art     5/9 done | |--------------------------|
| | [Plan my day]  [Quick capture]  [Daily review]                     | | 7:00 AM  | Morning run   |
| +--------------------------------------------------------------------+ |          | 30m · Health  |
|                                                                        | 10:00 AM | Design [NEXT] |
| +--------------------------------------------------------------------+ |          | 1h · Work     |
| | (68) Life Score >   Plan done   Water       Movement     Sleep     | | 12:30 PM | Lunch w/Jamie |
| |      Today/100      56%         5 glasses   20 min       7.5 h     | |          | 45m · Social  |
| +--------------------------------------------------------------------+ | 6:00 PM  | Spanish       |
|                                                                        |          | 45m · Learning|
| +-------------------------------+  +-------------------------------+ |--------------------------|
| | Today's tasks         +  •••  |  | Daily habits          +  •••  | | • Free time: 8:00–10:00  |
| | [Open 3] [Done 2]  Rev 4 ovd  |  | 3 of 4 today    T F S S M T W | |                          |
| | ○ Review project timeline  ☆  |  | Drink water     [■][■][■]..[✓]| | Find free time  Open day |
| | ○ Book flights to Tokyo    ☆  |  | Move for 30 min [■][■][■]..[ ]| |                          |
| | ○ Chapter 3 of Deep Work   ☆  |  | Read 10 pages   [■][■][■]..[✓]| |                          |
| | + Add task        ★ Top three |  | Write in jour.  [■][■][■]..[✓]| |                          |
| +-------------------------------+  +-------------------------------+ |                          |
|                                                                        |                          |
| +--------------+ +--------------+ +---------------+ +--------------+ |                          |
| | Water      + | | Sleep      + | | Move        + | | Goals      + | |                          |
| | [Glass] 5/8  | | 7.5h  Goal:8 | | (20) [+10min] | | Trip Japan   | |                          |
| |     [-] [+]  | | ||||||█      | | min  Goal:30m | | Read 24 bks  | |                          |
| |              | | T F S S M TW | |               | | Run 100 km   | |                          |
| +--------------+ +--------------+ +---------------+ +--------------+ |                          |
|                                                                        |                          |
| +---------------------+ +----------------------+ +-----------------+ |  (Scrollable below fold) |
| | Plan completion·7d  | | Journal            + | | Monthly balance | |                          |
| | (partially cropped) | | (partially cropped)  | | (cropped)       | |                          |
+---------------------------------------------------------------------------------------------------+
                            [  Water · 6 / 8 glasses   Undo  ]   (floating toast when active)
```

### `SCR-02` — Insights Screen (Confirmed)

```text
+---------------------------------------------------------------------------------------------------+
| [Pilot Logo] LifePilot [2027] |  Today  Calendar  Tasks  (Insights)  More | •Demo·Open | 🔍 ☀ ⚙ [+Quick add] [AM] |
+---------------------------------------------------------------------------------------------------+
| Insights                                                      <  >  [This week]  [Weekly brief]   |
| Calendar week · Jan 3 – Jan 9, 2027 · Future days excluded                                        |
|                                                                                                   |
| +-----------------------------------------------------------------------------------------------+ |
| | • Last full week · Dec 27, 2026 – Jan 2, 2027 · [XX%] of plan completed · Open for...       > | |
| +-----------------------------------------------------------------------------------------------+ |
|                                                                                                   |
| +--------------------------------------------------------+ +------------------------------------+ |
| | Plan completion                                        | | Life areas                         | |
| | 91%                        +XX pts vs. same days last  | |           Tasks 100%               | |
| | 20 / 22 tasks & habits                                 | |    Journal      / \      Habits    | |
| |                                                        | |     ~50%       <   >      ~88%     | |
| |  100%   80%   75%  100%                                | |     Goals       \ /      Move      | |
| |   ██     █     █    ██    ░░░   ░░░   ░░░              | |     ~100%     Sleep      ~92%      | |
| |   ██     █     █    ██    ░░░   ░░░   ░░░              | |               ~88%                 | |
| |  Sun    Mon   Tue  Wed    Thu   Fri   Sat              | | Share of scheduled items or time   | |
| |                    (hatched future days)               | | targets met. Journal counts days.. | |
| +--------------------------------------------------------+ +------------------------------------+ |
|                                                                                                   |
| +-------------------------------------+ +-------------------------------------------------------+ |
| | Completion trend                    | | Week in review                             Local data | |
| | • Week starting                     | |                                                       | |
| |                        ___          | | 01  Jan 3 was a top day with 4 of 4 planned items     | |
| |                   ____/             | |     complete.                                         | |
| |          ________/                  | | 02  You averaged 7.13 h of sleep across 4 logged      | |
| |  _______/                           | |     nights.                                           | |
| | Nov 29          Dec 13        Jan 3 | | 03  3 of 4 days reached your 30 min movement target.  | |
| | Six calendar weeks. Current incl.   | |                                                       | |
| +-------------------------------------+ +-------------------------------------------------------+ |
+---------------------------------------------------------------------------------------------------+
```

*(Note: Percentages marked `~` in the radar chart reflect partially legible micro-text in the 478px-wide source video.)*

---

## Screen-by-Screen Coverage Checklist for Planning

- **Exact reference match required (High Fidelity):** `SCR-01` (Today), `SCR-02` (Insights), `SCR-03` (transition/skeleton feel), `SCR-04` (All caught up state), `SCR-05` (Undo toast).
- **Extended match to hero/card design language (Consistent with confirmed tokens):** `SCR-06`–`SCR-08` (completed bottom-row cards + dedicated views), `SCR-09`–`SCR-19` (functional desktop completion beyond what the video demonstrates).
