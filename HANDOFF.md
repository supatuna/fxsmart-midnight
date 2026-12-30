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
| Commit nguồn | `4bfcaa04453d` · 2026-12-30 |
| Thay đổi mới nhất | `Dựng đồng xu Blender cho tỷ giá chéo và bộ chứng từ 3D tương tác` |
| Phần liên quan | Chuyển cảnh, địa cầu và trình diễn, Bố cục và giao diện, Tài nguyên và thư viện, Thiết kế và dựng hình, Tài liệu, Kiểm thử và công cụ |
| Kiểm tra | Đạt 17/17 kiểm thử tự động |

**Tệp vừa thay đổi**

- `.gitignore`
- `README.md`
- `design/README.md`
- `design/medal-atlas.sh`
- `design/medals.py`
- `dist/assets/currency.webp`
- `dist/assets/seal.webp`
- `dist/experience.js`
- `dist/folio.js`
- `dist/fx.css`
- `dist/fx.js`
- `dist/index.html`
- `dist/luxe.css`
- `dist/orbit.js`
- `tests/fx.test.mjs`
- `tests/integrity.test.mjs`

### Lịch sử gần nhất

| Ngày | Commit | Nội dung |
|---|---|---|
| 2026-12-30 | `4bfcaa04` | `Dựng đồng xu Blender cho tỷ giá chéo và bộ chứng từ 3D tương tác` |
| 2026-12-30 | `08667ea2` | `Thêm ma trận tỷ giá 3D, hợp đồng đa tiền tệ nhiều kỳ và tư vấn sau phí` |
| 2026-12-29 | `e5488f99` | `Viết hướng dẫn khởi động, quyết định thiết kế và quy trình bàn giao cho agent` |
| 2026-12-29 | `c5fe25f9` | `Thêm máy chủ cục bộ, kiểm thử và cập nhật bàn giao sau mỗi lần đẩy main` |
| 2026-12-29 | `f5aa18ec` | `Gom báo cáo, kế hoạch, phương án thiết kế và nguồn dựng video` |
| 2026-12-29 | `ae49b5f9` | `Thêm Dải sáng và Tháp kính cho bảng so sánh ngân hàng` |
| 2026-12-29 | `116a7088` | `Thêm camera 360 độ và chuyển cảnh liên tục` |
| 2026-12-29 | `60e0d42c` | `Liên kết hợp đồng với từng cụm container` |

Danh sách bỏ qua commit tự ghi nhật ký. Kết quả kiểm tra chỉ bao gồm các bài trong `tests/`.
<!-- AUTO:END -->

## Trạng thái sản phẩm

| Khu vực | Hành vi hiện có | Tệp bắt đầu |
|---|---|---|
| Sổ thanh toán | Tìm, lọc, thêm, sửa, xóa, hoàn tất và xuất CSV. Chọn dòng để nâng container. Chọn cụm hàng để mở thông tin đúng kỳ. | [app.js](dist/app.js), [cargo.js](dist/cargo.js), [loadout.js](dist/loadout.js) |
| Tàu và cảnh cảng | Camera tự bay 360°, kéo để đổi góc, nhả để quay tiếp, dừng được. Tối đa 12 container mỗi kỳ và 10 kỳ trên mỗi tàu. | [voyage.js](dist/voyage.js), [rig.js](dist/rig.js), [panorama.js](dist/panorama.js), [sea.js](dist/sea.js) |
| Tỷ giá chéo | Ma trận 9 đồng tiền, đổi chiều và đối chiếu giá trực tiếp với đường qua USD. | [fx.js](dist/fx.js), [orbit.js](dist/orbit.js) |
| Hợp đồng XNK | 8 ngoại tệ, 1–3 kỳ, điều khoản đảm bảo, 6 lựa chọn thanh toán, mã hóa đơn. | [fx.js](dist/fx.js) |
| Tỷ giá | Bảng bốn ngân hàng mẫu, đồ thị 7 và 30 ngày, quét mẫu, nhập XML/CSV và quy đổi hai chiều. | [data.js](dist/data.js), [app.js](dist/app.js), [experience.js](dist/experience.js) |
| Tư vấn | Hai cách xem Dải sáng và Tháp kính. Chọn ngân hàng để xem chênh lệch. Công tắc phí đổi thứ hạng trên biểu đồ. Bảng chi tiết bên dưới dùng số sau phí. | [prism.js](dist/prism.js), [prism.css](dist/prism.css), [app.js](dist/app.js) |
| Dòng tiền | Số dư từng ngoại tệ, bù trừ theo ngày, ngày dự báo thiếu tiền, địa cầu xoay theo tuyến minh họa. | [data.js](dist/data.js), [navigation.js](dist/navigation.js) |
| Trình diễn | Nút phát tự chuyển năm tab trong khoảng 28 giây. Có hoạt cảnh hồ sơ và chuyển cảnh riêng từng tab. | [experience.js](dist/experience.js), [cinema.js](dist/cinema.js), [cinema.css](dist/cinema.css) |

## Quyết định cần giữ khi phát triển tiếp

