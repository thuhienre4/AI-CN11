// Assessment methods beyond the multiple-choice quiz (Thông tư 22/2021/TT-BGDĐT): rubric grading,
// self-assessment of a product against the same rubric, and self-assessment of a lesson's objectives.
// The levels and the scoring rule mirror backend/assessment.py.

export const RUBRIC_LEVELS = [
  { label: 'Chưa đạt', fraction: 0 },
  { label: 'Đạt', fraction: 0.5 },
  { label: 'Tốt', fraction: 0.75 },
  { label: 'Xuất sắc', fraction: 1 },
]

export const OBJECTIVE_LEVELS = [
  { label: 'Chưa vững', hint: 'Em cần được hỗ trợ thêm' },
  { label: 'Hiểu, làm được', hint: 'Em tự làm được bài tập cơ bản' },
  { label: 'Vận dụng được', hint: 'Em giải thích được cho bạn, áp dụng vào tình huống mới' },
]

export const MAX_RUBRIC_CRITERIA = 8

// A starting point for a product such as a report or a model; the teacher edits it freely.
export const RUBRIC_TEMPLATES = {
  report: {
    label: 'Báo cáo, bài viết',
    criteria: [
      { name: 'Nội dung đúng kiến thức', description: 'Đủ ý, đúng thuật ngữ của bài học', points: 4 },
      { name: 'Hình vẽ, sơ đồ minh họa', description: 'Rõ ràng, đúng kí hiệu', points: 3 },
      { name: 'Trình bày, diễn đạt', description: 'Mạch lạc, có nguồn tham khảo', points: 3 },
    ],
  },
  product: {
    label: 'Sản phẩm, mô hình',
    criteria: [
      { name: 'Đáp ứng yêu cầu kĩ thuật', description: 'Hoạt động đúng chức năng đã đặt ra', points: 4 },
      { name: 'Quy trình thực hiện', description: 'Theo đúng các bước, có ghi chép', points: 2 },
      { name: 'Thẩm mĩ, an toàn', description: 'Gọn gàng, không có cạnh sắc, đấu nối chắc chắn', points: 2 },
      { name: 'Thuyết trình, giải thích', description: 'Giải thích được nguyên lí và cải tiến', points: 2 },
    ],
  },
}

export const rubricTotal = (rubric = []) =>
  Math.round(rubric.reduce((sum, item) => sum + (Number(item.points) || 0), 0) * 100) / 100

export const rubricScore = (rubric = [], levels = []) =>
  Math.round(
    rubric.reduce((sum, item, index) => sum + (Number(item.points) || 0) * (RUBRIC_LEVELS[levels[index]]?.fraction ?? 0), 0) * 100,
  ) / 100

export const levelsComplete = (rubric = [], levels = []) =>
  rubric.length > 0 && rubric.every((_, index) => Number.isInteger(levels[index]))

/** A rubric the server accepts: named criteria with points, at most eight. */
export const cleanRubric = (rubric = []) =>
  rubric
    .map((item) => ({ name: item.name.trim(), description: (item.description || '').trim(), points: Number(item.points) }))
    .filter((item) => item.name && item.points > 0)
    .slice(0, MAX_RUBRIC_CRITERIA)
