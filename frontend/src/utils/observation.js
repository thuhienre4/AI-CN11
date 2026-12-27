// Phiếu đánh giá bài dạy: Phụ lục V, Công văn 5512/BGDĐT-GDTrH (18/12/2020). Wording, points and ranks as published.
export const OBSERVATION_GROUPS = [
  ['Kế hoạch bài dạy', [
    ['Các hoạt động học', 'Mức độ phù hợp của các hoạt động học với mục tiêu, nội dung và phương pháp dạy học được sử dụng.', 1],
    ['Mục tiêu, nội dung, sản phẩm', 'Mức độ rõ ràng, chính xác của mục tiêu, nội dung, sản phẩm, cách thức tổ chức thực hiện mỗi hoạt động học của học sinh.', 2],
    ['Thiết bị và học liệu', 'Mức độ phù hợp của thiết bị dạy học và học liệu được sử dụng để tổ chức các hoạt động học của học sinh.', 1],
    ['Phương án kiểm tra, đánh giá', 'Mức độ phù hợp của phương án kiểm tra, đánh giá trong quá trình tổ chức hoạt động học của học sinh.', 2],
  ]],
  ['Hoạt động của giáo viên', [
    ['Giao nhiệm vụ', 'Mức độ chính xác, phù hợp, sinh động, hấp dẫn của nội dung, phương pháp và hình thức giao nhiệm vụ học tập cho học sinh.', 2],
    ['Theo dõi, phát hiện khó khăn', 'Khả năng theo dõi, quan sát, phát hiện kịp thời những khó khăn của học sinh.', 1],
    ['Hỗ trợ, khuyến khích hợp tác', 'Mức độ phù hợp, hiệu quả của các biện pháp hỗ trợ và khuyến khích học sinh hợp tác, giúp đỡ nhau khi thực hiện nhiệm vụ học tập.', 2],
    ['Tổng hợp, đánh giá kết quả', 'Mức độ chính xác, hiệu quả trong việc tổng hợp, phân tích, đánh giá quá trình và kết quả học tập của học sinh (làm rõ những nội dung/yêu cầu về kiến thức, kĩ năng học sinh cần ghi nhận, thực hiện).', 2],
  ]],
  ['Hoạt động của học sinh', [
    ['Tiếp nhận nhiệm vụ', 'Khả năng tiếp nhận và sẵn sàng thực hiện nhiệm vụ học tập của học sinh trong lớp.', 2],
    ['Tích cực, sáng tạo, hợp tác', 'Mức độ tích cực, chủ động, sáng tạo, hợp tác của học sinh trong việc thực hiện các nhiệm vụ học tập.', 2],
    ['Trình bày, thảo luận', 'Mức độ tham gia tích cực của học sinh trong trình bày, thảo luận về kết quả thực hiện nhiệm vụ học tập.', 2],
    ['Kết quả đúng, chính xác', 'Mức độ đúng đắn, chính xác, phù hợp của các kết quả thực hiện nhiệm vụ học tập của học sinh.', 1],
  ]],
]

export const CRITERIA = OBSERVATION_GROUPS.flatMap(([group, items]) => items.map(([short, text, max]) => ({ group, short, text, max })))

/** The marks a criterion can take: multiples of 0.25 up to its maximum. */
export const scoreSteps = (max) => Array.from({ length: max * 4 + 1 }, (_, index) => max - index * 0.25)

export function levelOf(score, max) {
  const share = score / max
  if (share >= 0.8) return 'Mức 3'
  if (share >= 0.65) return 'Mức 2'
  return share >= 0.5 ? 'Mức 1' : 'Dưới mức 1'
}

export const rankOf = (total) => (total >= 18 ? 'Giỏi' : total >= 13.5 ? 'Khá' : total >= 10 ? 'Trung bình' : 'Không đạt')

export const formatScore = (value) => value.toFixed(2).replace('.', ',')

export function summary(scores) {
  const given = scores.filter((score) => score !== null)
  const total = given.reduce((sum, score) => sum + score, 0)
  const complete = given.length === CRITERIA.length
  return { total, given: given.length, complete, rank: complete ? rankOf(total) : null }
}

// A line break or a bar inside a note would break the printed table
const oneLine = (text = '') => text.replace(/\s*\n+\s*/g, '; ').replace(/\|/g, '/').trim()
const orDots = (text) => oneLine(text) || '………………………'

export function observationDocument(info, scores, notes) {
  const { total, rank } = summary(scores)
  const rows = CRITERIA.map((item, index) => {
    const first = index === 0 || CRITERIA[index - 1].group !== item.group
    return `| ${first ? item.group : ''} | ${item.text} | ${formatScore(item.max)} | ${scores[index] === null ? '' : formatScore(scores[index])} | ${oneLine(notes[index])} |`
  })
  return [
    '# PHIẾU ĐÁNH GIÁ BÀI DẠY',
    `Tên bài dạy: ${orDots(info.lesson)}`,
    `Môn học: Công nghệ; Lớp: ${orDots(info.className)}; Tiết: ${orDots(info.period)}; Ngày: ${orDots(info.date)}`,
    `Họ và tên giáo viên thực hiện: ${orDots(info.teacher)}`,
    '',
    '| Nội dung | Tiêu chí | Điểm tối đa | Điểm đánh giá | Ghi chú |',
    '|---|---|---|---|---|',
    ...rows,
    `| **Tổng điểm** | | **20,00** | **${formatScore(total)}** | |`,
    '',
    `**Xếp loại:** ${rank || '………………………'}`,
    '',
    `**Ưu điểm:** ${orDots(info.strengths)}`,
    '',
    `**Góp ý:** ${orDots(info.advice)}`,
    '',
    `Người đánh giá (kí và ghi rõ họ tên): ${orDots(info.observer)}`,
    '',
    '*Theo Phụ lục V, Công văn 5512/BGDĐT-GDTrH ngày 18/12/2020.*',
  ].join('\n')
}
