function getCalendarDayNumber(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000)
}

function addCalendarDays(dateString, amount) {
  const date = new Date(getCalendarDayNumber(dateString) * 86_400_000)
  date.setUTCDate(date.getUTCDate() + amount)
  return date.toISOString().slice(0, 10)
}

export function getCurrentStreak(checkIns, todayDate) {
  const dates = new Set(checkIns)
  let date = dates.has(todayDate) ? todayDate : addCalendarDays(todayDate, -1)

  if (!dates.has(date)) return 0

  let streak = 0
  while (dates.has(date)) {
    streak += 1
    date = addCalendarDays(date, -1)
  }
  return streak
}

export function getExpectedDayCount(startDate, endDate) {
  if (startDate > endDate) return 0
  return getCalendarDayNumber(endDate) - getCalendarDayNumber(startDate) + 1
}

export function getHabitCompletion(habit, endDate) {
  const expectedDays = getExpectedDayCount(habit.createdAt, endDate)
  const completedDays = habit.checkIns.filter(
    (date) => date >= habit.createdAt && date <= endDate,
  ).length

  return {
    expectedDays,
    completedDays,
    rate:
      expectedDays > 0
        ? Math.round((completedDays / expectedDays) * 100)
        : null,
  }
}
