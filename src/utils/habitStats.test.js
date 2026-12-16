import { describe, expect, it } from 'vitest'
import {
  getCurrentStreak,
  getExpectedDayCount,
  getHabitCompletion,
} from './habitStats'

describe('getCurrentStreak', () => {
  it('counts a streak that includes today', () => {
    expect(
      getCurrentStreak(
        ['2025-03-08', '2025-03-09', '2025-03-10'],
        '2025-03-10',
      ),
    ).toBe(3)
  })

  it('counts from yesterday when today has not been checked in', () => {
    expect(
      getCurrentStreak(['2025-03-08', '2025-03-09'], '2025-03-10'),
    ).toBe(2)
  })

  it('stops at a gap in the check-in dates', () => {
    expect(
      getCurrentStreak(['2025-03-08', '2025-03-10'], '2025-03-10'),
    ).toBe(1)
  })

  it('returns zero when there are no check-in dates', () => {
    expect(getCurrentStreak([], '2025-03-10')).toBe(0)
  })
})

describe('getExpectedDayCount', () => {
  it('counts both start and end dates', () => {
    expect(getExpectedDayCount('2025-03-08', '2025-03-10')).toBe(3)
  })

  it('returns zero when the start date is after the end date', () => {
    expect(getExpectedDayCount('2025-03-11', '2025-03-10')).toBe(0)
  })
})

describe('getHabitCompletion', () => {
  it('calculates the completion rate over the eligible date range', () => {
    expect(
      getHabitCompletion(
        {
          createdAt: '2025-03-08',
          checkIns: ['2025-03-08', '2025-03-10'],
        },
        '2025-03-10',
      ),
    ).toEqual({ expectedDays: 3, completedDays: 2, rate: 67 })
  })

  it('returns no rate when the habit was created in the future', () => {
    expect(
      getHabitCompletion(
        {
          createdAt: '2025-03-11',
          checkIns: ['2025-03-11'],
        },
        '2025-03-10',
      ),
    ).toEqual({ expectedDays: 0, completedDays: 0, rate: null })
  })

  it('ignores check-ins before creation and after the end date', () => {
    expect(
      getHabitCompletion(
        {
          createdAt: '2025-03-09',
          checkIns: ['2025-03-08', '2025-03-09', '2025-03-10', '2025-03-11'],
        },
        '2025-03-10',
      ),
    ).toEqual({ expectedDays: 2, completedDays: 2, rate: 100 })
  })
})
