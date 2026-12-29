import { historyCards, historyIds, historyQuestions, type HistoryId } from '../data/history'
import { getRubric } from '../data/grading'
import type { Review } from './progress'
import { isObject, validEssay, validSavedGrade, validTime, type SavedGrade } from './grading'

export const HISTORY_KEY = 'history.study-hub.v1'
export const historyLink = (page = '', id = '') => `#/lich-su${page ? `/${page}` : ''}${id ? `/${id}` : ''}`
export const normalizeHistory = (input: string) =>
  input.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').trim()
export type SelfReview = { id: string; at: number; essay: string; marks: Record<string, number>; total: number }
export type Attempt = ({ method: 'self' } & SelfReview) | ({ method: 'ai'; total: number } & SavedGrade)
export type EssayDraft = { text: string; seconds: number }
export type MockDraft = { id: string; questions: HistoryId[]; started: number; deadline: number; answers: string[]; current: number }
export type MockResult = MockDraft & { submitted: number; reason: 'manual' | 'timeout'; reviews: Partial<Record<HistoryId, Attempt[]>> }
export type HistoryProgress = {
  version: 1
  completed: HistoryId[]
  last: HistoryId | null
  drafts: Partial<Record<HistoryId, EssayDraft>>
  attempts: Partial<Record<HistoryId, Attempt[]>>
  cards: Record<string, Review>
  drills: Record<string, boolean>
  mock: MockDraft | null
  exams: MockResult[]
}
export const initialHistory = (): HistoryProgress => ({
  version: 1, completed: [], last: null, drafts: {}, attempts: {}, cards: {}, drills: {}, mock: null, exams: [],
})
const ids = new Set<string>(historyIds)
const cardIds = new Set(historyCards.map(({ id }) => id))
const drillIds = new Set([...historyCards.map(({ id }) => `cloze-${id}`), ...historyIds.map((id) => `outline-${id}`), 'timeline'])
const questionId = (input: unknown): input is HistoryId => typeof input === 'string' && ids.has(input)
const validId = (input: unknown) => typeof input === 'string' && /^[\w-]{1,100}$/.test(input)
const recordOf = (input: unknown, validate: (key: string, value: unknown) => boolean) =>
  isObject(input) && Object.entries(input).every(([key, value]) => validate(key, value))
const unique = (items: unknown[]) => new Set(items).size === items.length

