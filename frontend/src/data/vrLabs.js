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
  { id: 'mach-bao-chay', grade: 12, lessons: 'Bài 21–23', title: 'Mạch báo cháy dùng cổng logic' },
]

export const labsForLesson = (lessonId) => VR_LABS.filter((lab) => lab.to && lab.lessonIds.includes(Number(lessonId)))
