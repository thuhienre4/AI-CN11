import { describe, expect, it } from 'vitest'
import { sampleCourses } from './courseCatalog'
import { CHAPTER_GAMES, MAX_MATCH_PAIRS, MAX_SEQUENCE_ITEMS, SEQUENCE_LESSONS, getChapterGame, shuffled, starsFor } from './chapterGames'

describe('chapter games', () => {
  it('gives every chapter of grades 10, 11 and 12 a game of two or three rounds', () => {
    expect(sampleCourses).toHaveLength(19)
    for (const course of sampleCourses) {
      const game = getChapterGame(course.id)
      expect(game.rounds.length, course.title).toBeGreaterThanOrEqual(2)
      expect(game.rounds.length).toBeLessThanOrEqual(3)
    }
  })

  it('builds rounds a student can play: named items with an explanation, within the size limits', () => {
    for (const game of Object.values(CHAPTER_GAMES)) {
      for (const round of game.rounds) {
        expect(round.items.length).toBeGreaterThanOrEqual(3)
        expect(round.items.length).toBeLessThanOrEqual(round.type === 'sequence' ? MAX_SEQUENCE_ITEMS : MAX_MATCH_PAIRS)
        expect(round.items.every((item) => item.name && item.note)).toBe(true)
        expect(new Set(round.items.map((item) => item.name)).size).toBe(round.items.length)
        expect(new Set(round.items.map((item) => item.note)).size).toBe(round.items.length)
      }
    }
  })

  it('asks for an order only where the lesson has a real one', () => {
    const lessonKey = (game, round) => `${game.gradeLevel}-${Number(/^Bài\s+(\d+)/.exec(round.lesson)[1])}`
    for (const game of Object.values(CHAPTER_GAMES)) {
      for (const round of game.rounds.filter((item) => item.type === 'sequence' && !item.handWritten)) {
        expect(SEQUENCE_LESSONS.has(lessonKey(game, round)), round.lesson).toBe(true)
      }
    }
    // The design process of Công nghệ 10 and the driveline of Công nghệ 11 are the processes to order
    expect(getChapterGame(1003).rounds[0].items).toHaveLength(7)
    expect(getChapterGame(1107).rounds[0].items[0].name).toBe('Động cơ')
  })

  it('never shows a sequence in its answer order', () => {
    for (const game of Object.values(CHAPTER_GAMES)) {
      for (const round of game.rounds) {
        expect(shuffled(round.items, round.id).map((item) => item.name)).not.toEqual(round.items.map((item) => item.name))
      }
    }
  })

  it('awards stars by percentage', () => {
    expect([starsFor(95), starsFor(75), starsFor(45), starsFor(10)]).toEqual([3, 2, 1, 0])
  })
})
