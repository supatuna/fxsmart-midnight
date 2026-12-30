# FXSmart Midnight

[**Mở bản demo trên Vercel**](https://fxsmart-midnight.vercel.app/)

Ứng dụng demo quản lý tỷ giá đa tiền tệ cho doanh nghiệp xuất nhập khẩu, thuộc dự án môn Thanh toán quốc tế. Với mỗi kỳ thanh toán, người dùng có thể tìm ngân hàng có tổng chi thấp nhất hoặc thực thu cao nhất, rồi xem tác động của biến động tỷ giá lên ngân sách.

**Tiếp tục phát triển dự án** — Đọc [HANDOFF.md](HANDOFF.md) để nắm trạng thái hiện tại, sau đó xem [AGENTS.md](AGENTS.md) để biết cách chạy, kiểm tra và cập nhật bàn giao. Nếu chỉ có một đường dẫn để đưa cho AI, hãy dùng đường dẫn tới file HANDOFF.md trên nhánh main.

## Chạy thử

Dùng Node.js 22 trở lên và mở terminal tại thư mục gốc của dự án. Mã chạy trên trình duyệt đã có đủ thư viện trong `dist/`.

```sh
npm start
```

Mở [http://127.0.0.1:4173/](http://127.0.0.1:4173/). Có thể dùng `python -m http.server 4173 --bind 127.0.0.1 --directory dist` nếu chỉ muốn xem web. Dùng máy chủ HTTP để trình duyệt tải được ES modules và mô hình GLB.

## Thử trong một phút

1. **Sổ thanh toán** — Chọn NK-001. Chín container màu xanh ngọc sẽ nhô lên. Kéo ngang để đổi góc máy hoặc bấm vào một cụm hàng khác.
2. **Tỷ giá** — Quét bảng mẫu hoặc lật đồng xu để đổi chiều USD/VND.
3. **Tỷ giá chéo** — Chọn AUD/JPY để xem giá mua, giá bán và chênh lệch qua USD. Thử đảo chiều hoặc nhập báo giá trực tiếp để đối chiếu sau phí.
4. **Tư vấn** — Chọn kỳ thanh toán, thử Dải sáng và Tháp kính. Bật hoặc tắt Tính cả phí để xem thứ hạng thay đổi. Chọn ngân hàng để đọc chênh lệch cụ thể.
5. **Dòng tiền** — Chọn tuyến trên địa cầu và xem kỳ nào khiến số dư USD xuống dưới 0.

Mở **Chi tiết kỳ** trong Tư vấn. Bấm bìa, vuốt trái phải hoặc chọn Hợp đồng, Hóa đơn và Báo giá để chuyển chứng từ. Trong **Tỷ giá chéo**, rê chuột để nghiêng đồng xu, nhấn vào cảnh để xoay lại và bấm Đảo chiều để tính theo hướng ngược lại. Khi đổi qua USD, số tiền bên dưới đồng xu vàng là kết quả trung gian. Phép tính dùng số chưa làm tròn.

Nút phát trên thanh điều hướng chạy bài trình diễn tự động khoảng 28 giây. Có thể tương tác để dừng bài trình diễn.

**Dữ liệu minh họa.** Web dùng báo giá và hợp đồng mẫu. Quét 4 ngân hàng mẫu chỉ thay đổi dữ liệu mô phỏng. Dữ liệu nhập được xét riêng theo kỳ. Dữ liệu chỉnh sửa nằm trong localStorage của từng trình duyệt, theo từng địa chỉ web. Không nhập thông tin tài khoản, chứng từ hoặc dữ liệu khách hàng thật vào bản demo.

## Hợp đồng nhiều kỳ và bảng giá

Chọn **Thêm hợp đồng**, nhập đối tác, chọn phương thức thanh toán và giữ ví dụ 10.000 GBP. Khi thanh toán bằng USD ở 1,70, giá trị là 17.000 USD. Bật **Đảm bảo ngoại hối** để tái hiện bài tập Chương 1 với giá lúc ký 1,65 và lúc quy đổi 1,70. Tổng là 9.705,88 GBP, chia 30% và 70% thành hai kỳ cùng mã hợp đồng. Mở chi tiết một kỳ để chuyển đến kỳ còn lại. Mỗi đợt có thể sửa độc lập, công thức lúc lập được giữ làm lịch sử.

Trong **Tỷ giá → Quét tỷ giá**, có thể thử lấy XML Vietcombank hoặc nhập XML, CSV dưới 1 MB. Bản Vercel và máy chủ Node lấy bảng tham khảo qua `/api/vcb`, lưu đệm tối đa 5 phút. Kiểm tra thời điểm của bảng trước khi dùng. Máy chủ Node vẫn hỗ trợ `/vcb.xml`. CSV không có tiêu đề, mỗi dòng gồm mã ngân hàng, ngoại tệ, giá mua chuyển khoản, giá bán và mốc báo giá. Dùng dấu chấm thập phân. Hai dòng sau là ví dụ giả định.

```csv
VCB,USD,25900,26150,2026-12-23 09:00
BIDV,USD,25920,26180,2026-12-23 09:00
```

Chọn kỳ, nhập phí và xác nhận hiệu lực cho từng ngân hàng. Khi dùng dữ liệu nhập, giá mẫu bị loại khỏi xếp hạng của kỳ này. Mở lại bảng quét để thêm ngân hàng thứ hai. Ma trận dùng dữ liệu học tập cố định và USD/VND mẫu. Kịch bản kỳ hạn chỉ mô phỏng, không tạo giao dịch.

## Kiểm thử và bàn giao

| Lệnh | Chức năng |
|---|---|
| `npm test` | Kiểm tra tính tiền, xếp hạng, số dư, container, camera, cú pháp và tài nguyên web. |
| `npm run handoff` | Chạy kiểm thử và cập nhật phần tự động trong HANDOFF.md từ lịch sử Git đã commit. |
| `npm start` | Chạy riêng nội dung trong dist trên máy cá nhân. |

[Workflow](.github/workflows/handoff.yml) kiểm tra pull request và cập nhật HANDOFF.md sau mỗi lần đẩy lên main khi GitHub Actions được bật và có quyền ghi. Kiểm tra kết quả ở **Actions → FXSmart handoff**. Xem [quy trình và cách khắc phục](AGENTS.md) khi nhánh được bảo vệ.

## Mã nguồn và tài liệu

- [Web đang phát triển](dist/) gồm HTML, CSS, JavaScript, Three.js, GSAP và mô hình 3D. Thư mục này là mã nguồn trực tiếp của web tĩnh.
- [Mã Blender và dựng video](design/) kèm [hướng dẫn dựng lại](design/README.md).
- [Kế hoạch dự án](docs/research/Ke-hoach-FXSmart.docx) và [nghiên cứu thị trường](docs/research/Nghien-cuu-thi-truong-ty-gia-XNK.pdf).
- [Năm phương án thiết kế và đánh giá](docs/design/) cùng [kết quả tổng hợp](docs/design/judge.txt).
- [Video ý tưởng chuyển động](docs/media/FXSmart-Midnight-Motion.mp4) minh họa giai đoạn thiết kế. Xem bản web để trải nghiệm các tính năng mới nhất.

Bản web có thể được phục vụ từ một máy chủ tĩnh trỏ tới `dist/`. Workflow bàn giao chỉ cập nhật tài liệu. Việc triển khai web diễn ra độc lập.

## Thành phần bên thứ ba

Giữ nguyên [giấy phép Three.js](dist/lib/LICENSE-three.txt), [giấy phép font Inter](dist/Inter-OFL.txt) và thông tin bản quyền trong [GSAP](dist/lib/gsap.min.js). Phiên bản thư viện được ghi ở [package.json](package.json). Dữ liệu đường bờ biển trong [land.js](dist/assets/land.js) có nguồn từ Natural Earth qua bản đồ mẫu đi kèm QGIS.

## Chia sẻ trên Vercel

Dùng [đường dẫn Production](https://fxsmart-midnight.vercel.app/) để chia sẻ. Dự án `fxsmart-midnight` liên kết nhánh `main` của GitHub. Giữ thư mục gốc ở `./` và giữ [vercel.json](vercel.json). Website phục vụ giao diện từ `dist/` cùng hàm [api/vcb.js](api/vcb.js) lấy XML Vietcombank. Không cần biến môi trường hay lệnh cài đặt. Các tệp dựng Blender, tài liệu và kiểm thử nằm ngoài thư mục được phục vụ.

Dữ liệu thuộc từng trình duyệt và tên miền. Liên kết demo không chuyển dữ liệu đã nhập ở bản khác. Khi ngân hàng không phản hồi, có thể nhập XML hoặc CSV hoặc quét 4 ngân hàng mẫu.
