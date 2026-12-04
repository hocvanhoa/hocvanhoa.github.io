# Học Văn Hóa — Toán 11 (website tĩnh)

## Cài vào GitHub Pages
1. Giải nén ZIP. Giữ nguyên thư mục `toan-11/`.
2. Sao chép thư mục `toan-11/` vào thư mục gốc đang được publish của repo `hocvanhoa/hocvanhoa.github.io` (hoặc thư mục `docs/` nếu Pages đang xuất bản từ `docs/`).
3. Commit và push lên nhánh đang dùng cho GitHub Pages.
4. Khi GitHub Pages cập nhật, mở https://hocvanhoa.github.io/toan-11/.
5. Thêm liên kết vào trang chủ hiện tại, ví dụ:
   `<a href="/toan-11/">Toán 11 – Tự học và ôn tập</a>`
   Không thay thế toàn bộ index.html ở gốc repo.

## Xem thử trên máy
Mở toan-11/index.html bằng trình duyệt hoặc chạy lệnh từ thư mục chứa toan-11:
`python -m http.server 8000`
sau đó truy cập http://localhost:8000/toan-11/.
Mở bằng file:// có thể không lưu localStorage ổn định tùy trình duyệt.

## Nội dung
5 chuyên đề đã trao đổi: lượng giác; dãy số và cấp số; giới hạn và liên tục; quan hệ song song; thống kê ghép nhóm.
- 36 bài học: kiến thức, dạng toán, quy trình, ví dụ, lỗi sai.
- 60 trắc nghiệm cuối chương và 20 bài tự luận theo chương.
- 10 đề tổng hợp độc lập (3 nền tảng, 4 thông hiểu – vận dụng, 3 vận dụng cao), mỗi đề 10 trắc nghiệm và 5 tự luận. Tổng cộng 100 trắc nghiệm và 50 tự luận trong ngân hàng đề; cả website có 160 trắc nghiệm và 70 tự luận.
- Báo cáo điểm trắc nghiệm theo từng chương sau khi chấm; tiến độ làm đề trên trang danh sách.
- V2 giữ nguyên mã đề 1–2 và khóa localStorage để bảo toàn điểm cũ.
- Lộ trình 28 buổi, sổ tay công thức, 5 minh họa tương tác.
- Tiến độ và điểm trắc nghiệm tốt nhất lưu trong localStorage theo thiết bị/trình duyệt.
- Đề tự biên soạn, không phải đề thi chính thức; chỉ phủ 5 chương, chưa phải cả năm.

## Kỹ thuật
HTML5/CSS/JavaScript thuần, không cần build, backend, đăng nhập, database.
Công thức sử dụng MathJax 3.2.2 từ jsDelivr CDN: cần internet để render; khi CDN không tải, công thức LaTeX vẫn hiện dạng văn bản thô. Không thu thập điểm trên máy chủ. Điểm tự luận do học sinh tự đánh giá, không dùng AI chấm tự luận.
Mọi đường dẫn nội bộ dùng tương đối. CSS và JS dùng chung trong assets.
Nguồn phạm vi: 5 tài liệu học tập của Lê Quang Minh do người dùng cung cấp; nội dung và câu hỏi biên soạn mới. Không nhúng hoặc đăng lại bản PDF nguồn.
