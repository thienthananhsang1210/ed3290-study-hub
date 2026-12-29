import type { Rubric } from '../data/grading'

export const MAX_ESSAY_LENGTH = 14_000
export const gradeStatuses = ['achieved', 'partial', 'missing', 'wrong'] as const
export type GradeStatus = typeof gradeStatuses[number]
export const statusLabels: Record<GradeStatus, string> = {
  achieved: 'Đã đạt', partial: 'Đạt một phần', missing: 'Còn thiếu', wrong: 'Sai',
}
type CriterionGrade = { id: string; score: number; note: string }
export type PointGrade = CriterionGrade & { status: GradeStatus; evidence: string }
export type Grade = {
  total: number
  criteria: CriterionGrade[]
  points: PointGrade[]
  feedback: string
  rewrite: string[]
  next: string[]
  uncertainty: string
}
export type SavedGrade = { id: string; at: number; essay: string; grade: Grade }

export const isObject = (input: unknown): input is Record<string, unknown> =>
  typeof input === 'object' && input !== null && !Array.isArray(input)
export const validTime = (input: unknown): input is number => Number.isSafeInteger(input) && Number(input) >= 0
export const validEssay = (input: unknown): input is string => typeof input === 'string' && input.length <= MAX_ESSAY_LENGTH
const shortText = (input: unknown, max: number, optional = false): input is string =>
  typeof input === 'string' && input.length <= max && (optional || Boolean(input.trim()))
const score = (input: unknown): input is number => validTime(input) && input <= 100
const normalizeEvidence = (value: string) => value.normalize('NFC').replace(/\s+/gu, ' ').trim()
const noteList = (input: unknown): input is string[] => Array.isArray(input) && input.length > 0
  && input.length <= 8 && input.every((item) => shortText(item, 500))
const exactKeys = (input: Record<string, unknown>, keys: string[]) =>
  Object.keys(input).length === keys.length && keys.every((key) => Object.hasOwn(input, key))

export function gradeTotal(rubric: Rubric, criteria: CriterionGrade[], points: CriterionGrade[]) {
  const weighted = (items: CriterionGrade[], rules: Rubric['points']) =>
    rules.reduce((sum, rule) => sum + rule.weight * (items.find(({ id }) => id === rule.id)?.score ?? 0), 0) /
    rules.reduce((sum, rule) => sum + rule.weight, 0)
  return Math.round(0.7 * weighted(points, rubric.points) + 0.3 * weighted(criteria, rubric.criteria)) / 10
}

export function validateGrade(input: unknown, rubric: Rubric, essay: string): Grade | null {
  if (!essay.trim() || !isObject(input) || !exactKeys(input, ['total', 'criteria', 'points', 'feedback', 'rewrite', 'next', 'uncertainty'])
      || !shortText(input.feedback, 1400) || !shortText(input.uncertainty, 650, true)
      || !noteList(input.rewrite) || !noteList(input.next)) return null
  const readSet = (list: unknown, rules: Rubric['points'], keyNames: string[]) =>
    Array.isArray(list) && list.length === rules.length && rules.every((rule) => list.filter((item) => isObject(item) && item.id === rule.id).length === 1)
      && list.every((item) => isObject(item) && exactKeys(item, keyNames) && score(item.score) && shortText(item.note, 650))
  if (!readSet(input.criteria, rubric.criteria, ['id', 'score', 'note'])
      || !readSet(input.points, rubric.points, ['id', 'score', 'note', 'status', 'evidence'])) return null
  const points = input.points as PointGrade[]
  const body = normalizeEvidence(essay)
  for (const point of points) {
    if (!gradeStatuses.includes(point.status) || !shortText(point.evidence, 450, point.status === 'missing')) return null
    if (point.status === 'missing' && (point.score !== 0 || point.evidence !== '')) return null
    if (point.status === 'wrong' && point.score !== 0) return null
    if (point.status === 'partial' && (point.score < 1 || point.score > 74)) return null
    if (point.status === 'achieved' && point.score < 75) return null
    if (point.evidence && !body.includes(normalizeEvidence(point.evidence))) return null
  }
  const criteria = input.criteria as CriterionGrade[]
  const total = gradeTotal(rubric, criteria, points)
  const coverage = criteria.find(({ id }) => id === 'coverage')?.score ?? 0
  if (points.every(({ score }) => score === 0) && coverage !== 0) return null
  if (typeof input.total !== 'number' || !Number.isFinite(input.total) || Math.abs(input.total - total) > 1e-8 || total < 0 || total > 10) return null
  return { total, criteria, points, feedback: input.feedback, rewrite: input.rewrite, next: input.next, uncertainty: input.uncertainty }
}

export function validSavedGrade(input: unknown, rubric: Rubric): input is SavedGrade {
  return isObject(input) && shortText(input.id, 100) && validTime(input.at) && validEssay(input.essay)
    && Boolean(validateGrade(input.grade, rubric, input.essay))
}
