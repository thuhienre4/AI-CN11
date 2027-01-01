import { Link } from 'react-router-dom'
import { CONTACT_EMAIL } from '../components/SiteFooter'

const Section = ({ id, title, children }) => (
  <section id={id} className="mt-8 scroll-mt-24">
    <h2 className="text-xl font-bold text-slate-950">{title}</h2>
    <div className="mt-2 space-y-2 text-base leading-7 text-slate-700">{children}</div>
  </section>
)

export default function Privacy() {
  return (
    <main className="page-container max-w-3xl">
      <p className="text-xs font-bold uppercase tracking-wider text-blue-800">Chính sách bảo mật</p>
      <h1 className="mt-1 text-3xl font-bold text-slate-950">EngineLab AI giữ dữ liệu của bạn như thế nào</h1>
      <p className="mt-3 text-base leading-7 text-slate-600">
        Phần lớn người dùng EngineLab AI là học sinh THCS và THPT, nhiều em chưa đủ 18 tuổi. Vì vậy chúng tôi chỉ thu thập những gì cần để học và dạy, không bán hay chia sẻ dữ liệu cho quảng cáo.
      </p>

      <Section title="1. Dữ liệu chúng tôi lưu">
        <ul className="list-disc space-y-1 pl-6">
          <li><strong>Tài khoản:</strong> họ tên, tên đăng nhập, email, lớp và trường. Mật khẩu chỉ lưu ở dạng mã hoá một chiều, không ai đọc được.</li>
          <li><strong>Học tập:</strong> tiến độ bài học, kết quả quiz và bài kiểm tra, bài nộp và tệp đính kèm, lịch sử trò chuyện với trợ lý AI.</li>
          <li><strong>An toàn tài khoản:</strong> thời điểm đăng nhập, địa chỉ IP và loại thiết bị, giữ trong 90 ngày để phát hiện đăng nhập lạ.</li>
          <li><strong>Trên trình duyệt của bạn:</strong> phiên đăng nhập và một số tuỳ chọn hiển thị. Chúng tôi không dùng cookie quảng cáo hay theo dõi.</li>
        </ul>
      </Section>

      <Section title="2. Ai xem được">
        <p>Học sinh xem dữ liệu của chính mình. Giáo viên đã được nhà trường xác minh chỉ xem học sinh trong các lớp mình phụ trách, ở đúng trường của mình. Quản trị viên hệ thống xem được để hỗ trợ và xử lí sự cố.</p>
      </Section>

      <Section title="3. Trợ lý AI">
        <p>Câu hỏi gửi trợ lý AI được chuyển tới Google (mô hình Gemini) để tạo câu trả lời. Trước khi gửi, hệ thống tự che email, số điện thoại và số định danh. Trợ lý chỉ nhận bài đang học, lớp và kết quả quiz để điều chỉnh độ khó, không nhận họ tên hay email. Đừng nhập thông tin riêng tư vào khung trò chuyện.</p>
      </Section>

      <Section title="4. Học sinh dưới 16 tuổi">
        <p>Học sinh dưới 16 tuổi cần cha mẹ hoặc người giám hộ đồng ý trước khi tạo tài khoản. Khi dùng trong lớp học, giáo viên và nhà trường hướng dẫn việc này. Cha mẹ có thể yêu cầu xem, tải về hoặc xoá dữ liệu của con.</p>
      </Section>

      <Section title="5. Quyền của bạn">
        <ul className="list-disc space-y-1 pl-6">
          <li>Tải toàn bộ dữ liệu của mình về máy, trong mục <strong>Tài khoản và dữ liệu</strong>.</li>
          <li>Xoá lịch sử trò chuyện với AI bất cứ lúc nào.</li>
          <li>Học sinh tự xoá tài khoản cùng toàn bộ dữ liệu học tập; tài khoản giáo viên do quản trị viên đóng vì gắn với dữ liệu của lớp.</li>
          <li>Đăng xuất khỏi mọi thiết bị khi mất điện thoại hoặc dùng máy chung.</li>
        </ul>
      </Section>

      <Section title="6. Tài khoản dùng thử">
        <p>Tài khoản dùng thử được tạo riêng cho từng người, không cần họ tên hay email thật, và tự xoá cùng dữ liệu học tập sau khoảng 6 giờ.</p>
      </Section>

      <Section id="lien-he" title="7. Liên hệ">
        {CONTACT_EMAIL
          ? <p>Mọi câu hỏi hoặc yêu cầu về dữ liệu, gửi email tới <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-blue-800 underline">{CONTACT_EMAIL}</a>.</p>
          : <p>Mọi câu hỏi hoặc yêu cầu về dữ liệu, hãy liên hệ giáo viên phụ trách hoặc quản trị viên EngineLab AI của trường bạn.</p>}
        <p>Xem thêm <Link to="/dieu-khoan" className="font-semibold text-blue-800 underline">Điều khoản sử dụng</Link>.</p>
      </Section>
    </main>
  )
}
