# Báo cáo kiểm thử

## Dữ liệu và build

| Hạng mục | Kết quả trong bản kiểm thử |
|---|---|
| TypeScript và Vite build | Đạt |
| Kiểm thử Node | 7 ca đạt |
| Ngân hàng | 210 ID và câu hỏi riêng biệt. Đủ ma trận 100 / 50 / 30 / 30 |
| Flashcards | 100 thẻ. Có nguồn, khoảng ôn, lọc và ưu tiên đến hạn |
| Bài học | 18 bài có chỉ mục khái niệm, câu tự luận và nguồn hợp lệ |
| Đề thi | 3 đề cũ giữ cấu trúc scan; 5 đề luyện 90 phút, mỗi đề 3 câu và 10 điểm |

## Kiểm thử trình duyệt

Dùng Chromium desktop 1440 px và giả lập điện thoại 390 px. Máy chủ kiểm thử chỉ phục vụ sản phẩm build dưới thư mục con `/ed3290-study-hub/`.

- **Điều hướng và lưu**. Tìm tên bài không dấu, mở bài, hoàn thành và tải lại. Điều hướng mobile mở được danh sách đề và hai màn được kiểm tra không tràn ngang.
- **Gia sư và sổ lỗi**. Trả lời sai, đọc phản hồi, thử lại, mở câu củng cố rồi quay về câu chính. Tiếp tục đến câu vận dụng và đối chiếu dàn ý. Sổ lỗi còn lưu lần chọn sai sau khi làm lại đúng.
- **Flashcard và bộ lọc**. Lật thẻ, đánh giá đã nhớ, chuyển đến nhóm thẻ tương ứng. Kiểm tra số lượng bốn loại câu hỏi và bộ lọc đã làm.
- **Tình huống, sơ đồ và cấp tốc**. Mở dàn ý LMS, mở nhánh và nút khái niệm, theo liên kết đến bài và kiểm tra nhóm chủ đề đề cũ.
- **Thi thử**. Bắt đầu đề 75 phút, đổi câu, tải lại và xem bản nháp, nộp bài, chọn rubric. Dùng đồng hồ giả lập trình duyệt cho đề 90 phút để kiểm tra tự nộp, bài nháp và lịch sử.
- **Dữ liệu và giao diện**. Xuất tệp, nhập lại qua xác nhận và tải lại Dark Mode. Kiểm tra lỗi JavaScript và tài nguyên lỗi trong các luồng trên.

Chạy lại:

```sh
npm test
npm run build
python -m pip install playwright
python -m playwright install chromium
python tests/browser_smoke.py
```

Có thể chỉ định bản Chromium cài sẵn bằng `--browser`, URL đã triển khai bằng `--url`, và nơi lưu ảnh kiểm thử bằng `--artifacts`. Kiểm thử trình duyệt dùng một hồ sơ riêng, không đọc tiến độ của người học.
