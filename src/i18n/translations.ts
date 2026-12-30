import type { EventCategory, LanguageMode } from '@shared/types';

export interface TranslationParams {
  [key: string]: string | number;
}

const en = {
  'nav.today': 'Today',
  'nav.calendar': 'Calendar',
  'nav.tasks': 'Tasks',
  'nav.insights': 'Insights',
  'nav.more': 'More',
  'nav.demo': 'Demo',
  'nav.personal': 'Personal',
  'nav.openMyPlan': 'Open my plan',
  'nav.openDemo': 'Open demo',
  'nav.quickAdd': 'Quick add',
  'nav.search': 'Search',
  'nav.settings': 'Settings',
  'nav.toggleThemeLight': 'Switch to light theme',
  'nav.toggleThemeDark': 'Switch to dark theme',
  'nav.toggleLanguage': 'Switch language to Tamil',

  'hero.goodMorning': 'Good morning,',
  'hero.goodAfternoon': 'Good afternoon,',
  'hero.goodEvening': 'Good evening,',
  'hero.defaultName': 'Pilot',
  'hero.dayPlan': 'Day plan',
  'hero.doneCount': '{done} / {total} done',
  'hero.nextEvent': 'Next · {title} · {time}',
  'hero.noUpcoming': 'No more scheduled events today',
  'hero.planMyDay': 'Plan my day',
  'hero.quickCapture': 'Quick capture',
  'hero.dailyReview': 'Daily review',

  'lifeScore.title': 'Life Score',
  'lifeScore.subtitle': 'Today · out of 100',
  'lifeScore.planDone': 'Plan done',
  'lifeScore.water': 'Water',
  'lifeScore.waterValue': '{count} glasses',
  'lifeScore.movement': 'Movement',
  'lifeScore.moveValue': '{min} min',
  'lifeScore.sleep': 'Sleep',
  'lifeScore.sleepValue': '{hours} h',
  'lifeScore.sleepEmpty': '—',

  'tasks.title': "Today's tasks",
  'tasks.open': 'Open',
  'tasks.done': 'Done',
  'tasks.reviewOverdue': 'Review {count} overdue',
  'tasks.allCaughtUp': "You're all caught up",
  'tasks.allCaughtUpHint': 'No open tasks scheduled for this day.',
  'tasks.newTask': 'New task',
  'tasks.addTask': 'Add task',
  'tasks.topThree': 'Top three',
  'tasks.placeholder': 'Write a task title…',
  'tasks.editTask': 'Edit task',
  'tasks.deleteTask': 'Delete task',
  'tasks.save': 'Save',
  'tasks.cancel': 'Cancel',
  'tasks.togglePriority': 'Toggle Top Three priority',
  'tasks.overdueTitle': 'Overdue tasks',
  'tasks.moveToToday': 'Move to today',
  'tasks.emptyPersonal': 'Start by adding your first task for today.',

  'habits.title': 'Daily habits',
  'habits.todayCount': '{done} of {total} today',
  'habits.addHabit': 'Add habit',
  'habits.autoLinked': 'Auto-linked',
  'habits.empty': 'No daily habits yet. Add one to track your 7-day streak.',
  'habits.placeholder': 'e.g. Read 10 pages',
  'habits.linkMetric': 'Auto-complete when reaching target',
  'habits.linkNone': 'Manual check only',
  'habits.linkMove': 'Move target',
  'habits.linkWater': 'Water goal',
  'habits.linkJournal': 'Journal entry',
  'habits.deleteHabit': 'Delete habit',

  'water.title': 'Water',
  'water.glassesUnit': '/ {goal} glasses',
  'water.decrease': 'Decrease water by 1 glass',
  'water.increase': 'Increase water by 1 glass',

  'sleep.title': 'Sleep',
  'sleep.goal': 'Goal · {goal} h',
  'sleep.logSleep': 'Log sleep hours',
  'sleep.hoursLabel': 'Hours slept',

  'move.title': 'Move',
  'move.minUnit': 'min',
  'move.addTen': '+10 min',
  'move.goal': 'Goal · {goal} min',

  'goals.title': 'Goals',
  'goals.linkedTasks': 'Linked tasks · {done} of {total} done',
  'goals.percentOfGoal': '{percent}% of goal',
  'goals.addGoal': 'Add goal',
  'goals.empty': 'No active goals yet.',
  'goals.placeholder': 'Goal title…',
  'goals.progressLabel': 'Progress %',

  'schedule.title': 'Schedule',
  'schedule.addEvent': 'Add event',
  'schedule.next': 'NEXT',
  'schedule.freeTime': 'Free time: {start} – {end}',
  'schedule.noFreeTime': 'Schedule is fully booked (8 AM – 9 PM)',
  'schedule.findFreeTime': 'Find free time',
  'schedule.openDay': 'Open day',
  'schedule.noEvents': 'No events scheduled for this day.',
  'schedule.deleteEvent': 'Delete event',
  'schedule.freeSlotsTitle': 'Open time slots',
  'schedule.eventTitle': 'Event title',
  'schedule.startTime': 'Start time',
  'schedule.duration': 'Duration (min)',
  'schedule.category': 'Category',
  'schedule.prevWeek': 'Previous week',
  'schedule.nextWeek': 'Next week',

  'category.Health': 'Health',
  'category.Work': 'Work',
  'category.Social': 'Social',
  'category.Learning': 'Learning',
  'category.Personal': 'Personal',

  'peek.plan7Title': 'Plan completion · 7 days',
  'peek.plan7Sub': '{range} · {done} of {total} complete',
  'peek.journalTitle': 'Journal',
  'peek.journalEmpty': 'Capture a quick reflection for today.',
  'peek.journalCount': '{count} entry today',
  'peek.journalCountPlural': '{count} entries today',
  'peek.journalAdd': 'Write entry',
  'peek.balanceTitle': 'Monthly balance',
  'peek.balanceSub': 'Net income minus expenses',
  'peek.addTransaction': 'Add transaction',
  'peek.income': 'Income',
  'peek.expense': 'Expense',
  'peek.amount': 'Amount',
  'peek.note': 'Note',

  'modal.quickCaptureTitle': 'Quick capture',
  'modal.planMyDayTitle': 'Plan my day',
  'modal.dailyReviewTitle': 'Daily review',
  'modal.journalTitle': 'Quick journal entry',
  'modal.journalBody': 'What is on your mind today?',
  'modal.journalHeading': 'Title (optional)',
  'modal.mood': 'Mood (optional)',
  'modal.reviewSummary': 'You completed {percent}% of today’s plan ({done} / {total}) with a Life Score of {score}.',
  'modal.close': 'Close',
  'modal.add': 'Add',
  'modal.addEntry': 'Save entry',

  'toast.undo': 'Undo',
  'toast.taskAdded': 'Added “{title}”',
  'toast.taskUpdated': 'Task updated',
  'toast.taskCompleted': 'Completed “{title}”',
  'toast.taskReopened': 'Reopened “{title}”',
  'toast.taskDeleted': 'Deleted “{title}”',
  'toast.taskMovedToday': 'Moved “{title}” to today',
  'toast.habitAdded': 'Habit “{title}” added',
  'toast.habitDeleted': 'Habit “{title}” removed',
  'toast.habitChecked': 'Checked “{title}”',
  'toast.habitUnchecked': 'Unchecked “{title}”',
  'toast.waterUpdated': 'Water · {count} / {goal} glasses',
  'toast.moveLogged': '{minutes} minutes logged',
  'toast.moveLoggedWithHabit': '{minutes} minutes logged · Habit completed',
  'toast.sleepUpdated': 'Sleep · {hours} h logged',
  'toast.goalAdded': 'Goal “{title}” added',
  'toast.goalUpdated': 'Goal progress · {percent}%',
  'toast.eventAdded': 'Scheduled “{title}”',
  'toast.eventDeleted': 'Removed “{title}”',
  'toast.journalSaved': 'Journal entry saved',
  'toast.transactionAdded': 'Transaction recorded',
  'toast.undone': 'Change reverted',
  'toast.error': 'Action failed. Please try again.',

  'phasePlaceholder.calendarTitle': 'Calendar',
  'phasePlaceholder.calendarBody': 'Full Day, Week, and Month views are scheduled for Phase 4. Use the Today Schedule sidebar for now.',
  'phasePlaceholder.tasksTitle': 'Tasks',
  'phasePlaceholder.tasksBody': 'Full backlog, filters, and goal-linked task views are scheduled for Phase 4.',
  'phasePlaceholder.insightsTitle': 'Insights',
  'phasePlaceholder.insightsBody': 'Plan completion bars, Life areas radar, 6-week trend, and Week in review are scheduled for Phase 3.',
  'phasePlaceholder.moreTitle': 'More Hub',
  'phasePlaceholder.moreBody': 'Full Journal, Monthly balance ledger, offline Focus Timer, Notifications, and Backup/Restore are scheduled for Phase 5–6.',
  'phasePlaceholder.backToToday': 'Back to Today',
} as const;

