# Kiểm chứng kỹ thuật EngineLab AI

Tài liệu này ghi lại các thay đổi theo ý kiến phản biện, số liệu đo được và cách tái lập. Mọi số liệu chỉ có giá trị trong phạm vi môi trường và kịch bản nêu dưới đây.

## Môi trường đo

| Thành phần | Cấu hình |
|---|---|
| Máy | AMD Ryzen 5 7520U (4 nhân, 8 luồng), RAM 15,3 GB, Windows 11 |
| Phần mềm | Python 3.13.9 (32-bit), Node 22.20, FastAPI 0.115.12, uvicorn 0.34.2, SQLAlchemy 2.0.41 |
| Cơ sở dữ liệu | SQLite (WAL). **PostgreSQL chưa được đo** |
| Tiến trình | Một tiến trình uvicorn; máy khách và máy chủ chạy trên cùng một máy |
| Gemini | Không có khóa API: mọi phản hồi trong phép đo là phản hồi dự phòng |

## Tái lập

```bash
cd backend
pip install -r requirements-dev.txt
coverage run -m pytest -q tests && coverage report
python scripts/review_load_test.py --workdir <thư mục trống> --out results.json
python scripts/audit_question_bank.py

cd ../frontend
npm ci
npx vitest run
npm run build
```

`review_load_test.py` khởi động máy chủ thật với cơ sở dữ liệu mới ở mỗi lần lặp (mặc định 5 lần, 40 học sinh và 1 giáo viên).

## Kiểm thử tự động

| Bộ kiểm thử | Trước | Sau |
|---|---|---|
| Máy chủ (pytest) | 8 ca | 228 ca, tất cả đạt |
| Độ phủ máy chủ (dòng và nhánh) | 49% | 84% |
| Giao diện (Vitest) | 2 ca | 150 ca, tất cả đạt |
| Đầu – cuối (Playwright, chạy trong GitHub Actions) | không có | 4 hành trình, tất cả đạt |

Bộ máy chủ gồm: quét mọi endpoint được bảo vệ với người dùng ẩn danh, học sinh gọi endpoint của giáo viên, truy cập chéo giữa học sinh, token giả/hết hạn/`alg: none`, WebSocket, gửi lại sự kiện, lỗi nhà cung cấp AI (giả lập tầng mạng), biên của Risk Score, toàn vẹn danh mục, danh mục và câu hỏi (tạo, sửa, xóa, 404), học liệu (định dạng, trùng tệp, tải xuống, quyền xóa), Nova3D (chưa cấu hình, chưa sẵn sàng, bắt đầu, chờ xong, thất bại, thiếu mã workflow; dịch vụ ngoài được giả lập).

Độ phủ bốn mô-đun trước đây dưới 40%: `lessons.py` 100%, `materials.py` 96%, `nova3d.py` 87%, `questions.py` 98%.

Kiểm thử đầu – cuối (`frontend/e2e/journeys.spec.js`) chạy máy chủ FastAPI thật với cơ sở dữ liệu SQLite mới và bản đóng gói thật của giao diện, rồi dùng trình duyệt: khách bị chuyển về trang đăng nhập; học sinh đăng kí, đăng nhập (token thật của máy chủ), mở Bài 18, làm bài kiểm tra nhanh và máy chủ ghi một lượt 2 câu; giáo viên chờ xác minh không thấy công cụ giáo viên và API trả 403; đề kiểm tra theo ma trận lớp 12 hiện 9 chương, 16 câu trắc nghiệm, chấm được phần trắc nghiệm. Chạy tại chỗ: `cd frontend && npx playwright test` (thêm `E2E_CHANNEL=chrome` để dùng Chrome có sẵn).

Giới hạn còn lại: các trang React chưa có kiểm thử thành phần riêng; kiểm thử đầu – cuối mới có 4 hành trình.

## Lỗi phát hiện và đã sửa

| Mã | Lỗi | Cách sửa |
|---|---|---|
| D1 | Mọi giáo viên đọc được dữ liệu của mọi học sinh | Giáo viên chỉ truy cập lớp được gán; quản trị viên truy cập tất cả |
| D2 | Giáo viên chưa gán lớp thấy toàn trường | Trả về rỗng kèm `needs_class_assignment` |
| D3 | `client_event_id` trùng toàn cục: người dùng khác nhận được sự kiện của nhau | Khóa duy nhất theo `(user_id, client_event_id)`, có di trú |
| D4 | Trùng mã trong cùng một lô gây lỗi 500 | Xử lý trùng bằng savepoint |
| D5 | Học sinh tự báo điểm quiz và tiến độ | Chỉ tính lượt quiz do máy chủ chấm; sửa tiến độ thủ công chỉ dành cho giáo viên |
| D6 | Trả lời lặp một câu để nâng điểm; nộp tiếp sau khi kết thúc | Lần trả lời đầu là duy nhất; lượt đã kết thúc trả về 409 |
| D7 | Nộp bài dưới tên học sinh khác | Luôn dùng danh tính từ token |
| D8 | Học sinh xem được bài đăng nháp | Chỉ giáo viên xem được nháp |
| D9 | Hai ngưỡng đạt khác nhau (60 và 70) | Dùng chung một quy tắc trạng thái |
| D10 | Đáp án đúng luôn ở vị trí đầu và có mã nhỏ nhất | Xoay mã trong danh mục; thứ tự phương án riêng cho từng học sinh |
| D11 | Giáo viên nhận cập nhật thời gian thực của mọi lớp | Phát tin theo lớp được gán |
| D12 | Hết kết nối cơ sở dữ liệu khi có hơn 15 WebSocket | Socket nhả kết nối ngay sau xác thực |
| D13 | Khóa chết 30 giây khi có hơn 15 yêu cầu đồng thời | Truy vấn đồng bộ chuyển khỏi event loop; số luồng lớn hơn pool kết nối |
| D14 | Giữ kết nối trong lúc chờ AI, băm mật khẩu hoặc tải tệp | Nhả kết nối trước các thao tác chậm |
| D15 | Giao diện không có màn hình phân tích cho giáo viên | Thêm `TeacherAnalyticsPanel` trong trang Lớp học |
| D16 | Giáo viên nào cũng xóa được học liệu của giáo viên khác | Chỉ người tải lên hoặc quản trị viên được xóa (403 cho người khác); giao diện chỉ hiện nút Xóa cho họ |
| D17 | Tên và mã người tải lên lấy từ form, ghi giả được | Người tải lên luôn lấy từ token |
| D18 | Đăng kí sai dữ liệu chỉ hiện "Request validation failed." | Báo trường bị sai bằng tiếng Việt (email, tên đăng nhập, mật khẩu…) |

D16, D17 được phát hiện khi viết kiểm thử cho `materials.py`; D18 được phát hiện khi chạy kiểm thử đầu – cuối.

## Vá bảo mật bổ sung

- **Token WebSocket không còn nằm trên URL.** Trình duyệt mở `/api/ws/learning` rồi gửi `{"type": "auth", "token": …}` làm tin nhắn đầu tiên; máy chủ chờ tối đa 10 giây, sai hoặc thiếu thì đóng với mã 4401. Token đặt trên URL không còn được chấp nhận (có kiểm thử). Nhờ vậy token không xuất hiện trong nhật kí truy cập của máy chủ hay proxy.
- **Nút của giáo viên được ẩn với tài khoản chưa xác minh.** Giao diện dùng chung một quy tắc (`frontend/src/utils/roles.js`): vai trò giáo viên/quản trị và trạng thái đã xác minh. Trạng thái được đọc lại từ máy chủ khi mở app, nên quyết định duyệt có hiệu lực ngay. Máy chủ vẫn là nơi chặn chính.

Vòng thiết kế–đánh giá–hiệu chỉnh: lần sửa đầu dùng khóa ghi cho mọi giao dịch và làm đăng nhập đồng loạt chỉ còn 29% thành công. Đo lại phát hiện vấn đề, sau đó tách giao dịch đọc và ghi, và các yêu cầu GET không còn ghi dữ liệu.

## Đo tải lớp học

