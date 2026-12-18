export const TRACKED_SKILLS: readonly string[] = [
  'sql',
  'python',
  'react',
  'typescript',
  'javascript',
  'node.js',
  'express',
  'fastapi',
  'mysql',
  'postgresql',
  'sqlite',
  'power bi',
  'excel',
  'pandas',
  'numpy',
  'matplotlib',
  'tableau',
  'redis',
  'kafka',
  'docker',
  'kubernetes',
  'aws',
  'gcp',
  'spark',
  'pytorch',
  'tensorflow',
  'scikit-learn',
  'machine learning',
  'generative ai',
  'rag',
  'llm',
  'eda',
  'data visualization',
  'git',
  'java',
  'c++',
]

export interface SkillMatchResult {
  mentioned: string[]
  matched: string[]
  missing: string[]
  score: number | null
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildTermRegex(skill: string): RegExp {
  const escaped = escapeRegExp(skill)
  return new RegExp(`(?:^|[^a-z0-9_+#])${escaped}(?=$|[^a-z0-9_+#])`, 'i')
}

const SKILL_REGEXES = new Map<string, RegExp>(
  TRACKED_SKILLS.map((skill) => [skill, buildTermRegex(skill)]),
)

export function matchJobSkills(
  jobText: string,
  candidateSkills: readonly string[],
): SkillMatchResult {
  const candidateSet = new Set(candidateSkills.map((skill) => skill.toLowerCase()))
  const mentioned: string[] = []
  const matched: string[] = []
  const missing: string[] = []

  for (const skill of TRACKED_SKILLS) {
    const regex = SKILL_REGEXES.get(skill)
    if (!regex) continue
    if (regex.test(jobText)) {
      mentioned.push(skill)
      if (candidateSet.has(skill)) {
        matched.push(skill)
      } else {
        missing.push(skill)
      }
    }
  }

  const score =
    mentioned.length === 0 ? null : Math.round((matched.length / mentioned.length) * 100)

  return { mentioned, matched, missing, score }
}
