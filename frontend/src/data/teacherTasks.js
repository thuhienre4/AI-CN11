// The drafting tasks of a teacher in the AI workspace. Each covers the lessons the teacher ticks, except
// `scope: 'grade'` (always the whole grade) and `scope: 'optional'` (the whole grade unless lessons are ticked).
// Ids match TASKS in backend/routes/ai_workspace.py; `basis` says which official form the draft follows.
import { BookOpenCheck, CalendarRange, ClipboardList, FileText, HandHelping, ListChecks, MessageSquareQuote, Rocket, UsersRound } from 'lucide-react'

export const TEACHER_TASKS = [
  {
    id: 'lesson_plan', label: 'Soạn bài', icon: BookOpenCheck,
    basis: 'Phụ lục IV – CV 5512: 4 hoạt động, mỗi hoạt động có mục tiêu, nội dung, sản phẩm, tổ chức thực hiện; tích hợp năng lực số theo Thông tư 02/2025 và CV 3456.',
    templates: [
      ['1 tiết', 'Soạn kế hoạch bài dạy 1 tiết (45 phút) cho các bài đã chọn, tích hợp năng lực số, có phiếu học tập và đáp án.'],
      ['2 tiết', 'Soạn kế hoạch bài dạy 2 tiết cho các bài đã chọn, dạy học theo nhóm, tích hợp năng lực số, có rubric đánh giá sản phẩm.'],
      ['Bài thực hành', 'Soạn kế hoạch bài dạy thực hành 2 tiết cho các bài đã chọn, nêu rõ dụng cụ, quy trình, lưu ý an toàn và bảng kiểm đánh giá.'],
    ],
  },
  {
    id: 'worksheet', label: 'Phiếu học tập', icon: FileText,
    basis: 'Bốn phần: khởi động, khám phá, luyện tập ba mức, vận dụng; đáp án để trang riêng.',
    templates: [
      ['Phân hóa 3 mức', 'Soạn phiếu học tập cho các bài đã chọn, phần luyện tập chia ba mức Cơ bản, Khá, Nâng cao, có đáp án riêng cho giáo viên.'],
      ['Làm theo nhóm', 'Soạn phiếu học tập cho nhóm 4 học sinh, mỗi em một vai trò, hoàn thành trong 20 phút, có đáp án.'],
      ['Bài thực hành', 'Soạn phiếu hướng dẫn thực hành cho các bài đã chọn: dụng cụ, các bước, ô ghi kết quả đo, lưu ý an toàn, câu hỏi sau thực hành.'],
    ],
  },
  {
    id: 'stem', label: 'Bài học STEM', icon: Rocket,
    basis: 'CV 3089: 5 hoạt động từ xác định vấn đề đến chia sẻ, điều chỉnh; có tiêu chí và phiếu đánh giá sản phẩm.',
    templates: [
      ['2 tiết', 'Soạn bài học STEM 2 tiết trên lớp và 1 tuần làm ở nhà gắn với các bài đã chọn, vật liệu rẻ, dễ kiếm.'],
      ['Dự án 3 tuần', 'Soạn dự án STEM 3 tuần theo nhóm 5 học sinh gắn với các bài đã chọn, có mốc nộp từng tuần và phiếu đánh giá sản phẩm.'],
    ],
  },
  {
    id: 'assessment', label: 'Tạo đề', icon: ClipboardList,
    basis: 'CV 7991: trắc nghiệm 7 điểm (nhiều lựa chọn 3, Đúng – Sai 4), tự luận 3; Biết 40% – Hiểu 30% – Vận dụng 30%.',
    templates: [
      ['Giữa kì', 'Soạn đề kiểm tra giữa học kì, 45 phút, theo Công văn 7991, không dùng trả lời ngắn. Phạm vi: các bài đã chọn. Đưa đủ ma trận, bản đặc tả, đề, đáp án và hướng dẫn chấm.'],
      ['15 phút', 'Soạn đề kiểm tra 15 phút cho các bài đã chọn: 8 câu nhiều lựa chọn và 1 câu Đúng – Sai, có đáp án.'],
      ['Ôn thi tốt nghiệp', 'Soạn đề ôn thi tốt nghiệp THPT môn Công nghệ theo định dạng từ 2025 (24 câu nhiều lựa chọn, 4 câu Đúng – Sai), ưu tiên các bài đã chọn.'],
    ],
  },
  {
    id: 'rubric', label: 'Tiêu chí chấm', icon: ListChecks,
    basis: 'Bảng tiêu chí, các mức đạt, điểm và nhận xét mẫu.',
    templates: [
      ['Bản vẽ', 'Lập bảng tiêu chí chấm bản vẽ kĩ thuật của học sinh cho các bài đã chọn, thang 10, bốn mức đạt.'],
      ['Sản phẩm nhóm', 'Lập bảng tiêu chí chấm sản phẩm và bài thuyết trình của nhóm cho các bài đã chọn, thang 10, có phần học sinh tự đánh giá.'],
      ['Thực hành', 'Lập bảng kiểm chấm bài thực hành cho các bài đã chọn: chuẩn bị, thao tác, an toàn, kết quả, vệ sinh; thang 10.'],
    ],
  },
  {
    id: 'year_plan', label: 'Kế hoạch năm', icon: CalendarRange, scope: 'grade',
    basis: 'CV 5512, Phụ lục III (giáo viên) hoặc Phụ lục I (tổ). Mặc định 70 tiết, 35 tuần; số liệu của trường để trống.',
    templates: [
      ['Phụ lục III', 'Soạn Phụ lục III – kế hoạch giáo dục của giáo viên cho khối đã chọn, 70 tiết, 2 tiết mỗi tuần.'],
      ['Phụ lục I', 'Soạn Phụ lục I – kế hoạch dạy học của tổ chuyên môn cho khối đã chọn, 70 tiết, có bảng kiểm tra định kì.'],
    ],
  },
  {
    id: 'meeting', label: 'Họp tổ', icon: UsersRound,
    basis: 'Kế hoạch nghiên cứu bài học, biên bản họp tổ hoặc báo cáo chuyên đề. Ý kiến và số liệu chưa có thì để trống.',
    templates: [
      ['Nghiên cứu bài học', 'Soạn kế hoạch sinh hoạt chuyên môn theo nghiên cứu bài học cho các bài đã chọn, kèm phiếu quan sát học sinh.'],
      ['Biên bản họp', 'Soạn biên bản họp tổ. Nội dung chính: [ghi các việc đã bàn và kết luận].'],
      ['Báo cáo chuyên đề', 'Soạn báo cáo chuyên đề của tổ: [tên chuyên đề], lấy các bài đã chọn làm ví dụ.'],
    ],
  },
  {
    id: 'comments', label: 'Nhận xét', icon: MessageSquareQuote, scope: 'optional',
    basis: 'Bộ câu mẫu theo bốn mức để thầy cô chọn; không nhập tên học sinh.',
    templates: [
      ['Cuối học kì', 'Soạn bộ nhận xét cuối học kì cho khối đã chọn, bốn mức, mỗi mức 6 câu, dùng ghi học bạ.'],
      ['Bài thực hành', 'Soạn bộ nhận xét khi trả bài thực hành và bản vẽ cho khối đã chọn, bốn mức, mỗi mức 6 câu.'],
    ],
  },
  {
    id: 'support', label: 'Phụ đạo, bồi dưỡng', icon: HandHelping, scope: 'optional',
    basis: 'Mặc định 8 buổi, mỗi buổi 90 phút; có bài kiểm tra đầu vào và đầu ra.',
    templates: [
      ['Phụ đạo', 'Soạn kế hoạch phụ đạo 8 buổi cho học sinh khối đã chọn còn hổng kiến thức. Phần hay sai: [ghi bài hoặc kĩ năng].'],
      ['Học sinh giỏi', 'Soạn kế hoạch bồi dưỡng học sinh giỏi 10 buổi cho khối đã chọn, có bài toán tình huống và dự án.'],
      ['Ôn thi tốt nghiệp', 'Soạn kế hoạch ôn thi tốt nghiệp THPT môn Công nghệ 12 buổi cho khối đã chọn, mỗi buổi có câu Đúng – Sai.'],
    ],
  },
]
