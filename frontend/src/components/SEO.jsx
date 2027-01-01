import { useEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuthStore } from '../store'

const SITE_NAME = 'EngineLab Công nghệ'
const DEFAULT_DESCRIPTION =
  'Công cụ học tập môn Công nghệ THCS, THPT với bài học tương tác, quiz, mô phỏng 3D, học liệu và quản lý lớp học cho học sinh, giáo viên.'
const DEFAULT_TITLE = `${SITE_NAME} - Công cụ học tập Công nghệ THCS, THPT`

const publicPageSeo = {
  // Search engines are never signed in, so they always get this entry and not the dashboard's
  '/': { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, robots: 'index,follow' },
  '/thcs': {
    title: 'EngineLab THCS - Học Công nghệ 6, 7, 8, 9 theo SGK',
    description: 'Bài học, phòng lab, đề giữa kì và cuối kì môn Công nghệ lớp 6, 7, 8, 9 theo bài của bộ sách Kết nối tri thức. Lớp 9 có đủ ba mô đun.',
    robots: 'index,follow',
  },
  '/guide': {
    title: 'Hướng dẫn sử dụng EngineLab Công nghệ',
    description:
      'Hướng dẫn học sinh và giáo viên dùng EngineLab: học bài, phòng lab, mô hình 3D, luyện đề, tạo lớp, giao nhiệm vụ và soạn bài cùng trợ lý AI.',
    robots: 'index,follow',
  },
  '/chinh-sach-bao-mat': {
    title: 'Chính sách bảo mật - EngineLab Công nghệ',
    description: 'EngineLab thu thập dữ liệu nào, dùng vào việc gì, và cách xem, tải hoặc xóa dữ liệu của bạn.',
    robots: 'index,follow',
  },
  '/dieu-khoan': {
    title: 'Điều khoản sử dụng - EngineLab Công nghệ',
    description: 'Điều khoản sử dụng EngineLab Công nghệ dành cho học sinh, giáo viên và nhà trường.',
    robots: 'index,follow',
  },
  '/ghi-cong': {
    title: 'Ghi công và bản quyền - EngineLab Công nghệ',
    description: 'EngineLab dùng mô hình AI nào, mô hình 3D, hình ảnh, phông chữ và nội dung bài học từ đâu.',
    robots: 'index,follow',
  },
  '/judges': {
    title: 'EngineLab AI - a five-minute tour in English',
    description: 'English guide to EngineLab AI, a Vietnamese platform for the school subject Technology: labs, an AI tutor, a four-stroke engine and the teacher view.',
    robots: 'index,follow',
    lang: 'en',
  },
  '/login': {
    title: 'Đăng nhập EngineLab Công nghệ',
    description:
      'Đăng nhập EngineLab Công nghệ để học bài, làm quiz, xem mô phỏng 3D, tham gia lớp học và theo dõi tiến độ môn Công nghệ THCS, THPT.',
    robots: 'index,follow',
  },
  '/register': {
    title: 'Tạo tài khoản EngineLab Công nghệ',
    description:
      'Tạo tài khoản học sinh hoặc giáo viên trên EngineLab Công nghệ để sử dụng bài học, học liệu, quiz, mô phỏng và lớp học THCS, THPT.',
    robots: 'index,follow',
  },
}

