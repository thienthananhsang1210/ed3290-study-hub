import type { Card, Objective, Question } from '../types/study'
import { concepts, type Concept } from './concepts'
import { caseQuestions, essayQuestions } from './written'

function distractors(concept: Concept) {
  const others = concepts.filter((item) => item.id !== concept.id && item.chapter === concept.chapter)
  const offset = others.findIndex((item) => concepts.indexOf(item) > concepts.indexOf(concept))
  return Array.from({ length: 3 }, (_, i) => others[((offset < 0 ? 0 : offset) + i) % others.length])
}

const bank: Objective[] = concepts.flatMap((concept, index) => {
  const base = { chapter: concept.chapter, refs: concept.refs }
  const neighbors = distractors(concept)
  const choices = (result: string, key: number) => {
    const options = neighbors.map((d) => ({ text: d.title, reason: 'Phương án này dùng cho nội dung sau. ' + d.meaning }))
    options.splice(key, 0, { text: concept.title, reason: result })
    return options
  }
  const n = index % 4
  const m = (index * 3 + 1) % 4
  return [
    {
      ...base, id: `mc-${concept.id}-know`, kind: 'mc', difficulty: 'Cơ bản',
      prompt: `Khái niệm nào phù hợp với mô tả sau? ${concept.meaning}`,
      answer: n, choices: choices(concept.meaning,n), hint: 'Xác định đối tượng và động từ mô tả vai trò chính, rồi loại các khái niệm thuộc công đoạn khác.',
      explanation: `${concept.title}. ${concept.meaning}`,
    },
    {
      ...base, id: `mc-${concept.id}-apply`, kind: 'mc', difficulty: 'Trung bình',
      prompt: `${concept.situation} Cách gọi hoặc trọng tâm nào phù hợp nhất với tình huống?`,
      answer: m, choices: choices(concept.application,m),
      explanation: concept.application, hint: 'Gạch chân dữ kiện quyết định trong tình huống: ai làm, làm gì và để đạt mục tiêu nào.',
    },
    {
      ...base, id: `tf-${concept.id}`, kind: 'tf', difficulty: 'Trung bình',
      prompt: concept.statement, answer: concept.truth ? 0 : 1,
      choices: [{ text: 'Đúng', reason: concept.correction },{ text: 'Sai', reason: concept.correction }],
      explanation: concept.correction, hint: 'Kiểm tra xem phát biểu có áp dụng ngoài điều kiện mà tài liệu mô tả hay không.',
    },
  ]
})

export const bankQuestions: Question[] = [...bank, ...caseQuestions, ...essayQuestions]
export const questionsById = Object.fromEntries(bankQuestions.map((item) => [item.id,item]))
export const flashcards: Card[] = concepts.flatMap((concept) => [
  { id: `card-${concept.id}-meaning`, chapter: concept.chapter, front: `Em hiểu thế nào về ${concept.title.toLocaleLowerCase('vi')}?`, back: concept.meaning, refs: concept.refs },
  { id: `card-${concept.id}-transfer`, chapter: concept.chapter, front: `${concept.situation} Dấu hiệu nào quyết định cách phân tích?`, back: `${concept.title}. ${concept.application}`, refs: concept.refs },
])

export const kindLabels = { mc: 'Trắc nghiệm', tf: 'Đúng / sai', case: 'Vận dụng', essay: 'Tự luận' } as const
