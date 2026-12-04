# Học Văn Hóa

Cổng tự học và luyện thi trực tuyến, triển khai trên GitHub Pages tại `https://hocvanhoa.github.io/`.

## 1. Cấu trúc

```text
hocvanhoa.github.io/
├── index.html              # Trang chủ, tìm kiếm và lọc theo lớp
├── 404.html                # Trang không tìm thấy (dành cho tên miền gốc)
├── .nojekyll               # Publish trực tiếp các tệp tĩnh
├── README.md
├── assets/
│   ├── css/common.css      # Giao diện trang chủ và các trang chờ
│   └── js/home.js          # Tìm kiếm và bộ lọc môn-lớp
├── van-9/index.html        # Nội dung hoàn chỉnh: HK I 2026–2027
├── toan-9/index.html       # Trang chờ
├── toan-11/index.html      # Trang chờ
├── hoa-11/index.html       # Trang chờ
└── sinh-11/index.html      # Trang chờ
```

Ngữ văn 9 được chuyển từ bản `van.html` đã có, với 10 chuyên đề, 50 câu trắc nghiệm, bài tự luận và 8 đề thi thử. Dữ liệu học, mã JavaScript và khóa lưu trữ cũ giữ nguyên; thêm điều hướng về trang chủ. Bốn môn còn lại là trang chờ, chưa có tài liệu ôn tập.

## 2. Đưa lên GitHub Pages

1. Giải nén ZIP. Đưa **nội dung bên trong** gói vào thư mục gốc của repository `hocvanhoa/hocvanhoa.github.io` trên nhánh `main`. Không tạo thêm một thư mục `hocvanhoa.github.io` lồng bên trong repository.
2. Giữ nguyên thư mục `assets` và các thư mục môn-lớp. Đảm bảo tệp ẩn `.nojekyll` được tải lên.
3. Trong repository, vào Settings → Pages. Chọn Source: Deploy from a branch; Branch: `main`; Folder: `/ (root)`; Save.
4. Khi GitHub Pages báo triển khai thành công, mở `https://hocvanhoa.github.io/`.

Có thể dùng Git CLI: clone repo, sao chép các tệp đã giải nén vào thư mục clone, sau đó chạy:

```bash
git add .
git commit -m "Initialize Hoc Van Hoa learning portal"
git push origin main
```

Đảm bảo tài khoản GitHub có quyền ghi vào repository. Không ghi đè thư mục `.git`.

## 3. Quy ước bổ sung môn học

Tên thư mục: `mon-lop`, chữ thường, không dấu, ví dụ `anh-9`, `ly-11`.

- Tạo `mon-lop/index.html`, có liên kết `../index.html` về trang chủ.
- Sao chép thẻ `<article class="course">` tương ứng trong trang chủ `index.html`, điều chỉnh `data-course`, `data-grade`, tên môn, mô tả, trạng thái, `href`.
- Với lớp mới, tạo nhóm `<section data-grade-section="...">`, thêm nút lọc `data-filter` tương ứng, cập nhật các con số trên banner trang chủ.
- Khi có tài liệu cho một môn đang chờ, thay file `mon-lop/index.html` bằng trang học hoàn chỉnh và cập nhật trạng thái thẻ môn ở trang chủ.
- Có thể chia tiếp thành `mon-lop/2026-2027/hk1/index.html`, `mon-lop/2026-2027/hk2/index.html`. Giữ trang `mon-lop/index.html` làm trang chọn năm học, học kì.
- Dùng khóa LocalStorage riêng cho từng môn và học kì; khuyến nghị `hocvanhoa:toan-9:2026-2027:hk1:progress`. Riêng Văn 9 vẫn giữ `onvan9-hk1-2026-v1` để không làm mất dữ liệu đã lưu trên cùng tên miền.
- Khi chuyển từ một tên miền hoặc trình duyệt khác, sử dụng chức năng xuất/nhập bản sao lưu của Văn 9; LocalStorage không tự đồng bộ giữa các origin.

## 4. Kỹ thuật và giới hạn

HTML/CSS/JavaScript tĩnh, không cần npm, backend, API key hoặc đăng nhập. `404.html` sử dụng đường dẫn gốc vì repository này là site tên miền gốc của tổ chức. Trang chủ và trang chờ dùng CSS chung, Văn 9 giữ CSS/JS độc lập để bảo toàn chức năng. Chưa có bộ máy chấm bài tự luận bằng AI hoặc đồng bộ đám mây. Tài liệu luyện tập không phải đề thi chính thức. Không đưa dữ liệu cá nhân, API key hoặc bài làm học sinh vào repo công khai.

Đã kiểm tra tĩnh các đường dẫn tệp, kiểm thử Chromium với nội dung HTML và tài nguyên nhúng để xác nhận tìm kiếm, lọc lớp, trang chờ, bố cục di động và ngân hàng 8 đề Văn 9. Môi trường kiểm thử chặn điều hướng file/HTTP nên chưa xác nhận deployment hoặc lưu dữ liệu thực tế trên GitHub Pages.
