# Báo cáo kiểm thử

## Dữ liệu và build

| Hạng mục | Kết quả trong bản kiểm thử |
|---|---|
| TypeScript và Vite build | Đạt |
| Kiểm thử Node | 13 ca đạt. 7 ca cho ED3290, 6 ca cho Lịch sử Đảng và API chấm |
| Ngân hàng | 210 ID và câu hỏi riêng biệt. Đủ ma trận 100 / 50 / 30 / 30 |
| Flashcards | 100 thẻ. Có nguồn, khoảng ôn, lọc và ưu tiên đến hạn |
| Bài học | 18 bài có chỉ mục khái niệm, câu tự luận và nguồn hợp lệ |
| Đề thi | 3 đề cũ giữ cấu trúc scan; 5 đề luyện 90 phút, mỗi đề 3 câu và 10 điểm |
| Đề cương Lịch sử Đảng | Đủ 8 ID gốc 2, 3, 5, 6, 8, 11, 14, 15. Mỗi câu có đáp án, rubric tổng trọng số 100%, thẻ và nguồn. Các câu thiếu tài liệu chờ bổ sung |
| Tương thích dữ liệu | Khôi phục được tiến độ ED3290 phiên bản 1 trước nâng cấp. Hoạt động ở môn Lịch sử Đảng để nguyên nội dung tiến độ ED3290, trừ thao tác tùy chọn giao diện dùng chung |

## Kiểm thử trình duyệt

Dùng Chromium desktop 1440 px và giả lập điện thoại 390 px. Máy chủ kiểm thử chỉ phục vụ sản phẩm build dưới thư mục con `/ed3290-study-hub/`.

- **Điều hướng và lưu**. Tìm tên bài không dấu, mở bài, hoàn thành và tải lại. Điều hướng mobile mở được danh sách đề và hai màn được kiểm tra không tràn ngang.
- **Gia sư và sổ lỗi**. Trả lời sai, đọc phản hồi, thử lại, mở câu củng cố rồi quay về câu chính. Tiếp tục đến câu vận dụng và đối chiếu dàn ý. Sổ lỗi còn lưu lần chọn sai sau khi làm lại đúng.
- **Flashcard và bộ lọc**. Lật thẻ, đánh giá đã nhớ, chuyển đến nhóm thẻ tương ứng. Kiểm tra số lượng bốn loại câu hỏi và bộ lọc đã làm.
- **Tình huống, sơ đồ và cấp tốc**. Mở dàn ý LMS, mở nhánh và nút khái niệm, theo liên kết đến bài và kiểm tra nhóm chủ đề đề cũ.
- **Thi thử**. Bắt đầu đề 75 phút, đổi câu, tải lại và xem bản nháp, nộp bài, chọn rubric. Dùng đồng hồ giả lập trình duyệt cho đề 90 phút để kiểm tra tự nộp, bài nháp và lịch sử.
- **Dữ liệu và giao diện**. Xuất tệp, nhập lại qua xác nhận và tải lại Dark Mode. Kiểm tra lỗi JavaScript và tài nguyên lỗi trong các luồng trên.
- **Bản nháp ED3290**. Gõ bài tình huống, tải lại và tiếp tục từ bài đã lưu.
- **Lịch sử Đảng**. Mở đủ tám đáp án, tìm Câu 14 không dấu và mở nguồn hiệu đính. Kiểm tra điền khuyết, sắp xếp luận điểm, lịch ôn thẻ, lọc dòng thời gian, lưu nháp và đồng hồ luyện viết, rubric tự chấm, biểu đồ, sổ lỗi và sao lưu độc lập.
- **Thi thử Lịch sử Đảng**. Kiểm tra tự chọn câu, bốc hai câu ngẫu nhiên, lưu bài qua tải lại, tự nộp khi hết hạn, nộp tay, câu bỏ trống, và xem bài làm đã nộp. Kiểm tra trang đọc đáp án và trang thi trên màn hình 390 px.

## API chấm tự luận

| Phạm vi | Kết quả |
|---|---|
| Trình xử lý API với phản hồi mô hình giả lập | Bài đúng, thiếu ý, sai và diễn đạt lại được kiểm tra theo cấu trúc. Các ca này kiểm tra xử lý phản hồi và tính điểm, chưa đo chất lượng chấm của mô hình thực tế. |
| Xác thực và giới hạn | Origin bị từ chối, mã sai, phiên hết hạn, bài trống, ID lạ, yêu cầu thêm rubric, bài quá dài và vượt quota đều bị chặn trước khi gọi mô hình. |
| Phản hồi lỗi | API lỗi, timeout, từ chối, dẫn chứng không có trong bài, ID trùng và tổng điểm sai được kiểm tra. Giao diện công khai đang dùng thông báo AI chưa sẵn sàng và rubric tự đánh giá. |
| Cloudflare Worker cục bộ | Wrangler dry-run đóng gói thành công. Phiên ký, câu bỏ trống, kiểm tra origin và giới hạn đăng nhập được chạy trên Worker cục bộ với Durable Object SQLite. |
| Bản build công khai | Quét thư mục `dist` cho tên biến bí mật backend, endpoint OpenAI, khóa thử và mẫu tiền tố khóa OpenAI. Không tìm thấy kết quả. |
| OpenAI và Worker công khai | Chưa cấu hình tài khoản API hoặc Worker công khai. Sau khi cấu hình, chạy ca chấm trên model thực tế theo README. |

Chạy lại:

```sh
npm test
npm run build
python -m pip install playwright
python -m playwright install chromium
python tests/browser_smoke.py
```

Có thể chỉ định bản Chromium cài sẵn bằng `--browser`, URL đã triển khai bằng `--url`, và nơi lưu ảnh kiểm thử bằng `--artifacts`. Kiểm thử trình duyệt dùng một hồ sơ riêng, không đọc tiến độ của người học.