40 học sinh và 1 giáo viên, 5 lần lặp. Trung vị qua 5 lần, đơn vị mili giây; "Thành công" là lần chạy thấp nhất. Kịch bản lớp học chạy 30 giây, nghỉ 1–3 giây giữa các lượt. Cột "Bản hiện tại" đo lại ngày 08/11/2026, sau khi thêm xác minh tài khoản, xác thực WebSocket bằng tin nhắn đầu và trang ma trận đề.

| Kịch bản | Thành công trước | p50 trước | p95 trước | Thành công sau sửa | p50 sau sửa | p95 sau sửa | Thành công bản hiện tại | p50 bản hiện tại | p95 bản hiện tại |
|---|---|---|---|---|---|---|---|---|---|
| `/health`, 100 yêu cầu, đồng thời 10 | 100% | 12,8 | 13,7 | 100% | 7,4 | 10,0 | 100% | 14,0 | 21,9 |
| Đọc danh mục, đồng thời 40 | 77% | 30.207 | 120.292 | 100% | 185 | 239 | 100% | 262 | 410 |
| 41 người đăng nhập cùng lúc | 100% | 8.693 | 14.825 | 100% | 1.601 | 1.710 | 100% | 1.791 | 1.899 |
| Làm quiz | 100% | 791 | 1.166 | 100% | 15,5 | 3.011 | 100% | 16,6 | 2.920 |
| Đồng bộ lô 20 sự kiện | 100% | 3.906 | 4.124 | 100% | 2.693 | 4.959 | 100% | 2.500 | 4.815 |
| Mở bảng học sinh | 100% | 8.233 | 10.029 | 100% | 764 | 810 | 100% | 680 | 731 |
| Phân tích giáo viên | 100% | 3.327 | 3.566 | 100% | 15,7 | 22,0 | 100% | 15,0 | 19,8 |
| Trợ lý dự phòng | 100% | 740 | 1.078 | 100% | 660 | 1.724 | 100% | 837 | 1.919 |
| Kịch bản lớp học | 65,8% | 60.702 | 181.011 | 100% | 16,7 | 1.104 | 100% | 18,6 | 1.469 |

WebSocket: trước khi sửa dừng ở 15 kết nối; sau khi sửa và ở bản hiện tại đều giữ 41/41 kết nối. Ở bản hiện tại, p95 từ lúc ghi đến khi giáo viên nhận tin là 12–37 ms qua 5 lần. Lần đo sau sửa và bản hiện tại có thêm 41 socket mở suốt kịch bản lớp học, lần đo trước thì không.

Cách đọc: p95 của các thao tác ghi (quiz, đồng bộ, trợ lý) cao vì SQLite chỉ cho một người ghi tại một thời điểm và các yêu cầu phải xếp hàng. Độ trễ lớn nhất trong kịch bản lớp học ở bản hiện tại là khoảng 21,6 giây (lần đo sau sửa: khoảng 19 giây). Bản hiện tại chậm hơn lần đo sau sửa ở đọc danh mục, đăng nhập, `/health` và p95 kịch bản lớp học; hai lần đo cách nhau vài tháng trên cùng máy nhưng trạng thái máy khác nhau, nên chưa tách được phần chênh do mã nguồn với phần do máy. Không có lỗi khóa hay hết pool trong cả 5 lần chạy, và hành trình đầu – cuối 7 bước qua HTTP đạt ở cả 5 lần. Kết quả này không suy rộng cho nhiều lớp, cho PostgreSQL hoặc cho mạng thực.

## Toàn vẹn dữ liệu

Cả 5 lần chạy đều cho cùng kết quả:

| Kiểm tra | Kết quả |
|---|---|
| 20 yêu cầu song song cùng `client_event_id` | 1 bản ghi |
| 10 lệnh kết thúc song song cùng một lượt quiz | Tính 1 lượt |
| 10 sự kiện đầu tiên song song cho một bài | 10 sự kiện, `view_count` = 10 |
| Tắt đột ngột máy chủ rồi gửi lại lô 30 sự kiện | Vẫn 30 bản ghi |
| Hành trình đầu-cuối 7 bước qua HTTP | Đạt |

Khóa hàng cho PostgreSQL (`with_for_update`) đã được thêm nhưng chưa chạy thử trên PostgreSQL.

## Thẩm định và thiết kế lại ngân hàng câu hỏi

Căn cứ: Chương trình môn Công nghệ (Thông tư 32/2018, năm thành phần năng lực công nghệ) và định dạng đề thi tốt nghiệp THPT từ 2025 theo Quyết định 764/QĐ-BGDĐT: 50 phút, Phần I 24 câu bốn phương án (0,25 điểm/câu), Phần II 4 câu đúng/sai, mỗi câu 4 ý (0,1; 0,25; 0,5; 1 điểm khi đúng 1, 2, 3, 4 ý). Các nguồn tổng hợp thống nhất về định dạng này, nhưng tôi chưa đọc được bản gốc của Quyết định và chưa tìm thấy ma trận chính thức cho môn này.

| Chỉ số | Bộ cũ | Bộ mới |
|---|---|---|
| Câu hỏi bài học | 146 | 146, giữ nguyên mã câu |
| Số phương án | 3 | 4 |
| Mẫu câu dẫn khác nhau | 2 | 146 |
| Câu dẫn lặp lại | 72 | 0 |
| Phương án sai khác nhau | 4 | 434 |
| Đáp án đúng là phương án dài nhất | 141/146 (97%) | 42/146 (29%) |
| Mức độ | không gắn | Biết 67, Hiểu 39, Vận dụng 40 |
| Năng lực công nghệ | không gắn | Gắn cho từng câu |
| Lời giải thích | không có | Có cho từng câu |
| Chùm đúng/sai 4 ý | không có | 19, mỗi chương một chùm |

Kết luận thẩm định bộ cũ: không đạt. 73 câu thứ hai của các bài là cùng một câu về cách học, 73 câu đầu chỉ hỏi "Nhận định nào đúng nhất" với đáp án sai dùng chung, nên học sinh chọn đúng mà không cần kiến thức bài học.

`frontend/src/data/thptBank10.js`, `thptBank11.js`, `thptBank12.js` chứa bộ mới. Khi máy chủ khởi động, `upgrade_template_questions` chỉ thay các câu còn nguyên văn mẫu cũ; câu giáo viên đã sửa và kết quả làm bài cũ được giữ. Trang `/thpt-exam` tạo đề 24 + 4 câu, 50 phút, chấm theo thang trên.

Giới hạn:

- Toàn bộ câu hỏi do AI soạn, chưa được giáo viên bộ môn thẩm định, chưa thử trên học sinh nên chưa có độ khó, độ phân biệt thực nghiệm. Nhãn mức độ là dự kiến của người soạn.
- Mỗi bài chỉ có 2 câu và mỗi chương 1 chùm đúng/sai; số đề khác nhau có hạn, chùm đúng/sai của lớp 12 sẽ lặp lại sau vài đề.
- Tỉ lệ đề luyện (lớp 10: 5, lớp 11: 7, lớp 12: 12 câu Phần I; tỉ lệ mức độ 40/30/30) là thiết kế của EngineLab, suy từ đề mẫu, không phải ma trận của Bộ.
- Đáp án trang đề luyện nằm trong mã giao diện vì đây là bài tự luyện; không dùng trang này để kiểm tra lấy điểm.
- Bộ đề theo chương (64 câu) chưa được soát lại.

## Ma trận đề kiểm tra theo chương

Trang `/chapter-exam` (liên kết từ Kho đề) có ma trận và đề kiểm tra cuối năm 45 phút cho lớp 10, 11, 12, theo cấu trúc của Công văn 7991/BGDĐT-GDTrH: 12 câu nhiều lựa chọn (3 điểm), 4 câu đúng – sai (4 điểm, vì không dùng dạng trả lời ngắn), 2 câu tự luận (3 điểm); tỉ lệ Biết 40% – Hiểu 30% – Vận dụng 30% do giáo viên chọn. Dữ liệu ở `frontend/src/data/chapterExams.js`.

