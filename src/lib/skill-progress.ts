export type SkillProgress = Record<string, number>;

const STORAGE_KEY = 'illust-skill-progress';

export function readSkillProgress(): SkillProgress {
  if (typeof window === 'undefined') return {};

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function writeSkillProgress(progress: SkillProgress) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function addSkillProgress(progress: SkillProgress, gains: Record<string, number>): SkillProgress {
  const next = { ...progress };
  Object.entries(gains).forEach(([key, value]) => {
    next[key] = (next[key] || 0) + value;
  });
  return next;
}
