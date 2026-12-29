import type { ChapterId, Objective, Question } from '../types/study'
import { exams } from '../data/exams'
import { bankQuestions, flashcards } from '../data/bank'
import { lessons } from '../data/lessons'
import { edWrittenIds, getRubric } from '../data/grading'
import { validEssay, validSavedGrade, type SavedGrade } from './grading'

export const STORAGE_KEY = 'ed3290.study-hub.v1'
export const DAY = 86400000
export type Rating = 'again' | 'near' | 'known'
export type Review = { rating: Rating; due: number; streak: number }
export type PracticeLog = { attempts: number; wrong: number; latest: number | null; correct: boolean | null; at: number; lastWrong: number | null }
export type Draft = { id: string; examId: string; started: number; deadline: number; answers: string[]; current: number }
export type Result = Draft & { submitted: number; reason: 'manual' | 'timeout'; rubric: number[][] }
export type Guided = { step: number; misses: number; done: boolean; remedial?: boolean }
export type Progress = {
  version: 1; theme: 'light' | 'dark'; completed: string[]; lastLesson: string | null
  practices: Record<string, PracticeLog>; cards: Record<string, Review>
  guides: Record<string, Guided>; draft: Draft | null; history: Result[]
  ai?: Record<string, SavedGrade[]>
  writtenDrafts?: Record<string, string>
}

export function initialProgress(): Progress {
  return { version: 1, theme: 'light', completed: [], lastLesson: null, practices: {}, cards: {}, guides: {}, draft: null, history: [] }
}

type JsonObject = Record<string, unknown>
const obj = (x: unknown): x is JsonObject => !!x && typeof x === 'object' && !Array.isArray(x)
const integer = (x: unknown): x is number => typeof x === 'number' && Number.isSafeInteger(x) && x >= 0
const lessonIds = new Set(lessons.map(({ id }) => id))
const questionIds = new Set(bankQuestions.map(({ id }) => id))
const cardIds = new Set(flashcards.map(({ id }) => id))

function validDraft(value: unknown): value is Draft {
  if (!obj(value) || typeof value.examId !== 'string' || typeof value.id !== 'string' || !value.id) return false
  const exam = exams.find(({ id }) => id === value.examId)
  return Boolean(exam && integer(value.started) && integer(value.deadline) && value.deadline === value.started + exam.minutes * 60000
    && integer(value.current) && value.current < exam.questions.length && Array.isArray(value.answers)
    && value.answers.length === exam.questions.length && value.answers.every((a) => typeof a === 'string' && a.length <= 24000))
}

function validResult(value: unknown): value is Result {
  if (!validDraft(value)) return false
  const result = value as Result
  const exam = exams.find(({ id }) => id === result.examId)
  return Boolean(exam && integer(result.submitted) && result.submitted >= result.started
    && (result.reason === 'manual' || result.reason === 'timeout') && Array.isArray(result.rubric)
    && result.rubric.length === exam.questions.length && result.rubric.every((entry, i) => Array.isArray(entry)
      && entry.length === exam.questions[i].question.rubric.length && entry.every((v) => [0, 0.5, 1].includes(v))))
}