const privatePageSeo = {
  '/': {
    title: 'Bảng điều khiển học tập - EngineLab Công nghệ',
    description:
      'Bảng điều khiển EngineLab Công nghệ cho học sinh và giáo viên theo dõi bài học, nhiệm vụ, quiz và hoạt động luyện tập.',
  },
  '/classroom': {
    title: 'Lớp học Công nghệ THCS, THPT - EngineLab',
    description: 'Quản lý thông báo, nhiệm vụ, bài nộp và phản hồi trong lớp học Công nghệ THCS, THPT.',
  },
  '/du-gio': {
    title: 'Phiếu dự giờ - EngineLab',
    description: 'Phiếu đánh giá bài dạy theo Phụ lục V, Công văn 5512: chấm 12 tiêu chí, tự cộng điểm và xếp loại.',
  },
  '/lesson-test': {
    title: 'Tạo đề theo bài tự chọn - EngineLab',
    description: 'Tích một hoặc nhiều bài Công nghệ lớp 6 đến 12, chọn số câu rồi làm trực tuyến hoặc in đề.',
  },
  '/de-thcs': {
    title: 'Đề giữa kì, cuối kì Công nghệ 6, 7, 8, 9 - EngineLab',
    description: 'Đề kiểm tra định kì 45 phút có ma trận, đáp án và hướng dẫn chấm.',
  },
  '/drawing-practice': {
    title: 'Xưởng thực hành bản vẽ kĩ thuật - EngineLab',
    description: 'Vẽ hình chiếu, hình cắt, đọc và sửa bản vẽ, bài vẽ trên giấy theo Công nghệ 10.',
  },
  '/vr-lab/cat-vat-the': {
    title: 'Phòng lab Xưởng cắt vật thể - EngineLab',
    description: 'Phòng lab Xưởng cắt vật thể, thực hành môn Công nghệ 10.',
  },
  '/vr-lab/xep-khoi': {
    title: 'Phòng lab Xếp khối trục đo - EngineLab',
    description: 'Phòng lab Xếp khối trục đo, thực hành môn Công nghệ 10.',
  },
  '/vr-lab/phoi-canh': {
    title: 'Phòng lab Máy ảnh phối cảnh - EngineLab',
    description: 'Phòng lab Máy ảnh phối cảnh, thực hành môn Công nghệ 10.',
  },
  '/vr-lab/ve-ren': {
    title: 'Phòng lab Vẽ ren, chọn đai ốc - EngineLab',
    description: 'Phòng lab Vẽ ren, chọn đai ốc, thực hành môn Công nghệ 10.',
  },
  '/vr-lab/mat-bang': {
    title: 'Phòng lab Mặt bằng ngôi nhà - EngineLab',
    description: 'Phòng lab Mặt bằng ngôi nhà, thực hành môn Công nghệ 10.',
  },
  '/vr-lab/loc-nuoc': {
    title: 'Phòng lab Bình lọc nước - EngineLab',
    description: 'Phòng lab Bình lọc nước, thực hành môn Công nghệ 10.',
  },
  '/vr-lab/nha-thong-minh': {
    title: 'Phòng lab Ghép hệ thống kĩ thuật - EngineLab',
    description: 'Phòng lab Ghép hệ thống kĩ thuật, thực hành môn Công nghệ 10.',
  },
  '/vr-lab/bua-an': {
    title: 'Phòng lab Bữa ăn cân bằng - EngineLab',
    description: 'Phòng lab Bữa ăn cân bằng, thực hành môn Công nghệ 6.',
  },
  '/vr-lab/tien-dien': {
    title: 'Phòng lab Ngôi nhà tiết kiệm điện - EngineLab',
    description: 'Phòng lab Ngôi nhà tiết kiệm điện, thực hành môn Công nghệ 6.',
  },
  '/vr-lab/vuon-rau': {
    title: 'Phòng lab Vườn rau an toàn - EngineLab',
    description: 'Phòng lab Vườn rau an toàn, thực hành môn Công nghệ 7.',
  },
  '/vr-lab/um-ga': {
    title: 'Phòng lab Úm gà con - EngineLab',
    description: 'Phòng lab Úm gà con, thực hành môn Công nghệ 7.',
  },
  '/vr-lab/ao-ca': {
    title: 'Phòng lab Chăm ao cá - EngineLab',
    description: 'Phòng lab Chăm ao cá, thực hành môn Công nghệ 7.',
  },
  '/vr-lab/truyen-dong': {
    title: 'Phòng lab Bánh răng, dây đai, xích - EngineLab',
    description: 'Phòng lab Bánh răng, dây đai, xích, thực hành môn Công nghệ 8.',
  },
  '/vr-lab/tuoi-cay': {
    title: 'Phòng lab Tưới cây tự động - EngineLab',
    description: 'Phòng lab Tưới cây tự động, thực hành môn Công nghệ 8.',
  },
  '/vr-lab/do-dien': {
    title: 'Phòng lab Đo điện bằng đồng hồ - EngineLab',
    description: 'Phòng lab Đo điện bằng đồng hồ, thực hành môn Công nghệ 9.',
  },
  '/vr-lab/xay-nha': {
    title: 'Phòng lab Xây một ngôi nhà - EngineLab',
    description: 'Trộn vữa, thi công thô và hoàn thiện ngôi nhà theo Bài 2 Công nghệ 6.',
  },
  '/vr-lab/sa-lat': {
    title: 'Phòng lab Làm sa-lát hoa quả - EngineLab',
    description: 'Thực hành món sa-lát hoa quả không dùng nhiệt theo Bài 5 Công nghệ 6.',
  },
  '/vr-lab/giat-la': {
    title: 'Phòng lab Giặt, là theo nhãn áo - EngineLab',
    description: 'Đọc kí hiệu trên nhãn quần áo để giặt, sấy, là đúng cách.',
  },
  '/vr-lab/noi-com-bep': {
    title: 'Phòng lab Nấu cơm, dùng bếp hồng ngoại - EngineLab',
    description: 'Dùng nồi cơm điện và bếp hồng ngoại đúng trình tự, an toàn.',
  },
  '/vr-lab/giam-canh': {
    title: 'Phòng lab Giâm cành, chiết cành - EngineLab',
    description: 'Năm bước giâm cành và quy trình chiết cành trong Công nghệ 7.',
  },
  '/vr-lab/trong-rung': {
    title: 'Phòng lab Trồng cây rừng - EngineLab',
    description: 'Trồng cây con có bầu và cây con rễ trần theo Hình 8.1, 8.2.',
  },
  '/vr-lab/chuan-bi-ao': {
    title: 'Phòng lab Chuẩn bị ao, thả cá giống - EngineLab',
    description: 'Chuẩn bị ao nuôi và thả cá giống đúng trình tự.',
  },
  '/vr-lab/be-ca': {
    title: 'Phòng lab Lập kế hoạch nuôi cá cảnh - EngineLab',
    description: 'Lập kế hoạch, tính chi phí nuôi cá cảnh trong một năm.',
  },
  '/vr-lab/doc-ban-ve': {
    title: 'Phòng lab Đọc bản vẽ gối đỡ, bộ giá đỡ - EngineLab',
    description: 'Đọc bản vẽ chi tiết gối đỡ và bản vẽ lắp bộ giá đỡ.',
  },
  '/vr-lab/moc-khoa': {
    title: 'Phòng lab Gia công móc chìa khóa - EngineLab',
    description: 'Đo bằng thước cặp, cưa và dũa móc chìa khóa đạt kích thước.',
  },
  '/vr-lab/so-cuu': {
    title: 'Phòng lab Cứu người bị điện giật - EngineLab',
    description: 'Tách nạn nhân khỏi nguồn điện, sơ cứu và sửa điện an toàn.',
  },
  '/vr-lab/mach-dien': {
    title: 'Phòng lab Lắp mạch điện đơn giản - EngineLab',
    description: 'Nối ắc quy, cầu chì, công tắc và bóng đèn thành mạch điện.',
  },
  '/vr-lab/chon-aptomat': {
    title: 'Phòng lab Chọn aptomat cho đồ dùng điện - EngineLab',
    description: 'Tính dòng điện và chọn aptomat cho nồi cơm, ấm, bình nóng lạnh.',
  },
  '/vr-lab/du-toan': {
    title: 'Phòng lab Dự toán điện cho lớp học - EngineLab',
    description: 'Lập bảng kê và tính chi phí mạng điện lớp học.',
  },
  '/vr-lab/mach-hai-den': {
    title: 'Phòng lab Mạch hai đèn sáng luân phiên - EngineLab',
    description: 'Nối mạch công tắc ba cực điều khiển hai đèn luân phiên.',
  },
  '/vr-lab/hop-chieu': {
    title: 'Phòng lab Hộp chiếu 3D - EngineLab',
    description: 'Chiếu vật thể lên ba mặt phẳng, mở hộp thành bản vẽ và xếp ba hình chiếu theo Công nghệ 10, Bài 9.',
  },
  '/projection-practice': {
    title: 'Luyện tập hình chiếu - EngineLab Công nghệ',
    description: 'Công cụ luyện tập hình chiếu và đọc bản vẽ kĩ thuật trong môn Công nghệ.',
  },
  '/account': {
    title: 'Tài khoản và dữ liệu - EngineLab',
    description: 'Đổi mật khẩu, đăng xuất trên mọi thiết bị, tải hoặc xóa dữ liệu cá nhân.',
  },
  '/materials': {
    title: 'Tài liệu học tập - EngineLab Công nghệ',
    description: 'Bài giảng và tài liệu PDF Công nghệ 10, 11, 12 xếp theo chương, bài của sách Kết nối tri thức.',
  },
  '/game-rooms': {
    title: 'Phòng quiz trò chơi - EngineLab Công nghệ',
    description: 'Giáo viên thiết kế trò chơi câu hỏi, mở phòng có mã cho học sinh thi đua hoặc trình chiếu chia đội.',
  },
  '/game-rooms/join': {
    title: 'Vào phòng quiz - EngineLab Công nghệ',
    description: 'Nhập mã phòng để thi đua trả lời câu hỏi cùng lớp.',
  },
  '/progress': {
    title: 'Tiến độ cá nhân - EngineLab Công nghệ',
    description: 'Theo dõi tiến độ học tập, XP, quiz, huy hiệu và gợi ý ôn tập cá nhân.',
  },
}

