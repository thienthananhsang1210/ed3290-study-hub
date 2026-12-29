import { caseQuestions, essayQuestions } from './written'
import { exams } from './exams'
import { historyQuestions, type Point } from './history'

export type CourseId = 'ed3290' | 'lich-su'
export type Rubric = { prompt: string; answer: string[]; scope: string; points: Point[]; criteria: Point[] }
export const historyCriteria: Point[] = [
  { id: 'accuracy', label: 'Kiến thức', detail: 'Độ chính xác của các nhận định lịch sử.', weight: 32 },
  { id: 'coverage', label: 'Độ đầy đủ', detail: 'Mức bao quát các luận điểm bắt buộc.', weight: 30 },
  { id: 'chronology', label: 'Sự kiện và mốc thời gian', detail: 'Mốc, trình tự và tên gọi đúng ở những chỗ phù hợp với câu hỏi.', weight: 18 },
  { id: 'argument', label: 'Lập luận và trình bày', detail: 'Giải thích ý nghĩa, liên hệ nguyên nhân và kết quả, bố cục rõ ràng.', weight: 20 },
]
const edCriteria: Point[] = [
  { id: 'accuracy', label: 'Độ chính xác chuyên môn', detail: 'Sử dụng đúng khái niệm công nghệ dạy học.', weight: 40 },
  { id: 'coverage', label: 'Độ đầy đủ', detail: 'Bao quát yêu cầu chính của câu hỏi.', weight: 30 },
  { id: 'argument', label: 'Lập luận và vận dụng', detail: 'Giải thích lựa chọn, minh chứng và cách vận dụng phù hợp bối cảnh.', weight: 30 },
]
const written = [...caseQuestions, ...essayQuestions, ...exams.flatMap((exam) => exam.questions.map(({ question }) => question))]
export const edWrittenIds = new Set(written.map(({ id }) => id))

export function getRubric(course: CourseId, id: string): Rubric | undefined {
  if (course === 'lich-su') {
    const question = historyQuestions.find((q) => q.id === id)
    if (!question) return
    return {
      prompt: question.prompt,
      answer: question.sections.flatMap(({ title, body }) => [title, ...body]),
      scope: 'Chấm các luận điểm bắt buộc trong points. ' + (id === '3' ? 'Bỏ so sánh Luận cương tháng 10/1930. ' : '')
        + (id === '15' ? 'Hạn chế và kinh nghiệm là phần bổ sung. ' : '')
        + (id === '6' ? 'Không yêu cầu ghi chính xác ngày của Chỉ thị Toàn dân kháng chiến. ' : '')
        + 'Các ý bổ sung: ' + question.additional.map(({ title, detail }) => `${title}: ${detail}`).join(' / '),
      points: question.points, criteria: historyCriteria,
    }
  }
  const question = written.find((q) => q.id === id)
  if (!question) return
  return {
    prompt: question.prompt, answer: question.model, scope: 'Đánh giá theo yêu cầu câu hỏi và checklist ED3290. Chấp nhận ví dụ và cách diễn đạt tương đương.',
    points: question.rubric.map(({ label, weight }, index) => ({ id: `p${index + 1}`, label, detail: label, weight })),
    criteria: edCriteria,
  }
}
