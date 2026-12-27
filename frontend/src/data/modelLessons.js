// Lessons whose 3D page shows how a real device is built and how it works. The others only had a block diagram, so
// they have no 3D page. backend/data/hands_on_lessons.json holds the same list for the server's study advice.
import { VR_LABS } from './vrLabs'

export const MODEL_LESSON_IDS = [
  110302, 110402, 110601, 110602, 110603, 110604, 110701, 110702, 110703, 110704, 110705,
  120201, 120203, 120303, 120801, 120803, 120901, 120902, 120903,
]
const LAB_LESSON_IDS = VR_LABS.flatMap((lab) => lab.lessonIds || [])

export const hasModel = (lessonId) => MODEL_LESSON_IDS.includes(Number(lessonId))
/** A model or a lab: something to try in the lesson. */
export const hasHandsOn = (lessonId) => hasModel(lessonId) || LAB_LESSON_IDS.includes(Number(lessonId))