- Kiểm thử bảo đảm mỗi ma trận đủ 10 điểm, đúng 4/3/3 điểm theo mức độ, mỗi chương có ít nhất một câu, tỉ lệ điểm mỗi chương lệch không quá 10 điểm phần trăm so với tỉ lệ số bài; đề mẫu khớp ma trận theo từng chương, mức độ, mẫu ý đúng – sai; đáp án rải đều A–D.
- "Đề mới" lấy Phần I ngẫu nhiên từ ngân hàng câu hỏi bài học, đúng số câu và mức độ của từng chương, không trùng câu; chương thiếu câu ở một mức thì giữ câu của đề mẫu. Phần II, III giữ như đề mẫu vì ngân hàng chỉ có một chùm đúng – sai mỗi chương và chưa có câu tự luận.
- Phần I, II chấm tự động (đúng – sai: 0,1/0,25/0,5/1 điểm cho 1/2/3/4 ý); Phần III hiện hướng dẫn chấm để giáo viên chấm. Giáo viên đã xác minh thấy nhãn chương – mức độ, nút Xem đáp án và In đề.

Giới hạn: ba đề mẫu do AI hỗ trợ soạn, chưa được tổ chuyên môn duyệt; đáp án nằm trong mã giao diện nên trang chỉ dùng để luyện tập. Để có ba đề không trùng câu mỗi khối cần thêm 27 câu nhiều lựa chọn, 25 chùm đúng – sai và 18 câu tự luận.

## Ngân hàng kiểm tra chương

Câu 4 lựa chọn và đúng–sai thuộc ngân hàng kiểm tra chương riêng ở giao diện (`knttChapterAssessmentBanks.js`): lớp 11 có 28 câu, lớp 12 có 36 câu, mỗi chương gồm 1 câu trắc nghiệm, 1 đúng–sai, 1 chọn nhiều và 1 ghép cặp.

## Điểm làm chủ và điểm tín hiệu

Các trọng số là quy tắc chuyên gia tạm thời, đặt tên trong `routes/progress.py`, và giao diện ghi rõ không dùng để chẩn đoán. Phân tích độ nhạy trên 896 trạng thái tổng hợp (không phải dữ liệu học sinh):

- Giảm 20% điểm "quiz dưới ngưỡng" (+45) đổi mức của 16,1% trạng thái, vì 36 điểm rơi xuống dưới ngưỡng 40.
- Tăng 20% từng trọng số không đổi mức nào.
- Đổi trọng số điểm làm chủ làm thứ hạng gần như không đổi (Spearman từ 0,96 trở lên).

Các trường hợp cần lưu ý, chưa thể gọi là sai dương hoặc sai âm vì chưa có dữ liệu kết quả học tập thực: học sinh vừa mở bài lần đầu nhận mức "Nên xem"; học sinh được 20 điểm quiz nhưng đã mở mô phỏng cũng chỉ ở mức "Nên xem". Khi chưa có quiz, hệ thống dùng điểm trung tính 50 và API báo `active_lessons_without_quiz`.

## Mô phỏng động cơ bốn kỳ

`frontend/src/utils/fourStrokeCycle.js` và `frontend/src/simulations/fourStrokeEngineModel.js` có kiểm thử cho: hai vòng quay trục khuỷu mỗi chu trình, trục cam quay nửa tốc độ, điểm chết trên và dưới, hướng pít tông, độ nâng xu páp ở từng kì, hành trình con đội, đũa đẩy và xu páp bằng nhau, tốc độ xích, chiều dài thanh truyền không đổi, pít tông không chạm xu páp, số xéc măng và tỉ số nén.

Mô hình được đối chiếu với Bài 17, 18, 19 SGK Công nghệ 11 - Công nghệ cơ khí (Kết nối tri thức). Việc đối chiếu dùng trang giải bài, tóm tắt lí thuyết và giáo án trên mạng, chưa dùng bản sách in, nên giáo viên bộ môn cần xác nhận lại với sách.

| Nội dung trong sách | Trong mô hình |
|---|---|
| Thuật ngữ: pít tông, xu páp, bu gi, các te, kì nổ | Dùng trên mô hình, bảng điều khiển và thẻ thí nghiệm; kì nổ ghi kèm "(cháy - giãn nở)" |
| Góc quay: nạp 0-180°, nén 180-360°, nổ 360-540°, thải 540-720° | Đúng như sách |
| Bu gi đánh lửa, vòi phun phun nhiên liệu cuối kì nén, gần ĐCT | Hiển thị từ 331° đến 364° |
| Xu páp treo (Hình 19.6): trục cam trong thân máy, bộ truyền xích, con đội, đũa đẩy, cò mổ | Dựng đủ chuỗi truyền động; đĩa xích trục cam lớn gấp đôi nên quay nửa tốc độ |
| Pít tông có xéc măng khí và xéc măng dầu | Hai xéc măng khí, một xéc măng dầu |
| Thanh truyền tiết diện chữ I; trục khuỷu có chốt khuỷu, má khuỷu, đối trọng | Có hình dạng và chọn được từng chi tiết |
| Thân máy, nắp máy, các te | Chọn được từng phần |
| S = 2R, Va = Vc + Vs, ε = Va/Vc | Bảng điều khiển hiện V theo % Va và ε theo tỉ lệ mô hình: xăng 11,0, Diesel 15,4 |

Khác với sách hoặc với động cơ thật, và đều được ghi chú trên giao diện: mô hình tách hai vấu cam sang hai bên thành hai trục cam để không che nhau; tỉ lệ kích thước không theo động cơ thật; xu páp đóng mở đúng tại ĐCT và ĐCD, không có góc mở sớm, đóng muộn. Khoảng tỉ số nén dùng trong kiểm thử (xăng 6-12, Diesel 14-25) lấy từ tài liệu của bộ Cánh diều vì chưa tìm thấy số liệu của bộ Kết nối tri thức. Các nguồn ghi kí hiệu thể tích công tác của động cơ khác nhau (Vh, Vn), nên mô hình chưa dùng kí hiệu này.

Các ngân hàng câu hỏi, nội dung bài học và dữ liệu bộ Cánh diều chưa được đổi thuật ngữ.

## Mô hình theo từng bài học

Trước đây mô hình gắn theo chương và nhiều chương dùng nhầm mô hình của môn khác: Hệ thống điện quốc gia hiện dây chuyền robot, Mạng điện trong nhà hiện máy tiện, Vi điều khiển hiện ô tô, Vẽ kĩ thuật hiện vật liệu cơ khí, Bài 17 và 19 lớp 11 mở mô hình 2 kì.

Nay mỗi bài của ba cuốn Kết nối tri thức (Thiết kế và công nghệ 10, Công nghệ cơ khí 11, Công nghệ điện - điện tử 12) có mô hình riêng trong `frontend/src/data/knttLessonModels.js`, dựng bằng `frontend/src/simulations/lessonFlowModel.js`. Bảy bài giữ mô hình vẽ riêng: lớp 11 Bài 12 (dây chuyền robot), Bài 17-19 (động cơ), Bài 21 (ô tô); lớp 12 Bài 21, 23 (bảng mạch logic). Kiểm thử bảo đảm không bài nào thiếu mô hình.

Giới hạn:

- Đây là mô hình khối thể hiện thành phần và trình tự, không phải mô phỏng vật lí hay bản dựng chi tiết của thiết bị.
- Thành phần và thuật ngữ lấy từ trang giải bài và giáo án trên mạng, chưa đối chiếu với sách in. Riêng lớp 12 Bài 13-18, 20, 23, 26 và lớp 11 Bài 10, lớp 10 Bài 1, 4, 22 chưa có trang giải đầy đủ nên dựa trên tên bài, nội dung bài trong app và hiểu biết chung; giáo viên cần soát kĩ các bài này.
- Một số tên bài trong app khác với trang giải bài (lớp 10 Bài 7, Bài 13; lớp 11 Bài 13, Bài 23; lớp 12 Bài 7) và chưa được sửa.

## Soát mô hình 3D theo SGK và chế độ VR

Các mô hình vẽ riêng được soát lại với nội dung SGK Kết nối tri thức (qua trang giải bài, chưa đối chiếu sách in). Lỗi tìm thấy và cách sửa:

