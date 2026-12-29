import type { Reference } from '../types/study'

export const sources = {
  lecture: { title: 'Bai giang CNDH_sua.pdf', role: 'Nguồn lý thuyết chính', pages: 148 },
  sheet23: { title: '[ED3290_2023.1]_Cheatsheets.pdf', role: 'Đề cương trọng tâm', pages: 60 },
  exam23: { title: '[ED3290_2023.1]_Đề thi CNDH.pdf', role: 'Ba trang scan được đọc và chép lại', pages: 3 },
  sheet25: { title: '[ED3290_2025.1]_Cheatsheets Công nghệ dạy học.pdf', role: 'Trọng tâm và thuật ngữ ôn tập', pages: 4 },
  map25: { title: '[ED3290_2025.1]_Mindmap Công nghệ dạy học.pdf', role: 'Khung liên kết chủ đề', pages: 1 },
} as const

export const ref = {
  lecture: (locator: string): Reference => ({ source: 'lecture', locator }),
  sheet23: (locator: string): Reference => ({ source: 'sheet23', locator }),
  exam: (page: number): Reference => ({ source: 'exam23', locator: `tr. PDF ${page}` }),
  sheet25: (locator: string): Reference => ({ source: 'sheet25', locator }),
  map: (branch: string): Reference => ({ source: 'map25', locator: `tr. PDF 1, nhánh ${branch}` }),
}

export const sourceNotes = [
  'Số trang là số thứ tự từ đầu tệp PDF. Chương 0 trên website tương ứng phần Mở đầu của bài giảng.',
  'Bài giảng §1.3.3 lấy việc tích hợp vào bài giảng làm dấu hiệu. Bản 2025.1 mô tả theo cách phối hợp đồng thời hoặc xen kẽ. Khi làm bài, nêu tiêu chí đang dùng và mô tả cách dùng phương tiện trong tình huống.',
  'Hai nhiệm vụ truyền đạt và trao đổi được nêu trong định nghĩa PTDH. Khi đề hỏi hai thuộc tính, bài giải tham khảo phân tích cấu trúc ký hiệu có lưu trữ và sự tạo lập/lựa chọn có chủ định, sau đó liên hệ hai nhiệm vụ. Tệp scan không kèm hướng dẫn chấm.',
  'Bản 2025.1 liệt kê bốn lý thuyết học tập. Với Connectivism, tài liệu chỉ nêu tên. Các câu hỏi tương ứng tập trung vào giới hạn tài liệu và bài tập giả định được ghi rõ. Chương 4 dựa chủ yếu vào bài giảng.',
  'Ghi chú về “3 câu/90 phút × 4 đề” trong bản 2025.1 là một gợi ý luyện tập. Tệp đề scan thực tế có ba đề, gồm một đề 75 phút và hai đề 90 phút.',
]
