# Nguồn thiết kế và tài liệu

Web chạy bằng các tài nguyên có sẵn trong `dist/`. Các lệnh dưới đây dùng khi cần dựng lại tài nguyên. Chạy trên bản sao hoặc nhánh làm việc riêng vì chúng ghi đè file đầu ra.

## Mô hình

Chạy từ thư mục gốc với Blender có hỗ trợ Python và xuất glTF. Script lấy font từ dist. Bản hiện tại có đường dẫn render ảnh tạm trong `/tmp`, cần đổi sang thư mục ghi được nếu dựng trên Windows.

```sh
blender -b -t 8 -P design/fleet.py -- 27 1800 10 export
blender -b -P design/mint.py
```

Tàu chính là `dist/assets/freighter.glb`. Các container được thêm lúc chạy bằng JavaScript. Đồng xu là `dist/assets/mint.glb`. Mô hình `liner.glb` thuộc giai đoạn ý tưởng trước.

## Tài liệu và video ý tưởng

- `python design/plan.py` dùng python-docx để dựng lại kế hoạch.
- `python design/research.py` dùng ReportLab và font Inter trong dist để dựng lại PDF.
- Từ `design/motion`, chạy `python run.py` trên Linux có NumPy, SciPy, EGL, OpenGL ES, librsvg, Cairo, font Inter và FFmpeg hỗ trợ libx264. Video ý tưởng được ghi vào `docs/media/`. Mã này ghi lại phương án thiết kế ban đầu và có thể khác giao diện hiện tại.

Các phương án A đến E, phản biện, đánh giá sản phẩm và nhận xét nghiệp vụ nằm trong [docs/design](../docs/design/). Đọc [HANDOFF.md](../HANDOFF.md) để biết quyết định hiện hành.

## Đồng tiền và con dấu

Từ thư mục gốc, dùng Blender 4.3 với Cycles, font Inter có sẵn trong dist, DejaVu Sans Bold và ImageMagick có hỗ trợ WebP. Nếu dùng hệ điều hành khác, sửa đường dẫn DejaVu trong [medals.py](medals.py) theo máy.

```sh
blender -b -t 6 -P design/medals.py
bash design/medal-atlas.sh
```

Các mẫu trung gian nằm trong build/medals. Tệp currency.webp chứa 9 cột USD, EUR, GBP, AUD, JPY, CAD, CHF, HKD, VND và 3 hàng màu xanh ngọc, tím, vàng. Mỗi ô 320 × 320 px. Tệp seal.webp dùng biểu trưng FXSmart trên bìa. Khi đổi thứ tự ô hoặc kích thước, cập nhật cả [orbit.js](../dist/orbit.js).

Blender dựng mặt kim loại dập nổi và đường khắc dưới ánh sáng studio. Khi chạy, Three.js tính ma trận xoay và đường cong, Canvas 2D vẽ hai mặt, các rãnh cạnh đồng xu và hiệu ứng sáng. Cảnh này chạy được độc lập với WebGL của tàu. Bìa chứng từ dùng các lớp CSS 3D và hình khắc SVG để giữ phần chữ và số tiền theo từng kỳ.
