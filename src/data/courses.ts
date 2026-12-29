import { BookOpen, BookText, ClipboardList, FileText, Layers3, Map, SlidersHorizontal } from 'lucide-react'
import { lessons } from './lessons'
import { historyQuestions } from './history'
import { historyLink } from '../utils/history-progress'

export const courses = [
  { id: 'ed3290', name: 'Công nghệ dạy học', label: 'ED3290', color: 'blue', path: '#/ed3290',
    description: 'Bài học theo chương, thẻ ghi nhớ, ngân hàng câu hỏi và đề thi thử.',
    unit: 'bài học', total: lessons.length, icon: BookOpen },
  { id: 'lich-su', name: 'Lịch sử Đảng Cộng sản Việt Nam', label: 'Lịch sử Đảng', color: 'red', path: '#/lich-su',
    description: 'Học theo đề cương, ôn dòng thời gian và luyện viết tự luận.',
    unit: 'câu đề cương', total: historyQuestions.length, icon: BookText },
] as const

export const historyNav = [
  { title: 'HỌC TẬP', items: [
    ['', 'Đề cương tự luận', BookOpen], ['the', 'Flashcards', Layers3], ['dong-thoi-gian', 'Dòng thời gian', Map],
  ] },
  { title: 'LUYỆN THI', items: [
    ['thi', 'Thi thử tự luận', FileText], ['loi-sai', 'Sổ tay lỗi sai', ClipboardList], ['du-lieu', 'Dữ liệu học tập', SlidersHorizontal],
  ] },
] as const
export const historySearch = historyQuestions.map((q) => ({
  title: `Câu ${q.id} · ${q.title}`, category: q.prompt, link: historyLink('cau', q.id),
}))
