// Grade 9 has three modules and a school teaches one of them. backend/grades.py holds the same rule.
import { create } from 'zustand'

export const MODULES = [
  { courseId: 902, label: 'Lắp đặt mạng điện', firstLesson: 6 },
  { courseId: 903, label: 'Trồng cây ăn quả', firstLesson: 13 },
  { courseId: 904, label: 'Chế biến thực phẩm', firstLesson: 20 },
]
export const isModule = (courseId) => MODULES.some((item) => item.courseId === Number(courseId))

const KEY = 'enginelab-module-9'
const read = () => {
  try { return isModule(localStorage.getItem(KEY)) ? Number(localStorage.getItem(KEY)) : MODULES[0].courseId } catch { return MODULES[0].courseId }
}
/** The module shown on this device; only a view, progress is counted from what the student opened */
export const useModule = create((set) => ({
  moduleId: read(),
  setModule: (moduleId) => {
    try { localStorage.setItem(KEY, String(moduleId)) } catch { /* kept until the page closes */ }
    set({ moduleId })
  },
}))

/** The module a student is taken to study: the one they opened most lessons of, else the first. */
export const studiedModule = (startedLessonIds) => {
  const count = (courseId) => startedLessonIds.filter((id) => Math.floor(Number(id) / 100) === courseId).length
  return MODULES.reduce((best, item) => (count(item.courseId) > count(best) ? item.courseId : best), MODULES[0].courseId)
}