| Bài | Lỗi | Đã sửa |
|---|---|---|
| Lớp 11 Bài 4 | Mô hình lò cao sản xuất gang - thép, trong khi bài học phân loại vật liệu kim loại; nội dung bài trong app cũng viết theo lò cao | Thay bằng bốn mẫu: gang (C > 2,14%), thép (C ≤ 2,14%), nhôm và hợp kim nhôm, đồng và hợp kim đồng. Viết lại mục tiêu, ý chính, thẻ thí nghiệm; xóa mã lò cao |
| Lớp 11 Bài 18, động cơ 2 kì | Pít tông chạy theo hàm cos, trục khuỷu quay độc lập, thanh truyền đổi chiều dài, hành trình khác 2R; pít tông quá ngắn nên không bao giờ che cửa nạp; mũi tên dòng khí nhấp nháy cả khi cửa đóng; không mở được mô hình 2 kì trong Bài 18 | Cơ cấu trục khuỷu - thanh truyền tính đúng (rontend/src/simulations/twoStrokeKinematics.js): S = 2R, thanh truyền giữ chiều dài. Cửa thải, cửa quét do đỉnh pít tông đóng mở, cửa thải mở trước; cửa nạp do váy pít tông mở gần ĐCT. Mũi tên chỉ sáng khi cửa mở; bu gi đánh lửa cuối kì nén; lớp kiến thức hiện theo vị trí thật của pít tông. Bài 18 có thêm nút chuyển sang động cơ 2 kì |
| Lớp 11 Bài 21, ô tô | Bánh xe dựng sai trục (trục bánh dọc thân xe) và quay quanh trục đứng; gộp lái với phanh; thiếu hệ thống điện - điện tử; gọi "thân vỏ" thay cho "khung vỏ" | Bánh xe quay quanh trục ngang. Bảy lớp theo sách: động cơ, truyền lực (hộp số, trục các đăng, vi sai, bán trục), bánh xe - treo, lái, phanh, khung vỏ, điện - điện tử |
| Lớp 11 Bài 12, dây chuyền robot | Máy CNC và một tay robot, trong khi bài học nói băng tải và các robot vận chuyển, lắp ráp, hỗ trợ (hàn, phun sơn) | Dựng lại: băng tải chở sản phẩm và ba robot có khớp vai, khuỷu, dụng cụ riêng |
| Lớp 12 Bài 21, 23, bảng mạch logic | Có khối vi điều khiển, là nội dung Chương IX (Bài 24 trở đi) | Bỏ khối vi điều khiển; cổng logic nối thẳng tới driver |

Kiểm thử mới: 	woStrokeKinematics.test.js (S = 2R; thanh truyền không đổi chiều dài; ở ĐCD cửa thải, cửa quét mở và cửa nạp bị che; gần ĐCT ngược lại; cửa thải mở trước cửa quét; cửa nạp không mở cùng lúc với cửa thải; thứ tự cháy - giãn nở → thải - quét → nén → nạp vào các te; bu gi chỉ đánh lửa cuối kì nén).

**Chế độ VR (WebXR).** Khi trình duyệt báo có kính thực tế ảo (Meta Quest, Pico, hoặc điện thoại có trình xem WebXR), trang mô phỏng hiện nút "Xem bằng VR". Trong kính, mô hình được thu về cao khoảng 1,1 m, đặt trước mặt người xem ở độ cao 1,1 m; nhãn chữ chuyển thành bảng nổi luôn quay về phía người xem; nút cò của tay cầm chuyển lớp kiến thức, nút bóp tạm dừng hoặc chạy tiếp. Máy không có WebXR thì không hiện nút. Kiểm thử rSupport.test.js kiểm tra phát hiện WebXR, vị trí, tỉ lệ mô hình trong kính và cách ngắt dòng nhãn. Trên trình duyệt máy tính đã kiểm tra nút VR hiện ra khi giả lập WebXR và báo lỗi rõ ràng khi không mở được phiên. **Chưa thử trên kính thật.**
## Trợ lý AI

Chưa đánh giá Gemini trực tuyến. Kiểm thử chỉ xác nhận lớp tích hợp, xử lý lỗi và nhãn `response_mode`. `data/ai_tutor_eval_set.json` có 13 câu về đúng nội dung, ảo giác, an toàn, riêng tư và sư phạm; chạy bằng `scripts/evaluate_ai_tutor.py` khi có khóa. Kết quả từ khóa chỉ để sàng lọc, giáo viên phải chấm theo rubric.

## Xác minh tài khoản

| Vai trò | Khi đăng kí | Ai xác minh | Trước khi xác minh | Sau khi xác minh |
|---|---|---|---|---|
| Giáo viên | Chờ xác minh | Quản trị viên, kèm gán lớp | Đăng nhập được nhưng không có quyền giáo viên, không xem được dữ liệu lớp | Quyền giáo viên trong các lớp được gán |
| Học sinh có lớp | Chờ xác nhận | Giáo viên của lớp hoặc quản trị viên | Tự học bình thường, chưa thuộc danh sách lớp, giáo viên chưa xem được dữ liệu | Vào danh sách lớp |
| Học sinh không có lớp | Đã xác minh | Không cần | Tự học | Tự học |
| Quản trị viên | Không đăng kí qua web | Tạo bằng `scripts/create_admin.py` | | |

Tài khoản bị từ chối không đăng nhập được và token cũ mất hiệu lực. Từ chối bắt buộc có lí do. Mọi quyết định và lần gán lớp đều lưu trong bảng `account_reviews`. Tài khoản có sẵn trước tính năng này giữ trạng thái đã xác minh.

Giáo viên có thêm các công cụ:

- **Mã lớp:** 8 kí tự, tạo cho lớp mình phụ trách, có hạn (1–30 ngày) và số lượt (1–100). Mỗi lớp chỉ có một mã còn hiệu lực. Học sinh nhập đúng mã được xác nhận ngay; lớp lấy từ mã, không lấy từ phần học sinh tự khai. Nhập sai 10 lần trong 10 phút thì bị chặn tạm thời (đếm theo địa chỉ IP, trong từng tiến trình máy chủ).
- **Duyệt hàng loạt:** tối đa 100 học sinh một lần; tài khoản ngoài phạm vi được báo lại và không bị thay đổi.
- **Danh sách lớp:** gỡ học sinh xác nhận nhầm hoặc mở lại tài khoản bị từ chối, bắt buộc ghi lí do.

Mã lớp chỉ chứng minh người đăng kí đã nhận được mã, không chứng minh danh tính: mã bị chia sẻ ra ngoài thì người ngoài vẫn vào được cho đến khi giáo viên thu hồi.

Tạo quản trị viên đầu tiên:

```bash
cd backend
python scripts/create_admin.py --username admin --email admin@truong.edu.vn
```

Giới hạn: hệ thống chưa kiểm tra thân phận thật (email trường, giấy tờ); người duyệt chịu trách nhiệm đối chiếu.

## Phòng quiz trò chơi (thay công cụ vẽ sơ đồ hệ thống)

Công cụ "Vẽ sơ đồ hệ thống" trên trang bài học được gỡ; đường dẫn cũ `/design-lab` và `/lessons/:id/design` chuyển sang `/game-rooms`. Thay vào đó giáo viên đã xác minh có trang **Phòng quiz trò chơi**:

- Thiết kế: đặt tên, lấy câu từ ngân hàng bài học (chọn khối, bài) hoặc tự soạn câu 2-4 phương án, đặt thời gian từng câu (5-120 giây), giải thích sau đáp án. Thiết kế lưu trên thiết bị của giáo viên.
- Phòng trực tuyến: máy chủ cấp mã 6 số; học sinh vào ở `/game-rooms/join`, trả lời trên máy của mình. Điểm do máy chủ tính theo đồng hồ của máy chủ: đúng được 500 + tối đa 500 theo tốc độ, sai 0; chỉ câu trả lời đầu tiên và trong thời hạn (cộng 1 giây) được tính. Đáp án đúng chỉ gửi tới màn hình giáo viên, học sinh chỉ thấy khi công bố.
- Trình chiếu: không cần máy chủ; 2-4 đội, giáo viên bấm phương án của từng đội, đội đúng được 100 điểm. Khi tạo phòng trực tuyến mà không có máy chủ, trang tự chuyển sang chế độ này.

