import assert from 'node:assert/strict';
import test from 'node:test';

import { getCurriculumStageForLevel, isValidCurriculumMetadata } from '../src/lib/curriculum.ts';
import { getLevelForAge } from '../src/lib/age.ts';
import { lessonCatalog } from '../src/lib/lessons.ts';
import { challengeCatalog } from '../src/lib/challenges.ts';

const ageCases = [
  [6, 'explorador', 'Descubre', '6–8 años', 'Exploradores 1'],
  [8, 'explorador', 'Descubre', '6–8 años', 'Exploradores 1'],
  [9, 'estratega', 'Administra', '9–12 años', 'Exploradores 2'],
  [12, 'estratega', 'Administra', '9–12 años', 'Exploradores 2'],
  [13, 'creador', 'Crea', '13–15 años', 'Exploradores 3'],
  [15, 'creador', 'Crea', '13–15 años', 'Exploradores 3'],
];

test('edades límite se asignan al nivel y etapa curricular existentes', () => {
  for (const [age, level, name, ageRange, ebook] of ageCases) {
    const stage = getCurriculumStageForLevel(getLevelForAge(age));
    assert.equal(getLevelForAge(age), level);
    assert.deepEqual(stage, { level, name, ageRange, ebook });
    assert.deepEqual(getCurriculumStageForLevel(level), stage);
  }
});

test('metadatos curriculares son opcionales y validan etapa, unidad, habilidades y prerrequisitos', () => {
  const valid = {
    stage: 'Descubre',
    curriculumUnitId: 'E1-C04',
    skills: ['comparación', 'decisión'],
    prerequisites: ['E1-C02'],
  };

  assert.equal(isValidCurriculumMetadata(undefined), true);
  assert.equal(isValidCurriculumMetadata(valid, 'explorador'), true);
  assert.equal(isValidCurriculumMetadata(valid, 'estratega'), false);
  assert.equal(isValidCurriculumMetadata({ ...valid, curriculumUnitId: 'E2-C04' }), false);
  assert.equal(isValidCurriculumMetadata({ ...valid, curriculumUnitId: 'E1-C21' }), false);
  assert.equal(isValidCurriculumMetadata({ ...valid, skills: [''] }), false);
  assert.equal(isValidCurriculumMetadata({ ...valid, skills: ['ahorro', 'ahorro'] }), false);
  assert.equal(isValidCurriculumMetadata({ ...valid, prerequisites: ['E1-C04'] }), false);
  assert.equal(isValidCurriculumMetadata({ ...valid, prerequisites: ['E1-C02', 'E1-C02'] }), false);
});

test('asociaciones existentes son válidas y coherentes con su etapa', () => {
  const activities = [...lessonCatalog, ...challengeCatalog];
  for (const activity of activities) {
    if (!activity.curriculum) continue;
    assert.equal(activity.curriculum.stage, getCurriculumStageForLevel(activity.level).name, activity.id);
    assert.equal(isValidCurriculumMetadata(activity.curriculum, activity.level), true, activity.id);
  }
});

test('las asociaciones usan unidades exactas y conservan todos los IDs actuales', () => {
  const lessonIds = [
    'explorer-money-basics', 'explorer-save-for-later', 'explorer-needs-and-wants', 'explorer-buy-and-change',
    'strategist-budget-basics', 'strategist-wait-or-buy', 'strategist-plan-a-goal',
    'creator-costs-and-profit', 'creator-evaluate-opportunity', 'creator-plan-project',
  ];
  const challengeIds = [
    'challenge-observe-decision', 'challenge-think-before-spending', 'challenge-need-vs-want',
    'strategist-mini-budget', 'strategist-compare-options', 'strategist-plan-week',
    'creator-calculate-opportunity', 'creator-detect-risk', 'creator-improve-idea',
  ];
  const expectedLessons = {
    'explorer-money-basics': 'E1-C02',
    'explorer-save-for-later': 'E1-C11',
    'explorer-needs-and-wants': 'E1-C07',
    'explorer-buy-and-change': 'E1-C05',
    'strategist-budget-basics': 'E2-C04',
    'strategist-plan-a-goal': 'E2-C05',
    'creator-costs-and-profit': 'E3-C09',
    'creator-evaluate-opportunity': 'E3-C14',
  };
  const expectedChallenges = {
    'challenge-observe-decision': 'E1-C07',
    'challenge-think-before-spending': 'E1-C10',
    'challenge-need-vs-want': 'E1-C07',
    'strategist-mini-budget': 'E2-C04',
    'strategist-compare-options': 'E2-C07',
    'strategist-plan-week': 'E2-C04',
    'creator-calculate-opportunity': 'E3-C09',
    'creator-detect-risk': 'E3-C14',
    'creator-improve-idea': 'E3-C03',
  };

  assert.deepEqual(lessonCatalog.map(({ id }) => id), lessonIds);
  assert.deepEqual(challengeCatalog.map(({ id }) => id), challengeIds);
  assert.deepEqual(Object.fromEntries(lessonCatalog.filter(({ curriculum }) => curriculum).map(({ id, curriculum }) => [id, curriculum.curriculumUnitId])), expectedLessons);
  assert.deepEqual(Object.fromEntries(challengeCatalog.filter(({ curriculum }) => curriculum).map(({ id, curriculum }) => [id, curriculum.curriculumUnitId])), expectedChallenges);
  assert.equal(lessonCatalog.find(({ id }) => id === 'strategist-wait-or-buy').curriculum, undefined);
  assert.equal(lessonCatalog.find(({ id }) => id === 'creator-plan-project').curriculum, undefined);
});
