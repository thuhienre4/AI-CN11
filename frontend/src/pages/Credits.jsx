import { Link } from 'react-router-dom'
import { CONTACT_EMAIL } from '../components/SiteFooter'

const LIBRARIES = [
  ['three.js', 'vẽ hình 3D', 'MIT'], ['React, React Router, Zustand, axios', 'giao diện', 'MIT'], ['Tailwind CSS', 'kiểu trình bày', 'MIT'],
  ['Lucide', 'biểu tượng', 'ISC'], ['Be Vietnam Pro, JetBrains Mono', 'phông chữ', 'SIL OFL 1.1'],
]

const Section = ({ title, children }) => (
  <section className="mt-8">
    <h2 className="text-xl font-bold text-slate-950">{title}</h2>
    <div className="mt-2 space-y-2 text-base leading-7 text-slate-700">{children}</div>
  </section>
)

/** Who and what the site owes: the AI model, drawings, pictures, libraries and the textbook it follows. */
export default function Credits() {
  return (
    <main className="page-container max-w-3xl">
      <h1 className="text-3xl font-bold text-slate-950">Ghi công và bản quyền</h1>
      <p className="mt-3 leading-7 text-slate-700">Bản tiếng Anh ở <a href="#english" className="font-semibold text-blue-800 underline">cuối trang</a>.</p>

      <Section title="Trợ lý AI">
        <p>Gia sư AI và trợ lý soạn bài dùng mô hình <strong>Google Gemini</strong> qua Gemini API. EngineLab không tự huấn luyện mô hình; nhóm viết quy tắc gợi ý, lọc nội dung và giới hạn lượt hỏi. AI có thể sai.</p>
      </Section>
      <Section title="Mô hình 3D và hình ảnh">
        <p>Mô hình 3D, phòng lab và sơ đồ trong bài được nhóm vẽ bằng mã với thư viện three.js và SVG, không lấy tệp mô hình có sẵn từ nơi khác. Ảnh giới thiệu là ảnh chụp màn hình của chính EngineLab; giọng đọc trong video tiếng Anh do máy tạo.</p>
      </Section>
      <Section title="Nội dung bài học">
        <p>Tên bài và thứ tự bài theo bộ sách giáo khoa Công nghệ “Kết nối tri thức với cuộc sống” (Nhà xuất bản Giáo dục Việt Nam). Lời giảng, câu hỏi và tình huống do nhóm biên soạn với sự hỗ trợ của AI. Trang không đăng bản chụp hay bản quét sách. Một số lab làm theo ví dụ hoặc vẽ lại hình trong sách và ghi rõ nguồn ngay dưới hình.</p>
        <p>EngineLab không phải sản phẩm của nhà xuất bản và không thay thế sách giáo khoa.</p>
      </Section>
      <Section title="Phần mềm và phông chữ">
        <ul className="list-disc space-y-1 pl-6">{LIBRARIES.map(([name, use, licence]) => <li key={name}><strong>{name}</strong>: {use}, giấy phép {licence}</li>)}</ul>
      </Section>
      <Section title="Báo về bản quyền">
        <p>Nếu thấy nội dung của bạn được dùng chưa đúng, hãy viết cho <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-blue-800 underline">{CONTACT_EMAIL}</a>.</p>
      </Section>

      <section id="english" lang="en" className="mt-10 scroll-mt-24 rounded-xl border border-slate-200 bg-white p-5 leading-7 text-slate-700">
        <h2 className="text-xl font-bold text-slate-950">Credits in English</h2>
        <ul className="mt-2 list-disc space-y-1 pl-6">
          <li><strong>AI:</strong> the tutor and the teaching assistant use Google Gemini through the Gemini API. We did not train a model; we wrote the hint rules, filters and daily limits around it.</li>
          <li><strong>3D and pictures:</strong> models, labs and diagrams are drawn in code with three.js and SVG. No model files were taken from elsewhere. Pictures of the site are our own screenshots; the voice in the English video is computer generated.</li>
          <li><strong>Lessons:</strong> titles and order follow the Vietnamese textbook series “Kết nối tri thức với cuộc sống” (Vietnam Education Publishing House). Explanations and questions were written by us with AI help. No scanned pages. Some labs follow an example or redraw a figure from the book and say so under the picture.</li>
          <li><strong>Software and fonts:</strong> {LIBRARIES.map(([name, , licence]) => `${name} (${licence})`).join('; ')}.</li>
        </ul>
        <p className="mt-3">EngineLab is not a product of the publisher. <Link to="/judges" className="font-semibold text-blue-800 underline">Back to the five-minute tour</Link></p>
      </section>
    </main>
  )
}
