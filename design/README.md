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