- Giữ bảng màu Midnight xanh đêm, cyan và xanh ngọc. Người dùng đã thử màu đơn sắc rồi quay lại màu cũ.
- Tích hợp hiệu ứng trực tiếp vào các màn nghiệp vụ. Camera chạy liên tục trong khi bảng số liệu đứng yên và các nút vẫn dùng được. Tôn trọng tùy chọn giảm chuyển động.
- Tàu và đồng xu dùng Three.js với mô hình Blender. Tàu còn có bộ dựng hình chạy bằng CPU trong [software.js](dist/software.js). Hai biểu đồ so sánh dùng Canvas 2D, phép chiếu phối cảnh và GSAP. Chiều cao tháp thể hiện **thứ hạng**, không tỷ lệ với số tiền.
- Web tĩnh, không có bước biên dịch. Giữ nguyên thứ tự nạp script trong [index.html](dist/index.html). Khi rời một tab, giải phóng animation, trình quan sát và tài nguyên đồ họa qua `Studio.clean()` và `dispose()`.
- Dữ liệu mẫu khởi tạo tại `seed()`. Các thay đổi lưu bằng khóa `fxsmart-midnight-v1`. Nếu thay đổi cấu trúc dữ liệu, cần xử lý các bản đã lưu. Hỏi trước khi xóa dữ liệu của người dùng.

## Nghiệp vụ cần kiểm tra

Ký hiệu ngoại tệ còn mở bằng số ngoại tệ của kỳ trừ đi số ngoại tệ đã chốt.

- **Nhập khẩu** dùng giá bán của ngân hàng. Tổng chi bằng số ngoại tệ đã chốt nhân tỷ giá đã chốt, cộng ngoại tệ còn mở nhân giá bán, cộng phí. Ưu tiên tổng chi thấp nhất.
- **Xuất khẩu** dùng giá mua của ngân hàng. Thực thu bằng số ngoại tệ đã chốt nhân tỷ giá đã chốt, cộng ngoại tệ còn mở nhân giá mua, trừ phí. Ưu tiên thực thu cao nhất.
- Chỉ xếp hạng báo giá còn hiệu lực, có giá dương và biết tổng phí. Phí bằng 0 là hợp lệ. Thiếu phí khác với miễn phí. Chỉ so sánh được khi có từ hai báo giá hợp lệ.
- Với dữ liệu khởi tạo, NK-001 có lợi nhất ở Vietcombank trước phí và BIDV sau phí. XK-004 thu 1.101.000.000 đ tại BIDV, hơn Vietcombank 550.000 đ. Quét lại hoặc nhập giá riêng có thể thay đổi kết quả.

## Ghi chú cuối phiên do người hoặc agent cập nhật

**Đã hoàn thành** — 30/12/2026. Giữ tàu Midnight, gộp hồ sơ vào Sổ thanh toán, dành tab riêng cho tỷ giá chéo. Hợp đồng sinh các kỳ liên kết bằng parent. Dòng cũ thiếu ccy được hiểu là USD. Dòng tiền tách theo ví. Tư vấn có 5 kịch bản giao ngay và kỳ hạn. Xem quy trình demo trong README.

**Kiểm tra** — 14 kiểm thử đạt trên Node 24. Thử web rộng 1363 px và khung 390 px, đảo AUD/JPY, tạo hợp đồng đảm bảo 10.000 GBP, kiểm tra hai kỳ, ví GBP và kịch bản. Chụp cảnh WebGL hết thời gian. Chưa đo FPS hoặc thử trực tiếp tùy chọn giảm chuyển động và máy không có WebGL.

**Giới hạn** — Đồng hồ demo 23/12/2026. Tải XML VCB không thành công trong bản xem thử tĩnh. Không có luồng giá thật tự động nhiều ngân hàng. CSV do người dùng cung cấp, hiệu lực tự xác nhận. Tỷ giá chéo là ví dụ lớp học. Khi lập hợp đồng áp dụng một tỷ giá dự kiến cho tất cả kỳ, sau đó có thể chỉnh giá trị từng kỳ. Không tự tính ngày đáo hạn từ chứng từ. Không đồng bộ dữ liệu giữa thiết bị.

**Tiếp theo** — Kiểm tra nguồn báo giá có quyền sử dụng và thời hạn từng giá, thử tệp thực đã loại dữ liệu nhạy cảm, kiểm tra hình ảnh trên máy trình diễn. Không đưa giá mẫu vào so sánh báo giá nhập.

**Đồng bộ** — GitHub ghi nhận những gì đã được commit và push. Thay đổi ở bản web lưu trữ riêng cần được đưa về repo. Đẩy code lên GitHub không tự thay đổi bản web đang được lưu trữ riêng.

## Chuyển cho agent tiếp theo

Có thể gửi nguyên yêu cầu sau với đường dẫn repo và nhiệm vụ mới.

> Đọc HANDOFF.md, AGENTS.md và README.md trên main. Đối chiếu commit mới nhất, tiếp tục từ mã hiện có và giữ giao diện Midnight. Sau khi hoàn tất, chạy kiểm thử, cập nhật ghi chú cuối phiên, ghi rõ điều chưa kiểm tra và đồng bộ vào repo trong phạm vi được phép.
