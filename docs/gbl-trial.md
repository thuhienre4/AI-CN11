# Thử nghiệm Game-based Learning trong các chương môn Công nghệ

## 1. Game của từng chương

Mỗi chương của ba khối có một game riêng, tổng cộng 19 chương:

- Công nghệ 10 *Thiết kế và công nghệ*: 3 chương.
- Công nghệ 11 *Công nghệ cơ khí*: 7 chương.
- Công nghệ 12 *Điện – điện tử*: 9 chương.

Mỗi game có 2–3 vòng, dùng hai cơ chế chơi:

| Cơ chế | Học sinh làm gì | Kiến thức được rèn | Ví dụ |
|---|---|---|---|
| Sắp xếp quy trình | Bấm các bước theo đúng thứ tự, kiểm tra, giữ phần đúng rồi sửa phần sai | Trình tự của quy trình, đường truyền năng lượng hoặc tín hiệu | 7 bước thiết kế kĩ thuật (CN10); bốn kì động cơ, đường truyền mô men tới bánh xe (CN11); điện đi từ lưới tới tải trong nhà (CN12) |
| Ghép nối | Chọn một bộ phận, rồi chọn mô tả đúng chức năng của nó | Mối liên hệ giữa cấu tạo và chức năng | Chi tiết của cơ cấu trục khuỷu – thanh truyền; các hệ thống của động cơ; cổng logic với quy tắc tạo đầu ra |

**Nguồn nội dung.** Nội dung game lấy từ cùng dữ liệu theo bài mà mô hình 3D dùng (`knttLessonModels.js`, đã soát theo sách Kết nối tri thức), nên game và mô hình dạy cùng một nội dung.
- Chỉ những bài có trình tự thật mới thành vòng sắp xếp (danh sách `SEQUENCE_LESSONS`).
- Bài liệt kê các nhóm song song, như các tiêu chí đánh giá hay các loại linh kiện, chỉ thành vòng ghép nối. Làm vậy để không bắt học sinh học thuộc một thứ tự không có thật.
- Chương VI lớp 11 (động cơ) và Chương VIII lớp 12 (điện tử số) có vòng chơi viết riêng, vì các bài này dùng mô hình 3D chuyên biệt.

**Cách tính điểm.** Mỗi vòng tối đa 100 điểm. Chỉ lần thử đầu tiên được tính điểm, nhưng học sinh vẫn phải sửa đến khi đúng hết. Sau khi đúng, giải thích của từng mục hiện ra: đây là phần học sau phản hồi. Kết quả được thưởng 1–3 sao theo tỉ lệ đạt 40%, 70% và 90%.

## 2. Quy trình thử nghiệm (tựa thực nghiệm có nhóm đối chứng)

**1. Giáo viên gán nhóm.** Ở trang *Lớp học → Thử nghiệm sư phạm*, giáo viên chọn chương rồi gán mỗi lớp mình dạy vào một trong ba nhóm: **Thực nghiệm**, **Đối chứng**, hoặc **Không tham gia so sánh**.

**2. Kiểm tra đầu vào.** Học sinh cả hai nhóm làm bài kiểm tra đầu vào, gồm tối đa 10 câu trắc nghiệm rải đều qua các bài của chương. Máy chủ chấm điểm, và mỗi học sinh chỉ làm một lần.

**3. Can thiệp.**
- *Nhóm thực nghiệm:* game của chương chỉ mở sau khi học sinh đã làm bài đầu vào. Học sinh phải chơi ít nhất một lượt trước khi làm bài kiểm tra sau.
- *Nhóm đối chứng:* học theo cách thông thường, không vào được game.

**4. Kiểm tra sau.** Bài gồm đúng các câu của bài đầu vào. Mỗi học sinh chỉ làm một lần.

**5. Báo cáo** (trên trang và file CSV):

| Phạm vi | Chỉ số |
|---|---|
| Trong từng nhóm | Trung bình ± độ lệch chuẩn trước và sau; mức tiến bộ; tiến bộ chuẩn hoá Hake g = (sau − trước)/(100 − trước); kiểm định t ghép cặp, p hai phía, Cohen's d_z |
| Giữa hai nhóm | Kiểm định t Welch trên mức tiến bộ, p, Cohen's d (độ lệch chuẩn gộp) |
| Từng học sinh | Điểm trước, điểm sau, tiến bộ, g, số lượt chơi, điểm game cao nhất, thời gian chơi |

Các giá trị p được tính trực tiếp từ phân phối t, không dùng thư viện ngoài. Kết quả đã được đối chiếu với bảng tra, ví dụ t(10) = 2,228 cho p = 0,05.

Cách đọc các chỉ số:
- **Hake g:** dưới 0,3 là tiến bộ thấp, từ 0,3 đến 0,7 là trung bình, từ 0,7 trở lên là cao.
- **Cohen's d:** từ 0,2 là ảnh hưởng nhỏ, từ 0,5 là trung bình, từ 0,8 là lớn.

## 3. Hạn chế cần nêu khi báo cáo

- **Phân nhóm theo lớp, không ngẫu nhiên từng học sinh.** Cần báo cáo điểm đầu vào của hai nhóm để chứng minh hai nhóm tương đương ban đầu.
- **Cùng bộ câu hỏi cho hai lần kiểm tra.** Học sinh có thể làm tốt hơn ở lần sau chỉ vì đã gặp câu hỏi (hiệu ứng làm lại bài). Hiệu ứng này xảy ra ở cả hai nhóm nên phần lớn bị triệt tiêu khi so sánh mức tiến bộ. Kết quả đúng sai không được hiển thị sau bài đầu vào.
- **Số câu hỏi ít.** Mỗi bài kiểm tra có 4–10 câu tuỳ chương, nên độ tin cậy của bài đo bị hạn chế. Có thể bổ sung câu hỏi cho chương qua ngân hàng câu hỏi.
- **Mỗi lớp nên có từ 30 học sinh trở lên.** Hệ thống chỉ tính so sánh khi mỗi nhóm có ít nhất 2 học sinh làm đủ hai bài, nhưng con số này chỉ đủ để chạy phép tính, chưa đủ để rút ra kết luận.

## 4. Vị trí trong mã nguồn

- **Backend:** `backend/routes/gbl.py` (API), `backend/gbl_stats.py` (thống kê). Model gồm `ChapterTestAttempt`, `GameSession`, `GblClassGroup` trong `backend/models/__init__.py`.
- **Giao diện:**
  - `frontend/src/pages/ChapterGame.jsx` (đường dẫn `/courses/:courseId/game`);
  - `frontend/src/components/game/`;
  - `frontend/src/components/GblExperimentPanel.jsx`;
  - `frontend/src/data/chapterGames.js`.
- **Kiểm thử:** `backend/tests/test_gbl_trial.py`, `frontend/src/data/chapterGames.test.js`.
- **Ảnh minh hoạ** một buổi thử nghiệm mô phỏng (2 lớp, 4 học sinh): ảnh 36–42 trong `docs/anh-giao-dien-2026-11/`. Số liệu trong các ảnh này là **dữ liệu demo**, không phải kết quả thử nghiệm thật.
