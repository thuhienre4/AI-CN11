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
| Giữ năng lực tự học (gia sư gợi mở) | Học sinh chọn mức hỗ trợ: Gợi ý, Gợi ý thêm, Xem lời giải. Máy chủ chỉ cho xem lời giải đầy đủ sau ít nhất 2 lượt hỏi trong cùng cuộc trò chuyện; trước đó AI chỉ gợi ý và hỏi lại. Giáo viên luôn nhận câu trả lời đầy đủ. | `ai_guard.help_level_for`, `HELP_INSTRUCTIONS`, `ChatBot.jsx` |
| Giới hạn lượt dùng | Mỗi tài khoản 30 lượt hỏi gia sư và 20 bản nháp giáo viên mỗi ngày (theo giờ Việt Nam, đổi được qua `ENGINE_LAB_AI_DAILY_CHAT_LIMIT`, `ENGINE_LAB_AI_DAILY_DRAFT_LIMIT`). Vượt hạn mức trả về 429 kèm lời giải thích. | `ai_guard.ensure_ai_allowed` |
| AI không hỗ trợ khi đang kiểm tra | Giáo viên bật "Chế độ kiểm tra" cho lớp mình phụ trách (5–240 phút). Trong thời gian đó học sinh của lớp nhận 423 từ gia sư và Không gian AI; hết giờ AI tự mở lại. | `routes/ai_safety.py`, `AISafety.jsx` |
| Không để quy tắc chặn người cần giúp | Tin nhắn có dấu hiệu khủng hoảng luôn được trả lời bằng hướng dẫn an toàn, kể cả khi hết lượt hay đang kiểm tra. | `routes/chat.py` |
| Con người rà soát câu trả lời bị báo | Trang "An toàn AI" liệt kê câu trả lời học sinh báo sai/không phù hợp (chỉ của học sinh thuộc lớp mình). Giáo viên kết luận "AI sai" (bắt buộc ghi kiến thức đúng) hoặc "AI đúng"; lưu người và thời điểm rà soát. | `GET/POST /api/ai-safety/flagged` |
| Nhật ký sử dụng không chứa nội dung | Bảng `ai_usage` chỉ ghi tài khoản, tính năng, kết quả (đã trả lời, dự phòng, an toàn, hết lượt, chặn khi kiểm tra) và thời điểm. Giáo viên xem số liệu trong ngày; dữ liệu bị xoá cùng tài khoản. | `ai_usage`, `GET /api/ai-safety/usage` |
| Trung thực, không bịa | AI phải phân biệt nội dung trong bài học với ví dụ bổ sung, nói rõ khi không chắc, và không bịa nguồn. | `SYSTEM_INSTRUCTION`, `SAFETY_RULES` |

## Kiểm thử

`backend/tests/test_responsible_ai.py` kiểm tra các điểm sau:

- Che dữ liệu cá nhân nhưng giữ nguyên số liệu kỹ thuật.
- Dữ liệu cá nhân không đến được nhà cung cấp AI và không được lưu vào cơ sở dữ liệu.
- Tin nhắn khủng hoảng không được gửi cho AI.
- Chỉ chủ tài khoản mới gửi được phản hồi và xoá được lịch sử của mình.
- Bản nháp của giáo viên có nhãn trách nhiệm.

`backend/tests/test_ai_safety.py` kiểm tra mức gợi ý, hạn mức theo ngày, chế độ kiểm tra theo lớp, ngoại lệ cho tin nhắn khủng hoảng và quy trình rà soát của giáo viên.

## Giới hạn hiện tại

- Bộ phát hiện khủng hoảng dựa trên từ khoá, nên có thể bỏ sót. Nó là lớp bổ sung, không thay được sự quan tâm của giáo viên.
- Bộ che dữ liệu chưa nhận diện được họ tên và địa chỉ viết tự do.
- Mức hỗ trợ dựa vào số lượt hỏi trong cuộc trò chuyện, không biết học sinh đã thực sự cố gắng hay chưa; giáo viên vẫn cần nhắc học sinh tự làm.
- Hạn mức đếm theo từng tài khoản, chưa giới hạn theo địa chỉ mạng.
