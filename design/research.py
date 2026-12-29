from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
for face,f in [('R','400Regular'),('B','700Bold')]:
 fm.registerFont(TTFont(face,'dist/Inter_'+f+'.ttf'))
W,H=A4
c=canvas.Canvas('docs/research/Nghien-cuu-thi-truong-ty-gia-XNK.pdf', pagesize=A4)
c.setTitle('Quản lý tỷ giá cho doanh nghiệp xuất nhập khẩu | Nghiên cứu thị trường Việt Nam')
navy='#102E43'; teal='#006B61';mut='#465E70';light='#E5F5F0'; white='#FFFFFF'; red='#AB412A'; line='#D3DFDE'
def rect(x,t,w,h,color):
 c.setFillColor(HexColor(color));c.rect(x,H-t-h,w,h,fill=1,stroke=0)
def txt(x,t,s,size=10.3,font='R',color=navy,right=False):
 c.setFillColor(HexColor(color));c.setFont(font,size)
 (c.drawRightString if right else c.drawString)(x,H-t,s)
def p(t,s,size=10.5,ls=15,font='R',color=navy,x=44,w=506):
 a=''
 for word in s.split():
  b=(a+' '+word).strip()
  if fm.stringWidth(b,font,size)>w:
   txt(x,t,a,size,font,color);t+=ls;a=word
  else:a=b
 if a:txt(x,t,a,size,font,color)
 return t+ls
def head(i,label,title):
 rect(0,0,W,6,teal)
 txt(44,39,'THANH TOÁN QUỐC TẾ     /     VIỆT NAM',9,'B',teal)
 txt(W-44,39,'23.12.2026     /     '+label,9,'B',mut,True)
 rect(44,52,W-88,1,line)
 txt(44,94,title,24,'B')
 rect(44,793,W-88,1,line)
 txt(44,813,'NGHIÊN CỨU THỊ TRƯỜNG     /     QUẢN LÝ TỶ GIÁ CHO DOANH NGHIỆP XNK',8,'B',mut)
 txt(W-44,813,'0'+str(i)+'   /   03',9,'B',teal,True)
def sec(y,s):txt(44,y,s,15,'B')
def row(y,a,b):
 rect(44,y-15,W-88,.65,line)
 p(y,a,10.6,14,'B',teal,44,141)
 return p(y,b,10.2,14,'R',navy,198,353)