const getRouteSeo = (pathname, signedIn) => {
  if (pathname === '/' && signedIn) return { robots: 'noindex,nofollow', ...privatePageSeo['/'] }
  if (publicPageSeo[pathname]) return publicPageSeo[pathname]
  if (privatePageSeo[pathname]) return { robots: 'noindex,nofollow', ...privatePageSeo[pathname] }

  if (pathname.startsWith('/courses/')) {
    return {
      title: 'Chương học Công nghệ THCS, THPT - EngineLab',
      description: 'Nội dung bài học, học liệu, câu hỏi và hoạt động luyện tập theo chương Công nghệ THCS, THPT.',
      robots: 'noindex,nofollow',
    }
  }

  if (pathname.startsWith('/lessons/')) {
    return {
      title: 'Bài học Công nghệ THCS, THPT - EngineLab',
      description: 'Bài học Công nghệ THCS, THPT với nội dung tương tác, quiz, trợ lý AI và mô phỏng 3D.',
      robots: 'noindex,nofollow',
    }
  }

  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    robots: 'noindex,nofollow',
  }
}

const setMeta = (selector, attributes) => {
  let element = document.head.querySelector(selector)

  if (!element) {
    element = document.createElement('meta')
    document.head.appendChild(element)
  }

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value)
  })
}