Kiểm thử: `backend/tests/test_game_rooms.py` (20 ca: luật tính điểm, trả lời muộn hoặc trả lời lại, câu hỏi gửi đi không chứa đáp án, chỉ giáo viên đã xác minh mở được phòng, câu hỏi sai dạng bị từ chối, học sinh không điều khiển được phòng, WebSocket cần token hợp lệ, một ván chơi trọn vẹn); `frontend/src/utils/gameRoom.test.js` (8 ca); hành trình đầu - cuối thứ năm trong `frontend/e2e/journeys.spec.js`: quản trị viên duyệt giáo viên, giáo viên thiết kế và mở phòng, học sinh vào từ trình duyệt khác, trả lời, xem kết quả và bảng xếp hạng chung cuộc.

Khi viết kiểm thử, phát hiện lỗi sẵn có: trình xử lí lỗi 422 trong `backend/main.py` trả 500 khi một bộ kiểm tra dữ liệu báo lỗi bằng thông điệp riêng (đối tượng lỗi trong `ctx` không chuyển được sang JSON). Đã sửa.

Thiết kế quiz được lưu với tài khoản giáo viên (bảng `quiz_designs`, API `/api/game-designs`): mở được ở mọi thiết bị; mỗi giáo viên chỉ xem, sửa, xóa thiết kế của mình (thiết kế của người khác trả 404); học sinh và khách bị từ chối; được lưu bản nháp chưa hoàn chỉnh, còn khi mở phòng thì máy chủ kiểm tra đầy đủ; tối đa 200 thiết kế mỗi giáo viên; thiết kế có trong tệp "Tải dữ liệu của tôi". Khi không có máy chủ, thiết kế lưu trên máy và tự chuyển lên tài khoản ở lần kết nối tiếp theo. Có nút nhân bản thiết kế, và trang Lớp học của giáo viên có lối vào phòng quiz. Kiểm thử: `backend/tests/test_game_designs.py` (6 ca), `frontend/src/utils/designStore.test.js` (4 ca); hành trình đầu - cuối thứ năm kiểm tra thêm: giáo viên lưu thiết kế, đăng nhập ở trình duyệt khác vẫn thấy thiết kế đó.

Giới hạn: phòng lưu trong bộ nhớ của một tiến trình máy chủ, mất khi máy chủ khởi động lại và không dùng được khi chạy nhiều tiến trình; tối đa 60 người chơi mỗi phòng; phòng tự xóa sau 4 giờ.

## Rà soát giao diện, nội dung bài học và tài liệu

Chụp 20 trang chính ở 1440 × 900 và 390 × 844 với tài khoản học sinh và giáo viên trên máy chủ thật, đo độ tràn ngang của từng trang.

| Vấn đề | Sửa |
|---|---|
| Trang Lớp học của giáo viên tràn ngang trên điện thoại (614 px trên màn 390 px): ô chọn tự rộng theo phương án dài nhất | Quy tắc chung cho `select`, `input`, `textarea`: không rộng hơn khung chứa. Đo lại 34 lượt trang: không trang nào tràn |
| Trang bài học lặp một nội dung 3-4 lần: đoạn "Nội dung bài học" ghép từ mô tả và ý chính, "Tóm tắt nội dung SGK" lặp đoạn đó, "Kiến thức trọng tâm" và "Điểm cần nhớ" lặp ý chính; "Hoạt động LMS" giống hệt ở mọi bài | `frontend/src/utils/lessonReading.js` bỏ phần trùng: ý chính thành danh sách đánh số, chỉ giữ mục riêng của bài (mục tiêu, vận dụng). Trang Bài 18 từ 3.463 px còn 2.615 px |
| Thuật ngữ khác sách: piston, xupap, kỳ, kỹ thuật | Đổi trong nội dung hiển thị thành pít tông, xu páp, kì, kĩ thuật; tên biến và khóa trong mã giữ nguyên. Trợ lý vẫn nhận câu hỏi gõ "piston", "xupap" |
| Sơ đồ bốn kì ghi nhãn "Van" cho câu không phải trạng thái xu páp, và hiện cả ở các bài ô tô | Viết lại theo Bài 18: hành trình pít tông (ĐCT, ĐCD), trạng thái hai xu páp, kết quả từng kì; chỉ hiện ở Bài 17-20 |
| Không có trang tài liệu: `/materials` chuyển sang Lớp học; trang bài chỉ có tài liệu lớp 10, 12 | Trang **Tài liệu** (`/materials`, có trên thanh điều hướng): bài giảng, PDF của ba khối theo chương, bài của sách, tìm kiếm, mở thư mục Drive, tài liệu giáo viên chia sẻ. Trang bài học có ô "Tài liệu của bài" cho cả ba khối |
| Slide lớp 11 đánh số theo bộ sách khác (27 bài so với 25), gắn theo số bài sẽ sai (Bài 5 phi kim loại nhận slide thực hành vật liệu) | `frontend/src/data/lessonMaterials.js` gắn slide lớp 11 với bài Kết nối tri thức theo nội dung; slide ôn tập và nội dung ngoài sách vào mục "Tài liệu bổ sung" |

Kiểm thử: `utils/lessonReading.test.js` (4 ca), `data/lessonMaterials.test.js` (6 ca, gồm: mỗi slide lớp 11 xuất hiện đúng một lần, Bài 5 lớp 11 không nhận slide của sách khác). 186 ca giao diện và 5 hành trình đầu - cuối đạt.

## Bảo mật tài khoản, dữ liệu cá nhân và điểm tín hiệu

| Rủi ro tìm thấy | Sửa |
|---|---|
| Không giới hạn số lần đăng nhập sai | Sai 5 lần cho một tài khoản, hoặc 20 lần từ một địa chỉ, trong 15 phút thì trả 429 kèm thời gian chờ; đăng nhập đúng xóa bộ đếm của tài khoản. Bộ đếm nằm trong bộ nhớ một tiến trình |
| Khóa kí token mặc định chỉ bị chặn khi đặt `ENVIRONMENT=production`; quên biến này trên Railway thì ai cũng tạo được token | Trên Railway hoặc môi trường production, máy chủ không khởi động nếu khóa là mặc định hoặc ngắn hơn 32 kí tự |
| Không đổi được mật khẩu; token bị lộ còn hiệu lực tới khi hết hạn | Token mang phiên bản của tài khoản. Đổi mật khẩu hoặc "Đăng xuất trên mọi thiết bị khác" tăng phiên bản: mọi token cũ, kể cả của kênh WebSocket, bị từ chối |
| Mật khẩu chỉ cần 8 kí tự | Cần có chữ và số, không thuộc danh sách mật khẩu phổ biến, không chứa tên đăng nhập; cùng một quy tắc ở máy chủ và biểu mẫu |
| Chế độ ngoại tuyến lưu mật khẩu dạng chữ thường trong trình duyệt; khi không có máy chủ, gõ tên của người khác là đăng nhập được và ghi đè mật khẩu của họ | Chỉ lưu mã PBKDF2 có muối (150.000 vòng); bản ghi cũ được chuyển sang mã ở lần đăng nhập đúng tiếp theo; tên đã có trên máy cần đúng mật khẩu |
| Trang Tiến độ hiện tên các tài khoản khác từng dùng máy, với điểm XP tự sinh | Bỏ bảng xếp hạng này |
| Kênh `/ws/chat/{user_id}` nhận token trên URL, không được dùng | Gỡ bỏ; gỡ bộ định tuyến cũ trong `routes/__init__.py` (nhận token qua tham số URL) |
| API không gửi các header bảo vệ | `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cache-Control: no-store` cho `/api`, HSTS khi chạy HTTPS; production không còn mở CORS cho mọi cổng localhost |
| Người dùng không xem, tải hay xóa được dữ liệu của mình | Trang **Tài khoản và dữ liệu** (`/account`): nêu dữ liệu hệ thống lưu và ai xem được; tải toàn bộ dữ liệu của tôi (JSON, không có mã mật khẩu); học sinh xóa tài khoản cùng tiến độ, kết quả, câu hỏi trợ lý, bài nộp và tệp nộp; xóa dữ liệu của mình trên máy dùng chung. Tài khoản giáo viên, quản trị viên do quản trị viên đóng vì gắn với dữ liệu lớp |

