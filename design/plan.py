from docx import Document
from docx.shared import Inches,Pt,RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH as Al
d=Document();s=d.sections[0]
s.page_width=Inches(8.5);s.page_height=Inches(11)
s.left_margin=s.right_margin=s.top_margin=s.bottom_margin=Inches(1)
s.header_distance=s.footer_distance=Inches(.5)
navy='1C3A52'; teal='066662'; mu='42596B'; white='FFFFFF'
def node(t,**attrs):
 e=OxmlElement('w:'+t)
 for k,v in attrs.items():e.set(qn('w:'+k),str(v))
 return e
for name,z,col,b,up,down in [('Normal',12,'111820',False,0,6),('Title',19,'000000',True,0,9),('Heading 1',17,'000000',True,0,9),('Heading 2',14,'000000',True,10,5),('Header',10,mu,False,0,0),('Footer',10,mu,False,0,0)]:
 a=d.styles[name]; a.font.name='Times New Roman';a.font.size=Pt(z);a.font.bold=b;a.font.color.rgb=RGBColor.from_string(col)
 for k in ['asciiTheme','hAnsiTheme','eastAsiaTheme','cstheme']:
  a.element.rPr.rFonts.attrib.pop(qn('w:'+k),None)
 fmt=a.paragraph_format;fmt.space_before=Pt(up);fmt.space_after=Pt(down);fmt.line_spacing=1.1
 for i in a.element.xpath('w:pPr/w:pBdr'):i.getparent().remove(i)
def run(p,t,b=False,col=None,size=None):
 r=p.add_run(t);r.bold=b
 if col:r.font.color.rgb=RGBColor.from_string(col)
 if size:r.font.size=Pt(size)
 return r
h=s.header.paragraphs[0];run(h,'FXSMART     /     THANH TOÁN QUỐC TẾ',True,teal,10);h.alignment=Al.LEFT
run(h,'                                              Kế hoạch dự án     23.12.2026',False,mu,10)
f=s.footer.paragraphs[0];f.alignment=Al.CENTER
f._p.append(node('fldSimple',instr='PAGE'))
def link(p,label,url):
 l=node('hyperlink');l.set(qn('r:id'),p.part.relate_to(url,RT.HYPERLINK,is_external=True))
 r=run(p,label,False,teal);r.underline=True;l.append(r._r);p._p.append(l)
def p(t,lead='',note=False):
 a=d.add_paragraph()
 if lead:run(a,lead+' ',True)
 run(a,t,False,mu if note else None,11 if note else None)
 return a
def src(*items):
 a=d.add_paragraph()
 for i in items:
  if isinstance(i,tuple):link(a,*i)
  else:run(a,i)
 return a
def page(title):
 a=d.add_heading(title,level=1);a.paragraph_format.page_break_before=True
def h2(t):d.add_heading(t,level=2)
def table(widths,headers,rows,nums=(),bold=(),sz=11.5,pad=58):
 assert abs(sum(widths)-6.5)<.01
 t=d.add_table(rows=0,cols=len(widths));t.autofit=False;t.alignment=WD_TABLE_ALIGNMENT.CENTER
 for column,w in zip(t.columns,widths):column.width=Inches(w)
 pr=t._tbl.tblPr
 edges=node('tblBorders')
 for edge in ['top','bottom','left','right','insideH','insideV']: edges.append(node(edge,val='single',sz=4,color='D9D9D9'))
 pr.append(edges)
 box=node('tblCellMar')
 for v,n in [('top',pad),('bottom',pad),('left',95),('right',95)]:box.append(node(v,w=n,type='dxa'))
 pr.append(box)
 for i,row in enumerate([headers]+rows):
  tr=t.add_row();pr=tr._tr.get_or_add_trPr();pr.append(node('cantSplit'))
  if i==0:pr.append(node('tblHeader'))
  for k,(c,w,label) in enumerate(zip(tr.cells,widths,row)):
   c.width=Inches(w);c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
   c._tc.get_or_add_tcPr().append(node('shd',fill=navy if not i else ('E1F2EE' if i in bold else ('F0F5F8' if i%2==0 else 'FFFFFF'))))
   pa=c.paragraphs[0];pa.paragraph_format.space_after=Pt(0);pa.paragraph_format.line_spacing=1.03
   if k in nums:pa.alignment=Al.RIGHT
   run(pa,label,(k==0 or not i or i in bold),white if not i else (teal if i in bold else (navy if not k else '111820')),sz)
