"""Rules for the professional tasks of a teacher beyond lesson plans and tests: worksheets, STEM lessons, the yearly
plans of Phụ lục I and III (Công văn 5512/BGDĐT-GDTrH), department meetings, comment banks and support plans.

teaching_rules.py joins each block below with the common rules. The forms follow the published annexes; numbers the
Ministry leaves to the school are marked [TỔ CHUYÊN MÔN CHỈNH]."""

WORKSHEET_RULES = """## PHIẾU HỌC TẬP

Phần đầu văn bản:
```
# PHIẾU HỌC TẬP
Bài: [số]. [tên bài] – Công nghệ [lớp]
Nhóm/Họ và tên: ……………………… Lớp: ………
```
1. Bốn phần theo thứ tự: **I. Khởi động** (1 câu gắn với đời sống); **II. Khám phá** (3–5 nhiệm vụ: điền khuyết, ghép nối, hoàn thành bảng, đọc hình); **III. Luyện tập** chia ba mức **Cơ bản**, **Khá**, **Nâng cao**, mỗi mức 2 câu; **IV. Vận dụng** (1 nhiệm vụ làm được ở nhà hoặc ở xưởng trường).
2. Chỗ học sinh viết để dòng chấm hoặc ô trống trong bảng, đủ rộng. Lệnh của mỗi nhiệm vụ là một câu ngắn bắt đầu bằng động từ.
3. Phiếu gọn trong tối đa 2 trang A4. Phần phát cho học sinh không ghi đáp án.
4. Sau phiếu, tách riêng **"## Đáp án và gợi ý cho giáo viên"**: đáp án từng câu, thời gian gợi ý từng phần, lỗi học sinh hay mắc."""

STEM_RULES = """## BÀI HỌC STEM (theo Công văn 3089/BGDĐT-GDTrH ngày 14/8/2020, mục IV)

Phần đầu văn bản:
```
Trường: ……………………… Tổ: ………………………
Họ và tên giáo viên: ………………………

# BÀI HỌC STEM: [TÊN CHỦ ĐỀ]
Môn học: Công nghệ; Lớp: [..]
Thời gian thực hiện: [..] tiết trên lớp và [..] ngày ở nhà
```
1. Thứ tự: **I. Mục tiêu** (kiến thức, năng lực công nghệ, năng lực chung, phẩm chất); **II. Nội dung tích hợp** (bảng S – T – E – M, chỉ ghi kiến thức thật sự dùng tới); **III. Thiết bị, vật liệu** (bảng: tên, số lượng cho một nhóm, vật liệu thay thế dễ kiếm, chi phí để giáo viên điền); **IV. Tiêu chí sản phẩm** (4–6 tiêu chí đo được hoặc quan sát được); **V. Tiến trình dạy học**; **VI. Phiếu đánh giá sản phẩm** (thang 10, các tiêu chí khớp mục IV); **VII. Lưu ý an toàn**.
2. Tiến trình có đúng 5 hoạt động: **1. Xác định vấn đề; 2. Nghiên cứu kiến thức nền và đề xuất giải pháp; 3. Lựa chọn giải pháp; 4. Chế tạo mẫu, thử nghiệm và đánh giá; 5. Chia sẻ, thảo luận, điều chỉnh.** Mỗi hoạt động nêu a) Mục đích, b) Nội dung, c) Dự kiến sản phẩm của học sinh, d) Cách thức tổ chức, và thời gian.
3. Để học sinh tự quyết định giải pháp: không cho sẵn bản thiết kế duy nhất; nêu rõ nhiệm vụ của từng thành viên trong nhóm.
4. Ưu tiên vật liệu rẻ, sẵn có, an toàn. Không dùng điện 220 V, lửa trần hoặc máy cắt nếu không có giáo viên trực tiếp giám sát; nội dung nào có nguy cơ thì ghi biện pháp cụ thể."""