export function parseProgress(json: string): Progress {
  const candidate: unknown = JSON.parse(json)
  if (!obj(candidate) || candidate.version !== 1 || !['light','dark'].includes(String(candidate.theme)) ||
      !Array.isArray(candidate.completed) || !candidate.completed.every((id) => typeof id === 'string' && lessonIds.has(id)) ||
      (candidate.lastLesson !== null && (typeof candidate.lastLesson !== 'string' || !lessonIds.has(candidate.lastLesson))) ||
      !obj(candidate.practices) || !obj(candidate.cards) || !obj(candidate.guides) ||
      (candidate.draft !== null && !validDraft(candidate.draft)) ||
      !Array.isArray(candidate.history) || !candidate.history.every(validResult)) throw new Error('Tệp sao lưu ED3290 không hợp lệ hoặc khác phiên bản.')

  for (const [id, item] of Object.entries(candidate.practices)) {
    const question = bankQuestions.find((q) => q.id === id)
    if (!questionIds.has(id) || !question || !obj(item) || !integer(item.attempts) || !item.attempts ||
        !integer(item.wrong) || item.wrong > item.attempts || !integer(item.at)) throw new Error('Dữ liệu luyện câu hỏi không hợp lệ.')
    if ('choices' in question ? (
      !integer(item.latest) || item.latest >= question.choices.length || typeof item.correct !== 'boolean' ||
      item.correct !== (item.latest === question.answer) ||
      (item.wrong > 0 ? !integer(item.lastWrong) || item.lastWrong >= question.choices.length || item.lastWrong === question.answer : item.lastWrong !== null)
    ) : (item.latest !== null || item.correct !== null || item.wrong !== 0 || item.lastWrong !== null)) throw new Error('Đáp án đã lưu không hợp lệ.')
  }
  for (const [id, item] of Object.entries(candidate.cards)) {
    if (!cardIds.has(id) || !obj(item) || !['again','near','known'].includes(String(item.rating)) || !integer(item.due) || !integer(item.streak)) {
      throw new Error('Dữ liệu flashcard không hợp lệ.')
    }
  }
  for (const [id, item] of Object.entries(candidate.guides)) {
    if (!lessonIds.has(id) || !obj(item) || !integer(item.step) || item.step > 3 || !integer(item.misses) || typeof item.done !== 'boolean' ||
        (item.remedial !== undefined && (typeof item.remedial !== 'boolean' || (item.remedial && item.step >= 3)))) {
      throw new Error('Dữ liệu học từng bước không hợp lệ.')
    }
  }
  const ids = candidate.history.map((r) => r.id)
  if (new Set(ids).size !== ids.length || (candidate.draft && ids.includes((candidate.draft as Draft).id))) throw new Error('Tệp chứa phiên thi trùng.')
  if (candidate.ai !== undefined && (!obj(candidate.ai) || !Object.entries(candidate.ai).every(([id, entries]) => {
    const rubric = getRubric('ed3290', id)
    return rubric && Array.isArray(entries) && entries.every((entry) => validSavedGrade(entry, rubric))
  }))) throw new Error('Dữ liệu chấm AI của ED3290 không hợp lệ.')
  if (candidate.writtenDrafts !== undefined && (!obj(candidate.writtenDrafts) ||
    !Object.entries(candidate.writtenDrafts).every(([id, draft]) => edWrittenIds.has(id) && validEssay(draft)))) {
    throw new Error('Bản nháp tự luận ED3290 không hợp lệ.')
  }
  return candidate as Progress
}

export function saveEdGrade(progress: Progress, id: string, grade: SavedGrade): Progress {
  const existing = progress.ai?.[id] ?? []
  return { ...progress, ai: { ...progress.ai, [id]: [...existing, grade] } }
}

export function schedule(previous: Review | undefined, rating: Rating, now = Date.now()): Review {
  const streak = rating === 'known' ? Math.min((previous?.streak ?? 0) + 1, 6) : 0
  const interval = rating === 'again' ? 10 * 60_000 : rating === 'near' ? DAY : DAY * Math.min(60, 3 * 2 ** (streak - 1))
  return { rating, due: now + interval, streak }
}

export function logPractice(progress: Progress, question: Question, choice: number | null, now = Date.now()): Progress {
  const last = progress.practices[question.id]
  const correct = 'choices' in question ? question.answer === choice : null
  return {
    ...progress, practices: { ...progress.practices, [question.id]: {
      attempts: (last?.attempts ?? 0) + 1,
      wrong: (last?.wrong ?? 0) + Number(correct === false), latest: choice, correct, at: now,
      lastWrong: correct === false ? choice : (last?.lastWrong ?? null),
    } },
  }
}

export function remaining(draft: Draft, now = Date.now()) {
  return Math.max(0, Math.ceil((draft.deadline - now) / 1000))
}

export function finishExam(progress: Progress, id: string, now = Date.now()): Progress {
  if (progress.draft?.id !== id) return progress
  const exam = exams.find((e) => e.id === progress.draft?.examId)
  if (!exam) return progress
  const draft = progress.draft
  const expired = now >= draft.deadline
  const result: Result = {
    ...draft, submitted: expired ? draft.deadline : now, reason: expired ? 'timeout' : 'manual',
    rubric: exam.questions.map(({ question }) => question.rubric.map(() => 0)),
  }
  return { ...progress, draft: null, history: [result, ...progress.history] }
}

export function chapterAccuracy(progress: Progress, chapter: ChapterId) {
  const logs = bankQuestions.filter((q): q is Objective => q.chapter === chapter && 'choices' in q)
    .map((q) => progress.practices[q.id]).filter(Boolean)
  return { checked: logs.length, correct: logs.filter((q) => q.correct).length }
}