def gap(t):
 a=p(t,note=True);a.paragraph_format.space_before=Pt(6)
d.core_properties.title='FXSmart – Kế hoạch phát triển ứng dụng quản lý tỷ giá cho doanh nghiệp xuất nhập khẩu'
d.core_properties.author='Nhóm dự án FXSmart'
d.add_paragraph('FXSmart – Kế hoạch phát triển ứng dụng tỷ giá',style='Title')
p('Giúp kế toán doanh nghiệp xuất nhập khẩu chọn báo giá phù hợp cho từng đợt thanh toán và biết trước số tiền dự kiến vượt ngân sách. Nhóm có thể trình bày toàn bộ quyết định bằng một phép tính kiểm tra được.','Mục tiêu.')
src('Trường hợp của ',('Tân Quang Minh và Hoàng Sơn 1','https://tuoitre.vn/sot-ruot-gia-usd-vot-len-doanh-nghiep-than-lam-khong-du-tra-no-20240512092714837.htm'),' cho thấy hai nhu cầu khác nhau. Một bên phải mua nguyên liệu bằng USD nhưng bán chủ yếu trong nước. Bên kia có thể dùng một phần USD thu từ xuất khẩu để trả cho hàng nhập. Vì vậy, ứng dụng cần hỏi cả số tiền lẫn ngày tiền về.')
h2('Tình huống thuyết trình mở đầu')
p('Một công ty cần mua 20.000 USD trả nhà cung cấp. Ngân sách cho đợt này là 525 triệu đồng. Hai báo giá dưới đây là giả định, còn hiệu lực, cùng điều kiện chuyển tiền và đã tính đủ phí bên trả chịu.')
table([1.10,1.26,1.20,1.43,1.51],['Ngân hàng','Giá bán\n(VND/USD)','Phí (VND)','Tổng chi\n(VND)','So với dự toán\n(VND)'],[['A','26.150','2.400.000','525.400.000','Vượt 400.000'],['B','26.180','1.200.000','524.800.000','Dư 200.000']],(1,2,3,4),(2,),11.5,80)
gap('Cách kiểm tra tổng chi của B là 20.000 × 26.180 + 1.200.000 = 524.800.000 đồng.')
p('Giá bán của B cao hơn 30 đồng/USD nên tiền mua USD tăng 600.000 đồng. Phí thấp hơn 1.200.000 đồng giúp B vẫn tiết kiệm 600.000 đồng so với A.','Vì sao chọn B?')
p('Với mức phí của B, giá bán tối đa để vừa đủ ngân sách là (525.000.000 − 1.200.000) / 20.000 = 26.190 VND/USD. Ứng dụng có thể tự tính ngưỡng này và cảnh báo khi giá bán vượt ngưỡng.','Điểm khác biệt.')
h2('Phạm vi đề xuất cho lần trình bày đầu')
p('Một cặp USD/VND, cả chiều nhập và xuất, ba ngân hàng mẫu cho buổi demo. Nhóm sẽ thử lấy một bảng niêm yết công khai, cho nhập báo giá doanh nghiệp và chuẩn bị bộ dữ liệu dùng khi mất mạng.','Làm trước.')
p('Dự báo tỷ giá bằng AI, giao dịch thật, tích hợp tài khoản ngân hàng, quản lý toàn bộ thư tín dụng và tự động mua bán ngoại tệ.','Để sau.')
p('Bốn tuần và năm vai trò là giả định để chia việc. Nhóm cần đối chiếu hạn nộp và yêu cầu của giảng viên về dữ liệu trực tiếp trước khi chốt phạm vi.','Điều cần xác nhận.')
page('1. Phân công và tiến độ bốn tuần')
p('Nhóm có thể ghép vai nếu ít thành viên. Mỗi đầu việc cần một người chịu trách nhiệm và một người khác kiểm tra. Người chấm thiết kế không tham gia đề xuất giao diện.')
table([1.53,2.43,2.54],['Vai trò sinh viên','Trách nhiệm','Đầu ra để bàn giao'],[
['Trưởng nhóm','Chốt phạm vi với giảng viên, tổ chức phỏng vấn và điều phối buổi trình bày.','Danh sách yêu cầu, kế hoạch tuần, kịch bản demo và quyết định khi phải cắt bớt việc.'],
['Nghiệp vụ XNK','Mô tả các đợt thu, trả, cách mua bán USD và bên chịu phí.','Bảng tính độc lập để đối chiếu kết quả trên ứng dụng.'],
['Dữ liệu','Kiểm tra điều kiện dùng nguồn tỷ giá, định dạng và thời điểm cập nhật.','Tệp dữ liệu mẫu, một nguồn thử và cách nhập tay khi mất kết nối.'],
['Thiết kế','Dựng hai phương án trên giấy, quan sát người thử, thống nhất cách hiển thị.','Bố cục máy tính và điện thoại, biên bản ghi lỗi và lý do chọn.'],
['Kỹ thuật','Sau khi chốt kế hoạch, triển khai phép tính, các màn hình và xử lý lỗi.','Bản chạy thử có thể khôi phục dữ liệu mẫu để demo lại.']],sz=11.4)
h2('Các mốc bàn giao')
table([.89,2.67,2.94],['Mốc','Công việc chính','Điều kiện chuyển bước'],[
['Tuần 1','Trưởng nhóm và nghiệp vụ tìm hiểu lần thanh toán gần nhất, lập dữ liệu giả định.','Có hai tình huống nhập và xuất tính được bằng tay. Ghi rõ giả định chưa xác minh.'],
['Tuần 2','Thử hai bố cục, kiểm tra nguồn tỷ giá và chuẩn bị tệp dự phòng.','Chọn bố cục theo bài thử ở phần 5. Chốt danh sách trường và cách phân biệt giá mẫu với giá thật.'],
['Tuần 3','Lập trình từ bước chọn kỳ tới bước giải thích phương án.','Hai chiều thu, trả khớp bảng đối chiếu. Báo giá thiếu phí hoặc hết hạn nằm ngoài xếp hạng.'],
['Tuần 4','Nghiệp vụ kiểm tra chéo. Cả nhóm tập trình bày có và không có mạng.','Đạt các ca bắt buộc ở phần 4. Nộp bản demo, bảng tính, kết quả thử và slide.']],sz=11.4)
gap('Nếu thiếu thời gian, tạm bỏ biểu đồ lịch sử và lịch tháng. Giữ hai chiều giao dịch, phí, hạn báo giá, cảnh báo ngân sách và cách nhập dữ liệu dự phòng.')
h2('Việc đầu tiên trong buổi họp nhóm')
p('Chọn người phụ trách từng vai trò. Cùng tính lại ví dụ 20.000 USD trên giấy, sau đó thống nhất cách ghi phí và những dữ liệu cần xin giảng viên xác nhận.')
page('2. Năm hướng thiết kế và kết quả phản biện')
p('Năm agent thiết kế đã đề xuất riêng rồi đọc và phản biện phương án khác. Một agent độc lập chấm các mô tả trước khi đọc phản biện. Hai agent còn lại rà nghiệp vụ, kiểm thử, sản phẩm và dữ liệu. Đây là đánh giá ý tưởng trước khi vẽ giao diện.')
table([1.50,2.56,2.44],['Phương án','Lập luận của nhóm thiết kế','Lựa chọn của giám khảo'],[
['A. Tối giản Bắc Âu','Nền trắng, xanh cobalt. Đưa kỳ sắp đến hạn và vượt dự toán lên trước để dễ trình chiếu.','Giữ thứ tự ưu tiên. Bảng phí cần nhiều chỗ hơn nên đưa đồ thị xuống dưới.'],
['B. Bàn giao dịch','Nền than, số thẳng cột. So mọi ngân hàng một lượt để tránh bỏ sót giá tốt ở cặp khác.','Giữ phí cạnh tổng tiền và tách giá không hợp lệ. Bỏ bố cục ba cột cố định.'],
['C. Lịch dòng tiền','Nền giấy ấm, biểu đồ số dư. Có thể thiếu USD giữa tháng dù cuối tháng thu đủ.','Giữ cảnh báo theo ngày khi có đủ dữ liệu. Hoãn lịch 30 ngày vì khó rà nhiều kỳ trùng hạn.'],
['D. Điện thoại','Thẻ có số lớn, nhãn hình và chữ. Ghim ngân sách để dễ kiểm tra khi cuộn.','Giữ thẻ và số USD chưa chốt. Hiển thị danh sách đầy đủ thay vì chỉ so từng cặp.'],
['E. Sổ đối chiếu','Nền trắng ngà, mực xanh, đường kẻ mảnh. Mỗi kỳ có dự toán, báo giá và phần đã chốt riêng.','Dùng làm khung chính. Mở chi tiết để truy nguồn, kiểm tra công thức và lịch sử sửa.']],sz=11.3,pad=64)
h2('Điểm độc lập cho từng mô tả')
table([1.15,1.27,1.05,1.03,1.03,.97],['Phương án','Nghiệp vụ\n35%','Tốc độ\n30%','Dễ đọc\n20%','Khả thi\n15%','Tổng\n/100'],[
['A','3,5','4,5','4,5','4','81,5'],['B','4','5','3','4','82'],['C','3','3','4','2,5','62,5'],['D','3,5','3,5','4,5','4','75,5'],['E','5','4','4','4','87']],(1,2,3,4,5),(5,),11.2,48)
gap('Mỗi tiêu chí dùng thang 0–5. Điểm tổng = 7 × nghiệp vụ + 6 × tốc độ + 4 × dễ đọc + 3 × khả thi. Chưa đo tốc độ thực tế với người dùng.')
p('E dẫn đầu vì người duyệt truy được số tiền về đúng kỳ thanh toán. B là phương án đối chứng nếu nhu cầu chính là xử lý nhanh nhiều báo giá.','Kết luận tạm thời.')
page('3. Luồng sử dụng và kế hoạch dữ liệu')
p('Màn hình đầu là sổ các đợt thanh toán. Kế toán chọn một kỳ, đối chiếu báo giá rồi mở phần giải thích để trình người duyệt. Mọi bước đều dùng cùng mã kỳ để tránh áp nhầm báo giá của đợt trước.')
table([1.43,2.59,2.48],['Màn hình','Người dùng làm gì?','Thông tin phải thấy'],[
['Sổ thanh toán','Lọc theo mã hợp đồng, hạn và chiều thu hoặc trả. Chọn kỳ cần xử lý.','Hạn, USD chưa chốt, dự toán gốc, chênh lệch VND. Tách cảnh báo thiếu USD theo ngày.'],
['Chi tiết kỳ','Khai số tiền, ngày đến hạn, phần đã trả hoặc đã đổi, số đã chốt và tỷ giá tương ứng.','Số USD còn cần đổi. Lưu thời điểm và lý do sửa, giữ nguyên dự toán gốc.'],
['Tỷ giá và phí','Quét bảng giá, nhập báo giá riêng, ghi phí và thời hạn. Kiểm tra các điều kiện so sánh.','Nguồn, thời điểm, chiều giá, phí, tổng chi hoặc thực thu. Giá lỗi có lý do riêng.'],
['Đề xuất','Mở phép tính, thay đổi tỷ giá giả định và kiểm tra mức vượt ngân sách.','Ngân hàng phù hợp trong các báo giá hợp lệ, số tiền chênh và điều kiện làm kết luận thay đổi.']],sz=11.5,pad=73)
h2('Quét, cập nhật và kiểm tra báo giá')
src('Khi người dùng chọn “Quét tỷ giá”, bản thử sẽ đọc một nguồn cho phép sử dụng. ',('Vietcombank','https://www.vietcombank.com.vn/To-chuc/Doanh-Nghiep/KHTC---Ty-gia'),' có lựa chọn Excel và XML, đồng thời ghi rõ bảng giá mang tính tham khảo. Nhóm cần thử khả năng đọc dữ liệu trước khi cam kết cập nhật tự động.')
p('Kiểm tra cặp tiền, chiều mua bán, giá dương, thời điểm nguồn và giờ lấy dữ liệu. Lưu bản mới riêng, không ghi đè báo giá đã chốt. Nếu lỗi, ghi rõ lần cập nhật thành công gần nhất, cho nhập tay hoặc nạp tệp CSV có nhãn “Dữ liệu mẫu”.','Cập nhật.')
src('Theo ',('điều kiện VCB CashUp, phụ lục 02','https://vcbcashup.vietcombank.com.vn/iportalweb/iportal/termsAndConds/en_US/General_Terms_and_conditons_Vietnamese.pdf#page=20'),', giá thỏa thuận có thời hạn riêng. ',('Biểu phí chuyển tiền quốc tế','https://www.vietcombank.com.vn/-/media/Project/VCB-Sites/VCB/Cap-nhat-bieu-phi-26052026/20260526_Bieu-phi-chuyen-tien-nuoc-ngoai_ban-tieng-Viet.pdf?ts=20260526083017'),' còn nêu các chi phí có thể phát sinh. Cho nhập phí chuyển, điện phí và phí trung gian mà doanh nghiệp chịu, kèm tỷ giá quy phí nếu cần.')
p('Chỉ so báo giá cùng số tiền, ngày thanh toán, kênh, tuyến chuyển và bên chịu phí. Tách giá niêm yết khỏi giá riêng. Nếu còn dưới hai báo giá đủ điều kiện, hiển thị chi phí tính được và đề nghị bổ sung báo giá.','Quy tắc xếp hạng.')
p('Cho nhập số dư đầu ngày và các khoản thu, trả theo ngày. Chỉ tính tiền đã có hoặc dự kiến về đúng hạn theo kịch bản đã chọn. Nếu thiếu dữ liệu, ghi “Chưa xác định số dư” thay vì coi số dư bằng 0.','Cảnh báo thiếu USD.')
page('4. Phép tính và tiêu chí nghiệm thu')
p('Mỗi kết quả phải truy được về số USD cần đổi, tỷ giá, phí và mốc thời gian. Các số dưới đây là dữ liệu giả định. Tỷ giá tính bằng VND/USD, phí tính bằng VND và chỉ cộng hoặc trừ một lần.')
p('Khi doanh nghiệp cần mua USD, dùng giá ngân hàng bán chuyển khoản. Tiền cần chi thêm bằng tiền mua đã chốt nhưng chưa trả cộng USD cần mua thêm nhân giá bán, cộng phí chưa trả. Đối chiếu cả kỳ thì cộng cả phần VND đã chi.','Nhập khẩu.')
p('Khi doanh nghiệp bán USD, dùng giá ngân hàng mua chuyển khoản. Thực thu bằng tiền thu từ phần đã chốt cộng USD còn bán nhân giá mua, trừ tổng phí. Loại riêng số USD dành để trả nhà cung cấp.','Xuất khẩu.')
p('Theo dõi riêng USD sẵn có đã dành cho kỳ. Nếu chưa biết giá vốn, chỉ báo nhu cầu tiền mặt. Chưa kết luận về lãi lỗ hay tổng chi phí kinh tế của hợp đồng.','Tránh tính trùng.')
p('Ví dụ A và B ở trang đầu cho thấy quy tắc chọn theo tổng chi thấp nhất. Với khoản xuất khẩu, mục tiêu đổi thành số VND thực thu cao nhất. Mỗi đề xuất cần nêu số tiền chênh so với phương án kế tiếp.','Cách tư vấn.')
h2('Bảy ca bắt buộc trước khi trình bày')
table([1.29,2.68,2.53],['Ca thử','Đầu vào','Kết quả cần đạt'],[
['1. Phí đảo thứ hạng','Dùng hai báo giá cho 20.000 USD ở trang đầu. Thử tăng giá B thêm 100 đồng, giữ phí.','Ban đầu B rẻ hơn 600.000 đồng. Sau khi tăng, B vượt dự toán 1.800.000 đồng.'],
['2. Bán USD','Bán 10.000 USD. A mua 25.900, phí 300.000. B mua 25.920, phí 600.000.','A thu ròng 258,7 triệu, B thu ròng 258,6 triệu. Chọn A.'],
['3. Chốt một phần','Kỳ 20.000 USD đã trả 5.000, chốt thêm 3.000. Giá tăng 100 đồng, phí giữ nguyên.','Chỉ tính lại 12.000 USD. Số VND cần chi tăng 1,2 triệu.'],
['4. Thiếu phí','Một báo giá hết hạn, một giá thiếu phí, một giá có phí xác nhận bằng 0.','Giữ giá có phí 0. Không xếp hạng khi chỉ còn một giá hợp lệ.'],
['5. Lệch ngày','Có 8.000 USD, trả 20.000 ngày 12, thu 15.000 ngày 15.','Ngày 12 thiếu 12.000 USD. Không dùng tiền về sau để bù trước.'],
['6. Trùng số tiền','Kỳ còn trả 5.000 USD nhưng đã chốt 4.000 và phân bổ thêm 2.000 USD.','Chặn lưu, yêu cầu sửa phần phân bổ vượt 1.000 USD.'],
['7. Mất mạng','Ngắt kết nối khi cập nhật, sau đó nạp tệp mẫu.','Giữ mốc dữ liệu cũ. Đánh dấu rõ dữ liệu mẫu sau khi nạp.']],sz=11.3,pad=56)
page('5. Kiểm chứng thiết kế và bảo vệ trên lớp')
p('Đây là kế hoạch thu thập bằng chứng. Nhóm chưa phỏng vấn doanh nghiệp hoặc đo thời gian thao tác. Nếu chỉ tiếp cận được bạn học đóng vai, cần ghi đúng thành phần người thử khi báo cáo.')
h2('Phỏng vấn ngắn trước khi vẽ')
p('Chọn năm người có thể mô tả quy trình thu hoặc trả ngoại tệ. Ưu tiên người lập lệnh và người duyệt. Chỉ dùng số liệu đã ẩn danh hoặc giả định.')
for t in ['Trong lần thanh toán gần nhất, anh/chị lấy báo giá ở đâu và ai có quyền chọn ngân hàng?','Khoản phí nào anh/chị chỉ biết sau khi chuyển tiền? Lần gần nhất phát hiện chênh dự toán, anh/chị đã xử lý ra sao?','Nếu có khoản thu USD, anh/chị kiểm tra ngày tiền về và số tiền đã dành cho đơn khác bằng cách nào?']:
 a=d.add_paragraph(t,style='List Bullet');a.paragraph_format.space_after=Pt(4)
