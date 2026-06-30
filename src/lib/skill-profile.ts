export type SkillProfilePoint = {
  key: string;
  label: string;
  value: number;
};

export type SkillProfile = {
  experienceLevel: 'beginner' | 'some' | 'advanced';
  skills: SkillProfilePoint[];
  totalXp: number;
  summary: string;
  focusSkills: string[];
};

const skillAxes = [
  { key: 'line', label: '線画', keywords: ['線画', '人物', '顔', '手', 'ポーズ', '骨格理解', '筋肉理解', 'デフォルメ'] },
  { key: 'color', label: '色彩', keywords: ['色彩', '配色', 'ライティング', '色塗り', '質感表現'] },
  { key: 'composition', label: '構図', keywords: ['構図', '情報整理', '視線誘導', 'ストーリー性', '背景'] },
  { key: 'perspective', label: 'パース', keywords: ['パース', '空気遠近法', '立体感', '背景'] },
  { key: 'character', label: '人物', keywords: ['人物', '人体', '骨格理解', '筋肉理解', '顔', '手', 'ポーズ'] },
  { key: 'detail', label: '背景/質感', keywords: ['背景', '質感表現', 'デフォルメ', '衣装デザイン', 'キャラクターデザイン'] },
] as const;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function getAverageRating(skillRatings: Record<string, number> | undefined, keywords: readonly string[]) {
  const ratings = keywords
    .map((keyword) => skillRatings?.[keyword])
    .filter((value): value is number => typeof value === 'number');

  if (ratings.length === 0) {
    return 3;
  }

  return ratings.reduce((sum, value) => sum + value, 0) / ratings.length;
}

export function getSkillProfile(survey?: { experienceLevel?: string; skillRatings?: Record<string, number> | null } | null): SkillProfile {
  const experienceLevel = (survey?.experienceLevel as 'beginner' | 'some' | 'advanced' | undefined) ?? 'beginner';
  const skillRatings = survey?.skillRatings ?? {};
  const ratingValues = Object.values(skillRatings).filter((value): value is number => typeof value === 'number');
  const averageSkillScore = ratingValues.length > 0 ? ratingValues.reduce((sum, value) => sum + value, 0) / ratingValues.length : 0;
  const isAdvanced = experienceLevel === 'advanced' || averageSkillScore >= 4.2;
  const isSome = experienceLevel === 'some' || (averageSkillScore >= 2.8 && averageSkillScore < 4.2);

  const resolvedLevel: 'beginner' | 'some' | 'advanced' = isAdvanced ? 'advanced' : isSome ? 'some' : 'beginner';

  if (resolvedLevel === 'beginner' || Object.keys(skillRatings).length === 0) {
    const skills = skillAxes.map((axis) => ({ key: axis.key, label: axis.label, value: 1 }));

    return {
      experienceLevel: 'beginner',
      skills,
      totalXp: 90,
      summary: '未経験のため、基礎を一つずつ積み上げる学習に最適な状態です。',
      focusSkills: ['線画', '構図'],
    };
  }

  const skills = skillAxes.map((axis) => {
    const average = getAverageRating(skillRatings, axis.keywords);
    const value = resolvedLevel === 'advanced'
      ? clamp(1 + (average - 1) * 0.95, 1, 5)
      : clamp(1 + (average - 1) * 0.8, 1, 5);

    return {
      key: axis.key,
      label: axis.label,
      value: Number(value.toFixed(1)),
    };
  });

  const averageValue = skills.reduce((sum, skill) => sum + skill.value, 0) / skills.length;
  const baseXp = resolvedLevel === 'advanced' ? 260 : 180;
  const totalXp = Math.round(baseXp + (averageValue - 1) * 60);
  const focusSkills = [...skills]
    .sort((a, b) => a.value - b.value)
    .slice(0, 2)
    .map((skill) => skill.label);

  return {
    experienceLevel: resolvedLevel,
    skills,
    totalXp,
    summary: experienceLevel === 'advanced'
      ? 'かなりの経験があり、細部の強化と発展的な課題に向いています。'
      : '少し経験があり、弱点を補いながら安定した成長を狙うのに向いています。',
    focusSkills,
  };
}
