# Study Hub

Website ôn thi theo môn. **Công nghệ dạy học ED3290** có 18 bài, 100 thẻ, 210 câu hỏi, 8 đề thi, gia sư, sơ đồ tư duy và sổ tay lỗi sai. **Lịch sử Đảng Cộng sản Việt Nam** có 8 câu tự luận theo đề cương, bài tập ghi nhớ, flashcards, dòng thời gian, luyện viết và thi thử tùy chỉnh.

[Mở Study Hub trên GitHub Pages](https://thienthananhsang1210.github.io/ed3290-study-hub/)

## Cài đặt và phát triển

Yêu cầu Node.js 22.12+ và npm. Chạy các lệnh sau trong thư mục dự án.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Mở URL Vite in trong terminal. Mục **Dữ liệu học tập** trong từng môn xuất hoặc nhập tiến độ JSON. Tệp sao lưu có thể chứa bài thi và nội dung cá nhân do người học nhập.

## Điều hướng và tiến độ

- Trang chọn môn nằm ở `#/`. Tổng quan ED3290 nằm ở `#/ed3290`, các đường dẫn đã chia sẻ như `#/chuong/nen-tang` và `#/thi/de-cu-3` vẫn mở trực tiếp.
- ED3290 dùng khóa `ed3290.study-hub.v1`. Trình đọc chấp nhận dữ liệu phiên bản 1 cũ và hai mục tùy chọn cho bản nháp tự luận, kết quả AI. Không cần chuyển đổi hoặc nhập lại. Lịch sử Đảng dùng khóa riêng `history.study-hub.v1`.
- Trang Lịch sử Đảng nằm ở `#/lich-su`. Số câu giữ nguyên theo đề cương là 2, 3, 5, 6, 8, 11, 14 và 15. Câu 14 lấy đáp án từ ảnh kèm theo, tên đại hội được hiệu đính theo [Nghị quyết Đại hội XIII](https://tulieuvankien.dangcongsan.vn/home/chu-truong-chinh-sach-moi/nghi-quyet-dai-hoi-dai-bieu-toan-quoc-lan-thu-xiii-cua-dang-3662). Nguồn và ghi chú hiệu đính nằm trong từng câu.
- Bản thi thử Lịch sử Đảng cho phép tự chọn câu hoặc bốc ngẫu nhiên và đặt thời lượng 1–180 phút. Khi mở lại trình duyệt, ứng dụng kiểm tra hạn nộp đã lưu. Sau khi nộp, có thể xem đáp án và tự đối chiếu hoặc gửi từng bài làm câu hỏi tới AI nếu đã cấu hình.

## Kiến trúc và chỉnh dữ liệu

| Vị trí | Nội dung |
|---|---|
| src/data/sources.ts | Danh mục năm PDF và ghi chú khác biệt giữa nguồn |
| src/data/lessons.ts | 5 chương, 18 bài, mục tiêu, ví dụ, bảng so sánh và sơ đồ |
| src/data/concepts.ts | 50 khái niệm. Mỗi dòng có định nghĩa, tình huống, phát biểu đúng/sai, giải thích và nguồn |
| src/data/bank.ts | 100 câu trắc nghiệm, 50 câu đúng/sai và 100 flashcards từ dữ liệu biên soạn |
| src/data/written.ts | 30 tình huống, 30 câu tự luận, dàn ý và checklist |
| src/data/exams.ts | Ba đề chép từ scan và năm tổ hợp đề luyện tự biên soạn |
| src/data/courses.ts | Danh sách môn, màu, đường dẫn và cấu hình điều hướng/tìm kiếm của Lịch sử Đảng |
| src/data/history-source.json, src/data/history.ts | Đáp án, ghi chú hiệu đính, rubric, thẻ và mốc lịch sử |
| src/data/grading.ts, src/utils/grading.ts | Rubric tin cậy, kiểu kết quả, công thức điểm và kiểm tra cấu trúc hai môn |
| src/components, src/pages | Giao diện, màn hình chính và các chế độ luyện tập |
| src/hooks, src/utils, src/types | Điều hướng hash, lưu/nhập dữ liệu, lịch ôn và bộ đếm thi |
| server/grader.ts, server/worker.ts | API chấm OpenAI và bộ đếm hạn mức trên Cloudflare Durable Object |

Khi thêm nội dung, giữ ID ổn định để bản sao lưu tiếp tục tham chiếu đúng. Dòng khái niệm có tám cột, quy tắc nêu đầu tệp. Các ý mẫu của câu viết được ngăn bằng dấu `~`. Bài học trỏ tới ID khái niệm và câu tự luận. Các đề luyện chọn 15 câu tự luận khác nhau từ ngân hàng, chia thành năm đề độc lập. Chạy kiểm thử sau khi biên tập.

Để bổ sung câu Lịch sử Đảng, thêm khóa số vào JSON, bổ sung rubric và thẻ tương ứng trong `history.ts`, cập nhật danh sách câu chờ và ca kiểm thử dữ liệu. Để thêm một môn có phương pháp học mới, khai báo thông tin thẻ môn, đường dẫn, thống kê tiến độ và nhóm màn hình theo mẫu của hai môn hiện tại.

## Bản đồ kiến thức và ma trận câu hỏi

| Chương | Nguồn trọng tâm | Trắc nghiệm | Đúng sai | Tình huống | Tự luận |
|---|---|---:|---:|---:|---:|
| 0. Tổng quan | Bài giảng tr. PDF 3–8. Cheatsheets 2025.1 tr. 1 và Mindmap nhánh 00 | 14 | 7 | 3 | 4 |
| 1. Phương tiện | Bài giảng tr. 9–29. Cheatsheets 2023.1 tr. 4–24, bản 2025.1 tr. 1–2 | 26 | 13 | 6 | 6 |
| 2. Máy tính và ICT | Bài giảng tr. 30–58, 142–146. Hai cheatsheet và Mindmap nhánh 02 | 30 | 15 | 9 | 8 |
| 3. Vòng đời | Bài giảng tr. 59–75. Cheatsheets 2023.1 tr. 45–60, bản 2025.1 tr. 3–4 | 20 | 10 | 7 | 6 |
| 4. Xu hướng | Bài giảng tr. 76–87 | 10 | 5 | 5 | 6 |
| **Tổng** | | **100** | **50** | **30** | **30** |

Bài giảng làm nguồn chính, các cheatsheet định hướng trọng tâm, bản đồ tư duy tổ chức nhánh và đề scan xác định dạng tự luận. Số trang là thứ tự từ đầu tệp PDF. Ba trang scan được đọc trực tiếp: đề số 2 (90 phút, 3–3–4 điểm), số 3 (75 phút, 3–4–3 điểm), số 4 (90 phút, 3–4–3 điểm). Repository chỉ chứa phần câu hỏi được chép lại, số điểm và thời gian cùng lời giải tự biên soạn. PDF gốc, chữ ký và mục duyệt đề nằm ngoài repository.

## GitHub Pages

Workflow ở `.github/workflows/pages.yml`. Trong **Settings → Pages**, đặt **Source → GitHub Actions**. Push lên `main` hoặc khởi chạy workflow thủ công. Workflow cài dependency, kiểm thử, lấy đường dẫn con từ Pages, build rồi đăng thư mục `dist`. Điều hướng bằng hash hỗ trợ mở lại URL bài học trực tiếp trên máy chủ tĩnh. [GitHub Docs về workflow tùy chỉnh](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Hướng dẫn triển khai Vite](https://vite.dev/guide/static-deploy.html#github-pages).

## Bật chấm tự luận qua OpenAI

Website hoạt động với chế độ tự đánh giá khi biến `GRADING_API_URL` chưa được cấu hình. Để bật chấm AI, cần một dự án OpenAI có quyền gọi Responses API và một tài khoản Cloudflare Workers. Có thể dùng dự án OpenAI riêng để theo dõi mức sử dụng của Study Hub. Xem các mô hình tài khoản hỗ trợ và chọn một mô hình có **Responses API** cùng **Structured Outputs**. Backend yêu cầu khai báo tên mô hình tại thời điểm triển khai. [OpenAI Models](https://developers.openai.com/api/docs/models) · [Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create) · [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)

1. Tạo API key trong dự án OpenAI Platform. Dùng trực tiếp ở bước nhập bí mật cho Worker. [Hướng dẫn thiết lập OpenAI API](https://developers.openai.com/api/docs/quickstart)
2. Đăng nhập Cloudflare với `npx wrangler login`, sau đó chạy `npx wrangler deploy` tại thư mục repository. Ghi lại URL HTTPS của Worker. Cấu hình `wrangler.jsonc` đăng ký Durable Object SQLite để đếm lượt chấm nguyên tử. [Cloudflare Workers CLI](https://developers.cloudflare.com/workers/wrangler/commands/) · [Durable Objects SQLite](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/)
3. Chạy `npx wrangler secret put TEN_BIEN` riêng cho từng biến bên dưới và nhập giá trị khi Wrangler nhắc. Tạo chuỗi ngẫu nhiên riêng cho `SESSION_SECRET` và từng mã truy cập bằng lệnh `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Chỉ chuyển từng mã cho người dùng tương ứng.

| Tên biến Worker | Giá trị |
|---|---|
| `OPENAI_API_KEY` | Khóa API của dự án OpenAI. |
| `OPENAI_MODEL` | ID mô hình đã chọn trong dự án. |
| `SESSION_SECRET` | Chuỗi ngẫu nhiên dùng để ký phiên chấm. |
| `GRADER_USERS_JSON` | Đối tượng JSON có dạng `{"huyen":"MA_TRUY_CAP_CUA_HUYEN"}`. Thay giá trị ví dụ bằng chuỗi ngẫu nhiên đã tạo. |
| `ALLOWED_ORIGINS` | `https://thienthananhsang1210.github.io`. Nếu cần dev, thêm dấu phẩy và origin localhost tương ứng, bỏ đường dẫn và dấu gạch chéo cuối. |
| `DAILY_GRADES` | Hạn mức toàn hệ thống mỗi ngày UTC, mặc định 48. |
| `DAILY_GRADES_PER_USER` | Hạn mức mỗi tài khoản mỗi ngày UTC, mặc định 12. |

4. Kiểm tra bằng `curl -H "Origin: https://thienthananhsang1210.github.io" https://<worker-host>/health`. Phản hồi `{"ready":true}` xác nhận Worker có cấu hình. Sau đó đặt biến repository **Settings → Secrets and variables → Actions → Variables → New repository variable**, tên `GRADING_API_URL`, giá trị là origin HTTPS của Worker. Chạy lại workflow Pages, mở một câu tự luận và thử gửi một bài ở mỗi môn.
5. Kiểm tra điểm, nhận xét, các trường hợp thiếu ý, bài đúng viết khác lời giải, bài nhầm sự kiện, bài để trống và lỗi khi hết hạn mức trên tài khoản mô hình thực tế. Có thể điều chỉnh giới hạn phù hợp với giá và ngân sách dự án. Quota đếm cả lần đã gọi nhà cung cấp nhưng có lỗi để giới hạn mức tiêu thụ.

Phát triển cục bộ bằng `.dev.vars` cho Worker và `.env.local` với `VITE_GRADING_API_URL=http://127.0.0.1:8787` cho Vite. Dùng `.env.example` để tra tên cấu hình. Khóa OpenAI, mã truy cập và bí mật ký phiên nằm ở Worker. Phiên chấm sống 45 phút và giữ trong bộ nhớ tab. Hạn mức giới hạn bài 14.000 ký tự, tối đa 4.300 token đầu ra mỗi lượt, số lượt theo tài khoản và toàn hệ thống. Worker kiểm tra origin, đọc JSON có giới hạn, dùng rubric trong repo, gửi bài dưới dạng dữ liệu, kiểm tra ID, điểm và dẫn chứng rồi mới trả kết quả. Tổng điểm gồm 70% từ luận điểm và 30% từ các tiêu chí chung. Người học xác nhận trước mỗi lần gửi. Worker lưu bộ đếm sử dụng, cấu hình tắt ghi log Workers và gọi Responses API với `store: false`.

## Giới hạn đã xác định

- Điểm tự đánh giá và điểm AI dùng để luyện tập. Rubric tự đánh giá tính từ mức người học tự chọn. Tệp đề scan ED3290 dùng dàn ý biên soạn trong dự án.
- Gia sư dùng câu hỏi phân nhánh và phản hồi biên soạn sẵn. Ôn thẻ dùng các khoảng 10 phút, 1 ngày hoặc 3–60 ngày tùy mức nhớ.
- Connectivism chỉ được liệt kê trong bản 2025.1. Mục liên quan nêu giới hạn nguồn và ví dụ giả định. Cách hiểu tích hợp/kết hợp giữa bài giảng và bản 2025.1 được ghi chú trong ứng dụng.
- Tiến độ gắn với địa chỉ website và hồ sơ trình duyệt. Dùng tệp JSON để chuyển thiết bị. Đồng hồ thi dựa vào thời gian của thiết bị và mốc kết thúc đã lưu.

Xem danh sách ca kiểm thử tại [TEST_REPORT.md](TEST_REPORT.md).
