// The device's record of learning events and its upload to the server. Kept apart from the analytics in
// learningProgress.js, which needs the whole course catalog, so that the app shell can sync events without
// downloading the catalog.
import { learningAPI } from '../services/api'

const STORAGE_KEY = 'engine_lab_learning_events'
const DEDUPE_WINDOW_MS = 60 * 1000
let activeSync = null

const createClientEventId = () => {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return `event-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
}

export const readEvents = () => {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(value) ? value.filter((item) => item && typeof item === 'object') : []
  } catch {
    return []
  }
}

const writeEvents = (events) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events))
}

export const recordLocalLearningEvent = (userId, event) => {
  if (!userId) return

  const events = readEvents()
  const now = Date.now()
  const lastSimilarEvent = [...events].reverse().find(
    (item) =>
      String(item.user_id) === String(userId) &&
      Number(item.lesson_id) === Number(event.lesson_id) &&
      item.event_type === event.event_type
  )

  if (
    lastSimilarEvent &&
    now - new Date(lastSimilarEvent.created_at).getTime() < DEDUPE_WINDOW_MS &&
    event.event_type !== 'assistant_question' &&
    event.event_type !== 'quiz_submitted' &&
    event.event_type !== 'game_played'
  ) {
    void syncPendingLearningEvents(userId)
    return
  }

  const storedEvent = {
    id: `${now}-${events.length}`,
    client_event_id: createClientEventId(),
    user_id: userId,
    lesson_id: event.lesson_id ? Number(event.lesson_id) : null,
    event_type: event.event_type,
    duration_seconds: event.duration_seconds || 0,
    score: event.score ?? null,
    payload: event.payload || null,
    created_at: new Date(now).toISOString(),
    synced_at: null,
    ...(event.local_only ? { local_only: true } : {}),
    ...(event.client_event_id ? { client_event_id: event.client_event_id } : {}),
  }
  events.push(storedEvent)
  writeEvents(events.slice(-500))
  const announce = () => globalThis.window?.dispatchEvent(new CustomEvent('enginelab:progress-recorded', { detail: { user_id: userId } }))
  if (event.auto_sync !== false) void syncPendingLearningEvents(userId).finally(announce)
  else announce()
  return storedEvent
}

const toPayload = (event) => ({
  lesson_id: event.lesson_id,
  client_event_id: event.client_event_id,
  event_type: event.event_type,
  duration_seconds: Math.max(0, Number(event.duration_seconds || 0)),
  score: event.score == null ? null : Number(event.score),
  payload: event.payload,
  occurred_at: event.created_at,
})

// The server names an event it can never store: a lesson that does not exist, or data it does not accept
const isRefused = (error) =>
  error?.response?.status === 422 ||
  (error?.response?.status === 404 && error.response.data?.detail === 'Lesson not found')

export const syncPendingLearningEvents = async (userId) => {
  const token = localStorage.getItem('token')
  if (!userId || !token || token.startsWith('local-token-')) return { synced: 0 }
  if (activeSync) return activeSync

  activeSync = (async () => {
    let events = readEvents()
    let assignedIds = false
    events = events.map((event) => {
      if (String(event.user_id) !== String(userId) || event.client_event_id) return event
      assignedIds = true
      return { ...event, client_event_id: createClientEventId() }
    })
    if (assignedIds) writeEvents(events)

    // A challenge scored on this device stays here: the server records only results it graded itself
    const pending = events.filter(
      (event) => String(event.user_id) === String(userId) && !event.synced_at && !event.local_only,
    )
    let synced = 0

    const update = (batch, change) => {
      const ids = new Set(batch.map((event) => event.client_event_id))
      events = events.map((event) => (ids.has(event.client_event_id) ? { ...event, ...change } : event))
      writeEvents(events)
    }
    const send = async (batch) => {
      try {
        await learningAPI.trackEventsBatch(userId, batch.map(toPayload))
        update(batch, { synced_at: new Date().toISOString() })
        synced += batch.length
      } catch (error) {
        if (!isRefused(error)) throw error
        // One event the server refuses must not hold back the others for ever: it stays on this device
        if (batch.length === 1) update(batch, { local_only: true })
        else for (const event of batch) await send([event])
      }
    }

    for (let index = 0; index < pending.length; index += 50) await send(pending.slice(index, index + 50))
    return { synced }
  })()

  try {
    return await activeSync
  } catch {
    return { synced: 0 }
  } finally {
    activeSync = null
  }
}
