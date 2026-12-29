import source from './history-source.json'

export const phases = [
  'Thành lập Đảng', 'Cách mạng giải phóng dân tộc', 'Kháng chiến chống thực dân Pháp',
  'Giai đoạn 1954–1975', 'Công cuộc Đổi mới', 'Phát triển đất nước',
] as const

export type HistoryId = keyof typeof source
export type Point = { id: string; label: string; detail: string; weight: number }
type CardData = [front: string, back: string, answer: string, cloze: string, aliases?: string[]]
type Meta = {
  title: string
  phase: number
  points: [title: string, detail: string, weight: number][]
  additional: [title: string, detail: string][]
  cards: CardData[]
  references: [title: string, url: string][]
  edits: string[]
}
const party = 'https://tulieuvankien.dangcongsan.vn'
const museum = 'https://baotanglichsu.vn'
const founding: [string, string] = ['Tư liệu Văn kiện Đảng · Ngày thành lập Đảng', party + '/ho-so-su-kien-nhan-chung/su-kien-va-nhan-chung/ngay-thanh-lap-dang-cong-san-viet-nam-3-2-1930-3342']
const meta: Record<HistoryId, Meta> = {
  '2': {
    title: 'Nguyễn Ái Quốc và sự thành lập Đảng', phase: 0,
    points: [
      ['Tìm đường cứu nước', 'Năm 1911 ra đi tìm đường cứu nước. Qua thực tiễn và việc đọc Luận cương của Lênin năm 1920, xác định con đường cách mạng vô sản.', 17],
      ['Chuẩn bị tư tưởng', 'Truyền bá chủ nghĩa Mác – Lênin vào phong trào công nhân và yêu nước qua báo chí, Bản án chế độ thực dân Pháp và Đường Kách mệnh.', 15],
      ['Chuẩn bị chính trị', 'Xác định đường lối giải phóng dân tộc gắn với chủ nghĩa xã hội, công nông làm gốc, Đảng lãnh đạo và đoàn kết quốc tế trên tinh thần chủ động.', 20],
      ['Chuẩn bị tổ chức', 'Lập Hội Việt Nam Cách mạng Thanh niên (1925), huấn luyện cán bộ, cổ vũ truyền bá lý luận và phong trào công nhân, tạo điều kiện hình thành ba tổ chức cộng sản.', 18],
      ['Chủ trì hợp nhất', 'Triệu tập và chủ trì Hội nghị hợp nhất đầu năm 1930, thống nhất tổ chức và thông qua Cương lĩnh chính trị đầu tiên do Người soạn thảo.', 15],
      ['Ý nghĩa thành lập Đảng', 'Chấm dứt khủng hoảng đường lối và tổ chức lãnh đạo, khẳng định vai trò giai cấp công nhân và mở đường cho các bước phát triển của cách mạng.', 15],
    ],
    additional: [['Các văn bản tại Hội nghị', 'Có thể dẫn Chánh cương vắn tắt, Sách lược vắn tắt và các văn bản tổ chức.'], ['Mốc báo chí', 'Báo Người cùng khổ ra số đầu ngày 1/4/1922.']],
    cards: [
      ['Năm Nguyễn Tất Thành ra đi tìm đường cứu nước?', '1911. Sau này Người lấy tên Nguyễn Ái Quốc trong hoạt động cách mạng.', '1911', 'Nguyễn Tất Thành ra đi tìm đường cứu nước vào năm ___.'],
      ['Nguyễn Ái Quốc đọc Luận cương của Lênin khi nào?', 'Tháng 7/1920. Đây là bước chuyển quan trọng trong quá trình tìm đường cứu nước.', '7/1920', 'Nguyễn Ái Quốc đọc Luận cương của Lênin vào tháng ___.', ['tháng 7 năm 1920']],
      ['Tổ chức do Nguyễn Ái Quốc thành lập tháng 6/1925?', 'Hội Việt Nam Cách mạng Thanh niên, nơi truyền bá lý luận và đào tạo cán bộ.', 'Hội Việt Nam Cách mạng Thanh niên', 'Tháng 6/1925, Nguyễn Ái Quốc thành lập ___.'],
      ['Ngày kỷ niệm thành lập Đảng Cộng sản Việt Nam?', '3/2/1930. Hội nghị hợp nhất được Nguyễn Ái Quốc chủ trì.', '3/2/1930', 'Ngày kỷ niệm thành lập Đảng là ___.', ['03/02/1930']],
    ],
    references: [
      founding,
      ['Bảo tàng Hồ Chí Minh · Hành trình tìm đường cứu nước', 'https://baotanghochiminh.vn/hanh-trinh-tim-duong-cuu-nuoc-cuu-dan-cua-bac-ho-113-nam-nhin-lai.htm'],
      ['Bảo tàng Hồ Chí Minh · Báo Người cùng khổ', 'https://baotanghochiminh.vn/nguyen-ai-quoc-ho-chi-minh-va-bao-nguoi-cung-kho-le-paria.htm'],
    ],
    edits: ['Sửa tên Luận cương của Lênin và mốc ra số đầu của báo Người cùng khổ từ 1921 thành 1/4/1922.', 'Tách ngày kỷ niệm 3/2/1930 khỏi thời gian Hội nghị hợp nhất đầu năm 1930, ghi rõ Đông Dương Cộng sản Liên đoàn được chấp nhận gia nhập sau Hội nghị.'],
  },
  '3': {
    title: 'Cương lĩnh chính trị đầu tiên', phase: 0,
    points: [
      ['Phương hướng chiến lược', 'Tiến hành cách mạng tư sản dân quyền và cách mạng ruộng đất để đi tới xã hội cộng sản.', 16],
      ['Nhiệm vụ chính trị, kinh tế và xã hội', 'Đánh đổ đế quốc Pháp và phong kiến, giành độc lập. Tịch thu sản nghiệp lớn của tư bản đế quốc, giải quyết ruộng đất cho dân cày nghèo, bảo đảm quyền dân sự, nam nữ bình quyền và phổ thông giáo dục.', 29],
      ['Lực lượng cách mạng', 'Công nhân và nông dân là gốc. Tập hợp tiểu tư sản, trí thức, trung nông, có sách lược thu phục hoặc trung lập những lực lượng chưa rõ phản cách mạng.', 19],
      ['Phương pháp cách mạng', 'Dùng bạo lực cách mạng để giành chính quyền, phù hợp điều kiện lịch sử.', 10],
      ['Vai trò lãnh đạo của Đảng', 'Giai cấp công nhân lãnh đạo thông qua Đảng có đường lối, tổ chức và liên hệ với quần chúng.', 14],
      ['Quan hệ quốc tế', 'Cách mạng Việt Nam là bộ phận của cách mạng thế giới, tranh thủ đoàn kết quốc tế đồng thời giữ tính chủ động.', 12],
    ],
    additional: [['Ý nghĩa', 'Cương lĩnh ngắn gọn, định hướng đoàn kết toàn dân và đặt nền tảng phát triển đường lối.'], ['Hoàn cảnh', 'Nguyễn Ái Quốc soạn thảo Cương lĩnh, được thông qua tại Hội nghị hợp nhất đầu năm 1930.']],
    cards: [
      ['Mục tiêu chiến lược cuối cùng được nêu trong Cương lĩnh?', 'Đi tới xã hội cộng sản.', 'xã hội cộng sản', 'Cương lĩnh nêu phương hướng tiến hành cách mạng tư sản dân quyền và cách mạng ruộng đất để đi tới ___.'],
      ['Hai thành phần là gốc của lực lượng cách mạng?', 'Công nhân và nông dân. Đường lối đồng thời chú ý tập hợp các lực lượng khác.', 'công nhân và nông dân', 'Cương lĩnh xác định ___ là gốc của cách mạng.', ['công nông', 'công nhân nông dân']],
    ],
    references: [founding, ['Tư liệu Văn kiện Đảng · Cương lĩnh chính trị đầu tiên', party + '/van-kien-tu-lieu-ve-dang/gioi-thieu-van-kien-dang/cuong-linh-chinh-tri-ngon-co-tu-tuong-ly-luan-chi-dao-su-nghiep-cach-mang-cua-chung-ta-948']],
    edits: ['Loại phần so sánh với Luận cương tháng 10/1930 theo ghi chú đề cương.', 'Sửa lỗi chữ trong nhiệm vụ chính trị thành đánh đổ đế quốc Pháp và phong kiến, làm cho Việt Nam hoàn toàn độc lập.'],
  },
  '5': {
    title: 'Chỉ thị Kháng chiến kiến quốc', phase: 1,
    points: [
      ['Hoàn cảnh sau Cách mạng Tháng Tám', 'Chính quyền mới và khí thế toàn dân là thuận lợi. Ngoại xâm, nội phản, nạn đói, nạn mù chữ và tài chính kiệt quệ là nguy cơ.', 21],
      ['Tính chất và khẩu hiệu', 'Giải phóng dân tộc vẫn tiếp diễn. Khẩu hiệu dân tộc trên hết, Tổ quốc trên hết.', 14],
      ['Kẻ thù chính và sách lược', 'Tập trung chống thực dân Pháp xâm lược, thể hiện ngay ở Nam Bộ. Linh hoạt về sách lược, giữ vững nguyên tắc độc lập và chính quyền.', 15],
      ['Bốn nhiệm vụ trước mắt', 'Củng cố chính quyền, chống thực dân Pháp xâm lược, bài trừ nội phản, cải thiện đời sống nhân dân. Củng cố chính quyền là nhiệm vụ trọng tâm.', 24],
      ['Biện pháp', 'Đoàn kết, tổ chức tổng tuyển cử, cứu đói và tăng gia, xóa mù chữ, chuẩn bị kháng chiến, thêm bạn bớt thù.', 15],
      ['Ý nghĩa', 'Định hướng bảo vệ chính quyền non trẻ, độc lập dân tộc và xây dựng chế độ mới. Gắn giành chính quyền với bảo vệ chính quyền.', 11],
    ],
    additional: [['Dẫn chứng cứu đói và tài chính', 'Có thể nêu hũ gạo tiết kiệm, Tuần lễ vàng, Quỹ Độc lập.']],
    cards: [
      ['Ngày ban hành Chỉ thị Kháng chiến kiến quốc?', '25/11/1945. Chỉ thị định hướng bảo vệ chính quyền và xây dựng chế độ mới.', '25/11/1945', 'Ban Chấp hành Trung ương ban hành Chỉ thị Kháng chiến kiến quốc ngày ___.'],
      ['Ai là kẻ thù chính được Chỉ thị xác định?', 'Thực dân Pháp xâm lược. Chúng đã nổ súng ở Nam Bộ ngày 23/9/1945.', 'thực dân Pháp', 'Chỉ thị xác định kẻ thù chính là ___.', ['Pháp']],
      ['Nhiệm vụ trọng tâm của Chỉ thị?', 'Củng cố chính quyền cách mạng, đồng thời chống Pháp, bài trừ nội phản và cải thiện đời sống.', 'củng cố chính quyền cách mạng', 'Trong bốn nhiệm vụ, trọng tâm là ___.', ['củng cố chính quyền', 'củng cố và bảo vệ chính quyền cách mạng']],
    ],
    references: [['Bảo tàng Lịch sử Quốc gia · Chỉ thị Kháng chiến kiến quốc', museum + '/vi/Articles/3097/19625/chi-thi-khang-chien-kien-quoc-cua-djang-ngay-25-11-1945.html']],
    edits: ['Giữ bối cảnh các lực lượng nước ngoài và nội phản, bỏ số quân cụ thể do nguồn đối chiếu về Chỉ thị không dùng các con số đó làm căn cứ ôn tập.'],
  },
  '6': {
    title: 'Đường lối kháng chiến chống Pháp', phase: 2,
    points: [
      ['Nguyên nhân toàn quốc kháng chiến', 'Pháp tiếp tục lấn tới và vi phạm các thỏa thuận, mặc dù Việt Nam đã nhân nhượng qua Hiệp định Sơ bộ và Tạm ước. Kháng chiến bùng nổ tối 19/12/1946.', 22],
      ['Văn kiện, mục đích và tính chất', 'Chỉ thị Toàn dân kháng chiến, Lời kêu gọi toàn quốc kháng chiến và tác phẩm của Trường Chinh. Cuộc chiến chính nghĩa nhằm bảo vệ độc lập.', 16],
      ['Toàn dân', 'Huy động toàn dân tham gia chiến đấu và phục vụ kháng chiến, phát huy sức mạnh dân tộc.', 14],
      ['Toàn diện', 'Kháng chiến đồng thời trên các mặt chính trị, quân sự, kinh tế, văn hóa – xã hội và ngoại giao.', 15],
      ['Lâu dài', 'Có thời gian chuyển hóa tương quan lực lượng, phát huy điểm mạnh của ta và hạn chế thế mạnh của địch.', 13],
      ['Tự lực cánh sinh và ý nghĩa', 'Dựa chủ yếu vào sức mình. Đường lối phù hợp thực tiễn Việt Nam và dẫn dắt cuộc kháng chiến tới thắng lợi.', 20],
    ],
    additional: [['Ví dụ cho phương châm', 'Tăng gia sản xuất và xây dựng lực lượng là minh họa cho cách phối hợp các mặt trận.']],
    cards: [
      ['Toàn quốc kháng chiến bùng nổ ngày nào?', 'Tối 19/12/1946. Văn bản Lời kêu gọi cũng đề ngày 19/12.', '19/12/1946', 'Toàn quốc kháng chiến bùng nổ tối ngày ___.'],
      ['Ai viết Kháng chiến nhất định thắng lợi?', 'Trường Chinh. Tác phẩm ra đời năm 1947.', 'Trường Chinh', 'Tác giả Kháng chiến nhất định thắng lợi là ___.'],
      ['Phương châm nào giúp chuyển hóa tương quan lực lượng?', 'Kháng chiến lâu dài. Thời gian cho phép bồi dưỡng lực lượng và hạn chế thế mạnh của địch.', 'lâu dài', 'Phương châm ___ nhằm chuyển hóa tương quan lực lượng theo thời gian.', ['trường kỳ']],
    ],
    references: [
      ['Tư liệu Văn kiện Đảng · Lịch sử biên niên, tập 3', party + '/van-kien-tu-lieu-ve-dang/book/lich-su-dang/lich-su-bien-nien-dang-cong-san-viet-nam-tap-3-176'],
      ['Bảo tàng Lịch sử Quốc gia · Lời kêu gọi toàn quốc kháng chiến', museum + '/vi/Articles/3097/76981/bao-vat-quoc-gia-loi-keu-goi-toan-quoc-khang-chien.html'],
    ],
    edits: ['Bản gốc Lời kêu gọi ghi 19/12/1946, phân biệt với mốc công bố, truyền đi sau đó. Đề cương dùng 20/12.', 'Tài liệu dùng mốc 22/12 cho Chỉ thị Toàn dân kháng chiến. Bản này theo mốc 12/12/1946 trong Lịch sử biên niên Đảng. Không dùng mốc ngày của Chỉ thị làm điều kiện bắt buộc trong rubric.', 'Ghi tác phẩm của Trường Chinh ra đời năm 1947, tránh khẳng định xuất bản đầu năm.'],
  },
  '8': {
    title: 'Đại hội III và hai chiến lược cách mạng', phase: 3,
    points: [
      ['Bối cảnh sau Hiệp định Giơnevơ', 'Sau 1954 đất nước tạm thời chia hai miền. Miền Bắc được giải phóng, miền Nam tiếp tục cách mạng dân tộc dân chủ nhân dân trong bối cảnh Mỹ can thiệp.', 17],
      ['Đường lối Đại hội III', 'Đại hội tháng 9/1960 xác định tiến hành đồng thời hai chiến lược để thực hiện hòa bình, độc lập, dân chủ và thống nhất.', 15],
      ['Nhiệm vụ và vai trò miền Bắc', 'Xây dựng chủ nghĩa xã hội, làm hậu phương và chi viện miền Nam, giữ vai trò quyết định nhất đối với toàn bộ cách mạng Việt Nam.', 21],
      ['Nhiệm vụ và vai trò miền Nam', 'Tiến hành cách mạng dân tộc dân chủ nhân dân, giữ vai trò quyết định trực tiếp đối với giải phóng miền Nam và thống nhất.', 21],
      ['Quan hệ, ý nghĩa', 'Hai chiến lược do một Đảng lãnh đạo, chung mục tiêu và hỗ trợ lẫn nhau. Thể hiện tư duy độc lập, sáng tạo, gắn độc lập dân tộc với chủ nghĩa xã hội.', 26],
    ],
    additional: [['Dẫn chứng về mối quan hệ', 'Chi viện sức người và vật chất từ miền Bắc giúp cách mạng miền Nam. Thành quả cách mạng miền Nam góp phần bảo vệ miền Bắc.']],
    cards: [
      ['Khi nào diễn ra Đại hội III?', 'Tháng 9/1960. Đại hội xác định đồng thời hai chiến lược cách mạng.', '9/1960', 'Đại hội III diễn ra vào tháng ___.', ['tháng 9 năm 1960']],
      ['Vai trò của cách mạng xã hội chủ nghĩa ở miền Bắc?', 'Quyết định nhất đối với sự phát triển của toàn bộ cách mạng Việt Nam.', 'quyết định nhất', 'Miền Bắc giữ vai trò ___ đối với toàn bộ cách mạng Việt Nam.'],
      ['Vai trò của cách mạng dân tộc dân chủ nhân dân ở miền Nam?', 'Quyết định trực tiếp đối với giải phóng miền Nam và thống nhất đất nước.', 'quyết định trực tiếp', 'Miền Nam giữ vai trò ___ đối với giải phóng miền Nam.'],
    ],
    references: [['Tư liệu Văn kiện Đảng · Đại hội III', party + '/ban-chap-hanh-trung-uong-dang/dai-hoi-dang/lan-thu-iii/dai-hoi-dai-bieu-toan-quoc-lan-thu-iii-cua-dang-24']],
    edits: ['Chuẩn hóa tên Hiệp định Giơnevơ và diễn đạt rõ sự phân chia hai miền là tạm thời.', 'Làm rõ căn cứ của vai trò miền Bắc là xây dựng hậu phương và căn cứ cho cách mạng cả nước.'],
  },
  '11': {
    title: 'Đại hội VI và đường lối đổi mới', phase: 4,
    points: [
      ['Hoàn cảnh và yêu cầu đổi mới', 'Khó khăn quốc tế cùng khủng hoảng kinh tế – xã hội, lạm phát và đời sống khó khăn trong nước khiến đổi mới trở thành yêu cầu cấp thiết.', 15],
      ['Bốn bài học', 'Lấy dân làm gốc. Xuất phát từ thực tế, tôn trọng quy luật khách quan. Kết hợp sức mạnh dân tộc với sức mạnh thời đại. Xây dựng Đảng ngang tầm nhiệm vụ.', 19],
      ['Đổi mới tư duy và mục tiêu tổng quát', 'Đổi mới toàn diện, trước hết là tư duy kinh tế. Ổn định kinh tế – xã hội và chuẩn bị tiền đề công nghiệp hóa.', 16],
      ['Ba chương trình kinh tế', 'Lương thực – thực phẩm, hàng tiêu dùng, hàng xuất khẩu. Gắn với bố trí lại cơ cấu kinh tế và tạo tích lũy.', 22],
      ['Phương hướng và tư tưởng chỉ đạo', 'Đổi mới cơ chế quản lý, điều chỉnh sản xuất và đầu tư, sử dụng đúng các thành phần kinh tế, phát huy khoa học kỹ thuật và mở rộng kinh tế đối ngoại.', 16],
      ['Ý nghĩa lịch sử', 'Đại hội tháng 12/1986 mở đầu công cuộc đổi mới toàn diện, mở đường để đất nước khắc phục khủng hoảng và phát triển trong giai đoạn sau.', 12],
    ],
    additional: [['Các mục tiêu xã hội', 'Tạo việc làm, xây dựng công bằng xã hội, mở rộng dân chủ, giữ kỷ cương và củng cố quốc phòng, an ninh.']],
    cards: [
      ['Đại hội VI diễn ra khi nào?', 'Tháng 12/1986. Đại hội mở đầu công cuộc Đổi mới.', '12/1986', 'Đại hội VI diễn ra vào tháng ___.', ['tháng 12 năm 1986']],
      ['Tư tưởng quán triệt trong toàn bộ hoạt động của Đảng?', 'Lấy dân làm gốc. Đây là một trong bốn bài học Đại hội VI tổng kết.', 'lấy dân làm gốc', 'Bài học Đại hội VI yêu cầu quán triệt tư tưởng ___.'],
      ['Chương trình còn lại bên cạnh lương thực – thực phẩm và hàng tiêu dùng?', 'Hàng xuất khẩu. Ba chương trình cụ thể hóa hướng ưu tiên kinh tế của chặng đường đầu tiên.', 'hàng xuất khẩu', 'Ba chương trình gồm lương thực – thực phẩm, hàng tiêu dùng và ___.', ['xuất khẩu']],
    ],
    references: [['Tư liệu Văn kiện Đảng · Báo cáo chính trị tại Đại hội VI', party + '/ban-chap-hanh-trung-uong-dang/dai-hoi-dang/lan-thu-vi/bao-cao-chinh-tri-cua-ban-chap-hanh-trung-uong-dang-khoa-v-trinh-tai-dai-hoi-dai-bieu-toan-quoc-lan-thu-vi-cua-1491']],
    edits: ['Sửa “quốc tế hóa” thành “cụ thể hóa” nội dung công nghiệp hóa trong chặng đường đầu tiên. Phân nhóm đúng ba chương trình.', 'Diễn đạt lại bối cảnh cải cách của các nước và giữ nhận định lạm phát rất cao. Rubric không yêu cầu tỷ lệ lạm phát cụ thể.'],
  },
  '14': {
    title: 'Mục tiêu và đột phá chiến lược Đại hội XIII', phase: 5,
    points: [
      ['Mục tiêu xây dựng Đảng và củng cố niềm tin', 'Nâng cao năng lực lãnh đạo, cầm quyền và sức chiến đấu, xây dựng Đảng và hệ thống chính trị trong sạch, vững mạnh, củng cố niềm tin của nhân dân.', 15],
      ['Mục tiêu phát triển và bảo vệ Tổ quốc', 'Khát vọng phồn vinh, hạnh phúc, đại đoàn kết, đổi mới và công nghiệp hóa, giữ vững hòa bình và bảo vệ Tổ quốc, phấn đấu trở thành nước phát triển theo định hướng xã hội chủ nghĩa vào giữa thế kỷ XXI.', 25],
      ['Đột phá thể chế', 'Hoàn thiện thể chế phát triển, trước hết là thể chế kinh tế thị trường định hướng xã hội chủ nghĩa. Đổi mới quản trị, hoàn thiện luật pháp, quản lý nguồn lực và phân quyền gắn kiểm soát.', 21],
      ['Đột phá nhân lực', 'Phát triển nhân lực chất lượng cao, liên kết giáo dục với sử dụng và đãi ngộ nhân tài, thúc đẩy khoa học, công nghệ, đổi mới sáng tạo và phát huy sức mạnh con người Việt Nam.', 21],
      ['Đột phá hạ tầng', 'Xây dựng hạ tầng kinh tế, xã hội hiện đại, ưu tiên giao thông và thích ứng biến đổi khí hậu, phát triển hạ tầng thông tin, viễn thông và chuyển đổi số.', 18],
    ],
    additional: [['Ví dụ gắn với đột phá', 'Đất đai và tài chính thuộc huy động nguồn lực trong đột phá thể chế. Hạ tầng thông tin và viễn thông tạo nền tảng cho kinh tế số và xã hội số.']],
    cards: [
      ['Đại hội nào đề ra ba đột phá trong câu hỏi tháng 1/2021?', 'Đại hội XIII. Đề trong ảnh đánh máy nhầm thành XVIII.', 'XIII', 'Đại hội ___ của Đảng thông qua Nghị quyết đầu năm 2021.', ['13', 'đại hội XIII']],
      ['Đột phá chiến lược thứ nhất tập trung vào đâu?', 'Thể chế phát triển, trước hết là thể chế kinh tế thị trường định hướng xã hội chủ nghĩa.', 'thể chế phát triển', 'Đột phá thứ nhất là hoàn thiện đồng bộ ___.', ['thể chế']],
      ['Đột phá nào đặt nền tảng vật chất cho chuyển đổi số?', 'Hạ tầng, nhất là hạ tầng thông tin và viễn thông.', 'hạ tầng thông tin và viễn thông', 'Đại hội nhấn mạnh phát triển ___ làm nền tảng chuyển đổi số quốc gia.', ['hạ tầng thông tin, viễn thông', 'hạ tầng thông tin viễn thông']],
    ],
    references: [['Tư liệu Văn kiện Đảng · Nghị quyết Đại hội XIII', party + '/home/chu-truong-chinh-sach-moi/nghi-quyet-dai-hoi-dai-bieu-toan-quoc-lan-thu-xiii-cua-dang-3662']],
    edits: ['Bổ sung đáp án từ ảnh Câu 14 đính kèm vì Word thiếu lời giải. Sửa Đại hội XVIII thành Đại hội XIII theo Nghị quyết chính thức.'],
  },
  '15': {
    title: 'Thành tựu của Việt Nam từ năm 1930', phase: 5,
    points: [
      ['Giải phóng dân tộc 1930–1945', 'Phong trào giải phóng dân tộc đạt đỉnh cao ở Cách mạng Tháng Tám năm 1945 và đưa tới sự ra đời nước Việt Nam Dân chủ Cộng hòa.', 22],
      ['Bảo vệ độc lập và thống nhất 1945–1975', 'Chiến thắng Điện Biên Phủ 1954 và Đại thắng mùa Xuân 1975 là các mốc tiêu biểu của hai cuộc kháng chiến, bảo vệ độc lập và thống nhất đất nước.', 28],
      ['Thành tựu Đổi mới', 'Từ 1986, chuyển đổi cơ chế quản lý và phát triển kinh tế thị trường định hướng xã hội chủ nghĩa, thúc đẩy chuyển dịch cơ cấu, giảm nghèo và cải thiện đời sống.', 28],
      ['Hội nhập và vị thế quốc tế', 'Mở rộng đối ngoại và tham gia tổ chức, hiệp định quốc tế, tiếp cận tri thức, công nghệ, vốn và thị trường, nâng cao vị thế quốc gia.', 22],
    ],
    additional: [['Hạn chế và kinh nghiệm', 'Đề cương ghi không bắt buộc phần hạn chế và kinh nghiệm. Có thể tập trung bài viết vào thành tựu và phân tích ý nghĩa của từng giai đoạn.']],
    cards: [
      ['Mốc khép lại cuộc kháng chiến chống thực dân Pháp?', 'Chiến thắng Điện Biên Phủ năm 1954, tiếp theo là Hiệp định Giơnevơ.', 'Điện Biên Phủ', 'Chiến thắng ___ năm 1954 là thắng lợi quân sự quyết định trong kháng chiến chống Pháp.'],
      ['Mốc giải phóng miền Nam và thống nhất đất nước?', 'Đại thắng mùa Xuân 1975. Ngày 30/4/1975 đánh dấu chiến thắng của Chiến dịch Hồ Chí Minh.', '1975', 'Đại thắng mùa Xuân ___ dẫn tới thống nhất đất nước.'],
      ['Thành tựu hội nhập tạo điều kiện tiếp cận những gì?', 'Vốn, công nghệ, thị trường và tri thức, qua việc mở rộng đối ngoại và hợp tác quốc tế.', 'hội nhập quốc tế', 'Việc mở rộng đối ngoại, tham gia các tổ chức và hiệp định là một phần của ___.', ['hội nhập']],
    ],
    references: [['Cổng Thông tin điện tử Chính phủ · Nhìn lại hành trình 80 năm', 'https://xaydungchinhsach.chinhphu.vn/chinh-phu-duoi-su-lanh-dao-cua-dang-80-nam-hanh-trinh-vi-nuoc-vi-dan-119250828100946942.htm']],
    edits: ['Sửa câu diễn đạt về bước ngoặt 1945. Giữ giới hạn ôn tập: hạn chế và kinh nghiệm được ghi chú là không bắt buộc.'],
  },
}

