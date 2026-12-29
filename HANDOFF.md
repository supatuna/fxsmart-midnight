# Bàn giao FXSmart Midnight

**Cho người hoặc AI tiếp nhận** — Đọc file này, [AGENTS.md](AGENTS.md) và các thay đổi mới nhất trên nhánh main. Nếu bản ghi tự động cũ hơn mã đang chỉnh sửa, đối chiếu `git log` và `git diff`. Tài liệu kế hoạch nêu cả tính năng dự kiến. Trạng thái triển khai thể hiện trong mã nguồn.

## Bắt đầu trong 30 giây

- Dự án cá nhân môn Thanh toán quốc tế. Người dùng chính là kế toán doanh nghiệp xuất nhập khẩu Việt Nam. Câu hỏi trung tâm là mỗi kỳ phải trả hoặc sẽ thu bao nhiêu VND sau khi tính phí, phần đã chốt tỷ giá và phần còn mở.
- Giao diện tiếng Việt. Ưu tiên web demo có thể thao tác ngay khi thuyết trình. Slide và bài nói để sau.
- Dùng Node.js 22 trở lên. Tại thư mục gốc, chạy `npm start` và mở [bản cục bộ](http://127.0.0.1:4173/). Dùng `npm test` để kiểm tra. Không cần cài lại gói chỉ để chạy bản demo đã kèm thư viện.
- Nếu chỉ có quyền đọc GitHub, hãy đọc thêm [mã nghiệp vụ](dist/data.js), [giao diện và sự kiện](dist/app.js) và file phụ trách chức năng cần thay đổi. Để sửa và đồng bộ cần có quyền ghi vào repo hoặc gửi pull request.

<!-- AUTO:BEGIN -->
## Bản cập nhật từ Git

| Mục | Kết quả |
|---|---|
| Commit nguồn | `e5488f9923cb` · 2026-12-29 |
| Thay đổi mới nhất | `Viết hướng dẫn khởi động, quyết định thiết kế và quy trình bàn giao cho agent` |
| Phần liên quan | Thiết kế và dựng hình, Tài liệu |
| Kiểm tra | Đạt 9/9 kiểm thử tự động |

**Tệp vừa thay đổi**

- `AGENTS.md`
- `HANDOFF.md`
- `README.md`
- `design/README.md`

### Lịch sử gần nhất

| Ngày | Commit | Nội dung |
|---|---|---|
| 2026-12-29 | `e5488f99` | `Viết hướng dẫn khởi động, quyết định thiết kế và quy trình bàn giao cho agent` |
| 2026-12-29 | `c5fe25f9` | `Thêm máy chủ cục bộ, kiểm thử và cập nhật bàn giao sau mỗi lần đẩy main` |
| 2026-12-29 | `f5aa18ec` | `Gom báo cáo, kế hoạch, phương án thiết kế và nguồn dựng video` |
| 2026-12-29 | `ae49b5f9` | `Thêm Dải sáng và Tháp kính cho bảng so sánh ngân hàng` |
| 2026-12-29 | `116a7088` | `Thêm camera 360 độ và chuyển cảnh liên tục` |
| 2026-12-29 | `60e0d42c` | `Liên kết hợp đồng với từng cụm container` |
| 2026-12-29 | `c9540501` | `Tích hợp mô hình Blender và bảng điều khiển Three.js` |
| 2026-12-29 | `32ef33f4` | `Ra mắt giao diện Midnight và bản thử chuyển động` |

Danh sách bỏ qua commit tự ghi nhật ký. Kết quả kiểm tra chỉ bao gồm các bài trong `tests/`.
<!-- AUTO:END -->

## Trạng thái sản phẩm

| Khu vực | Hành vi hiện có | Tệp bắt đầu |
|---|---|---|
| Sổ thanh toán | Tìm, lọc, thêm, sửa, xóa, hoàn tất và xuất CSV. Chọn dòng để nâng container. Chọn cụm hàng để mở thông tin đúng kỳ. | [app.js](dist/app.js), [cargo.js](dist/cargo.js), [loadout.js](dist/loadout.js) |
| Tàu và cảnh cảng | Camera tự bay 360°, kéo để đổi góc, nhả để quay tiếp, dừng được. Tối đa 12 container mỗi kỳ và 10 kỳ trên mỗi tàu. | [voyage.js](dist/voyage.js), [rig.js](dist/rig.js), [panorama.js](dist/panorama.js), [sea.js](dist/sea.js) |
| Tỷ giá | Bảng bốn ngân hàng mẫu, đồ thị 7 và 30 ngày, quét mẫu và quy đổi hai chiều. | [data.js](dist/data.js), [app.js](dist/app.js), [experience.js](dist/experience.js) |
| So sánh | Hai cách xem Dải sáng và Tháp kính. Chọn ngân hàng để xem chênh lệch. Công tắc phí đổi thứ hạng trên biểu đồ. Bảng chi tiết bên dưới dùng số sau phí. | [prism.js](dist/prism.js), [prism.css](dist/prism.css), [app.js](dist/app.js) |
| Dòng tiền | Số dư USD, ngày dự báo thiếu tiền, địa cầu xoay theo tuyến minh họa. | [data.js](dist/data.js), [navigation.js](dist/navigation.js) |
| Trình diễn | Nút phát tự chuyển bốn tab trong khoảng 28 giây. Có hoạt cảnh hồ sơ và chuyển cảnh riêng từng tab. | [experience.js](dist/experience.js), [cinema.js](dist/cinema.js), [cinema.css](dist/cinema.css) |

## Quyết định cần giữ khi phát triển tiếp

- Giữ bảng màu Midnight xanh đêm, cyan và xanh ngọc. Người dùng đã thử màu đơn sắc rồi quay lại màu cũ.
- Tích hợp hiệu ứng trực tiếp vào các màn nghiệp vụ. Camera chạy liên tục trong khi bảng số liệu đứng yên và các nút vẫn dùng được. Tôn trọng tùy chọn giảm chuyển động.
- Tàu và đồng xu dùng Three.js với mô hình Blender. Tàu còn có bộ dựng hình chạy bằng CPU trong [software.js](dist/software.js). Hai biểu đồ so sánh dùng Canvas 2D, phép chiếu phối cảnh và GSAP. Chiều cao tháp thể hiện **thứ hạng**, không tỷ lệ với số tiền.
- Web tĩnh, không có bước biên dịch. Giữ nguyên thứ tự nạp script trong [index.html](dist/index.html). Khi rời một tab, giải phóng animation, trình quan sát và tài nguyên đồ họa qua `Studio.clean()` và `dispose()`.
- Dữ liệu mẫu khởi tạo tại `seed()`. Các thay đổi lưu bằng khóa `fxsmart-midnight-v1`. Nếu thay đổi cấu trúc dữ liệu, cần xử lý các bản đã lưu. Hỏi trước khi xóa dữ liệu của người dùng.

## Nghiệp vụ cần kiểm tra

Ký hiệu USD còn mở bằng số USD của kỳ trừ đi số USD đã chốt.

- **Nhập khẩu** dùng giá bán của ngân hàng. Tổng chi bằng số USD đã chốt nhân tỷ giá đã chốt, cộng USD còn mở nhân giá bán, cộng phí. Ưu tiên tổng chi thấp nhất.
- **Xuất khẩu** dùng giá mua của ngân hàng. Thực thu bằng số USD đã chốt nhân tỷ giá đã chốt, cộng USD còn mở nhân giá mua, trừ phí. Ưu tiên thực thu cao nhất.
- Chỉ xếp hạng báo giá còn hiệu lực, có giá dương và biết tổng phí. Phí bằng 0 là hợp lệ. Thiếu phí khác với miễn phí. Chỉ so sánh được khi có từ hai báo giá hợp lệ.
- Với dữ liệu khởi tạo, NK-001 có lợi nhất ở Vietcombank trước phí và BIDV sau phí. XK-004 thu 1.101.000.000 đ tại BIDV, hơn Vietcombank 550.000 đ. Quét lại hoặc nhập giá riêng có thể thay đổi kết quả.

## Ghi chú cuối phiên do người hoặc agent cập nhật

**Đã hoàn thành** — Tích hợp hai biểu đồ tương tác và kiểm tra giao diện desktop, 686 px, 390 px. Đã chuẩn bị lịch sử Git từ các bản thử, tài liệu nền, kiểm thử tự động và quy trình bàn giao. Mã web không thay đổi trong bước đóng gói.

**Giới hạn đã biết** — Dữ liệu tỷ giá mô phỏng theo mốc 23/12/2026, chưa gọi API ngân hàng, chưa có backend hay đồng bộ nhiều thiết bị. Mỗi dòng tương ứng một kỳ thanh toán. Địa cầu dùng tuyến minh họa. Chưa đo FPS trực tiếp trên máy trình diễn của người dùng.

**Việc tiếp theo** — Xác định yêu cầu mới của chủ dự án trước khi thay đổi. Gợi ý khi chuẩn bị trình diễn là kiểm tra lại WebGL trên máy thật và thử luồng từ thêm hợp đồng đến so sánh. Nếu chuyển sang dữ liệu thật, cần chọn nguồn, đơn vị, thời điểm và quy tắc báo giá hết hạn.

**Đồng bộ** — GitHub ghi nhận những gì đã được commit và push. Thay đổi ở bản web lưu trữ riêng cần được đưa về repo. Đẩy code lên GitHub không tự thay đổi bản web đang được lưu trữ riêng.

## Chuyển cho agent tiếp theo

Có thể gửi nguyên yêu cầu sau với đường dẫn repo và nhiệm vụ mới.

> Đọc HANDOFF.md, AGENTS.md và README.md trên main. Đối chiếu commit mới nhất, tiếp tục từ mã hiện có và giữ giao diện Midnight. Sau khi hoàn tất, chạy kiểm thử, cập nhật ghi chú cuối phiên, ghi rõ điều chưa kiểm tra và đồng bộ vào repo trong phạm vi được phép.