export function selfTotal(id: HistoryId, marks: Record<string, number>) {
  const points = historyQuestions.find((q) => q.id === id)!.points
  return Math.round(100 * points.reduce((sum, point) => sum + point.weight * (marks[point.id] ?? 0), 0) /
    points.reduce((sum, point) => sum + point.weight, 0)) / 10
}
function validAttempt(input: unknown, id: HistoryId): input is Attempt {
  if (!isObject(input) || !validId(input.id) || !validTime(input.at) || !validEssay(input.essay)
    || !input.essay.trim() || typeof input.total !== 'number') return false
  const rubric = getRubric('lich-su', id)!
  const total = input.total
  if (input.method === 'ai') return validSavedGrade(input, rubric) && total === input.grade.total
  const marks = input.marks
  return input.method === 'self' && isObject(marks) && Object.keys(marks).length === rubric.points.length
    && rubric.points.every(({ id: point }) => marks[point] === 0 || marks[point] === 0.5 || marks[point] === 1)
    && input.total === selfTotal(id, marks as Record<string, number>)
}
function validMock(input: unknown): input is MockDraft {
  return isObject(input) && validId(input.id) && Array.isArray(input.questions) && unique(input.questions) &&
    input.questions.length > 0 && input.questions.every(questionId) &&
    validTime(input.started) && validTime(input.deadline) && input.deadline - input.started >= 60_000 &&
    input.deadline - input.started <= 180 * 60_000 && (input.deadline - input.started) % 60_000 === 0 &&
    validTime(input.current) && input.current < input.questions.length &&
    Array.isArray(input.answers) && input.answers.length === input.questions.length && input.answers.every(validEssay)
}
function validMockResult(input: unknown): input is MockResult {
  if (!validMock(input)) return false
  const result = input as MockResult
  return validTime(result.submitted) && result.submitted >= result.started && result.submitted <= result.deadline &&
    (result.reason === 'manual' || (result.reason === 'timeout' && result.submitted === result.deadline)) &&
    recordOf(result.reviews, (id, list) => questionId(id) && result.questions.includes(id) && Array.isArray(list) &&
      list.every((review) => validAttempt(review, id) && review.essay === result.answers[result.questions.indexOf(id)]) &&
      unique(list.map((review: Attempt) => review.id)))
}
export function parseHistory(json: string): HistoryProgress {
  const value: unknown = JSON.parse(json)
  if (!isObject(value) || value.version !== 1 || !Array.isArray(value.completed) ||
      !value.completed.every(questionId) || !unique(value.completed) || !(value.last === null || questionId(value.last)) ||
      !recordOf(value.drafts, (id, draft) => questionId(id) && isObject(draft) && validEssay(draft.text) && validTime(draft.seconds)) ||
      !recordOf(value.attempts, (id, entries) => questionId(id) && Array.isArray(entries) &&
        entries.every((review) => validAttempt(review, id)) && unique(entries.map((review: Attempt) => review.id))) ||
      !recordOf(value.cards, (id, card) => cardIds.has(id) && isObject(card) &&
        ['again', 'near', 'known'].includes(String(card.rating)) && validTime(card.due) && validTime(card.streak) && card.streak <= 6) ||
      !recordOf(value.drills, (id, outcome) => drillIds.has(id) && typeof outcome === 'boolean') ||
      !(value.mock === null || validMock(value.mock)) || !Array.isArray(value.exams) || !value.exams.every(validMockResult) ||
      !unique(value.exams.map(({ id }) => id)) || (value.mock && value.exams.some(({ id }) => id === (value.mock as MockDraft).id))) {
    throw new Error('Tệp tiến độ Lịch sử Đảng không hợp lệ hoặc khác phiên bản.')
  }
  return value as HistoryProgress
}
export function submitMock(state: HistoryProgress, id: string, now: number) {
  const draft = state.mock
  if (!draft || draft.id !== id) return state
  const result: MockResult = {
    ...draft, submitted: Math.max(draft.started, Math.min(now, draft.deadline)),
    reason: now >= draft.deadline ? 'timeout' : 'manual', reviews: {},
  }
  return { ...state, mock: null, exams: [result, ...state.exams] }
}
export function saveAttempt(state: HistoryProgress, id: HistoryId, attempt: Attempt, examId?: string): HistoryProgress {
  const insert = (previous: Attempt[] = []) => previous.some((item) => item.id === attempt.id) ? previous : [...previous, attempt]
  if (examId && !state.exams.some((exam) => exam.id === examId && exam.answers[exam.questions.indexOf(id)] === attempt.essay)) return state
  return {
    ...state, attempts: { ...state.attempts, [id]: insert(state.attempts[id]) },
    exams: examId ? state.exams.map((exam) => exam.id === examId ?
      { ...exam, reviews: { ...exam.reviews, [id]: insert(exam.reviews[id]) } } : exam) : state.exams,
  }
}
export function priority(state: HistoryProgress, id: HistoryId, now = Date.now()) {
  const latest = state.attempts[id]?.at(-1)
  const cards = historyCards.filter((card) => card.question === id)
  const weak = cards.filter((card) => state.cards[card.id]?.rating === 'again').length
  const due = cards.filter((card) => (state.cards[card.id]?.due ?? 0) <= now).length
  return (latest ? (10 - latest.total) * 8 : 92) + weak * 7 + due * 2 + (state.completed.includes(id) ? 0 : 4)
}
export function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[k]] = [result[k], result[i]]
  }
  return result
}