export type TranslationKey = keyof typeof en;

const ta: Record<TranslationKey, string> = {
  'nav.today': 'இன்று',
  'nav.calendar': 'நாட்காட்டி',
  'nav.tasks': 'பணிகள்',
  'nav.insights': 'பகுப்பாய்வு',
  'nav.more': 'மேலும்',
  'nav.demo': 'மாதிரி',
  'nav.personal': 'தனிப்பட்ட',
  'nav.openMyPlan': 'என் திட்டத்தைத் திற',
  'nav.openDemo': 'மாதிரியைத் திற',
  'nav.quickAdd': 'விரைவு சேர்',
  'nav.search': 'தேடு',
  'nav.settings': 'அமைப்புகள்',
  'nav.toggleThemeLight': 'வெளிச்ச பயன்முறைக்கு மாற்று',
  'nav.toggleThemeDark': 'இருண்ட பயன்முறைக்கு மாற்று',
  'nav.toggleLanguage': 'ஆங்கிலத்திற்கு மாற்று',

  'hero.goodMorning': 'காலை வணக்கம்,',
  'hero.goodAfternoon': 'மதிய வணக்கம்,',
  'hero.goodEvening': 'மாலை வணக்கம்,',
  'hero.defaultName': 'பயணி',
  'hero.dayPlan': 'திட்டம்',
  'hero.doneCount': '{done} / {total} முடிந்தது',
  'hero.nextEvent': 'அடுத்து · {title} · {time}',
  'hero.noUpcoming': 'இன்று வேறு நிகழ்வுகள் இல்லை',
  'hero.planMyDay': 'நாளைத் திட்டமிடு',
  'hero.quickCapture': 'விரைவு பதிவு',
  'hero.dailyReview': 'தினசரி ஆய்வு',

  'lifeScore.title': 'வாழ்க்கை மதிப்பெண்',
  'lifeScore.subtitle': 'இன்று · 100க்கு',
  'lifeScore.planDone': 'திட்டம் முடிவு',
  'lifeScore.water': 'தண்ணீர்',
  'lifeScore.waterValue': '{count} குவளைகள்',
  'lifeScore.movement': 'இயக்கம்',
  'lifeScore.moveValue': '{min} நிமி',
  'lifeScore.sleep': 'தூக்கம்',
  'lifeScore.sleepValue': '{hours} மணி',
  'lifeScore.sleepEmpty': '—',

  'tasks.title': 'இன்றைய பணிகள்',
  'tasks.open': 'நிலுவை',
  'tasks.done': 'முடிந்தது',
  'tasks.reviewOverdue': 'காலம் கடந்த {count}',
  'tasks.allCaughtUp': 'அனைத்தும் முடிந்தது',
  'tasks.allCaughtUpHint': 'இந்த நாளுக்கு நிலுவைப் பணிகள் இல்லை.',
  'tasks.newTask': 'புதிய பணி',
  'tasks.addTask': 'பணி சேர்',
  'tasks.topThree': 'முக்கிய மூன்று',
  'tasks.placeholder': 'பணியின் தலைப்பை எழுதுக…',
  'tasks.editTask': 'பணியைத் திருத்து',
  'tasks.deleteTask': 'பணியை நீக்கு',
  'tasks.save': 'சேமி',
  'tasks.cancel': 'ரத்து',
  'tasks.togglePriority': 'முக்கிய மூன்றுக்கு மாற்று',
  'tasks.overdueTitle': 'காலம் கடந்த பணிகள்',
  'tasks.moveToToday': 'இன்றைக்கு நகர்த்து',
  'tasks.emptyPersonal': 'இன்றைய முதல் பணியைச் சேர்த்துத் தொடங்குங்கள்.',

  'habits.title': 'தினசரி பழக்கங்கள்',
  'habits.todayCount': 'இன்று {done} / {total}',
  'habits.addHabit': 'பழக்கம் சேர்',
  'habits.autoLinked': 'தானியங்கி',
  'habits.empty': 'பழக்கங்கள் இன்னும் இல்லை. 7-நாள் கண்காணிப்பிற்கு ஒன்றைச் சேர்க்கவும்.',
  'habits.placeholder': 'எ.கா. 10 பக்கங்கள் படி',
  'habits.linkMetric': 'இலக்கை அடையும்போது தானாக முடி',
  'habits.linkNone': 'கைமுறை மட்டுமே',
  'habits.linkMove': 'இயக்க இலக்கு',
  'habits.linkWater': 'தண்ணீர் இலக்கு',
  'habits.linkJournal': 'குறிப்பு பதிவு',
  'habits.deleteHabit': 'பழக்கத்தை நீக்கு',

  'water.title': 'தண்ணீர்',
  'water.glassesUnit': '/ {goal} குவளைகள்',
  'water.decrease': '1 குவளை குறை',
  'water.increase': '1 குவளை கூட்டு',

  'sleep.title': 'தூக்கம்',
  'sleep.goal': 'இலக்கு · {goal} மணி',
  'sleep.logSleep': 'தூக்க நேரம் பதிவு',
  'sleep.hoursLabel': 'தூங்கிய மணி நேரம்',

  'move.title': 'இயக்கம்',
  'move.minUnit': 'நிமி',
  'move.addTen': '+10 நிமி',
  'move.goal': 'இலக்கு · {goal} நிமி',

  'goals.title': 'இலக்குகள்',
  'goals.linkedTasks': 'பணிகள் · {done} / {total} முடிந்தது',
  'goals.percentOfGoal': '{percent}% முடிந்தது',
  'goals.addGoal': 'இலக்கு சேர்',
  'goals.empty': 'இலக்குகள் இன்னும் இல்லை.',
  'goals.placeholder': 'இலக்கு தலைப்பு…',
  'goals.progressLabel': 'முன்னேற்றம் %',

  'schedule.title': 'அட்டவணை',
  'schedule.addEvent': 'நிகழ்வு சேர்',
  'schedule.next': 'அடுத்து',
  'schedule.freeTime': 'ஓய்வு நேரம்: {start} – {end}',
  'schedule.noFreeTime': 'அட்டவணை நிரம்பியுள்ளது (8 AM – 9 PM)',
  'schedule.findFreeTime': 'ஓய்வு நேரம் காண்',
  'schedule.openDay': 'நாளைத் திற',
  'schedule.noEvents': 'இந்த நாளில் நிகழ்வுகள் இல்லை.',
  'schedule.deleteEvent': 'நிகழ்வை நீக்கு',
  'schedule.freeSlotsTitle': 'இருக்கும் ஓய்வு நேரங்கள்',
  'schedule.eventTitle': 'நிகழ்வு தலைப்பு',
  'schedule.startTime': 'தொடங்கும் நேரம்',
  'schedule.duration': 'காலம் (நிமி)',
  'schedule.category': 'வகை',
  'schedule.prevWeek': 'முந்தைய வாரம்',
  'schedule.nextWeek': 'அடுத்த வாரம்',

  'category.Health': 'ஆரோக்கியம்',
  'category.Work': 'வேலை',
  'category.Social': 'சமூகம்',
  'category.Learning': 'கற்றல்',
  'category.Personal': 'தனிப்பட்ட',

  'peek.plan7Title': 'திட்ட நிறைவு · 7 நாட்கள்',
  'peek.plan7Sub': '{range} · {done} / {total} முடிந்தது',
  'peek.journalTitle': 'நாட்குறிப்பு',
  'peek.journalEmpty': 'இன்றைய சிந்தனையைப் பதிவு செய்யுங்கள்.',
  'peek.journalCount': 'இன்று {count} பதிவு',
  'peek.journalCountPlural': 'இன்று {count} பதிவுகள்',
  'peek.journalAdd': 'குறிப்பு எழுது',
  'peek.balanceTitle': 'மாதாந்திர இருப்பு',
  'peek.balanceSub': 'வருமானம் கழித்தல் செலவு',
  'peek.addTransaction': 'பரிவர்த்தனை சேர்',
  'peek.income': 'வருமானம்',
  'peek.expense': 'செலவு',
  'peek.amount': 'தொகை',
  'peek.note': 'குறிப்பு',

  'modal.quickCaptureTitle': 'விரைவு பதிவு',
  'modal.planMyDayTitle': 'நாளைத் திட்டமிடு',
  'modal.dailyReviewTitle': 'தினசரி ஆய்வு',
  'modal.journalTitle': 'விரைவு நாட்குறிப்பு',
  'modal.journalBody': 'இன்று உங்கள் மனதில் என்ன உள்ளது?',
  'modal.journalHeading': 'தலைப்பு (விருப்பம்)',
  'modal.mood': 'மனநிலை (விருப்பம்)',
  'modal.reviewSummary': 'இன்றைய திட்டத்தில் {percent}% ({done} / {total}) முடித்துள்ளீர்கள். வாழ்க்கை மதிப்பெண் {score}.',
  'modal.close': 'மூடு',
  'modal.add': 'சேர்',
  'modal.addEntry': 'பதிவைச் சேமி',

  'toast.undo': 'மீட்டமை',
  'toast.taskAdded': '“{title}” சேர்க்கப்பட்டது',
  'toast.taskUpdated': 'பணி புதுப்பிக்கப்பட்டது',
  'toast.taskCompleted': '“{title}” முடிந்தது',
  'toast.taskReopened': '“{title}” மீண்டும் திறக்கப்பட்டது',
  'toast.taskDeleted': '“{title}” நீக்கப்பட்டது',
  'toast.taskMovedToday': '“{title}” இன்றைக்கு நகர்த்தப்பட்டது',
  'toast.habitAdded': '“{title}” பழக்கம் சேர்க்கப்பட்டது',
  'toast.habitDeleted': '“{title}” பழக்கம் நீக்கப்பட்டது',
  'toast.habitChecked': '“{title}” குறிக்கப்பட்டது',
  'toast.habitUnchecked': '“{title}” நீக்கப்பட்டது',
  'toast.waterUpdated': 'தண்ணீர் · {count} / {goal} குவளைகள்',
  'toast.moveLogged': '{minutes} நிமிடம் சேர்க்கப்பட்டது',
  'toast.moveLoggedWithHabit': '{minutes} நிமிடம் · பழக்கம் தானாக முடிந்தது',
  'toast.sleepUpdated': 'தூக்கம் · {hours} மணி பதிவு',
  'toast.goalAdded': '“{title}” இலக்கு சேர்க்கப்பட்டது',
  'toast.goalUpdated': 'இலக்கு முன்னேற்றம் · {percent}%',
  'toast.eventAdded': '“{title}” சேர்க்கப்பட்டது',
  'toast.eventDeleted': '“{title}” நீக்கப்பட்டது',
  'toast.journalSaved': 'நாட்குறிப்பு சேமிக்கப்பட்டது',
  'toast.transactionAdded': 'பரிவர்த்தனை பதிவு செய்யப்பட்டது',
  'toast.undone': 'மாற்றம் மீட்டமைக்கப்பட்டது',
  'toast.error': 'செயல் தோல்வியடைந்தது. மீண்டும் முயல்க.',

  'phasePlaceholder.calendarTitle': 'நாட்காட்டி',
  'phasePlaceholder.calendarBody': 'முழு நாள், வாரம், மாத பார்வைகள் Phase 4-ல் சேர்க்கப்படும். இப்போதைக்கு இன்றைய அட்டவணையைப் பயன்படுத்தவும்.',
  'phasePlaceholder.tasksTitle': 'பணிகள்',
  'phasePlaceholder.tasksBody': 'முழு பணிப் பட்டியல் மற்றும் வடிகட்டிகள் Phase 4-ல் சேர்க்கப்படும்.',
  'phasePlaceholder.insightsTitle': 'பகுப்பாய்வு',
  'phasePlaceholder.insightsBody': 'திட்ட நிறைவு, வாழ்க்கைப் பகுதிகள் ரேடார் மற்றும் வார ஆய்வு Phase 3-ல் சேர்க்கப்படும்.',
  'phasePlaceholder.moreTitle': 'மேலும்',
  'phasePlaceholder.moreBody': 'முழு நாட்குறிப்பு, மாதாந்திர இருப்பு, கவனக் கடிகாரம், அறிவிப்புகள் மற்றும் காப்புப்பிரதி Phase 5–6-ல் சேர்க்கப்படும்.',
  'phasePlaceholder.backToToday': 'இன்றைக்குத் திரும்பு',
};

