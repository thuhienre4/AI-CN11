// The hands-on labs. Only labs with a `to` can be opened today; the others are shown as coming so teachers can
// plan, never as if they existed. `lessonIds`: lesson pages that link to the lab; `headset`: also works in a VR headset.
export const VR_LABS = [
  { id: 'nha-thong-minh', icon: 'home', to: '/vr-lab/nha-thong-minh', grade: 10, lessons: 'Bài 2', lessonIds: [100102], title: 'Nhà thông minh', minutes: 5 },
  { id: 'hop-chieu', icon: 'box', to: '/vr-lab/hop-chieu', grade: 10, lessons: 'Bài 9', lessonIds: [100202], title: 'Hộp chiếu 3D', minutes: 10 },
  { id: 'cat-vat-the', icon: 'cut', to: '/vr-lab/cat-vat-the', grade: 10, lessons: 'Bài 10', lessonIds: [100203], title: 'Xưởng cắt vật thể', minutes: 10 },
  { id: 'xep-khoi', icon: 'blocks', to: '/vr-lab/xep-khoi', grade: 10, lessons: 'Bài 11', lessonIds: [100204], title: 'Xếp khối trục đo', minutes: 10 },
  { id: 'phoi-canh', icon: 'camera', to: '/vr-lab/phoi-canh', grade: 10, lessons: 'Bài 12', lessonIds: [100205], title: 'Máy ảnh phối cảnh', minutes: 8 },
  { id: 've-ren', icon: 'nut', to: '/vr-lab/ve-ren', grade: 10, lessons: 'Bài 13', lessonIds: [100206], title: 'Vẽ ren, chọn đai ốc', minutes: 8 },
  { id: 'mat-bang', icon: 'plan', to: '/vr-lab/mat-bang', grade: 10, lessons: 'Bài 15', lessonIds: [100208], title: 'Mặt bằng ngôi nhà', minutes: 10 },
  { id: 'gia-sach', icon: 'shelf', to: '/vr-lab/gia-sach', grade: 10, lessons: 'Bài 18–20, 22', lessonIds: [100302, 100303, 100304, 100306], title: 'Thử tải giá sách', minutes: 10 },
  { id: 'den-cau-thang', icon: 'lamp', to: '/vr-lab/den-cau-thang', headset: true, grade: 12, lessons: 'Bài 10, 11', lessonIds: [120303, 120401], title: 'Lắp mạch đèn cầu thang', minutes: 15 },
  { id: 'dong-co-4-ki', grade: 11, lessons: 'Bài 17–19', title: 'Tháo lắp động cơ 4 kì' },
  { id: 'may-tien', grade: 11, lessons: 'Bài 8, 9, 14', title: 'Vận hành máy tiện an toàn' },
  { id: 'mach-bao-chay', grade: 12, lessons: 'Bài 21–23', title: 'Mạch báo cháy dùng cổng logic' },
]

export const labsForLesson = (lessonId) => VR_LABS.filter((lab) => lab.to && lab.lessonIds.includes(Number(lessonId)))
