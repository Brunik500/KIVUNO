import { getChallengesForLevel, type Challenge } from '@/lib/challenges';
import { getLessonsForLevel, type Lesson } from '@/lib/lessons';
import type { KivunoLevel } from '@/types/domain';

export type ProgressStatus = 'Empezando' | 'En camino' | 'Avanzando' | 'Dominado';
export type ActivityState = 'completed' | 'available' | 'locked';

export type LevelProgress<T extends { id: string }> = {
  activities: readonly T[];
  completedCount: number;
  total: number;
  status: ProgressStatus;
};

function getStatus(completedCount: number, total: number): ProgressStatus {
  if (total > 0 && completedCount >= total) return 'Dominado';
  if (completedCount === 2) return 'Avanzando';
  if (completedCount === 1) return 'En camino';
  return 'Empezando';
}

function getProgress<T extends { id: string }>(activities: readonly T[], completedIds: readonly string[]): LevelProgress<T> {
  const completed = new Set(completedIds);
  const completedCount = activities.filter((activity) => completed.has(activity.id)).length;
  return { activities, completedCount, total: activities.length, status: getStatus(completedCount, activities.length) };
}

function isUnlocked<T extends { id: string }>(activityId: string, activities: readonly T[], completedIds: readonly string[]) {
  const index = activities.findIndex((activity) => activity.id === activityId);
  if (index < 0) return false;
  if (completedIds.includes(activityId) || index === 0) return true;
  return completedIds.includes(activities[index - 1].id);
}

function getState<T extends { id: string }>(activityId: string, activities: readonly T[], completedIds: readonly string[]): ActivityState {
  if (completedIds.includes(activityId)) return 'completed';
  return isUnlocked(activityId, activities, completedIds) ? 'available' : 'locked';
}

function getNextUnlocked<T extends { id: string }>(activities: readonly T[], completedIds: readonly string[]) {
  return activities.find((activity) => !completedIds.includes(activity.id) && isUnlocked(activity.id, activities, completedIds));
}

export function getLessonProgress(level: KivunoLevel, completedIds: readonly string[]) {
  return getProgress(getLessonsForLevel(level), completedIds);
}

export function getChallengeProgress(level: KivunoLevel, completedIds: readonly string[]) {
  return getProgress(getChallengesForLevel(level), completedIds);
}

export function isLessonUnlocked(lessonId: string, level: KivunoLevel, completedIds: readonly string[]) {
  return isUnlocked(lessonId, getLessonsForLevel(level), completedIds);
}

export function isChallengeUnlocked(challengeId: string, level: KivunoLevel, completedIds: readonly string[]) {
  return isUnlocked(challengeId, getChallengesForLevel(level), completedIds);
}

export function getLessonState(lessonId: string, level: KivunoLevel, completedIds: readonly string[]) {
  return getState(lessonId, getLessonsForLevel(level), completedIds);
}

export function getChallengeState(challengeId: string, level: KivunoLevel, completedIds: readonly string[]) {
  return getState(challengeId, getChallengesForLevel(level), completedIds);
}

export function getNextUnlockedLesson(level: KivunoLevel, completedIds: readonly string[]): Lesson | undefined {
  return getNextUnlocked(getLessonsForLevel(level), completedIds);
}

export function getNextUnlockedChallenge(level: KivunoLevel, completedIds: readonly string[]): Challenge | undefined {
  return getNextUnlocked(getChallengesForLevel(level), completedIds);
}