Điểm tín hiệu giữ nguyên trọng số và ngưỡng (45/25/15/15; 40 và 70) để không đổi phân tích độ nhạy đã báo cáo, nhưng:

- Bài đã hoàn thành không còn bị tính "chưa mở mô phỏng" và "lâu chưa quay lại".
- Học sinh chưa bắt đầu bài nào có mức riêng **Chưa bắt đầu học**, không còn hiện "Chưa có tín hiệu" như thể ổn.
- Mỗi tín hiệu là một sự việc kèm số liệu ("Điểm kiểm tra nhanh cao nhất 40, dưới mức đạt 60", "Chưa quay lại bài này từ 9 ngày"), không còn cụm như "cần ôn lại ngay".
- Giáo viên thấy mọi tín hiệu của từng học sinh, số bài và tên bài liên quan; học sinh không còn thấy "Điểm tín hiệu …%" tô đỏ mà thấy "Việc nên làm tiếp".
- Bản chạy ngoại tuyến tính như máy chủ (lấy bài cao nhất, trước đây lấy trung bình).

Kiểm thử: `backend/tests/test_account_security.py` (18 ca), `backend/tests/test_signal_rules.py` (6 ca); giao diện: `localAccounts`, `passwordRules`, `deviceData` (11 ca). Một lượt chạy trên máy chủ thật: sau khi đổi mật khẩu qua trang, token cũ bị trả 401; sai 5 lần thì lần đúng tiếp theo bị trả 429; header bảo vệ có mặt.

Giới hạn: bộ đếm đăng nhập sai và phòng chơi chỉ nằm trong một tiến trình; token vẫn lưu trong `localStorage` của trình duyệt (cần chống XSS ở giao diện); chưa có xác thực hai lớp và chưa có cách lấy lại mật khẩu qua email.

## Mô hình 3D tương tác cho các bài về cấu tạo và nguyên lí

Rà soát 73 bài của ba khối: bài nào dạy cấu tạo hoặc nguyên lí làm việc của một thiết bị cụ thể thì có mô hình 3D tương tác; bài về khái niệm, quy trình, nghề nghiệp, vẽ kĩ thuật giữ mô hình khối (vẽ kĩ thuật lớp 10 đã có trang luyện hình chiếu riêng). Trước đây 7 bài có mô hình 3D chi tiết; nay thêm 9 mô hình cho 12 bài, tổng 19 bài.

| Bài | Mô hình | Điều khiển và số liệu |
|---|---|---|
| 11 – Bài 8 | Máy tiện: ụ đứng, mâm cặp, phôi, bàn xe dao, dao, ụ động | Tốc độ trục chính, chạy dao; v = πDn/1000 |
| 11 – Bài 20 | Hệ thống bôi trơn và làm mát: các te, bơm dầu, bầu lọc, đường dầu; áo nước, bơm nước, van hằng nhiệt, két nước, quạt | Nhiệt độ nước (van mở từ 82 °C, mở hết 95 °C, quạt từ 98 °C), tốc độ động cơ |
| 11 – Bài 22 | Hệ thống truyền lực: li hợp, hộp số 4 số và số lùi, các đăng, truyền lực chính, vi sai, bán trục, bánh xe | Chọn số, đạp li hợp, vào cua; tỉ số truyền, tốc độ hai bánh |
| 11 – Bài 23 | Bánh xe và hệ thống treo (mô hình một phần tư xe) | Mặt đường, giảm chấn hoạt động/hỏng, tốc độ |
| 11 – Bài 24 | Hệ thống lái bánh răng – thanh răng | Góc vô lăng; dịch chuyển thanh răng, góc hai bánh (Ackermann), bán kính quay vòng |
| 11 – Bài 25 | Phanh dầu: bàn đạp, trợ lực, xi lanh chính, đường ống, xi lanh công tác, má phanh, đĩa | Lực đạp; áp suất dầu, lực ép má phanh (định luật Pascal) |
| 12 – Bài 3 | Máy phát điện ba pha: stato ba cuộn lệch 120°, rôto nam châm, tải ba pha | Tốc độ quay, nối sao/tam giác; điện áp tức thời ba pha, Ud |
| 12 – Bài 5 | Nhà máy điện: nguồn năng lượng, tua bin, máy phát | Thủy điện, nhiệt điện, điện gió; tần số |
| 12 – Bài 10 | Mạch đèn cầu thang hai công tắc ba cực | Gạt công tắc ngay trên mô hình; đường dòng điện |
| 12 – Bài 24, 25, 26 | Bo mạch vi điều khiển, quang trở, LED | Chương trình nháy LED hoặc tự điều chỉnh độ sáng; analogRead, PWM |

Mỗi mô hình: bấm vào chi tiết để xem tên và chức năng; lớp kiến thức tô sáng nhóm chi tiết; một số chi tiết bấm để thao tác (cần số, li hợp, bàn đạp phanh, vô lăng, công tắc, giảm chấn, quang trở, nút Reset); bảng số liệu tính theo nguyên lí; nhiệm vụ thực hành riêng của bài thay thẻ thí nghiệm chung của chương. Trong kính VR: nhãn tên hiện cạnh chi tiết, bấm cò khi chĩa tay cầm vào chi tiết thì hiện tên, chức năng và thực hiện thao tác của chi tiết đó; chĩa ra ngoài thì chuyển lớp kiến thức (áp dụng cả cho mô hình động cơ).

Nguyên lí tính toán nằm riêng trong `frontend/src/simulations/devices/principles.js` với 13 kiểm thử (định luật Pascal, tỉ số truyền và vi sai, Ackermann, giảm chấn, van hằng nhiệt, tốc độ cắt, ba pha có tổng bằng 0 và Ud = √3·Up, bảng trạng thái đèn cầu thang, quang trở – PWM). `devices.test.js` (42 ca) kiểm tra với từng mô hình: mọi chi tiết vẽ ra đều có tên và chức năng, lớp kiến thức và thao tác bấm trỏ tới chi tiết có thật, chạy mọi tổ hợp điều khiển 4 giây không sinh giá trị không hợp lệ, khung hình đầu tiên khi chưa có giá trị điều khiển. Khi chạy thử đã phát hiện và sửa: giá trị điều khiển chưa có ở khung hình đầu làm mô hình phanh biến mất (NaN), vòng xuyến bị xoay nằm ngang ở lốp xe, stato, vỏ tua bin; vị trí lò xo, giảm chấn; khung hình của bốn mô hình.

Giới hạn: số liệu là giá trị dạy học trong khoảng thường gặp, không phải thông số của sản phẩm thật; chuyển động quay được làm chậm để quan sát; chế độ VR chưa thử trên kính thật; mô hình Bài 20 thể hiện hai trong năm hệ thống, ba hệ thống còn lại trình bày ở lớp kiến thức.

## Thẩm định lại câu hỏi, mô hình 3D và trang hướng dẫn (15/11/2026)

Câu hỏi. Đọc toàn bộ 146 câu bài học, 19 chùm đúng – sai và 64 câu kiểm tra theo chương; tính lại mọi câu có số liệu (thể tích công tác, tỉ số nén, dòng điện ba pha, mã màu điện trở, khuếch đại đảo, điện năng). Không phát hiện sai kiến thức; tên bước quy trình thiết kế (Bài 18 lớp 10) khớp sách. Đã sửa:
- Bộ câu theo chương: 16/16 câu nhiều lựa chọn đều có đáp án đúng ở ba vị trí đầu và phương án thứ tư vô lí, nên đoán được theo hình thức; câu một lựa chọn có phương án nhiễu kiểu "Chỉ …" và không bao giờ có đáp án ở vị trí D. Viết lại 32 câu: phương án nhiễu là quan niệm sai hợp lí, đáp án đúng ở cả bốn vị trí, câu nhiều lựa chọn có 2 hoặc 3 ý đúng ở các vị trí khác nhau. Câu ghép cặp liệt kê ý theo đúng thứ tự đáp án; nay xếp theo bảng chữ cái.
- Ngân hàng bài học: thay 7 phương án nhiễu vô lí; câu Bài 26 lớp 12 đưa giả thiết "giá trị đọc tăng khi trời sáng" từ lời giải vào đề; diễn đạt lại câu sơ cứu điện giật. Đáp án đúng là phương án dài nhất: 41/146.
- `knttChapterAssessmentBanks.test.js` chặn lại các mẫu trên.

