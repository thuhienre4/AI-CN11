// Which grades the app teaches, and how to read a grade from a class name or a lesson id
import { SHOW_THCS } from '../data/features'

export const LEVELS = [
  { id: 'thcs', label: 'Cấp 2', grades: [6, 7, 8, 9] },
  { id: 'thpt', label: 'Cấp 3', grades: [10, 11, 12] },
].filter((level) => SHOW_THCS || level.id !== 'thcs')
export const GRADES = LEVELS.flatMap((level) => level.grades)

export const validGrade = (value) => (GRADES.includes(Number(value)) ? Number(value) : null)
export const isThcs = (grade) => Number(grade) >= 6 && Number(grade) <= 9
/** "11A2" and "6B" give 11 and 6; "61" gives nothing */
export const gradeOfClass = (name) => validGrade(/^\s*(?:lớp\s*|khối\s*)?(\d+)/i.exec(name || '')?.[1])
// A lesson of a hidden grade still says its grade, so that lists can leave it out
export const gradeOfLessonId = (lessonId) => {
  const grade = Math.floor(Number(lessonId) / 10000)
  return grade >= 6 && grade <= 12 ? grade : null
}