const setLink = (rel, href) => {
  let element = document.head.querySelector(`link[rel="${rel}"]`)

  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)
    document.head.appendChild(element)
  }

  element.setAttribute('href', href)
}

export default function SEO() {
  const { pathname } = useLocation()
  const signedIn = useAuthStore((state) => state.isAuthenticated)
  const seo = useMemo(() => getRouteSeo(pathname, signedIn), [pathname, signedIn])

  useEffect(() => {
    const origin = window.location.origin
    const canonicalUrl = `${origin}${pathname === '/' ? '/' : pathname}`
    const title = seo.title || DEFAULT_TITLE
    const description = seo.description || DEFAULT_DESCRIPTION
    const robots = seo.robots || 'noindex,nofollow'

    document.documentElement.lang = seo.lang || 'vi'
    document.title = title

    setMeta('meta[name="description"]', { name: 'description', content: description })
    setMeta('meta[name="robots"]', { name: 'robots', content: robots })
    setMeta('meta[property="og:title"]', { property: 'og:title', content: title })
    setMeta('meta[property="og:description"]', { property: 'og:description', content: description })
    setMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl })
    setMeta('meta[property="og:image"]', { property: 'og:image', content: `${origin}/seo-preview.png` })
    setMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title })
    setMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description })
    setMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: `${origin}/seo-preview.png` })
    setLink('canonical', canonicalUrl)
  }, [pathname, seo])

  return null
}
