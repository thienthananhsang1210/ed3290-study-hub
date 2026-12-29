export type ChapterId = 0 | 1 | 2 | 3 | 4
export type SourceId = 'lecture' | 'sheet23' | 'exam23' | 'sheet25' | 'map25'
export type Reference = { source: SourceId; locator: string }
export type Difficulty = 'Cơ bản' | 'Trung bình' | 'Nâng cao'
export type QuestionKind = 'mc' | 'tf' | 'case' | 'essay'
export type Choice = { text: string; reason: string }
export type Criteria = { label: string; weight: number }

type BaseQuestion = {
  id: string
  chapter: ChapterId
  difficulty: Difficulty
  prompt: string
  hint: string
  refs: Reference[]
}

export type Objective = BaseQuestion & {
  kind: 'mc' | 'tf'
  choices: Choice[]
  answer: number
  explanation: string
}

export type Written = BaseQuestion & {
  kind: 'case' | 'essay'
  model: string[]
  rubric: Criteria[]
}

export type Question = Objective | Written
export type Card = { id: string; chapter: ChapterId; front: string; back: string; refs: Reference[] }
export type ExamQuestion = { question: Written; points: number }
export type Exam = {
  id: string
  kind: 'archive' | 'practice'
  title: string
  description: string
  minutes: number
  questions: ExamQuestion[]
  instructions?: string
  refs: Reference[]
}