head(1,'NHU CẦU','Đơn hàng nào sắp vượt ngân sách?')
p(123,'Đề xuất thử một ứng dụng cho kế toán doanh nghiệp nhập nguyên liệu bằng USD, bán hàng trong nước bằng VND và đã chốt giá bán trước ngày trả tiền nhà cung cấp.',11.4,17)
rect(44,166,507,100,navy)
txt(60,189,'QUY MÔ NHẬP KHẨU HÀNG HÓA  /  11 THÁNG NĂM 2026  [1]',9,'B','#84E2C7')
txt(60,224,'572,49 tỷ USD',22,'B',white);txt(306,224,'146,37 tỷ USD',22,'B',white)
txt(60,246,'Tổng kim ngạch nhập khẩu Việt Nam',9.5,'R',white);txt(306,246,'Trong đó, khu vực kinh tế trong nước',9.5,'R',white)
p(284,'Cục Thống kê tính giá trị hàng hóa bằng USD. Số liệu này chưa cho biết bao nhiêu hợp đồng thanh toán bằng USD hay bao nhiêu doanh nghiệp sẽ mua phần mềm.',9.4,13,'R',mut)
sec(336,'Ba doanh nghiệp, ba cách chịu tác động')
row(368,'Tân Quang Minh','Năm 2024, lãnh đạo cho biết khoảng 82% sản lượng bán trong nước. Nhiều nguyên liệu phải trả bằng USD, trong khi việc tăng giá bán gặp khó khăn. [2]')
row(430,'ECO Plastic','Báo cáo năm 2025 cho biết công ty nhập 90–95% nguyên vật liệu. Hợp đồng đã ký khiến giá bán khó tăng ngay khi chi phí tăng. Công ty cân đối ngoại tệ theo từng giai đoạn. [3]')
row(492,'Hoàng Sơn 1','Doanh nghiệp nhập 80–85% nguyên liệu chế biến và cũng thu USD từ xuất khẩu. Nguồn thu này giúp bù một phần nhu cầu mua USD. [2]')
sec(562,'Nên bắt đầu với nhóm nào?')
end=p(586,'Ưu tiên gặp kế toán ở doanh nghiệp nhập nguyên liệu và thu chủ yếu bằng VND. Khi dùng thử ứng dụng, họ có thể kiểm tra ngay số tiền còn thiếu hoặc còn dư cho lần thanh toán sắp tới.')
p(end+9,'Với doanh nghiệp vừa xuất vừa nhập, cần hỏi thêm ngày tiền về. Nếu khoản thu USD đến sau ngày phải trả, ứng dụng cần báo thiếu tiền đúng ngày đó, kể cả khi cả tháng thu đủ USD.')
rect(44,692,507,80,light)
txt(58,714,'GIẢ THUYẾT CẦN KIỂM CHỨNG',9,'B',teal)
p(735,'Kế toán sẽ ưu tiên cảnh báo gắn với mã đơn, ngày đến hạn và số VND vượt dự toán. Ba trường hợp trên minh họa rủi ro, chưa đủ để kết luận về nhu cầu trả phí của thị trường.',10,14,'R',navy,58,476)
c.showPage()
head(2,'SẢN PHẨM','Từ bảng tỷ giá đến chi phí từng đơn')
p(120,'Bốn sản phẩm dưới đây cho thấy những chức năng đã có trên thị trường. Bảng chỉ ghi nhận tính năng xác minh được từ tài liệu công khai.',10.5,15,'R',mut)
row(169,'Webgia  [4]','So sánh USD giữa nhiều ngân hàng, tách tỷ giá mua và bán qua chuyển khoản với giao dịch tiền mặt.')
row(218,'Techcombank Business  [5]','FX Hub theo dõi tỷ giá theo thời gian thực và gửi thông báo khi thị trường chạm mức doanh nghiệp đặt.')
row(267,'MISA AMIS Mua hàng  [6]','Quy đổi ngoại tệ khi lập đơn mua hàng. Khi tỷ giá danh mục thay đổi, hệ thống giữ nguyên tỷ giá của đơn đã lưu.')
row(316,'HedgeFlows  [7]','Trong trường hợp Pact Coffee ở nước ngoài, doanh nghiệp đặt tỷ giá ngân sách và phân bổ ngoại tệ đã chốt cho từng hóa đơn.')
rect(44,362,507,65,light)
p(382,'Điểm nhóm có thể thử tại Việt Nam là giữ nguyên dự toán ban đầu, tính lại chi phí phần USD chưa chốt theo từng báo giá ngân hàng rồi hiển thị mức chênh lệch bằng VND ngay cạnh ngày đến hạn.',10.3,15,'B',teal,58,476)
sec(463,'Demo  /  Một đơn nhập khẩu 20.000 USD')
p(486,'Giả sử doanh nghiệp cần mua đủ 20.000 USD, ngân sách 525 triệu đồng. Hai báo giá giả định cùng thời điểm, cùng điều kiện chuyển tiền. Mọi khoản phí bên trả chịu đã quy ra VND.',10.2)
rect(44,518,507,28,navy)
for x,l in [(55,'Ngân hàng'),(242,'VND/USD'),(322,'Phí (đ)'),(432,'Tổng chi (đ)'),(540,'Ngân sách (đ)')]:
 txt(x,536,l,9,'B',white,x!=55)
for j,vals in enumerate([['A','26.150','2.400.000','525.400.000','Vượt 400.000'],['B','26.180','1.200.000','524.800.000','Dư 200.000']]):
 y=546+j*31
 rect(44,y,507,31,[ '#FAEFEB',light][j])
 for x,l in zip([55,242,322,432,540],vals):txt(x,y+20,l,9.7,'B' if x in (55,540) else 'R',([red,teal][j] if x==540 else navy),x!=55)
p(632,'B bán USD cao hơn 30 đồng, khiến tiền mua USD tăng 600.000 đồng. Phí của B thấp hơn 1,2 triệu đồng nên tổng chi thấp hơn A 600.000 đồng.',10.7,15,'B')
p(679,'Với phí của B giữ nguyên, tỷ giá tối đa là (525.000.000 − 1.200.000) / 20.000 = 26.190 VND/USD. Nếu tỷ giá lên 26.280, dự toán sẽ vượt 1,8 triệu đồng.',10.3)
rect(44,715,507,.7,line)
p(736,'Khi dùng dữ liệu thật, cần ghi nguồn, thời điểm và hạn báo giá. Vietcombank nêu rõ giá công khai chỉ để tham khảo. Báo giá thỏa thuận có thời hạn riêng. Nếu thiếu phí hoặc điều kiện khác nhau, hãy đánh dấu “Chưa đủ dữ liệu để xếp hạng”. [8–10]',9.6,13.6,'R',mut)
c.showPage()
head(3,'KIỂM CHỨNG','Kịch bản phỏng vấn và thử ứng dụng')
p(122,'Đề xuất phỏng vấn 5 người trực tiếp chuẩn bị hoặc duyệt thanh toán. Có thể chọn 3 người ở doanh nghiệp thu chủ yếu bằng VND và 2 người ở doanh nghiệp vừa thu vừa chi USD. Đây là mẫu thăm dò, chưa đại diện cho thị trường.',10.6,15)
sec(195,'Năm câu hỏi về lần thanh toán gần nhất')
questions=['Anh/chị đã chuẩn bị tiền cho đơn nhập gần nhất như thế nào? Ai duyệt và dự toán ban đầu được lưu ở đâu?','Khi chọn ngân hàng, anh/chị lấy báo giá ở đâu? Những khoản phí nào chỉ biết sau khi tiền đã chuyển?','Lần gần nhất số VND phải chi lệch dự toán là khi nào? Anh/chị phát hiện vào lúc nào và đã xử lý ra sao?','Nếu có USD thu về từ xuất khẩu, anh/chị kiểm tra ra sao để biết tiền có sẵn trước hạn trả nhà cung cấp?','Công cụ đang dùng có bước nào phải nhập lại dữ liệu? Nếu thay đổi cách làm, ai quyết định và họ cần thấy kết quả gì?']
for i,q in enumerate(questions):
 t=223+i*42
 txt(44,t,str(i+1).zfill(2),11,'B',teal)
 p(t,q,10.3,14,'R',navy,75,474)
