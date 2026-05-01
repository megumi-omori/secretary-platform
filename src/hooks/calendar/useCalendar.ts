'use client'

import { useState, useMemo, useCallback } from 'react'
import type { ViewMode } from '@/components/calendar/types'
import {
  getCalendarDays, getWeekDays,
  formatMonthYear, formatWeekRange, formatDayLabel,
  isSameDay,
} from '@/components/calendar/types'

export function useCalendar() {
  const today = useMemo(() => new Date(), [])

  const [viewMode, setViewMode] = useState<ViewMode>('month')

  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); return d
  })
  const [weekBase, setWeekBase] = useState<Date>(() => {
    const d = new Date(); d.setDate(d.getDate() - d.getDay()); d.setHours(0, 0, 0, 0); return d
  })
  const [currentDay, setCurrentDay] = useState<Date>(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0); return d
  })

  const calendarDays = useMemo(
    () => getCalendarDays(currentMonth.getFullYear(), currentMonth.getMonth()),
    [currentMonth],
  )
  const weekDays = useMemo(() => getWeekDays(weekBase), [weekBase])

  const getCurrentRange = useCallback((): [Date, Date] => {
    if (viewMode === 'month') {
      const y = currentMonth.getFullYear(); const m = currentMonth.getMonth()
      return [new Date(y, m, 1), new Date(y, m + 1, 0, 23, 59, 59)]
    }
    if (viewMode === 'week') {
      const end = new Date(weekBase); end.setDate(end.getDate() + 6); end.setHours(23, 59, 59, 999)
      return [weekBase, end]
    }
    const start = new Date(currentDay); start.setHours(0, 0, 0, 0)
    const end   = new Date(currentDay); end.setHours(23, 59, 59, 999)
    return [start, end]
  }, [viewMode, currentMonth, weekBase, currentDay])

  const goToPrev = useCallback(() => {
    if (viewMode === 'month')
      setCurrentMonth((p) => { const d = new Date(p); d.setMonth(d.getMonth() - 1); return d })
    else if (viewMode === 'week')
      setWeekBase((p) => { const d = new Date(p); d.setDate(d.getDate() - 7); return d })
    else
      setCurrentDay((p) => { const d = new Date(p); d.setDate(d.getDate() - 1); return d })
  }, [viewMode])

  const goToNext = useCallback(() => {
    if (viewMode === 'month')
      setCurrentMonth((p) => { const d = new Date(p); d.setMonth(d.getMonth() + 1); return d })
    else if (viewMode === 'week')
      setWeekBase((p) => { const d = new Date(p); d.setDate(d.getDate() + 7); return d })
    else
      setCurrentDay((p) => { const d = new Date(p); d.setDate(d.getDate() + 1); return d })
  }, [viewMode])

  const goToToday = useCallback(() => {
    if (viewMode === 'month') {
      const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); setCurrentMonth(d)
    } else if (viewMode === 'week') {
      const d = new Date(); d.setDate(d.getDate() - d.getDay()); d.setHours(0, 0, 0, 0); setWeekBase(d)
    } else {
      const d = new Date(); d.setHours(0, 0, 0, 0); setCurrentDay(d)
    }
  }, [viewMode])

  const isOnToday =
    viewMode === 'month'
      ? today.getFullYear() === currentMonth.getFullYear() && today.getMonth() === currentMonth.getMonth()
      : viewMode === 'week'
      ? isSameDay(weekDays[0], getWeekDays(today)[0])
      : isSameDay(currentDay, today)

  const navigationLabel =
    viewMode === 'month' ? formatMonthYear(currentMonth)
    : viewMode === 'week' ? formatWeekRange(weekDays)
    : formatDayLabel(currentDay)

  return {
    today,
    viewMode, setViewMode,
    currentMonth, weekBase, currentDay,
    calendarDays, weekDays,
    getCurrentRange,
    goToPrev, goToNext, goToToday,
    isOnToday, navigationLabel,
  }
}
