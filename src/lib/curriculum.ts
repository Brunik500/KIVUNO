import type { KivunoLevel } from '@/types/domain';

export type CurriculumStage = {
  level: KivunoLevel;
  name: 'Descubre' | 'Administra' | 'Crea';
  ageRange: '6–8 años' | '9–12 años' | '13–15 años';
  ebook: 'Exploradores 1' | 'Exploradores 2' | 'Exploradores 3';
};

export type CurriculumUnitId = `E${1 | 2 | 3}-C${string}`;
export type CurriculumSkillId = string;

export type CurriculumActivityMetadata = {
  stage: CurriculumStage['name'];
  curriculumUnitId: CurriculumUnitId;
  skills: readonly CurriculumSkillId[];
  prerequisites?: readonly CurriculumUnitId[];
};

const curriculumByLevel: Record<KivunoLevel, CurriculumStage> = {
  explorador: {
    level: 'explorador',
    name: 'Descubre',
    ageRange: '6–8 años',
    ebook: 'Exploradores 1',
  },
  estratega: {
    level: 'estratega',
    name: 'Administra',
    ageRange: '9–12 años',
    ebook: 'Exploradores 2',
  },
  creador: {
    level: 'creador',
    name: 'Crea',
    ageRange: '13–15 años',
    ebook: 'Exploradores 3',
  },
};

export function getCurriculumStageForLevel(level: KivunoLevel): CurriculumStage {
  return curriculumByLevel[level];
}

function isValidUnitId(value: unknown): value is CurriculumUnitId {
  if (typeof value !== 'string') return false;
  const match = /^E([1-3])-C(\d{2})$/.exec(value);
  if (!match) return false;
  const ebookNumber = Number(match[1]);
  const chapter = Number(match[2]);
  const maxChapter = ebookNumber === 1 ? 20 : 18;
  return chapter >= 1 && chapter <= maxChapter;
}

export function isValidCurriculumMetadata(
  value: unknown,
  activityLevel?: KivunoLevel
): boolean {
  if (value === undefined) return true;
  if (!value || typeof value !== 'object') return false;

  const metadata = value as Partial<CurriculumActivityMetadata>;
  const stage = Object.values(curriculumByLevel).find((item) => item.name === metadata.stage);
  if (!stage || !isValidUnitId(metadata.curriculumUnitId)) return false;
  if (activityLevel && stage.level !== activityLevel) return false;

  const ebookNumber = Number(stage.ebook.match(/\d+$/)?.[0]);
  if (!metadata.curriculumUnitId.startsWith(`E${ebookNumber}-`)) return false;
  if (!Array.isArray(metadata.skills) || metadata.skills.length === 0) return false;
  if (metadata.skills.some((skill) => typeof skill !== 'string' || skill.trim().length === 0)) return false;
  if (new Set(metadata.skills).size !== metadata.skills.length) return false;

  if (metadata.prerequisites === undefined) return true;
  if (!Array.isArray(metadata.prerequisites)) return false;
  if (!metadata.prerequisites.every(isValidUnitId)) return false;
  if (metadata.prerequisites.includes(metadata.curriculumUnitId)) return false;
  return new Set(metadata.prerequisites).size === metadata.prerequisites.length;
}