Mô hình 3D. Chụp 19 bài có mô hình 3D bằng Chrome, đối chiếu tên, chức năng chi tiết và công thức nguyên lí. Đã sửa: trục vít me, trục trơn nhận chuyển động từ hộp bước tiến (không phải hộp tốc độ); chuỗi năng lượng thủy điện thiếu động năng dòng nước; mô hình treo bị cắt nhãn thân xe và hiện "lò xo bị nén thêm −4,4 cm" (nay ghi "nén thêm"/"dãn ra"); nhà máy điện có tải che tua bin và chuỗi năng lượng bị cắt chữ (đổi góc nhìn, cho dòng số liệu dài xuống dòng).

Hướng dẫn sử dụng. Trang `/guide` (xem được khi chưa đăng nhập) theo vai trò học sinh, giáo viên: bắt đầu trong 3 bước, các việc thường làm với đúng tên nút và liên kết tới trang, VR, ngoại tuyến, tài khoản và dữ liệu, câu hỏi thường gặp, ô tìm kiếm. Mở từ biểu tượng dấu hỏi trên thanh điều hướng, menu điện thoại và trang đăng nhập. `userGuide.test.js` kiểm tra mọi liên kết trỏ tới trang có thật. Không trang nào tràn ngang ở 1440 và 390 điểm ảnh.

## Hành trình học tập, báo cáo lớp và nén tệp (16/11/2026)

Hành trình học tập. Điểm kinh nghiệm, cấp độ, 9 huy hiệu, 3 nhiệm vụ hằng ngày và chuỗi ngày học được tính từ tiến độ và sự kiện học tập đã ghi, không lưu riêng nên không thể cộng tay. Điểm đến từ việc hoàn thành bài (40), điểm kiểm tra nhanh cao nhất của bài (tới 40), mở mô hình 3D (10, mỗi bài một lần), ngày có học (5) và ngày làm đủ ba nhiệm vụ (15); bấm lặp lại không được thêm điểm. Ngày tính theo giờ Việt Nam. Quy tắc nằm ở `backend/journey.py`; bản ngoại tuyến `frontend/src/utils/journey.js` được kiểm tra với cùng 7 ca mẫu trong `backend/data/journey_cases.json`. Bảng xếp hạng chỉ gồm học sinh cùng lớp đã được giáo viên xác nhận; học sinh không chọn được lớp khác.

Báo cáo lớp cho giáo viên. Kết quả từng học sinh, tỉ lệ hoàn thành theo bài, và 10 câu bị trả lời sai nhiều nhất (tính lần trả lời đầu của mỗi học sinh, từ 3 học sinh trở lên, kèm phương án hay chọn nhầm). Giáo viên chỉ xem được lớp được phân công. Tải về dạng CSV mở được bằng Excel; ô bắt đầu bằng = + - @ được thêm dấu nháy để không thành công thức.

Nén tệp. Máy chủ giao diện gửi tệp văn bản nén brotli hoặc gzip theo trình duyệt; tệp JavaScript chính giảm từ 449 KB xuống 128 KB.

Kiểm thử: 14 ca máy chủ mới (quy tắc, phân quyền, xếp hạng, báo cáo, CSV), 9 ca giao diện mới, 1 hành trình đầu – cuối mới (học sinh làm bài, điểm và nhiệm vụ cập nhật, giáo viên xem và tải báo cáo). Tổng: 318 ca máy chủ, 272 ca giao diện, 6 hành trình đầu – cuối.

## Thử thách hằng ngày, danh hiệu, bản đồ chương (16/11/2026)

Thử thách kiến thức: 5 câu mỗi ngày do máy chủ chọn và chấm, ưu tiên câu học sinh từng sai rồi đến bài yếu, bài đang học, bài cùng khối; mỗi câu ghi lí do được chọn. Một lần mỗi ngày (khóa duy nhất theo người dùng và ngày), tới 20 điểm kinh nghiệm. Kết quả là sự kiện `challenge_completed` chỉ máy chủ được ghi: điểm cuối nhận sự kiện từ trình duyệt từ chối loại này, gói ngoại tuyến bỏ qua nó. Bài hoàn thành chỉ được tính điểm khi đã có bài kiểm tra nhanh do máy chủ chấm, vì tự đánh dấu hoàn thành không đủ làm căn cứ cho bảng xếp hạng. Thêm 9 danh hiệu theo cấp, 2 huy hiệu, thông báo khi được điểm, lên cấp, đạt huy hiệu, và bản đồ chương theo mức nắm vững từng bài.

Kiểm thử: 10 ca máy chủ mới (chọn câu, ẩn đáp án, chấm một lần, từ chối sự kiện giả, quy tắc hoàn thành), 4 ca giao diện mới, hành trình đầu – cuối có làm và nộp thử thách. Tổng: 328 ca máy chủ, 276 ca giao diện, 6 hành trình đầu – cuối.

## Trò chơi trải nghiệm hướng nghiệp "Một ngày làm nghề" (16/11/2026)

Gắn vào 5 bài về ngành nghề (lớp 10 Bài 7; lớp 11 Bài 2, 16; lớp 12 Bài 2, 14), mỗi bài 3 nghề theo nhóm nghề của bài, mỗi nghề 3 tình huống ở nơi làm việc. Mỗi tình huống có đúng một lựa chọn tốt nhất, một chưa trọn vẹn, một chưa đúng, đều có giải thích, ưu tiên an toàn lao động, quy trình và đạo đức nghề. Cuối mỗi nghề có ngành học, trình độ đào tạo (không nêu tên trường, mức lương) và câu hỏi tự đánh giá mức yêu thích; hồ sơ nghề gợi ý theo hai trục làm tốt và yêu thích, chỉ lưu trên máy học sinh, ghi rõ không phải trắc nghiệm hướng nghiệp chuẩn hóa. Nội dung tình huống do nhóm soạn, cần giáo viên bộ môn rà soát.

Kiểm thử: 4 ca giao diện (gắn đúng bài, cấu trúc lựa chọn, vị trí đáp án, quy tắc gợi ý), 1 hành trình đầu – cuối chơi trọn một nghề. Tổng: 328 ca máy chủ, 280 ca giao diện, 7 hành trình đầu – cuối.

## Mô phỏng 3D trải nghiệm nghề (16/11/2026)

Năm quy trình làm việc trong xưởng 3D, mỗi bài hướng nghiệp một nghề: thay ổ bi băng tải có khóa nguồn (bảo trì), tiện trục theo bản vẽ (máy tiện, dùng lại mô hình Bài 8), thay dầu động cơ (ô tô), lắp ổ cắm trên mạch đang có điện (lắp đặt điện), lắp tụ hóa đúng cực (lắp ráp bo mạch). Học sinh bấm vào đồ vật theo đúng trình tự; bấm sớm bước sau hoặc làm điều nguy hiểm bị tính lỗi kèm lí do; xếp 1–3 sao theo số lỗi. Quy tắc nằm ở `simulations/careers/procedure.js`, kiểm thử riêng; mọi bước, mối nguy và đồ vật đều được kiểm tra là có thật trong cảnh, đi đúng thứ tự thì không lỗi. Có danh sách đồ vật thay cho bấm trong cảnh 3D. Đã chụp và chỉnh từng cảnh để nhãn không chồng nhau.

Kiểm thử: 14 ca giao diện, 1 hành trình đầu – cuối làm trọn một quy trình có bước sai. Tổng: 328 ca máy chủ, 294 ca giao diện, 8 hành trình đầu – cuối.

