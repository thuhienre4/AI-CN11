import { useEffect } from 'react'
import { useAuthStore } from '../store'
import { recordLocalLearningEvent } from '../utils/learningEvents'

/** Opening a lab counts like opening a 3D model; finishing it is recorded separately with the score. */
export const useLabOpened = (lessonId) => {
  const userId = useAuthStore((state) => state.user?.id)
  useEffect(() => {
    if (userId && lessonId) recordLocalLearningEvent(userId, { lesson_id: Number(lessonId), event_type: 'simulation_opened', duration_seconds: 0 })
  }, [userId, lessonId])
}