const DICTIONARIES: Record<LanguageMode, Record<TranslationKey, string>> = { en, ta };

export function translate(
  language: LanguageMode,
  key: TranslationKey | string,
  params?: TranslationParams,
): string {
  const dict = DICTIONARIES[language] ?? DICTIONARIES.en;
  let template = (dict as Record<string, string>)[key] ?? (en as Record<string, string>)[key] ?? key;
  if (params) {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      template = template.replaceAll(`{${paramKey}}`, String(paramValue));
    }
  }
  return template;
}

export function getCategoryLabel(language: LanguageMode, category: EventCategory): string {
  return translate(language, `category.${category}` as TranslationKey);
}

export function formatLocalizedFullDate(isoDate: string, language: LanguageMode): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  return new Intl.DateTimeFormat(language === 'ta' ? 'ta-IN' : 'en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(dt);
}

export function formatLocalizedMonthDay(isoDate: string, language: LanguageMode): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  return new Intl.DateTimeFormat(language === 'ta' ? 'ta-IN' : 'en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
  }).format(dt);
}

export function formatLocalizedShortRange(startIso: string, endIso: string, language: LanguageMode): string {
  const locale = language === 'ta' ? 'ta-IN' : 'en-US';
  const fmt = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' });
  const [sy, sm, sd] = startIso.split('-').map(Number);
  const [ey, em, ed] = endIso.split('-').map(Number);
  return `${fmt.format(new Date(sy, sm - 1, sd, 12))} – ${fmt.format(new Date(ey, em - 1, ed, 12))}`;
}

export function getLocalizedWeekdaySingle(isoDate: string, language: LanguageMode): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dow = new Date(y, m - 1, d, 12).getDay();
  if (language === 'ta') {
    return ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'][dow];
  }
  return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][dow];
}

export function getLocalizedWeekdayShort(isoDate: string, language: LanguageMode): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dow = new Date(y, m - 1, d, 12).getDay();
  if (language === 'ta') {
    return ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'][dow];
  }
  return ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][dow];
}