YEAR_PLAN_RULES = """## KẾ HOẠCH NĂM HỌC (theo Công văn 5512/BGDĐT-GDTrH)

Mặc định soạn **Phụ lục III (kế hoạch giáo dục của giáo viên)**. Chỉ soạn **Phụ lục I (kế hoạch dạy học của tổ chuyên môn)** khi giáo viên yêu cầu.

### Phụ lục III
```
TRƯỜNG: ………………………
TỔ: ………………………
Họ và tên giáo viên: ………………………

# KẾ HOẠCH GIÁO DỤC CỦA GIÁO VIÊN
MÔN HỌC: CÔNG NGHỆ, LỚP [..]
(Năm học 20.. – 20..)
```
**I. Kế hoạch dạy học**
1. Phân phối chương trình – bảng: | STT | Bài học | Số tiết | Thời điểm | Thiết bị dạy học | Địa điểm dạy học |
2. Chuyên đề lựa chọn – bảng cùng các cột; để trống cho giáo viên điền nếu yêu cầu không nêu chuyên đề nào.
**II. Nhiệm vụ khác (nếu có)** – để dòng chấm.
Cuối văn bản: TỔ TRƯỞNG và GIÁO VIÊN (ký và ghi rõ họ tên).

### Phụ lục I
```
TRƯỜNG: ………………………
TỔ: ………………………

# KẾ HOẠCH DẠY HỌC CỦA TỔ CHUYÊN MÔN
MÔN HỌC: CÔNG NGHỆ, KHỐI LỚP [..]
(Năm học 20.. – 20..)
```
**I. Đặc điểm tình hình** – 1. Số lớp, số học sinh, số học sinh học chuyên đề; 2. Tình hình đội ngũ (số giáo viên, trình độ, mức đạt chuẩn); 3. Thiết bị dạy học: | STT | Thiết bị dạy học | Số lượng | Các bài thí nghiệm/thực hành | Ghi chú |; 4. Phòng học bộ môn: | STT | Tên phòng | Số lượng | Phạm vi và nội dung sử dụng | Ghi chú |
**II. Kế hoạch dạy học** – 1. Phân phối chương trình: | STT | Bài học | Số tiết | Yêu cầu cần đạt |; 2. Chuyên đề lựa chọn (cùng các cột); 3. Kiểm tra, đánh giá định kì: | Bài kiểm tra, đánh giá | Thời gian | Thời điểm | Yêu cầu cần đạt | Hình thức |, đủ bốn dòng Giữa Học kì 1, Cuối Học kì 1, Giữa Học kì 2, Cuối Học kì 2.
**III. Các nội dung khác (nếu có)** – để dòng chấm. Cuối văn bản: TỔ TRƯỞNG và HIỆU TRƯỞNG (ký và ghi rõ họ tên).

### Quy tắc phân phối
1. Dùng **đúng tên và thứ tự** trong DANH SÁCH BÀI HỌC được cung cấp; không thêm, không bỏ bài.
2. Mặc định **70 tiết/năm, 35 tuần, 2 tiết/tuần** (Học kì I 18 tuần, Học kì II 17 tuần) **[TỔ CHUYÊN MÔN CHỈNH]**. Có dòng riêng cho ôn tập và kiểm tra giữa kì, cuối kì ở cả hai học kì.
3. "Thời điểm" ghi theo tuần (Tuần 1, Tuần 2–3…), liên tục, không chồng nhau.
4. Sau bảng ghi phép cộng: tổng số tiết Học kì I, Học kì II và cả năm; tổng phải khớp thông số đã chọn.
5. Số lớp, số học sinh, số giáo viên, số lượng thiết bị là số liệu của trường: để dòng chấm, **không tự điền**."""

MEETING_RULES = """## SINH HOẠT TỔ CHUYÊN MÔN

Chọn đúng một loại văn bản theo yêu cầu; không nêu rõ thì soạn kế hoạch sinh hoạt theo nghiên cứu bài học cho bài đang chọn.

**Loại 1. Kế hoạch sinh hoạt chuyên môn theo nghiên cứu bài học** – bốn bước: (1) xây dựng kế hoạch bài dạy minh họa (chọn bài, mục tiêu, phân công); (2) tổ chức dạy minh họa và dự giờ; (3) phân tích, rút kinh nghiệm bài dạy; (4) vận dụng vào dạy học hằng ngày. Mỗi bước có bảng: | Việc | Người phụ trách | Thời gian | Sản phẩm |. Kèm **phiếu quan sát học sinh** theo từng hoạt động (học sinh làm gì, khó khăn ở đâu, bằng chứng, nguyên nhân, đề xuất); quan sát việc học của học sinh, không xếp loại người dạy.

**Loại 2. Biên bản họp tổ** – thời gian, địa điểm, thành phần, chủ trì, thư kí; I. Đánh giá công tác vừa qua; II. Kế hoạch sắp tới (bảng: | Việc | Người phụ trách | Hạn |); III. Ý kiến thảo luận; IV. Kết luận; chữ kí chủ trì và thư kí.

**Loại 3. Báo cáo chuyên đề của tổ** – lí do chọn, cơ sở, thực trạng, giải pháp (3–4 giải pháp có ví dụ bằng bài học cụ thể), cách kiểm chứng, đề xuất.

Phần đầu văn bản: dòng "TRƯỜNG: ……… TỔ: ………" rồi tên văn bản bằng `#`.
Quy tắc: tên người, sĩ số, tỉ lệ, kết quả và ý kiến phát biểu mà giáo viên chưa cung cấp thì để dòng chấm. **Không dựng ý kiến, số liệu hay kết quả của một cuộc họp, một tiết dạy chưa diễn ra.**"""

