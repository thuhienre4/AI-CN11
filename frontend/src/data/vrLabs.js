import { SHOW_THCS } from './features'
// The hands-on labs. Only labs with a `to` can be opened today; the others are shown as coming so teachers can
// plan, never as if they existed. `?bai=` opens a lab of another grade for this lesson (see useLabLesson). `lessonIds`: lesson pages that link to the lab; `headset`: also works in a VR headset.
export const VR_LABS = [
  { id: 'nha-thong-minh', icon: 'home', to: '/vr-lab/nha-thong-minh', grade: 10, lessons: 'Bài 2', lessonIds: [100102], title: 'Ghép hệ thống kĩ thuật', minutes: 5 },
  { id: 'hop-chieu', icon: 'box', to: '/vr-lab/hop-chieu', grade: 10, lessons: 'Bài 9', lessonIds: [100202], title: 'Hộp chiếu 3D', minutes: 10 },
  { id: 'cat-vat-the', icon: 'cut', to: '/vr-lab/cat-vat-the', grade: 10, lessons: 'Bài 10', lessonIds: [100203], title: 'Xưởng cắt vật thể', minutes: 10 },
  { id: 'xep-khoi', icon: 'blocks', to: '/vr-lab/xep-khoi', grade: 10, lessons: 'Bài 11', lessonIds: [100204], title: 'Xếp khối trục đo', minutes: 10 },
  { id: 'phoi-canh', icon: 'camera', to: '/vr-lab/phoi-canh', grade: 10, lessons: 'Bài 12', lessonIds: [100205], title: 'Máy ảnh phối cảnh', minutes: 8 },
  { id: 've-ren', icon: 'nut', to: '/vr-lab/ve-ren', grade: 10, lessons: 'Bài 13', lessonIds: [100206], title: 'Vẽ ren, chọn đai ốc', minutes: 8 },
  { id: 'mat-bang', icon: 'plan', to: '/vr-lab/mat-bang', grade: 10, lessons: 'Bài 15', lessonIds: [100208], title: 'Mặt bằng ngôi nhà', minutes: 10 },
  { id: 'loc-nuoc', icon: 'filter', to: '/vr-lab/loc-nuoc', grade: 10, lessons: 'Bài 18, 20, 22', lessonIds: [100302, 100304, 100306], title: 'Bình lọc nước', minutes: 10 },
  { id: 'den-cau-thang', icon: 'lamp', to: '/vr-lab/den-cau-thang', headset: true, grade: 12, lessons: 'Bài 10, 11', lessonIds: [120303, 120401], title: 'Lắp mạch đèn cầu thang', minutes: 15 },
  { id: 'vat-lieu', icon: 'material', to: '/vr-lab/vat-lieu', grade: 11, lessons: 'Bài 3, 4, 5', lessonIds: [110201, 110202, 110203], title: 'Nhận biết vật liệu', minutes: 8 },
  { id: 'tien-truc', icon: 'lathe', to: '/vr-lab/tien-truc', grade: 11, lessons: 'Bài 8, 9', lessonIds: [110302, 110303], title: 'Tiện trục bậc', minutes: 10 },
  { id: 'dong-co', icon: 'engine', to: '/vr-lab/dong-co', grade: 11, lessons: 'Bài 18', lessonIds: [110602], title: 'Chạy động cơ 4 kì', minutes: 8 },
  { id: 'hop-so', icon: 'gearbox', to: '/vr-lab/hop-so', grade: 11, lessons: 'Bài 22', lessonIds: [110702], title: 'Chọn số cho xe', minutes: 8 },
  { id: 'bua-an', icon: 'food', to: '/vr-lab/bua-an', grade: 6, lessons: 'Bài 4, 6', lessonIds: [60201, 60203], title: 'Bữa ăn cân bằng', minutes: 6 },
  { id: 'tien-dien', icon: 'power', to: '/vr-lab/tien-dien', grade: 6, lessons: 'Bài 10, 11, 14', lessonIds: [60401, 60402, 60405], title: 'Ngôi nhà tiết kiệm điện', minutes: 6 },
  { id: 'vuon-rau', icon: 'sprout', to: '/vr-lab/vuon-rau', grade: 7, lessons: 'Bài 3, 6', lessonIds: [70103, 70106], title: 'Vườn rau an toàn', minutes: 5 },
  { id: 'um-ga', icon: 'bird', to: '/vr-lab/um-ga', grade: 7, lessons: 'Bài 10, 12', lessonIds: [70302, 70304], title: 'Úm gà con', minutes: 5 },
  { id: 'ao-ca', icon: 'fish', to: '/vr-lab/ao-ca', grade: 7, lessons: 'Bài 15', lessonIds: [70402], title: 'Chăm ao cá', minutes: 5 },
  { id: 'hop-chieu-8', icon: 'box', to: '/vr-lab/hop-chieu?bai=80102', grade: 8, lessons: 'Bài 2', lessonIds: [80102], title: 'Hộp chiếu 3D', minutes: 10 },
  { id: 'mat-bang-8', icon: 'plan', to: '/vr-lab/mat-bang?bai=80105', grade: 8, lessons: 'Bài 5', lessonIds: [80105], title: 'Mặt bằng ngôi nhà', minutes: 10 },
  { id: 'vat-lieu-8', icon: 'material', to: '/vr-lab/vat-lieu?bai=80201', grade: 8, lessons: 'Bài 6', lessonIds: [80201], title: 'Nhận biết vật liệu', minutes: 8 },
  { id: 'truyen-dong', icon: 'engine', to: '/vr-lab/truyen-dong', grade: 8, lessons: 'Bài 7', lessonIds: [80202], title: 'Bánh răng, dây đai, xích', minutes: 6 },
  { id: 'tuoi-cay', icon: 'filter', to: '/vr-lab/tuoi-cay', grade: 8, lessons: 'Bài 15, 16, 20', lessonIds: [80402, 80403, 80503], title: 'Tưới cây tự động', minutes: 6 },
  { id: 'do-dien', icon: 'meter', to: '/vr-lab/do-dien', grade: 9, lessons: 'Bài 7', lessonIds: [90202], title: 'Đo điện bằng đồng hồ', minutes: 6 },
  { id: 'den-cau-thang-9', icon: 'lamp', to: '/vr-lab/den-cau-thang?bai=90206', headset: true, grade: 9, lessons: 'Bài 8, 11', lessonIds: [90203, 90206], title: 'Lắp mạch đèn cầu thang', minutes: 15 },
  { id: 'xay-nha', icon: 'home', to: '/vr-lab/xay-nha', grade: 6, lessons: 'Bài 2', lessonIds: [60102], title: 'Xây một ngôi nhà', minutes: 6 },
  { id: 'sa-lat', icon: 'salad', to: '/vr-lab/sa-lat', grade: 6, lessons: 'Bài 5', lessonIds: [60202], title: 'Làm sa-lát hoa quả', minutes: 5 },
  { id: 'giat-la', icon: 'shirt', to: '/vr-lab/giat-la', grade: 6, lessons: 'Bài 8', lessonIds: [60302], title: 'Giặt, là theo nhãn áo', minutes: 5 },
  { id: 'noi-com-bep', icon: 'pot', to: '/vr-lab/noi-com-bep', grade: 6, lessons: 'Bài 12, 13', lessonIds: [60403, 60404], title: 'Nấu cơm, dùng bếp hồng ngoại', minutes: 5 },
  { id: 'giam-canh', icon: 'sprout', to: '/vr-lab/giam-canh', grade: 7, lessons: 'Bài 5', lessonIds: [70105], title: 'Giâm cành, chiết cành', minutes: 6 },
  { id: 'trong-rung', icon: 'tree', to: '/vr-lab/trong-rung', grade: 7, lessons: 'Bài 8', lessonIds: [70202], title: 'Trồng cây rừng', minutes: 5 },
  { id: 'chuan-bi-ao', icon: 'waves', to: '/vr-lab/chuan-bi-ao', grade: 7, lessons: 'Bài 15', lessonIds: [70402], title: 'Chuẩn bị ao, thả cá giống', minutes: 5 },
  { id: 'be-ca', icon: 'fish', to: '/vr-lab/be-ca', grade: 7, lessons: 'Bài 16', lessonIds: [70403], title: 'Lập kế hoạch nuôi cá cảnh', minutes: 6 },
  { id: 'doc-ban-ve', icon: 'ruler', to: '/vr-lab/doc-ban-ve', grade: 8, lessons: 'Bài 3, 4', lessonIds: [80103, 80104], title: 'Đọc bản vẽ gối đỡ, bộ giá đỡ', minutes: 8 },
  { id: 'moc-khoa', icon: 'key', to: '/vr-lab/moc-khoa', grade: 8, lessons: 'Bài 8, 10', lessonIds: [80203, 80205], title: 'Gia công móc chìa khóa', minutes: 8 },
  { id: 'so-cuu', icon: 'aid', to: '/vr-lab/so-cuu', grade: 8, lessons: 'Bài 12, 13', lessonIds: [80302, 80303], title: 'Cứu người bị điện giật', minutes: 6 },
  { id: 'mach-dien', icon: 'cable', to: '/vr-lab/mach-dien', grade: 8, lessons: 'Bài 14', lessonIds: [80401], title: 'Lắp mạch điện đơn giản', minutes: 6 },
  { id: 'chon-aptomat', icon: 'power', to: '/vr-lab/chon-aptomat', grade: 9, lessons: 'Bài 6, 9', lessonIds: [90201, 90204], title: 'Chọn aptomat cho đồ dùng điện', minutes: 5 },
  { id: 'du-toan', icon: 'calculator', to: '/vr-lab/du-toan', grade: 9, lessons: 'Bài 10', lessonIds: [90205], title: 'Dự toán điện cho lớp học', minutes: 8 },
  { id: 'mach-hai-den', icon: 'lamp', to: '/vr-lab/mach-hai-den', grade: 9, lessons: 'Bài 11', lessonIds: [90206], title: 'Mạch hai đèn sáng luân phiên', minutes: 6 },
  { id: 'giam-canh-9', icon: 'sprout', to: '/vr-lab/giam-canh?bai=90302', grade: 9, lessons: 'Cây ăn quả, Bài 2', lessonIds: [90302], title: 'Giâm cành, chiết cành', minutes: 6 },
  { id: 'bua-an-9', icon: 'food', to: '/vr-lab/bua-an?bai=90405', grade: 9, lessons: 'Chế biến thực phẩm, Bài 5', lessonIds: [90405], title: 'Bữa ăn cân bằng', minutes: 6 },
  { id: 'sa-lat-9', icon: 'salad', to: '/vr-lab/sa-lat?bai=90407', grade: 9, lessons: 'Chế biến thực phẩm, Bài 7', lessonIds: [90407], title: 'Làm sa-lát hoa quả', minutes: 5 },
  { id: 'mach-bao-chay', grade: 12, lessons: 'Bài 21–23', title: 'Mạch báo cháy dùng cổng logic' },
]

/** The labs people can open now. */
export const SHOWN_LABS = VR_LABS.filter((lab) => lab.to && (SHOW_THCS || lab.grade >= 10))

/** The labs of a lesson. A lab shared by several lessons is opened with the lesson in its address, so that
 * "Về bài học" leads back to the lesson the student came from. */
export const labsForLesson = (lessonId) => VR_LABS
  .filter((lab) => lab.to && lab.lessonIds.includes(Number(lessonId)))
  .map((lab) => (lab.lessonIds.length > 1 ? { ...lab, to: `${lab.to.split('?')[0]}?bai=${Number(lessonId)}` } : lab))
