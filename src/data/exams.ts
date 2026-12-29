import type { ChapterId, Exam, ExamQuestion } from '../types/study'
import { ref } from './sources'
import { essayQuestions } from './written'

function archiveQuestion(page: number, number: number, chapter: ChapterId, points: number, prompt: string, pages: string, model: string[]): ExamQuestion {
  return {
    points,
    question: {
      id: `exam-archive-${page}-${number}`, chapter, kind: 'essay', difficulty: 'Nâng cao', prompt,
      hint: 'Tách từng động từ trong đề và đối chiếu với checklist sau khi viết xong.',
      refs: [ref.exam(page), ref.lecture(`tr. PDF ${pages}`)],
      model, rubric: model.map((label) => ({ label, weight: 1 })),
    },
  }
}
const instructions = 'Không sử dụng tài liệu, nộp đề thi cùng với bài làm'
export const archiveExams: Exam[] = [
  {
    id: 'de-cu-2', kind: 'archive', title: 'Đề số 2', description: 'Ngày thi 24/01/2024', minutes: 90, instructions, refs: [ref.exam(1)],
    questions: [
      archiveQuestion(1,1,2,3,'Anh (chị) hãy phân tích vai trò của phương pháp mô phỏng được sử dụng trong quá trình dạy học, lấy ví dụ minh họa cụ thể. Hiện nay máy tính đã trợ giúp phương pháp này như thế nào.','42–46',[
        'Giải thích mô hình là biểu diễn giản lược và mô phỏng là thực nghiệm trên mô hình. Phương pháp tạo cơ hội quan sát và kiểm tra giả thuyết.',
        'Ví dụ con lắc: thay chiều dài có kiểm soát, ghi chu kỳ, đối chiếu dự đoán và giải thích. Nêu giới hạn mô hình với thí nghiệm thật.',
        'Máy tính giúp dựng mô hình, thay tham số, lặp nhanh, thu số liệu và hiển thị kết quả.',
      ]),
      archiveQuestion(1,2,1,3,'Giáo viên sử dụng một đoạn phim video trên máy tính trong giờ học. Anh (chị) hãy sắp xếp đoạn phim video đó dựa theo các tiêu chí phân loại Phương tiện dạy học. Trong trường hợp này máy tính và đoạn phim video đã thể hiện những chức năng gì. Anh (chị) hãy phân tích những chức năng đó, chức năng của đoạn phim đã thể hiện nguyên tắc dạy học nào ?','19–23; 27; 40–42',[
        'Phân loại năm trục. Giả sử clip số có hình và lời: đa ký hiệu, cao cấp, tích hợp vào bài trong bối cảnh đề, lưu số, hỗ trợ hình tượng. Nêu mức tư duy theo nhiệm vụ.',
        'Máy tính hỗ trợ phát và trình diễn, video mang cấu trúc thông tin và minh họa hiện tượng. Phân tích mối quan hệ với mục tiêu học.',
        'Liên hệ nguyên tắc trực quan. Chọn đoạn giúp thấy rõ đặc điểm khó quan sát, kèm câu hỏi quan sát và vận dụng.',
      ]),
      archiveQuestion(1,3,3,4,'Với tư cách là một nhà giáo tương lai, anh (chị) hãy cho biết những căn cứ đối với mỗi giáo viên khi lựa chọn Phương tiện dạy học cho mình. Với việc ứng dụng công nghệ thông tin và truyền thông (ICT) vào quá trình dạy học như hiện nay, việc lựa chọn Phương tiện dạy học của giáo viên có thể diễn ra trong những giai đoạn nào, lấy ví dụ minh họa cụ thể.','60–66; 69–73',[
        'Nêu căn cứ: mục tiêu, nội dung, người học, phương pháp, điều kiện kỹ thuật, thời gian, kinh phí, chi phí sửa và hỗ trợ.',
        'Tìm trước khi phát triển. Trong kế hoạch dạy, có thể chọn trước giờ, điều chỉnh trong giờ theo điều kiện và chọn học liệu tiếp theo sau phản hồi.',
        'Ví dụ chuẩn bị mô phỏng và bản ngoại tuyến, dùng phù hợp hạ tầng lúc dạy, chọn tài liệu củng cố từ lỗi trong bài.',
      ]),
    ],
  },
  {
    id: 'de-cu-3', kind: 'archive', title: 'Đề số 3', description: 'Ngày thi 14/02/2022', minutes: 75, instructions, refs: [ref.exam(2)],
    questions: [
      archiveQuestion(2,1,1,3,'Anh (chị) hãy lấy ví dụ để phân biệt Phương tiện dạy học - Công cụ - Sự trình diễn. Tại sao chúng ta phải phân biệt rõ các yếu tố này?','12–19',[
        'Nêu mỗi vai trò và chỉ bằng cùng ví dụ: phần mềm biên tập, tệp video đã lưu, cách chiếu và tương tác trong lớp.',
        'Phân biệt thêm thiết bị trình diễn nếu cần. Một máy tính có thể giữ vai trò khác theo công đoạn và mục tiêu.',
        'Giải thích lợi ích: biết cần sửa nội dung, sửa công cụ tạo hay đổi cách dùng, từ đó đánh giá đúng đóng góp sư phạm.',
      ]),
      archiveQuestion(2,2,1,4,'Một sinh viên sử dụng một khoá học trên hệ thống quản trị học tập (LMS) của Trường đại học Bách khoa Hà Nội trong quá trình học tập của mình. Anh (chị) hãy sắp xếp khoá học đó trên theo các tiêu chí phân loại Phương tiện dạy học và phân tích chức năng sư phạm của khoá học trong trường hợp này.','12–23; 54–58',[
        'Chỉ rõ đối tượng là khóa học trong LMS. Không đủ chi tiết để ấn định phương thức và tư duy; nêu giả định mình dùng để phân loại.',
        'Theo một khóa có văn bản, video, bài tập: ký hiệu kết hợp, cao cấp, lưu số. Xét độc lập/tích hợp/kết hợp theo kịch bản và các mức tư duy theo từng hoạt động.',
        'Phân tích truyền đạt nội dung với học liệu và trao đổi với diễn đàn/phản hồi nếu có. Liên hệ việc người học làm và bằng chứng hiệu quả.',
      ]),
      archiveQuestion(2,3,3,3,'Anh (chị) hãy phân tích những lý do chúng ta phải đánh giá, thử nghiệm Phương tiện dạy học, lấy ví dụ minh hoạ. Hiện nay có những nhóm phương pháp đánh giá, thử nghiệm nào, nêu ưu nhược điểm của từng nhóm phương pháp đó.','66–69',[
        'Mục đích: phát hiện sai nội dung, sai cách tổ chức, lỗi kỹ thuật và xem hiệu quả học. Ví dụ thử một mô phỏng có hướng dẫn.',
        'Hình thức: rà tiêu chí/chạy thử, nhanh và ít tốn kém nhưng khó kết luận về học tập. Kinh nghiệm: theo dõi nhóm thử và so sánh, có dữ liệu đầu ra nhưng tốn công, khó bảo đảm tương đương.',
        'Nêu giả kinh nghiệm như phương án thực tế tận dụng đánh giá của giáo viên, ít đòi hỏi thống kê nhưng dễ phụ thuộc bối cảnh và người đánh giá.',
      ]),
    ],
  },
  {
    id: 'de-cu-4', kind: 'archive', title: 'Đề số 4', description: 'Ngày thi 24/01/2024', minutes: 90, instructions, refs: [ref.exam(3)],
    questions: [
      archiveQuestion(3,1,1,3,'Từ định nghĩa Phương tiện dạy học, anh (chị) hãy nêu hai thuộc tính cơ bản của Phương tiện dạy học, dựa vào thực tế quá trình dạy học để phân tích tầm quan trọng của hai thuộc tính này.','12–15',[
        'Nhắc định nghĩa. Gợi ý tách thành cấu trúc ký hiệu có lưu trữ và việc người dạy chủ định tạo lập/lựa chọn. Đây là cách diễn giải từ định nghĩa.',
        'Ví dụ một sơ đồ dùng trong hai buổi: cấu trúc lưu lại cho phép truy cập và trình bày nhất quán; sự lựa chọn giúp phù hợp mục tiêu và trình độ.',
        'Liên hệ hai nhiệm vụ truyền đạt và trao đổi nội dung, chẳng hạn dùng sơ đồ để giải thích rồi đối thoại.',
      ]),
      archiveQuestion(3,2,3,4,'Hiện nay Đại học Bách khoa Hà nội cũng như các cơ sở đào tạo khác đã đẩy mạnh ứng dụng hình thức dạy học kết hợp (Blended Learning) trong quá trình đào tạo. Anh (chị) hãy cho biết những lý do để triển khai hình thức dạy học này và phân tích những hiệu quả mà hình thức dạy học này mang lại cho người học cũng như cơ sở đào tạo.','73–75; 82–84',[
        'Nêu lý do phối hợp thế mạnh của dạy giáp mặt và học ảo: trao đổi, thao tác trực tiếp, tự học linh hoạt, tiếp cận tài nguyên.',
        'Người học có thể chủ động hơn và được phản hồi giữa các pha. Cơ sở có thể tổ chức linh hoạt, chia sẻ học liệu và dùng lại khi điều kiện cho phép.',
        'Nêu kịch bản có liên kết đầu ra/đầu vào giữa các pha; phân tích hạ tầng, hỗ trợ, chi phí và cách đánh giá hiệu quả.',
      ]),
      archiveQuestion(3,3,2,3,'Nêu và phân tích vai trò của Lý thuyết kiến tạo (constructivism) trong việc xây dựng các chương trình dạy học.','38–40; 142–144',[
        'Trình bày học như quá trình kiến tạo hiểu biết, có liên hệ kiến thức sẵn có và thử nghiệm, trao đổi.',
        'Chương trình cung cấp vấn đề, nguồn và công cụ, tạo nhiệm vụ cho người học tự chọn chiến lược, kiểm tra giả thuyết, thảo luận và chỉnh sửa.',
        'Minh họa bằng hoạt động mô phỏng hoặc tình huống có dữ liệu. Đánh giá lập luận và phiên bản đã chỉnh, kèm giới hạn của thiết kế chỉ dựa vào Hypermedia.',
      ]),
    ],
  },
]

