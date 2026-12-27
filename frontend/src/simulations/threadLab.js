// Drawing threads by convention (Công nghệ 10, Bài 13) and choosing the nut that fits a bolt.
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
  { id: 'shaft', name: 'Ren ngoài trên trục', parts: visible, why: 'Ren nhìn thấy: đỉnh và giới hạn liền đậm, chân liền mảnh, vòng chân hở khoảng 1/4.' },
  { id: 'hole', name: 'Ren trong, hình cắt', parts: visible, why: 'Ren lỗ có đỉnh ở phía trong (đường kính nhỏ), chân ở phía ngoài. Nét vẽ vẫn theo quy ước như ren trục.' },
  { id: 'hidden', name: 'Ren trong bị khuất, không cắt', parts: [CREST, ROOT, LIMIT].map((part) => ({ ...part, line: 'dash' })), why: 'Ren khuất: đỉnh, chân và giới hạn đều vẽ nét đứt mảnh.' },
]
export const PART_COUNT = THREAD_MISSIONS.reduce((sum, mission) => sum + mission.parts.length, 0)

export const NUT_ROUNDS = [
  { bolt: 'M20 × 1,5 LH', nuts: ['M20 × 1,5', 'M20 × 1,5 LH', 'M20 × 2 LH', 'M22 × 1,5 LH'], answer: 1, why: 'Ren hệ mét, đường kính 20, bước 1,5, xoắn trái (LH): phải giống cả bốn.' },
  { bolt: 'M24 × 2', nuts: ['M24 × 2 LH', 'M24 × 1,5', 'Tr24 × 2', 'M24 × 2'], answer: 3, why: 'Không ghi LH là ren xoắn phải. Tr là ren hình thang, khác dạng với ren hệ mét.' },
  { bolt: 'Tr40 × 7', nuts: ['Tr40 × 7', 'M40 × 7', 'Tr40 × 7 LH', 'Tr40 × 6'], answer: 0, why: 'Ren hình thang, đường kính 40, bước 7, xoắn phải: lắp với đai ốc cùng kí hiệu.' },
]

export const checkLines = (mission, chosen) => mission.parts.filter((part) => chosen[part.id] === part.line).map((part) => part.id)
/** 70 points for the lines, 10 for each nut. */
export const threadPoints = (rightLines, rightNuts) => Math.round((70 * rightLines) / PART_COUNT + 10 * rightNuts)