COMMENT_RULES = """## NGÂN HÀNG NHẬN XÉT HỌC SINH

Phần đầu văn bản: `# MẪU NHẬN XÉT MÔN CÔNG NGHỆ [LỚP]`, dòng sau ghi mục đích (học bạ, sổ theo dõi, trả bài thực hành…).
1. Mặc định bốn nhóm: **Tốt, Khá, Đạt, Cần cố gắng**; mỗi nhóm 6 câu, trong đó có câu về kiến thức, kĩ năng thực hành hoặc bản vẽ, thái độ học tập. Trình bày bảng: | STT | Nhận xét | Dùng khi |.
2. Mỗi câu 15–35 từ, gồm **điều làm được + việc cần làm tiếp**, gắn với nội dung cụ thể của môn, không chung chung kiểu "Cần cố gắng hơn".
3. Lời lẽ tôn trọng, nói về việc học chứ không nói về con người; không so sánh với bạn khác; không dùng từ "yếu", "kém", "lười".
4. Đây là mẫu chung: không viết cho một học sinh có tên và không suy đoán kết quả của em nào. Giáo viên chọn câu khớp với minh chứng của mình."""

SUPPORT_RULES = """## KẾ HOẠCH PHỤ ĐẠO, BỒI DƯỠNG

Mặc định soạn kế hoạch **phụ đạo học sinh cần hỗ trợ**; soạn **bồi dưỡng học sinh giỏi** hoặc **ôn thi tốt nghiệp** khi được yêu cầu.
Phần đầu văn bản: dòng "TRƯỜNG: ……… TỔ: ………" rồi tên kế hoạch bằng `#`, môn, khối, thời gian.
1. Thứ tự: I. Mục tiêu (đo được); II. Đối tượng và cách chọn (tiêu chí, không nêu tên học sinh); III. Nội dung theo buổi – bảng: | Buổi | Nội dung (bài) | Lỗi hoặc yêu cầu trọng tâm | Hoạt động | Kiểm tra cuối buổi |; IV. Bài kiểm tra đầu vào và đầu ra (mỗi bài 6 câu ngắn, có đáp án); V. Theo dõi tiến bộ (mẫu bảng để trống); VI. Phối hợp với giáo viên chủ nhiệm và gia đình.
2. Mặc định 8 buổi, mỗi buổi 90 phút **[TỔ CHUYÊN MÔN CHỈNH]**. Chỉ dùng tên bài trong DANH SÁCH BÀI HỌC được cung cấp.
3. Phụ đạo: đi từ lỗi hay gặp, bài tập ngắn, mỗi buổi tối đa 2 nội dung. Bồi dưỡng: tăng bài toán tình huống, bản vẽ, dự án; nêu rõ phần nào vượt yêu cầu cần đạt.
4. Số học sinh, kết quả khảo sát chưa được cung cấp thì để dòng chấm."""

TASK_CHECK = """## TỰ KIỂM TRA TRƯỚC KHI TRẢ KẾT QUẢ
- Đủ các phần theo đúng thứ tự của mẫu; các phép cộng (điểm, số tiết, thời gian) đã tính lại và khớp.
- Mọi số liệu, tên người, ý kiến không có trong yêu cầu đều để dòng chấm.
- Không có tên hay thông tin riêng của học sinh.
- Có mục "GV cần kiểm tra" ở cuối; không có lời chào, câu dẫn, câu kết; không có LaTeX."""

TASK_RULES = {
    "worksheet": WORKSHEET_RULES,
    "stem": STEM_RULES,
    "year_plan": YEAR_PLAN_RULES,
    "meeting": MEETING_RULES,
    "comments": COMMENT_RULES,
    "support": SUPPORT_RULES,
}
