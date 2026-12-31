import { Link } from 'react-router-dom'

const Section = ({ title, children }) => (
  <section className="mt-8">
    <h2 className="text-xl font-bold text-slate-950">{title}</h2>
    <div className="mt-2 space-y-2 text-base leading-7 text-slate-700">{children}</div>
  </section>
)

export default function Terms() {
  return (
    <main className="page-container max-w-3xl">
      <p className="text-xs font-bold uppercase tracking-wider text-blue-800">Điều khoản sử dụng</p>
      <h1 className="mt-1 text-3xl font-bold text-slate-950">Quy định khi dùng EngineLab AI</h1>

      <Section title="1. Mục đích">
        <p>EngineLab AI là nền tảng hỗ trợ học và dạy môn Công nghệ THCS và THPT. Nội dung dùng cho học tập, không thay thế sách giáo khoa và hướng dẫn của giáo viên.</p>
      </Section>

      <Section title="2. Tài khoản">
        <ul className="list-disc space-y-1 pl-6">
          <li>Dùng họ tên thật và giữ mật khẩu cho riêng mình; không cho người khác mượn tài khoản.</li>
          <li>Học sinh dưới 16 tuổi cần cha mẹ hoặc người giám hộ đồng ý trước khi đăng kí.</li>
          <li>Giáo viên được xác minh bằng Mã trường hoặc Gmail do nhà trường cấp.</li>
        </ul>
      </Section>

      <Section title="3. Trợ lý AI">
        <p>Câu trả lời của AI có thể sai. Hãy đối chiếu với sách giáo khoa và hỏi thầy cô. Với giáo viên, nội dung AI tạo chỉ là bản nháp: thầy cô quyết định và chịu trách nhiệm về nội dung giao cho học sinh. Mỗi tài khoản có số lượt hỏi AI giới hạn mỗi ngày, và giáo viên có thể tạm khoá trợ lý khi lớp đang kiểm tra.</p>
      </Section>

      <Section title="4. Hành vi không được phép">
        <ul className="list-disc space-y-1 pl-6">
          <li>Đăng hoặc gửi nội dung xúc phạm, bạo lực, vi phạm pháp luật hay thông tin riêng tư của người khác.</li>
          <li>Tải lên tệp chứa mã độc, hoặc tài liệu mình không có quyền chia sẻ.</li>
          <li>Tìm cách truy cập dữ liệu của người khác hoặc làm gián đoạn hệ thống.</li>
        </ul>
        <p>Tài khoản vi phạm có thể bị khoá.</p>
      </Section>

      <Section title="5. Dữ liệu cá nhân">
        <p>Cách chúng tôi thu thập và bảo vệ dữ liệu được trình bày trong <Link to="/chinh-sach-bao-mat" className="font-semibold text-blue-800 underline">Chính sách bảo mật</Link>.</p>
      </Section>
    </main>
  )
}
