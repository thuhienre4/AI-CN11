// Drawing threads by convention (Công nghệ 10, Bài 13) and choosing the nut that fits a bolt, with the textbook's designations.
export const LINES = [
  { id: 'thick', name: 'Liền đậm' }, { id: 'thin', name: 'Liền mảnh' }, { id: 'dash', name: 'Đứt mảnh' }, { id: 'open', name: 'Vòng hở 3/4, mảnh' },
]
const CREST = { id: 'crest', name: 'Đường đỉnh ren' }
const ROOT = { id: 'root', name: 'Đường chân ren' }
const LIMIT = { id: 'limit', name: 'Đường giới hạn ren' }
const CREST_RING = { id: 'crestRing', name: 'Vòng đỉnh ren' }
const ROOT_RING = { id: 'rootRing', name: 'Vòng chân ren' }
const visible = [{ ...CREST, line: 'thick' }, { ...ROOT, line: 'thin' }, { ...LIMIT, line: 'thick' }, { ...CREST_RING, line: 'thick' }, { ...ROOT_RING, line: 'open' }]

export const THREAD_MISSIONS = [
  { id: 'shaft', name: 'Ren ngoài (Hình 13.5)', parts: visible, why: 'Ren nhìn thấy: đỉnh và giới hạn liền đậm, chân liền mảnh, vòng chân vẽ khoảng 3/4 vòng.' },
  { id: 'hole', name: 'Ren trong, hình cắt (Hình 13.6)', parts: visible, why: 'Ren lỗ có đỉnh ở phía trong (đường kính nhỏ), chân ở phía ngoài. Nét vẽ vẫn theo quy ước như ren trục.' },
  { id: 'hidden', name: 'Ren khuất (Hình 13.7)', parts: [CREST, ROOT, LIMIT].map((part) => ({ ...part, line: 'dash' })), why: 'Ren khuất: đỉnh, chân và giới hạn đều vẽ nét đứt mảnh.' },
]
export const PART_COUNT = THREAD_MISSIONS.reduce((sum, mission) => sum + mission.parts.length, 0)

export const NUT_ROUNDS = [
  { bolt: 'Tr20 × 2 LH', options: ['Tr20 × 2', 'Tr20 × 2 LH', 'M20 × 2 LH', 'Tr20 × 4 LH'], answer: 1, why: 'Ren thang (Tr), đường kính 20, bước 2, xoắn trái (LH): cả bốn yếu tố phải như nhau.' },
  { bolt: 'M20 × 2,5', options: ['M20 × 2,5 LH', 'M20 × 2', 'Sq20 × 2,5', 'M20 × 2,5'], answer: 3, why: 'Không ghi LH là ren xoắn phải. M là ren hệ mét, Sq là ren vuông.' },
  { bolt: 'M10 × 1', options: ['M10 × 1', 'M12 × 1', 'M10 × 1 LH', 'M10 × 1,5'], answer: 0, why: 'M: ren hệ mét, 10: đường kính (mm), 1: bước ren (mm).' },
]
export const JOINT = { text: 'Tại chỗ ren trục và ren lỗ ăn khớp, bản vẽ thể hiện phần ren nào?', options: ['Chỉ ren lỗ', 'Cả hai ren chồng lên nhau', 'Chỉ ren trục'], answer: 2, why: 'Hình 13.11: coi như ren trục che khuất ren lỗ tại chỗ ăn khớp.' }

export const checkLines = (mission, chosen) => mission.parts.filter((part) => chosen[part.id] === part.line).map((part) => part.id)
/** 60 points for the lines, 10 for each question. */
export const threadPoints = (rightLines, rightAnswers) => Math.round((60 * rightLines) / PART_COUNT + 10 * rightAnswers)