export const historyIds = Object.keys(source) as HistoryId[]
export const historyQuestions = historyIds.map((id) => {
  const item = meta[id]
  return {
    ...source[id], ...item, id,
    additional: item.additional.map(([title, detail]) => ({ title, detail })),
    points: item.points.map(([label, detail, weight], index): Point => ({ id: `p${index + 1}`, label, detail, weight })),
    cards: item.cards.map(([front, back, answer, cloze, aliases = []], index) => ({ id: `${id}-${index + 1}`, question: id, front, back, answer, cloze, aliases })),
  }
})
export type HistoryQuestion = typeof historyQuestions[number]
export const historyCards = historyQuestions.flatMap((question) => question.cards)
export const missingHistoryIds = [1, 4, 7, 9, 10, 12, 13]

export const timeline: { date: string; label: string; event: string; phase: number; questions: HistoryId[] }[] = [
  { date: '1911-06-05', label: '5/6/1911', event: 'Nguyễn Tất Thành ra đi tìm đường cứu nước', phase: 0, questions: ['2'] },
  { date: '1917-11-07', label: '1917', event: 'Cách mạng Tháng Mười Nga thành công', phase: 0, questions: ['2'] },
  { date: '1919-06-18', label: '1919', event: 'Nguyễn Ái Quốc gửi Yêu sách của nhân dân An Nam đến Hội nghị Vécxây', phase: 0, questions: ['2'] },
  { date: '1920-07', label: '7/1920', event: 'Nguyễn Ái Quốc đọc Luận cương của Lênin về vấn đề dân tộc và thuộc địa', phase: 0, questions: ['2'] },
  { date: '1925-06', label: '6/1925', event: 'Thành lập Hội Việt Nam Cách mạng Thanh niên', phase: 0, questions: ['2'] },
  { date: '1930-02-03', label: '3/2/1930', event: 'Ngày kỷ niệm thành lập Đảng Cộng sản Việt Nam, gắn với Hội nghị hợp nhất và Cương lĩnh đầu tiên', phase: 0, questions: ['2', '3', '15'] },
  { date: '1945-08', label: '8/1945', event: 'Cách mạng Tháng Tám thắng lợi', phase: 1, questions: ['5', '15'] },
  { date: '1945-09-02', label: '2/9/1945', event: 'Tuyên bố thành lập nước Việt Nam Dân chủ Cộng hòa', phase: 1, questions: ['5', '15'] },
  { date: '1945-11-25', label: '25/11/1945', event: 'Ban hành Chỉ thị Kháng chiến kiến quốc', phase: 1, questions: ['5'] },
  { date: '1946-03-06', label: '6/3/1946', event: 'Ký Hiệp định Sơ bộ với Pháp', phase: 2, questions: ['6'] },
  { date: '1946-09-14', label: '14/9/1946', event: 'Ký Tạm ước Việt – Pháp', phase: 2, questions: ['6'] },
  { date: '1946-12-19', label: '19/12/1946', event: 'Toàn quốc kháng chiến bùng nổ, Lời kêu gọi toàn quốc kháng chiến đề cùng ngày', phase: 2, questions: ['6'] },
  { date: '1947', label: '1947', event: 'Tác phẩm Kháng chiến nhất định thắng lợi của Trường Chinh', phase: 2, questions: ['6'] },
  { date: '1954-05', label: '5/1954', event: 'Chiến thắng Điện Biên Phủ', phase: 2, questions: ['8', '15'] },
  { date: '1954-07', label: '7/1954', event: 'Hiệp định Giơnevơ về Đông Dương', phase: 3, questions: ['8', '15'] },
  { date: '1960-09', label: '9/1960', event: 'Đại hội III xác định đồng thời hai chiến lược cách mạng', phase: 3, questions: ['8'] },
  { date: '1975-04-30', label: '30/4/1975', event: 'Đại thắng mùa Xuân, giải phóng miền Nam', phase: 3, questions: ['15'] },
  { date: '1986-12', label: '12/1986', event: 'Đại hội VI mở đầu công cuộc Đổi mới', phase: 4, questions: ['11', '15'] },
  { date: '2021-01', label: '1/2021', event: 'Đại hội XIII xác định mục tiêu phát triển và ba đột phá chiến lược', phase: 5, questions: ['14'] },
]
