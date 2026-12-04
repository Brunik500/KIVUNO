export type StreakState = {
  currentStreak: number;
  bestStreak: number;
  lastActivityDate: string;
};

export function getLocalDateString(date: Date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDaysDifference(from: string, to: string) {
  const [fromYear, fromMonth, fromDay] = from.split('-').map(Number);
  const [toYear, toMonth, toDay] = to.split('-').map(Number);
  return Math.floor(
    (Date.UTC(toYear, toMonth - 1, toDay) - Date.UTC(fromYear, fromMonth - 1, fromDay)) /
      86400000
  );
}

export function calculateEffectiveStreak(
  currentStreak: number,
  lastActivityDate: string,
  todayStr = getLocalDateString()
) {
  if (!lastActivityDate) return 0;
  const difference = getDaysDifference(lastActivityDate, todayStr);
  return difference === 0 || difference === 1 ? Math.max(0, currentStreak) : 0;
}

export function registerActivity(
  state: StreakState,
  date: Date = new Date()
): StreakState {
  const activityDate = getLocalDateString(date);

  if (!state.lastActivityDate) {
    return {
      currentStreak: 1,
      bestStreak: Math.max(state.bestStreak, 1),
      lastActivityDate: activityDate,
    };
  }

  const difference = getDaysDifference(state.lastActivityDate, activityDate);
  if (difference <= 0) return state;

  const currentStreak = difference === 1 ? state.currentStreak + 1 : 1;
  return {
    currentStreak,
    bestStreak: Math.max(state.bestStreak, currentStreak),
    lastActivityDate: activityDate,
  };
}
