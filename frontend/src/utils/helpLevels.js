// How much the AI tutor may give away. The server decides; a full solution opens after two turns of trying.
export const HELP_LEVELS = [
  ['hint', 'Gợi ý', 'Một gợi ý để em tự nghĩ tiếp.'],
  ['more_hint', 'Gợi ý thêm', 'Chỉ rõ bước tiếp theo, vẫn để em tự làm.'],
  ['solution', 'Xem lời giải', 'Lời giải đầy đủ, mở sau khi em đã thử ít nhất 2 lượt.'],
]
export const HELP_LABELS = Object.fromEntries(HELP_LEVELS.map(([value, label]) => [value, label]))
