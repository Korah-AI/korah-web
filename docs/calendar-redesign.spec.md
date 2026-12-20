Issue: When students pick their SAT test date, the list should only show upcoming tests, not past ones. I need to check the calendar and countdowns to make sure all the dates are right. The calendar is also hard to navigate and read, so it needs a full redesign that's easy to read on desktop and mobile.
Diagnostic Note:
What’s wrong/needed: When students pick which test date to prepare for, the list still shows test dates that have already passed. The list needs to only show upcoming dates. It should hide old dates automatically once they pass, and be easy to add new dates to each season. I checked the rest of the page (countdown, start date, week labels): nothing else is hardcoded, but I found two date bugs (see root cause). The calendar is way too scattered and hard to navigate. Every month, weekday, and day has its own rainbow color, so nothing stands out. Today and test day aren't marked at all, and in month view you can only check off a task by clicking its name, with nothing telling you that. It needs a full redesign so students can see what to do at a glance, on desktop and mobile. 
My ideas: 
- Month view shows a set of cards, one per week. You can open a card to see that week's days and tasks, similar to Google Calendar.
- A clear countdown showing how many days are left until the student's test. I couldn't find one on the calendar.
- Test day clearly marked on the calendar.
- Today, test day, completed and upcoming days each look different.

Root cause (bug) OR what this needs to do and where to put it: 
- Dates (bug): The test dates are hardcoded in the officialDates list in study-plan.html (lines 568-571). Nothing filters out dates that have passed. If a student picks a past date, the Continue button just stays greyed out with "Pick a date to continue," which is confusing.
- Other date bugs I found:
  - Line 743 reads the test date with new Date("yyyy-MM-dd"), which is UTC. In US time zones it shifts to the day before, so a test on the 1st of a month can drop that month from the calendar.
  - Line 786 skips the 1st of any month that starts on a Sunday (e.g. Nov 2026, Aug 2027).
  - There's no countdown or start-date picker, and week labels are calculated, so nothing else is hardcoded.
- Calendar (redesign, not a bug): The calendar layout, styles and code are all in study-plan.html. study-plan.js only saves the plan and talks to the AI, so I don't need to change it.

Scope
- korah-bot/sat/study-plan.html: the test date list, the calendar layout, the calendar code, and the page styles.
- Not changing: study-plan.js (plan logic), sat-rush.css (shared with another page), and the saved plan format (the iOS app reads it too).
When is it done?
- The test date list only shows upcoming dates, and past dates disappear automatically.
- New test dates are easy to add, in one clearly labeled list.
- The test date shows on the correct day in every time zone, and no days are missing from any month.
- The calendar is redesigned: month view with week cards you can open to see each day and its tasks.
- Today, test day, completed and upcoming days each look clearly different.
- A countdown shows the days left until the student's test.
- Checking off a task is obvious in every view.
- It works and looks clean on desktop and in phone view.
- Before-and-after screenshots are attached to the PR.

Spec
a. Test dates
- Keep one clearly named list of SAT dates at the top of the page's script, with a comment saying to update it each season from the College Board website.
- Remove past dates and add the official upcoming dates from College Board.
- The page only shows dates after today, so old dates disappear on their own.

b. Date edge cases
- No upcoming dates left: show "No upcoming test dates yet, check back soon" instead of an empty list.
- A saved plan whose test date has passed: show "Your test date has passed" with a button to make a new plan, instead of a broken calendar.
- Read all "yyyy-MM-dd" dates as local dates (the page already has a localDay() helper for this), never with new Date("yyyy-MM-dd").
- Every month shows all its days, including months that start on a Sunday.

c. Calendar layout
- Header: "Your Study Plan," the countdown ("42 days until your SAT"), and a progress bar (tasks done out of total).
- Month view: one card per week. Each closed card shows the week dates and how many tasks are done (e.g. "3 of 5 done").
- Opening a week card shows each day and its tasks.
- The current week is open by default so students see what to do now.
- Remove the rainbow colors per month, weekday and day. Only use color where it means something: Math vs. Reading and Writing, and the day states below.
- Remove the "—" in empty days.

d. Day states (each uses color AND an icon or label, not just color)
- Today: highlighted outline and a "Today" label
- Test day: filled color with an "SAT" label
- Completed: checkmark, faded
- Past and not done: small warning style
- Upcoming: normal style

e. Checking off tasks
- Every task has a visible checkbox in every view, not just a clickable name.
- Checking a task updates the week card count and the progress bar right away.

f. Mobile
- On phones, week cards stack in one column at full width.
- Tasks are big enough to tap easily, and nothing needs side-scrolling.

g. Rules
- Use only Korah's existing colors, fonts and spacing (design tokens like --sf and --bd). No new colors.
- Don't change study-plan.js, sat-rush.css, or the saved plan format.
- Remove extra elements that don't help the student act on their plan.

h. Testing
- Check at phone (375px), tablet (768px) and desktop widths.
- Test: a month with test day in it, a test on the 1st of a month, a month that starts on a Sunday, a week with no tasks, a day with 5+ tasks, and a plan that goes into a new year.
- Make sure past dates never show up in the test date list.
- Take before and after screenshots on desktop and mobile.

Future ideas (not in this PR)
- Let students add their own study sessions to the calendar (e.g. "SAT reading, 2–3pm"), like Google Calendar.
- Links from calendar tasks straight to the matching assignments or practice ( if the assignments are in the korah website itself)

## How the new calendar works (after this PR)

All changes are in korah-bot/sat/study-plan.html.

- SAT_TEST_DATES (top of the script): the official test dates. Update this list each season from College Board. Past dates hide themselves.
- calendarView(): builds the calendar.
  - allWeeks: every week (Mon–Sun) from this week (or the first task) through test week, with each day's tasks and state.
  - allMonths: groups those weeks by month. A week that crosses two months shows in both.
  - dayState(): decides if a day is test, today, done, missed, past, or upcoming.
  - countdownText, doneCount, progressPct: power the header.
- Month view: one card per week (open/close). Week view: one week at a time with arrows.
- Day cards appear in both views, so a change to one copy must be made to the other too.
- Checking a task still calls window.KorahStudyPlan.updateSession() from study-plan.js, which wasn't changed.

Future idea found while researching: when a test date passes, OnePrep and Aniko let students pick a new date and keep their progress. Korah currently makes you delete the plan. Doing this would need a change to how plans are saved, so it's not in this PR.

