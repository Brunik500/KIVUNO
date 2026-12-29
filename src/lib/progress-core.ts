import type { KivunoChildState } from './storage';

export const XP_PER_LEVEL = 100;

export type CompletionReason =
  | 'completed'
  | 'completed-without-xp'
  | 'repeated'
  | 'daily-repeated';

export type CompletionResult = {
  state: KivunoChildState;
  isNew: boolean;
  awardedXp: number;
  reason: CompletionReason;
};

export type ProgressCompletionInput = {
  kind: 'lesson' | 'challenge' | 'daily-challenge';
  id: string;
  rewardXp: number;
  date?: Date;
  updateStreak?: boolean;
  rewardAfterCompletion?: boolean;
  attemptId?: string;
};

type StreakUpdate = Pick<
  KivunoChildState,
  'currentStreak' | 'bestStreak' | 'lastActivityDate'
>;

export type ProgressApplication = CompletionResult & {
  shouldPersist: boolean;
};

function localDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function applyProgressCompletion(
  state: KivunoChildState,
  input: ProgressCompletionInput,
  streakUpdate: StreakUpdate
): ProgressApplication {
  const awardedXp = Math.max(0, input.rewardXp);

  if (input.kind === 'daily-challenge') {
    const date = localDateString(input.date ?? new Date());
    const dailyCompletions = state.dailyChallengeCompletions ?? [];
    if (dailyCompletions.some((completion) => completion.date === date)) {
      return {
        state,
        isNew: false,
        awardedXp: 0,
        reason: 'daily-repeated',
        shouldPersist: false,
      };
    }

    const completedChallenges = state.completedChallenges.includes(input.id)
      ? state.completedChallenges
      : [...state.completedChallenges, input.id];
    const updated: KivunoChildState = {
      ...state,
      ...streakUpdate,
      xp: state.xp + awardedXp,
      completedChallenges,
      dailyChallengeCompletions: [
        ...dailyCompletions,
        { date, challengeId: input.id },
      ],
    };
    return {
      state: updated,
      isNew: true,
      awardedXp,
      reason: awardedXp > 0 ? 'completed' : 'completed-without-xp',
      shouldPersist: true,
    };
  }

  const key = input.kind === 'lesson' ? 'completedLessons' : 'completedChallenges';
  const completed = state[key];
  if (completed.includes(input.id)) {
    if (input.kind === 'lesson' && input.rewardAfterCompletion && input.attemptId && awardedXp > 0) {
      const claims = state.lessonRewardClaims ?? [];
      const existingClaim = claims.find((claim) => claim.lessonId === input.id);
      if (existingClaim) {
        const sameAttempt = existingClaim.attemptId === input.attemptId;
        return {
          state,
          isNew: false,
          awardedXp: sameAttempt ? existingClaim.awardedXp : 0,
          reason: sameAttempt && existingClaim.awardedXp > 0 ? 'completed' : 'repeated',
          shouldPersist: false,
        };
      }

      const updated: KivunoChildState = {
        ...state,
        ...(input.updateStreak === false ? {
          currentStreak: state.currentStreak,
          bestStreak: state.bestStreak,
          lastActivityDate: state.lastActivityDate,
        } : streakUpdate),
        xp: state.xp + awardedXp,
        lessonRewardClaims: [...claims, { lessonId: input.id, attemptId: input.attemptId, awardedXp }],
      };
      return {
        state: updated,
        isNew: false,
        awardedXp,
        reason: 'completed',
        shouldPersist: true,
      };
    }
    return {
      state,
      isNew: false,
      awardedXp: 0,
      reason: 'repeated',
      shouldPersist: false,
    };
  }

  const updated: KivunoChildState = {
    ...state,
    ...(input.updateStreak === false ? {
      currentStreak: state.currentStreak,
      bestStreak: state.bestStreak,
      lastActivityDate: state.lastActivityDate,
    } : streakUpdate),
    xp: state.xp + awardedXp,
    [key]: [...completed, input.id],
    ...(input.kind === 'lesson' && input.rewardAfterCompletion && input.attemptId && awardedXp > 0
      ? { lessonRewardClaims: [...(state.lessonRewardClaims ?? []), { lessonId: input.id, attemptId: input.attemptId, awardedXp }] }
      : {}),
  };
  return {
    state: updated,
    isNew: true,
    awardedXp,
    reason: awardedXp > 0 ? 'completed' : 'completed-without-xp',
    shouldPersist: true,
  };
}

export function getNumericLevel(xp: number) {
  return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;
}

export function getNextLevelProgress(xp: number) {
  const safeXp = Math.max(0, xp);
  const level = getNumericLevel(safeXp);
  const xpInLevel = safeXp % XP_PER_LEVEL;
  return { level, xpInLevel, xpRemaining: XP_PER_LEVEL - xpInLevel, nextLevel: level + 1 };
}

export function getNextLevelMessage(xp: number) {
  const { xpRemaining, nextLevel } = getNextLevelProgress(xp);
  return `Te ${xpRemaining === 1 ? 'falta' : 'faltan'} ${xpRemaining} XP para el nivel ${nextLevel}.`;
}
