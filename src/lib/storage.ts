import AsyncStorage from '@react-native-async-storage/async-storage';
import { migrateChallengeIds } from '@/lib/challenges';
import { migrateLessonIds } from '@/lib/lessons';

export type KivunoChildState = {
  alias: string;
  age: number;

  level:
    | 'explorador'
    | 'estratega'
    | 'creador';

  avatar: string;

  goal: string;
  goalName: string;
  goalPrice: number;
  goalKivunos: number;

  /**
   * false:
   * El niño ya reunió o está reuniendo el dinero,
   * pero todavía no ha usado el ahorro para completar la meta.
   *
   * true:
   * El dinero de la meta ya fue descontado del ahorro.
   */
  goalCompleted: boolean;

  xp: number;
  currentStreak: number;
  bestStreak: number;
  lastActivityDate: string;

  completedLessons: string[];
  completedChallenges: string[];
  dailyChallengeCompletions?: Array<{
    date: string;
    challengeId: string;
  }>;

  /**
   * Dinero disponible, fuera del ahorro.
   */
  kivunos: number;

  /**
   * Ahorro total actual.
   */
  savings: number;

  onboardingCompleted: boolean;
};

const STORAGE_KEY =
  '@kivuno/child-state-v1';

export async function saveChildState(
  state: KivunoChildState
) {
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(state)
  );
}

export async function loadChildState():
  Promise<KivunoChildState | null> {
  try {
    const stored =
      await AsyncStorage.getItem(
        STORAGE_KEY
      );

    if (!stored) {
      return null;
    }

    const parsed: unknown =
      JSON.parse(stored);

    if (
      !parsed ||
      typeof parsed !== 'object'
    ) {
      return null;
    }

    const saved = parsed as Partial<KivunoChildState>;

    if (
      typeof saved.alias !== 'string' ||
      saved.alias.trim().length === 0
    ) {
      return null;
    }

    /**
     * Compatibilidad con estados que se
     * guardaron antes de agregar goalCompleted.
     */
    return {
      alias: saved.alias,
      age: Number(saved.age) || 0,
      level:
        saved.level === 'estratega' ||
        saved.level === 'creador'
          ? saved.level
          : 'explorador',
      avatar: saved.avatar ?? '',
      goal: saved.goal ?? '',
      goalName: saved.goalName ?? '',
      goalPrice: Math.max(0, Number(saved.goalPrice) || 0),
      goalKivunos: Math.max(0, Number(saved.goalKivunos) || 0),
      goalCompleted:
        saved.goalCompleted ?? false,
      xp: Math.max(0, Number(saved.xp) || 0),
      currentStreak: Math.max(0, Number(saved.currentStreak) || 0),
      bestStreak: Math.max(0, Number(saved.bestStreak) || 0),
      lastActivityDate:
        typeof saved.lastActivityDate === 'string'
          ? saved.lastActivityDate
          : '',
      completedLessons: migrateLessonIds(Array.isArray(saved.completedLessons)
        ? saved.completedLessons.filter(
            (id): id is string => typeof id === 'string'
          )
        : []),
      completedChallenges: migrateChallengeIds(
        Array.isArray(saved.completedChallenges)
          ? saved.completedChallenges.filter(
              (id): id is string => typeof id === 'string'
            )
          : []
      ),
      dailyChallengeCompletions: Array.isArray(saved.dailyChallengeCompletions)
        ? saved.dailyChallengeCompletions.reduce<NonNullable<KivunoChildState['dailyChallengeCompletions']>>(
            (completions, entry) => {
              if (
                entry &&
                typeof entry === 'object' &&
                /^\d{4}-\d{2}-\d{2}$/.test(entry.date) &&
                typeof entry.challengeId === 'string' &&
                !completions.some((item) => item.date === entry.date)
              ) {
                completions.push({
                  date: entry.date,
                  challengeId: migrateChallengeIds([entry.challengeId])[0],
                });
              }
              return completions;
            },
            []
          )
        : [],
      kivunos: Math.max(0, Number(saved.kivunos) || 0),
      savings: Math.max(0, Number(saved.savings) || 0),
      onboardingCompleted:
        saved.onboardingCompleted === true,
    };
  } catch (error) {
    console.error(
      'Error cargando estado KIVUNO:',
      error
    );

    return null;
  }
}

export async function clearChildState() {
  try {
    await AsyncStorage.removeItem(
      STORAGE_KEY
    );
  } catch (error) {
    console.error(
      'Error eliminando estado KIVUNO:',
      error
    );
  }
}
