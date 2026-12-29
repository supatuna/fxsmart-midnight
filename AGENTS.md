# Làm việc tiếp trên FXSmart Midnight

Read [HANDOFF.md](HANDOFF.md) first. Keep the user-facing interface and project notes in Vietnamese.

## Trước khi sửa

1. Đọc [bàn giao](HANDOFF.md) và [hướng dẫn chạy](README.md). Xem `git status --short`, `git log -5 --oneline` và thay đổi cục bộ. Chỉ đồng bộ bằng `git pull --ff-only` khi phù hợp với nhánh và cây làm việc.
2. `dist/` chứa mã ứng dụng và tài nguyên thật. Đừng xóa thư mục này khi dọn file build. Mã Blender, nguồn dựng video và tài liệu được lưu riêng trong `design/` và `docs/`.
3. Giữ dữ liệu mô phỏng được gắn nhãn rõ. Tránh đưa khóa truy cập, cấu hình máy cá nhân, hợp đồng thật hoặc bản xuất dữ liệu trình duyệt lên GitHub.

## Trước khi bàn giao

1. Chạy `npm test` với Node.js 22 trở lên. Nếu sửa giao diện, chạy `npm start` rồi thử phần vừa đổi trên màn hình rộng và hẹp. Kiểm tra tab qua lại, nhấp nhanh, chế độ giảm chuyển động và đường dự phòng khi không có WebGL nếu có thay đổi 3D.
2. Sửa mục **Ghi chú cuối phiên** trong HANDOFF.md. Ghi việc đã làm, lý do quan trọng, cách đã kiểm tra, giới hạn còn lại và việc tiếp theo. Cập nhật bảng chức năng hoặc README khi hành vi hay cách chạy thay đổi. Không ghi đè hai mốc AUTO.
3. Kiểm tra `git diff --check` và `git diff --stat`. Viết commit ngắn mô tả chính xác thay đổi. Khi được phép, đẩy lên nhánh làm việc, mở pull request hoặc đẩy main theo quy trình của chủ repo.
4. Khi thay đổi vào main, kiểm tra **Actions → FXSmart handoff**. Workflow ghi tên commit, khu vực, file thay đổi, lịch sử và kết quả kiểm thử. Nếu kiểm thử lỗi, nó vẫn ghi trạng thái thất bại rồi báo lỗi. Chỉ nhánh main được ghi tự động. Các pull request chỉ chạy kiểm thử.
5. Nếu Actions chưa bật, thiếu quyền ghi hoặc nhánh được bảo vệ, chạy `npm run handoff` trong bản clone có đủ lịch sử **sau khi commit thay đổi**. Kiểm tra diff, thêm riêng HANDOFF.md rồi commit với tiêu đề `docs: refresh HANDOFF [skip ci]` và đồng bộ theo quyền hiện có. Không force push. Đối chiếu HEAD nếu có commit mới từ người khác.

## Phạm vi tự động

Git không tự biết một cuộc trò chuyện đã kết thúc. Agent cần viết quyết định và việc dở dang vào phần ghi chú. Phần tự động chạy sau push hoặc merge vào main hoặc khi chọn Run workflow trên main. Nếu chỉ làm cục bộ, kết quả sẽ ở máy đó đến khi đồng bộ.