sec(449,'Bài thử sau phỏng vấn')
p(473,'Đưa hai báo giá giả định ở trang 2 và che cột tổng chi, ngân sách. Đề nghị người tham gia tự chọn ngân hàng, tính tiền còn dư rồi thử lại trên ứng dụng với một bộ số tương đương. Đổi thứ tự thử giữa các người tham gia để giảm ảnh hưởng của việc làm quen.',10.1,14)
p(527,'Ghi thời gian, lỗi bỏ sót phí và khả năng giải thích lựa chọn. Nếu phần lớn người thử chỉ được phép dùng một ngân hàng, ưu tiên cảnh báo vượt dự toán và ngày thiếu USD trước tính năng xếp hạng.',10.1,14,'B',teal)
sec(592,'Nguồn đối chiếu')
txt(550,592,'Nhấn vào từng dòng để xem tài liệu gốc',8.6,'R',mut,True)
refs=[
('Cục Thống kê   /   Tình hình kinh tế - xã hội 11 tháng năm 2026','https://www.nso.gov.vn/bai-top/2026/12/bao-cao-tinh-hinh-kinh-te-xa-hoi-thang-muoi-mot-va-11-thang-nam-2026/'),
('Tuổi Trẻ   /   Phỏng vấn Tân Quang Minh và Hoàng Sơn 1, 12.05.2024','https://tuoitre.vn/sot-ruot-gia-usd-vot-len-doanh-nghiep-than-lam-khong-du-tra-no-20240512092714837.htm'),
('ECO Plastic   /   Báo cáo thường niên 2025, mục rủi ro tỷ giá và nguyên vật liệu','https://cmsv5.fiingroup.vn/medialib/FG/2026/2026-04/2026-04-20/ECO/000000016159304_VI_Bao_cao_Thuong_nien_nam_2025.pdf#page=20'),
('Webgia   /   Bảng so sánh tỷ giá USD tại các ngân hàng','https://webgia.com/ngoai-te/usd/'),
('Techcombank   /   VCC và Techcombank Business, mục 3.2 về FX Hub','https://techcombank.com/thong-tin/blog/vcc-va-techcombank-business'),
('MISA   /   Tự động quy đổi tỷ giá ngoại tệ trên đơn mua hàng, mục 3','https://helpamis.misa.vn/amis-mua-hang/kb/don-mua-hang-tao-va-theo-doi-don-ngoai-te-voi-truong-ty-gia-va-quy-doi-tong-tien/'),
('HedgeFlows   /   Trường hợp Pact Coffee và quản trị rủi ro ngoại hối','https://hedgeflows.com/case-studies/pact-coffee'),
('Vietcombank   /   Bảng tỷ giá doanh nghiệp và ghi chú về dữ liệu','https://www.vietcombank.com.vn/To-chuc/Doanh-Nghiep/KHTC---Ty-gia'),
('VCB CashUp   /   Điều kiện giao dịch, phụ lục 02 về tỷ giá thỏa thuận','https://vcbcashup.vietcombank.com.vn/iportalweb/iportal/termsAndConds/en_US/General_Terms_and_conditons_Vietnamese.pdf#page=20'),
('Vietcombank   /   Biểu phí chuyển tiền quốc tế, điện phí và chi phí phát sinh','https://www.vietcombank.com.vn/-/media/Project/VCB-Sites/VCB/Cap-nhat-bieu-phi-26052026/20260526_Bieu-phi-chuyen-tien-nuoc-ngoai_ban-tieng-Viet.pdf?ts=20260526083017')]
for i,(s,u) in enumerate(refs):
 t=616+i*16.7
 txt(44,t,'['+str(i+1)+']',9,'B',teal);txt(74,t,s,9,'R',navy)
 c.linkURL(u,(44,H-t-3,550,H-t+10),relative=0,thickness=0)
c.showPage();c.save()
