const clean = (v) => (v === null || v === undefined ? '' : String(v).trim());

const FEMALE_TEACHER_NAMES = new Set([
  'pooja', 'priya', 'ananya', 'sunita', 'anita', 'neha', 'rekha', 'meena',
  'kavita', 'seema', 'geeta', 'mamta', 'archana', 'vandana', 'shashi', 'jyoti',
  'swati', 'nidhi', 'divya', 'kiran', 'pushpa', 'usha', 'babita', 'sapna',
  'arti', 'rani', 'suman', 'renu', 'alka', 'shobha', 'asha', 'preeti', 'kirti',
  'shalini', 'pallavi', 'shweta', 'ritu', 'sonam', 'deepa', 'rashmi',
]);

export function formatTeacherHonorific(teacher) {
  const raw = clean(teacher?.name) || 'Mentor';
  const gender = clean(teacher?.gender).toLowerCase();
  const isFemale =
    gender === 'female' ||
    gender === 'f' ||
    /\b(ma'?am|mam|madam|mrs\.?|ms\.?|miss)\b/i.test(raw);

  const stripped = raw
    .replace(/^(mr\.?|mrs\.?|ms\.?|miss|dr\.?|prof\.?)\s+/i, '')
    .replace(/\s+\b(sir|ma'?am|mam|madam)\b\.?$/i, '')
    .trim();

  const parts = stripped.split(/\s+/).filter(Boolean);
  let baseName = parts[0] || stripped || 'Mentor';
  if (parts.length > 1 && /^[A-Za-z]\.?$/.test(parts[0])) {
    baseName = `${parts[0]} ${parts[1]}`;
  }

  const firstWord = (parts[0] || '').replace(/\./g, '').toLowerCase();
  const honorific = isFemale || FEMALE_TEACHER_NAMES.has(firstWord) ? "Ma'am" : 'Sir';

  return {
    shortName: `${baseName} ${honorific}`,
    fullName: raw,
  };
}