const practiceBlueprints = [
  ['01', 'Khái niệm và lập luận', 'Ba thành phần, năm tiêu chí và thử nghiệm', ['01','07','21']],
  ['02', 'Thiết kế hoạt động học', 'Khả thi, quyền điều khiển và Blended Learning', ['02','11','24']],
  ['03', 'Giải thích từ tình huống', 'Tách vai trò, đọc mô hình và lựa chọn học liệu', ['06','12','20']],
  ['04', 'Thiết kế và đánh giá ICT', 'Khung lý thuyết, đánh giá và chuyển đổi', ['03','16','27']],
  ['05', 'Ứng dụng ở cơ sở đào tạo', 'LMS, kịch bản ứng dụng và xu hướng', ['15','23','28']],
] as const

export const practiceExams: Exam[] = practiceBlueprints.map(([n,title,description,ids]) => {
  const questions = ids.map((id,i) => {
    const question = essayQuestions.find((q) => q.id === `essay-${id}`)
    if (!question) throw new Error(`Thiếu câu tự luận ${id}`)
    return { question, points: [3,4,3][i] }
  })
  return { id: `luyen-${n}`, kind: 'practice', title: `Đề luyện ${n} · ${title}`, description, minutes: 90, questions, refs: questions.flatMap(({ question }) => question.refs) }
})

export const exams = [...archiveExams, ...practiceExams]