## Chưa thực hiện

- Đo tải và kiểm thử đồng thời trên PostgreSQL, nhiều tiến trình, mạng thực.
- Đánh giá Gemini trực tuyến, kiểm định ngân hàng câu hỏi, thẩm định độc lập.
- Đánh giá khả dụng và thực nghiệm sư phạm với giáo viên, học sinh.
- Hiệu năng 3D trên máy học sinh chưa đo.
- Chế độ VR chưa thử trên kính thật.
- Phòng quiz trực tuyến chưa thử với cả lớp thật trên mạng trường.

## Lý thuyết, luyện tập, kiểm tra nhanh và cách tính tiến độ (31/12/2026)

- Lý thuyết: thêm bài giảng chuyên sâu cho 51 bài lớp 11 và 12 (`grade11DeepLessons.js`, `grade12DeepLessons.js`), gồm công thức, bảng so sánh, ví dụ có lời giải, lỗi hay gặp. Biên soạn với sự hỗ trợ của AI theo đúng tên bài và thứ tự chương; **chưa đối chiếu từng trang với SGK lớp 11, 12**, cần giáo viên rà soát.
- Câu hỏi: từ 146 lên 482 câu trong kiểm tra nhanh, mỗi bài ít nhất 6 câu, câu nào cũng có giải thích. Hai câu đầu của mỗi bài giữ nguyên mã.
- Luyện: thẻ ghi nhớ, ghép cặp, tình huống lấy từ bảng, sơ đồ và câu hỏi của chính bài đó; `lessonActivity.test.js` kiểm tra 73 bài không bài nào giống bài nào.
- Kiểm tra nhanh: 5 câu, hiện đáp án và giải thích sau mỗi câu, xem lại câu sai, làm lại thì ưu tiên câu chưa gặp. Máy chủ tính câu bỏ trống là sai.
- Tiến độ: bài hoàn thành khi kiểm tra nhanh đạt từ 70% (4/5 câu); nút tự đánh dấu hoàn thành đã bỏ. Chỉ mở trang không được điểm ngày học. Luật mới áp dụng từ 31/12/2026, điểm trước đó giữ nguyên. Báo cáo lớp có thêm điểm kiểm tra lần đầu.
- Phòng lab lớp 11: nhận biết vật liệu, tiện trục bậc, chạy động cơ 4 kì, chọn số cho xe. Số liệu là giá trị dạy học làm tròn.
- Giới hạn khi dùng cho nghiên cứu: học sinh làm bài không có người giám sát; nên dùng điểm lần đầu, không dùng điểm cao nhất, và không coi điểm kinh nghiệm là thước đo năng lực.

## Thêm THCS (lớp 6–9)

- Nội dung: 15 chương, 62 bài, 372 câu hỏi theo tên bài của sách Kết nối tri thức; lớp 9 gồm Định hướng nghề nghiệp và mô đun Lắp đặt mạng điện trong nhà. Lời giảng do nhóm tự viết; **chưa có giáo viên THCS thẩm định**.
- Phòng lab: 8 lab mới (`frontend/src/simulations/thcsLabs.js`), 4 lab dùng lại của THPT qua `?bai=`. Kiểm thử chứng minh nhiệm vụ nào cũng giải được.
- Trợ lý AI: `backend/grades.py` thêm hướng dẫn riêng khi bài thuộc lớp 6–9. Chưa đo chất lượng câu trả lời của mô hình thật với các bài này.
- Máy chủ đang chạy: `add_new_grades` thêm khối còn thiếu một lần, không sửa chương, bài giáo viên đã đổi hoặc đã xóa.
- Tiến độ: học sinh có lớp chỉ tính bài của khối mình; không rõ khối thì tính lớp 10–12 như trước.
- Kiểm thử: 508 vitest, 473 pytest, 42 Playwright đạt.

## 15 lab THCS bám sách Kết nối tri thức

- Dữ liệu và quy tắc: `frontend/src/simulations/thcsBookLabs.js`; mỗi nhiệm vụ ghi mục hoặc hình của SGK ở trường `source`. Giao diện: `frontend/src/pages/BookLab.jsx`.
- Lớp 6: Bài 2, 5, 8, 12–13. Lớp 7: Bài 5, 8, 15, 16. Lớp 8: Bài 3–4, 8 và 10, 12–13, 14. Lớp 9: mô đun Bài 1 và 4, 5, 6.
- Nội dung đối chiếu qua giáo án và trang giải bài tập, chưa so trực tiếp với bản in SGK; **chưa có giáo viên thẩm định**.
- Dự toán lớp học (Hình 5.3): hai đèn chung một đường dây, hai quạt chung một đường, nên dây 2 × 1,5 mm² là 15 + 20 = 35 m. Một số lời giải trên mạng cộng riêng từng đồ dùng và ra 94 m. Giá aptomat và giá đồ nuôi cá là ví dụ.
- Kiểm thử: `thcsBookLabs.test.js` (trình tự, bẫy, mạch điện, số đo) và `e2e/book-labs.spec.js` (chơi từng lab tới điểm).
- Hình 3D: `frontend/src/simulations/book3d/` (vật liệu và mô hình vẽ bằng mã, không tải tệp ngoài), khung hiển thị `frontend/src/components/lab/Scene3D.jsx`. Chỉ vẽ lại khi có chuyển động; máy không có WebGL 2 dùng hình phẳng trong `BookScenes.jsx`. Bản vẽ kĩ thuật, du xích và sơ đồ mạch giữ nét vẽ vì học sinh phải đọc kí hiệu.

## Nền tảng THCS riêng và lối vào cho giám khảo (02/01/2027)

- THCS: trang chủ `/thcs`, đề định kì `/de-thcs` (giữa kì, cuối kì, có ma trận và đáp án), chuyển cấp bằng nút THCS | THPT. Lớp 9 đủ ba mô đun; mỗi trường học một mô đun nên tiến độ chỉ tính mô đun đang học. Tổng 149 bài, 938 câu kiểm tra nhanh.
- Tên bài hai mô đun Trồng cây ăn quả và Chế biến thực phẩm đối chiếu qua trang giáo án, lời giải; **chưa so với bản in SGK, chưa có giáo viên THCS thẩm định**. Phạm vi bài của từng kì là gợi ý, giáo viên tích lại được. Bốn đề của một kì giữa học kì trùng nhau khá nhiều câu.
- Lab dùng chung nhiều bài mở kèm `?bai=`, nên "Về bài học" quay lại đúng bài đã mở lab và kết quả ghi cho bài đó. Trước đây vào lab đèn cầu thang từ Bài 11 bị trả về Bài 10.
- Tài khoản giám khảo: `backend/judge_accounts.py`, chỉ tồn tại khi máy chủ có biến `ENGINE_LAB_JUDGE_PASSWORD` (ít nhất 12 kí tự). Hai tài khoản `judge-student`, `judge-teacher` dùng chung, không hết hạn, 100 lượt AI mỗi ngày cho mỗi tính năng; không đổi được mật khẩu, không xóa, không tải tệp lên. Bỏ biến rồi khởi động lại là tài khoản bị khóa.
- Trang `/judges` (tiếng Anh, lộ trình 5 phút, video) và `/ghi-cong`. Video: `frontend/public/video/`, giọng đọc do máy tạo.
- Gia sư AI: thêm quy tắc không nói "Chưa đúng" khi học sinh chỉ đòi đáp án. Quy tắc này và câu trả lời tiếng Anh cho giám khảo **chưa thử với mô hình thật** trước khi đưa lên máy chủ.
- Kiểm thử: 544 vitest, 482 pytest, 61 Playwright đạt (2 bỏ qua vì tính năng đang ẩn).
- Cùng ngày, chủ trang yêu cầu bỏ mục THCS: ẩn bằng `SHOW_THCS` trong `frontend/src/data/features.js` (bài, lab, đề và kết quả vẫn giữ). Trang còn 73 bài, 482 câu của lớp 10–12. Bật lại: dựng giao diện với `VITE_SHOW_THCS=true`, rồi sửa lại các con số và lời giới thiệu.
