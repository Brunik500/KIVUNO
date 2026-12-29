import type { KivunoChildState } from './storage';

type IdMigration = (ids: string[]) => string[];
const dedupe: IdMigration = (ids) => [...new Set(ids)];

export function normalizeChildState(
  value: unknown,
  migrateLessons: IdMigration = dedupe,
  migrateChallenges: IdMigration = dedupe
): KivunoChildState | null {
  if (!value || typeof value !== 'object') return null;
  const saved = value as Partial<KivunoChildState>;
  if (typeof saved.alias !== 'string' || saved.alias.trim().length === 0) return null;

  return {
    alias: saved.alias,
    age: Number(saved.age) || 0,
    level: saved.level === 'estratega' || saved.level === 'creador' ? saved.level : 'explorador',
    avatar: saved.avatar ?? '',
    goal: saved.goal ?? '',
    goalName: saved.goalName ?? '',
    goalPrice: Math.max(0, Number(saved.goalPrice) || 0),
    goalKivunos: Math.max(0, Number(saved.goalKivunos) || 0),
    goalCompleted: saved.goalCompleted ?? false,
    xp: Math.max(0, Number(saved.xp) || 0),
    currentStreak: Math.max(0, Number(saved.currentStreak) || 0),
    bestStreak: Math.max(0, Number(saved.bestStreak) || 0),
    lastActivityDate: typeof saved.lastActivityDate === 'string' ? saved.lastActivityDate : '',
    completedLessons: migrateLessons(Array.isArray(saved.completedLessons)
      ? saved.completedLessons.filter((id): id is string => typeof id === 'string')
      : []),
    completedChallenges: migrateChallenges(Array.isArray(saved.completedChallenges)
      ? saved.completedChallenges.filter((id): id is string => typeof id === 'string')
      : []),
    lessonRewardClaims: Array.isArray(saved.lessonRewardClaims)
      ? saved.lessonRewardClaims.reduce<NonNullable<KivunoChildState['lessonRewardClaims']>>((claims, claim) => {
          if (
            claim && typeof claim.lessonId === 'string' && claim.lessonId.length > 0 &&
            typeof claim.attemptId === 'string' && claim.attemptId.length > 0 &&
            Number.isSafeInteger(claim.awardedXp) && claim.awardedXp > 0 &&
            !claims.some((existing) => existing.lessonId === claim.lessonId)
          ) claims.push({ lessonId: claim.lessonId, attemptId: claim.attemptId, awardedXp: claim.awardedXp });
          return claims;
        }, [])
      : [],
    dailyChallengeCompletions: Array.isArray(saved.dailyChallengeCompletions)
      ? saved.dailyChallengeCompletions.reduce<NonNullable<KivunoChildState['dailyChallengeCompletions']>>(
          (completions, entry) => {
            if (
              entry && typeof entry === 'object' &&
              /^\d{4}-\d{2}-\d{2}$/.test(entry.date) &&
              typeof entry.challengeId === 'string' &&
              !completions.some((item) => item.date === entry.date)
            ) {
              completions.push({
                date: entry.date,
                challengeId: migrateChallenges([entry.challengeId])[0],
              });
            }
            return completions;
          },
          []
        )
      : [],
    kivunos: Math.max(0, Number(saved.kivunos) || 0),
    savings: Math.max(0, Number(saved.savings) || 0),
    onboardingCompleted: saved.onboardingCompleted === true,
  };
}
