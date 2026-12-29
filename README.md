# ED3290 Study Hub

Website ôn thi cá nhân cho học phần Công nghệ dạy học, Đại học Bách khoa Hà Nội. Lộ trình đi từ hiểu khái niệm và phân biệt đến phân tích tình huống, viết tự luận và thi thử.

[Mở ED3290 Study Hub trên GitHub Pages](https://thienthananhsang1210.github.io/ed3290-study-hub/)

## Cài đặt và phát triển

Yêu cầu Node.js 22.12+ và npm. Chạy các lệnh sau trong thư mục dự án.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Mở URL Vite in trong terminal. Mục **Dữ liệu học tập** xuất hoặc nhập tiến độ JSON. Tệp sao lưu có thể chứa bài thi và nội dung cá nhân do người học nhập.

## Kiến trúc và chỉnh dữ liệu

| Vị trí | Nội dung |
|---|---|
| src/data/sources.ts | Danh mục năm PDF và ghi chú khác biệt giữa nguồn |
| src/data/lessons.ts | 5 chương, 18 bài, mục tiêu, ví dụ, bảng so sánh và sơ đồ |
| src/data/concepts.ts | 50 khái niệm. Mỗi dòng có định nghĩa, tình huống, phát biểu đúng/sai, giải thích và nguồn |
| src/data/bank.ts | 100 câu trắc nghiệm, 50 câu đúng/sai và 100 flashcards từ dữ liệu biên soạn |
| src/data/written.ts | 30 tình huống, 30 câu tự luận, dàn ý và checklist |
| src/data/exams.ts | Ba đề chép từ scan và năm tổ hợp đề luyện tự biên soạn |
| src/components, src/pages | Giao diện, màn hình chính và các chế độ luyện tập |
| src/hooks, src/utils, src/types | Điều hướng hash, lưu/nhập dữ liệu, lịch ôn và bộ đếm thi |

Khi thêm nội dung, giữ ID ổn định để bản sao lưu tiếp tục tham chiếu đúng. Dòng khái niệm có tám cột, quy tắc nêu đầu tệp. Các ý mẫu của câu viết được ngăn bằng dấu `~`. Bài học trỏ tới ID khái niệm và câu tự luận. Các đề luyện chọn 15 câu tự luận khác nhau từ ngân hàng, chia thành năm đề độc lập. Chạy kiểm thử sau khi biên tập.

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

## Giới hạn đã xác định

- Điểm và dàn ý là tham khảo. Rubric tính từ mức người học tự chọn. Tệp đề scan không kèm đáp án chính thức.
- Gia sư dùng câu hỏi phân nhánh và phản hồi biên soạn sẵn. Ôn thẻ dùng các khoảng 10 phút, 1 ngày hoặc 3–60 ngày tùy mức nhớ.
- Connectivism chỉ được liệt kê trong bản 2025.1. Mục liên quan nêu giới hạn nguồn và ví dụ giả định. Cách hiểu tích hợp/kết hợp giữa bài giảng và bản 2025.1 được ghi chú trong ứng dụng.
- Tiến độ gắn với địa chỉ website và hồ sơ trình duyệt. Dùng tệp JSON để chuyển thiết bị. Đồng hồ thi dựa vào thời gian của thiết bị và mốc kết thúc đã lưu.

Xem danh sách ca kiểm thử tại [TEST_REPORT.md](TEST_REPORT.md).
