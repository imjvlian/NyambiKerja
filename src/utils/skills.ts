export const skillLevels = ['Pemula', 'Menengah', 'Mahir', 'Ahli'] as const;
export type SkillLevel = typeof skillLevels[number];
export type Skill = { name: string; level?: SkillLevel };

function skillKey(name: string) {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function addSkills(skills: Skill[], input: string) {
  const existing = new Set(skills.map(item => skillKey(item.name)));
  const additions = readSkills(input.split(',')).filter(item => !existing.has(skillKey(item.name)));
  return [...additions, ...skills];
}

export function readSkills(names: string[], ratings: Skill[] = []): Skill[] {
  const levels = new Map(ratings.map(skill => [skillKey(skill.name), skill.level]));
  const unique = new Map<string, Skill>();
  for (const raw of names) {
    const name = raw.trim().replace(/\s+/g, ' ');
    const key = skillKey(name);
    if (key && !unique.has(key)) unique.set(key, { name, level: levels.get(key) });
  }
  return [...unique.values()];
}

export function toggleLevel(skills: Skill[], name: string, level: SkillLevel) {
  return skills.map(item => item.name === name
    ? { ...item, level: item.level === level ? undefined : level }
    : item);
}

export function skillProfile(skills: Skill[]) {
  return {
    skills: skills.map(item => item.name),
    skillRatings: skills.filter(item => item.level),
  };
}
