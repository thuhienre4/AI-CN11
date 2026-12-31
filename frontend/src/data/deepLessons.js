// The in-depth notes are long, so each grade is fetched only when one of its lessons is opened
export const DEEP_LOADERS = {
  6: () => import('./grade6DeepLessons').then((book) => book.grade6DeepLessons),
  7: () => import('./grade7DeepLessons').then((book) => book.grade7DeepLessons),
  8: () => import('./grade8DeepLessons').then((book) => book.grade8DeepLessons),
  9: () => import('./grade9DeepLessons').then((book) => book.grade9DeepLessons),
  10: () => import('./grade10DeepLessons').then((book) => book.grade10DeepLessons),
  11: () => import('./grade11DeepLessons').then((book) => book.grade11DeepLessons),
  12: () => import('./grade12DeepLessons').then((book) => book.grade12DeepLessons),
}

export const deepLessonNumber = (lesson) => Number(/^Bài\s+(\d+)/.exec(lesson?.title || '')?.[1]) || null

export const loadDeepLesson = async (lesson) => {
  const load = DEEP_LOADERS[Number(lesson?.grade_level)]
  const number = deepLessonNumber(lesson)
  return load && number ? (await load())[number] || null : null
}
