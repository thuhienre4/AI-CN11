# Sử dụng AI có trách nhiệm trong EngineLab

Tài liệu này đối chiếu các nguyên tắc chính với phần mã đã triển khai. Nguồn tham chiếu (ở mức nguyên tắc, không trích điều khoản cụ thể):

- Dự thảo Luật Trí tuệ nhân tạo của Việt Nam: lấy con người làm trung tâm, minh bạch, quản lý theo rủi ro, con người giám sát và chịu trách nhiệm.
- Luật Bảo vệ dữ liệu cá nhân và Nghị định 13/2023/NĐ-CP: tối thiểu hoá dữ liệu, quyền xoá dữ liệu, bảo vệ dữ liệu của trẻ em.
- Hướng dẫn của UNESCO về AI tạo sinh trong giáo dục (2023): giữ vai trò của giáo viên và năng lực tự học của học sinh, phù hợp lứa tuổi.

> Khi luật chính thức và văn bản hướng dẫn được ban hành, cần rà soát lại bảng dưới đây theo điều khoản cụ thể.

## Mức rủi ro của hệ thống

EngineLab dùng AI để **gợi ý học tập và soạn bản nháp**. AI **không** chấm điểm, xếp loại hay ra quyết định về học sinh: điểm quiz do thuật toán đối chiếu đáp án tính, còn đánh giá cuối cùng do giáo viên thực hiện. Vì vậy hệ thống thuộc nhóm rủi ro thấp đến trung bình. Do người dùng là học sinh vị thành niên, dự án vẫn áp dụng thêm các biện pháp bảo vệ.

## Đối chiếu nguyên tắc với triển khai

| Nguyên tắc | Triển khai | Vị trí |
|---|---|---|
| Minh bạch: người dùng biết mình đang tương tác với AI | Thông báo cố định trên trang chat và trang Không gian AI. Mỗi câu trả lời ghi rõ nguồn: do AI tạo, gợi ý soạn sẵn, hay hướng dẫn an toàn. | `ChatBot.jsx`, `AIWorkspace.jsx` |
| Gắn nhãn nội dung do AI tạo | API trả về `ai_generated`, `disclosure.notice` và `policy_version`. Tệp tải xuống có dòng đầu "NỘI DUNG DO AI TẠO RA" kèm ngày tạo. | `responsible_ai.disclosure_payload`, `AIWorkspace.jsx` |
| Con người giám sát | Giáo viên phải đánh dấu "Tôi đã kiểm tra…" thì mới tải được bản nháp đề, giáo án hay tiêu chí. AI được dặn không đánh giá năng lực học sinh. | `AIWorkspace.jsx`, `SAFETY_RULES` |
| Trách nhiệm giải trình, phản hồi | Học sinh có thể đánh dấu câu trả lời là "Hữu ích", "Báo sai kiến thức" hoặc "Không phù hợp". Phản hồi được lưu vào cột `chat_history.feedback` để giáo viên rà soát. | `POST /api/chat/message/{id}/feedback` |
| Tối thiểu hoá dữ liệu | Email, số điện thoại, CCCD/CMND bị che thành `[đã ẩn]` trước khi gửi cho nhà cung cấp AI và trước khi lưu vào cơ sở dữ liệu hay nhật ký học tập. AI chỉ nhận vai trò, lớp, bài học và tiến độ, không nhận họ tên hay email. | `redact_personal_data`, `routes/chat.py`, `routes/ai_workspace.py` |
| Quyền xoá dữ liệu | Học sinh tự xoá toàn bộ lịch sử trò chuyện với AI. | `DELETE /api/chat/history/{user_id}` |
| An toàn, bảo vệ trẻ em | Khi câu hỏi có dấu hiệu tự làm hại hoặc bị bắt nạt, hệ thống **không gọi AI** mà trả lời bằng hướng dẫn soạn sẵn: tìm người lớn tin cậy, gọi Tổng đài 111, 113 hoặc 115. Bộ lọc an toàn của Gemini vẫn bật. AI luôn nhắc biện pháp an toàn khi nói về điện, nhiên liệu và máy móc. | `needs_human_support`, `CRISIS_REPLY` |
| Chống thao túng (prompt injection) | Bộ quy tắc `SAFETY_RULES` được nối vào **mọi** system instruction tại `generate_ai_tutor_reply`, nên không route nào bỏ qua được. Nội dung người dùng được coi là dữ liệu, không phải chỉ dẫn. | `ai_tutor.py` |
| Trung thực, không bịa | AI phải phân biệt nội dung trong bài học với ví dụ bổ sung, nói rõ khi không chắc, và không bịa nguồn. | `SYSTEM_INSTRUCTION`, `SAFETY_RULES` |

## Kiểm thử

`backend/tests/test_responsible_ai.py` kiểm tra các điểm sau:

- Che dữ liệu cá nhân nhưng giữ nguyên số liệu kỹ thuật.
- Dữ liệu cá nhân không đến được nhà cung cấp AI và không được lưu vào cơ sở dữ liệu.
- Tin nhắn khủng hoảng không được gửi cho AI.
- Chỉ chủ tài khoản mới gửi được phản hồi và xoá được lịch sử của mình.
- Bản nháp của giáo viên có nhãn trách nhiệm.

## Giới hạn hiện tại

- Bộ phát hiện khủng hoảng dựa trên từ khoá, nên có thể bỏ sót. Nó là lớp bổ sung, không thay được sự quan tâm của giáo viên.
- Bộ che dữ liệu chưa nhận diện được họ tên và địa chỉ viết tự do.
- Chưa có trang để giáo viên xem các câu trả lời bị báo lỗi. Dữ liệu đã có trong `chat_history.feedback`.