p('Nếu doanh nghiệp chỉ được dùng một ngân hàng, thử đưa cảnh báo vượt dự toán lên trước phần so sánh.','Điều có thể đổi hướng.')
h2('So hai bố cục trước khi lập trình')
p('Dùng hai bản giấy gồm sổ E đã chỉnh và bảng B. Cho ba người thử E trước, hai người thử B trước. Dùng hai bộ số tương đương để hạn chế việc nhớ đáp án.')
p('Mỗi lượt có ba kỳ cùng hạn, một kỳ đã chốt một phần và bốn báo giá. Giá rẻ nhất đã hết hạn. Trong 45 giây, người thử cần tìm kỳ có rủi ro, chọn phương án hợp lệ và giải thích tác động của phí. Ghi thời gian và từng lỗi theo người.','Nhiệm vụ.')
p('Một bố cục đạt khi ít nhất 4/5 người làm đúng và không ai chọn giá hết hạn hoặc tính lại phần đã chốt. Trong các bố cục đạt, chọn bên có nhiều người làm đúng hơn. Nếu hòa, giữ E. Nếu cả hai chưa đạt, sửa và thử lại.','Quyết định.')
h2('Kịch bản trình bày ba phút')
table([1.25,5.25],['Thời lượng','Nội dung nhóm trình bày'],[
['30 giây đầu','Đặt câu hỏi “Vì sao ngân hàng bán USD rẻ hơn lại khiến doanh nghiệp vượt ngân sách?” và nêu dự toán 525 triệu đồng.'],
['90 giây tiếp','Chọn kỳ, kiểm tra nguồn, loại giá hết hạn, mở phí của A và B. Thay đổi tỷ giá để chứng minh cảnh báo vượt dự toán.'],
['60 giây cuối','Đổi sang khoản xuất khẩu, giải thích chiều giá mua. Nêu giới hạn của dữ liệu mẫu và điều kiện để thử với doanh nghiệp thật.']],sz=11.4,pad=58)
d.save('docs/research/Ke-hoach-FXSmart.docx')
