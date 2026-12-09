import type { AppNotification, ScheduleBlock, ScheduleKind, Session, User } from '../types'
import { sessions } from '../data/catalog'
import { onWeekday, startOfWeek } from './dates'
import { uid, whenRange } from './format'

export const DAY_START_HOUR = 8
export const DAY_END_HOUR = 21
const MIN_GAP_MS = 60 * 60 * 1000
const HORIZON_DAYS = 12

export const SCHEDULE_KINDS: { id: ScheduleKind; label: string; title: string }[] = [
  { id: 'class', label: 'Lecture', title: 'Lecture' },
  { id: 'study', label: 'Study', title: 'Study' },
  { id: 'work', label: 'Shift', title: 'Shift' },
  { id: 'social', label: 'Social', title: 'Plans' },
  { id: 'errand', label: 'Errand', title: 'Errand' },
  { id: 'personal', label: 'Personal', title: 'Personal' },
]

export interface FreeWindow {
  key: string
  startsAt: string
  endsAt: string
}

export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

export function weekDays(weekOffset: number, now = new Date()): Date[] {
  const start = startOfWeek(now)
  start.setDate(start.getDate() + weekOffset * 7)
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start)
    day.setDate(start.getDate() + index)
    return day
  })
}

export function blocksOnDay(blocks: ScheduleBlock[], day: Date): ScheduleBlock[] {
  const key = dayKey(day)
  return blocks
    .filter((block) => dayKey(new Date(block.startsAt)) === key)
    .sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt))
}

interface Span {
  start: Date
  end: Date
}

function overlaps(start: Date, end: Date, otherStart: string, otherEnd: string): boolean {
  return start.getTime() < +new Date(otherEnd) && end.getTime() > +new Date(otherStart)
}

export function activityIssue(
  user: User,
  input: { title: string; startsAt: string; endsAt: string },
  ignoreId?: string,
): string | null {
  if (input.title.trim().length < 2) return 'Give this activity a short name.'
  const start = new Date(input.startsAt)
  const end = new Date(input.endsAt)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) return 'Pick a finish time after the start.'
  if (end.getTime() - start.getTime() < 30 * 60 * 1000) return 'Give it at least 30 minutes.'
  const startMins = start.getHours() * 60 + start.getMinutes()
  const endMins = end.getHours() * 60 + end.getMinutes()
  if (dayKey(start) !== dayKey(end) || startMins < DAY_START_HOUR * 60 || endMins > DAY_END_HOUR * 60) {
    return 'Keep activities between 8:00 am and 9:00 pm.'
  }
  const clash = user.schedule.find((block) => block.id !== ignoreId && overlaps(start, end, block.startsAt, block.endsAt))
  if (clash) return `That overlaps ${clash.title}. Try a shorter time.`
  const booking = user.bookings.find((item) => item.status === 'upcoming' && overlaps(start, end, item.snapshot.startsAt, item.snapshot.endsAt))
  if (booking) return `You already have ${booking.snapshot.name} then.`
  return null
}

function dayBounds(day: Date): Span {
  const start = new Date(day)
  start.setHours(DAY_START_HOUR, 0, 0, 0)
  const end = new Date(day)
  end.setHours(DAY_END_HOUR, 0, 0, 0)
  return { start, end }
}

function mergeSpans(spans: Span[]): Span[] {
  const sorted = spans
    .filter((span) => span.end > span.start)
    .sort((a, b) => a.start.getTime() - b.start.getTime())
  const merged: Span[] = []
  for (const span of sorted) {
    const last = merged[merged.length - 1]
    if (!last || span.start > last.end) merged.push({ start: new Date(span.start), end: new Date(span.end) })
    else if (span.end > last.end) last.end = new Date(span.end)
  }
  return merged
}

function gapsOnDay(day: Date, busy: Span[], now: Date): Span[] {
  const bounds = dayBounds(day)
  if (bounds.end <= now) return []
  const cursorStart = new Date(Math.max(bounds.start.getTime(), now.getTime()))
  const clipped = busy
    .map((span) => ({
      start: new Date(Math.max(span.start.getTime(), bounds.start.getTime())),
      end: new Date(Math.min(span.end.getTime(), bounds.end.getTime())),
    }))
    .filter((span) => span.end > span.start)
  const merged = mergeSpans(clipped)
  const gaps: Span[] = []
  let cursor = cursorStart
  for (const span of merged) {
    if (span.end <= cursor) continue
    if (span.start > cursor && span.start.getTime() - cursor.getTime() >= MIN_GAP_MS) {
      gaps.push({ start: new Date(cursor), end: new Date(span.start) })
    }
    if (span.end > cursor) cursor = new Date(span.end)
  }
  if (bounds.end > cursor && bounds.end.getTime() - cursor.getTime() >= MIN_GAP_MS) {
    gaps.push({ start: new Date(cursor), end: new Date(bounds.end) })
  }
  return gaps
}

function busyOnDay(user: User, day: Date): Span[] {
  const key = dayKey(day)
  const fromSchedule = user.schedule
    .filter((block) => dayKey(new Date(block.startsAt)) === key)
    .map((block) => ({ start: new Date(block.startsAt), end: new Date(block.endsAt) }))
  const fromBookings = user.bookings
    .filter((booking) => booking.status === 'upcoming' && dayKey(new Date(booking.snapshot.startsAt)) === key)
    .map((booking) => ({ start: new Date(booking.snapshot.startsAt), end: new Date(booking.snapshot.endsAt) }))
  return [...fromSchedule, ...fromBookings]
}

function sessionFits(user: User, session: Session, gapStart: number, gapEnd: number, now: number): boolean {
  const start = +new Date(session.startsAt)
  const end = +new Date(session.endsAt)
  if (start < Math.max(gapStart, now) || end > gapEnd) return false
  if (session.price > user.preferences.maxPrice + 0.001) return false
  if (user.preferences.maxDistance < 5 && session.distanceKm > user.preferences.maxDistance + 0.05) return false
  if (user.bookings.some((booking) => booking.status === 'upcoming' && booking.sessionId === session.id)) return false
  const clashes = busyOnDay(user, new Date(session.startsAt)).some((span) => start < span.end.getTime() && end > span.start.getTime())
  return !clashes
}

/** Sessions that fit entirely inside a free window, preferred sports first. */
export function sessionsDuring(user: User, startsAt: string, endsAt: string, now = new Date()): Session[] {
  const gapStart = +new Date(startsAt)
  const gapEnd = +new Date(endsAt)
  if (Number.isNaN(gapStart) || Number.isNaN(gapEnd) || gapEnd <= gapStart) return []
  const sports = user.preferences.sports
  return sessions
    .filter((session) => sessionFits(user, session, gapStart, gapEnd, now.getTime()))
    .sort((a, b) => {
      const aPreferred = sports.length === 0 || sports.includes(a.sport) ? 0 : 1
      const bPreferred = sports.length === 0 || sports.includes(b.sport) ? 0 : 1
      if (aPreferred !== bPreferred) return aPreferred - bPreferred
      return +new Date(a.startsAt) - +new Date(b.startsAt) || a.rank - b.rank
    })
}

/**
 * The next open stretch on a day the user has actually filled in.
 * Days they have not described are left alone — an empty day is not the same as a free day.
 * A sport they already play is preferred, then the soonest window.
 */
export function findSuggestibleWindow(user: User, now = new Date()): FreeWindow | null {
  if (!user.schedule.length) return null
  const sports = user.preferences.sports
  const candidates: { start: number; fitting: Session[] }[] = []

  for (let offset = 0; offset < HORIZON_DAYS; offset += 1) {
    const day = new Date(now)
    day.setHours(12, 0, 0, 0)
    day.setDate(day.getDate() + offset)
    const key = dayKey(day)
    if (!user.schedule.some((block) => dayKey(new Date(block.startsAt)) === key)) continue
    if (user.bookings.some((booking) => booking.status === 'upcoming' && dayKey(new Date(booking.snapshot.startsAt)) === key)) continue
    for (const gap of gapsOnDay(day, busyOnDay(user, day), now)) {
      const fitting = sessionsDuring(user, gap.start.toISOString(), gap.end.toISOString(), now)
      if (!fitting.length) continue
      candidates.push({ start: gap.start.getTime(), fitting })
    }
  }

  candidates.sort((a, b) => {
    const aPreferred = a.fitting.some((session) => sports.length === 0 || sports.includes(session.sport))
    const bPreferred = b.fitting.some((session) => sports.length === 0 || sports.includes(session.sport))
    if (aPreferred !== bPreferred) return aPreferred ? -1 : 1
    return a.start - b.start
  })

  const best = candidates[0]
  if (!best) return null
  const startsAt = new Date(Math.min(...best.fitting.map((session) => +new Date(session.startsAt)))).toISOString()
  const endsAt = new Date(Math.max(...best.fitting.map((session) => +new Date(session.endsAt)))).toISOString()
  return { key: `${startsAt}|${endsAt}`, startsAt, endsAt }
}

export function activitiesPath(window: { startsAt: string; endsAt: string }): string {
  const params = new URLSearchParams({ start: window.startsAt, end: window.endsAt })
  return `/schedule/activities?${params.toString()}`
}

export function freeWindowNotification(window: FreeWindow): AppNotification {
  return {
    id: uid('note'),
    title: 'Free time spotted',
    body: `${whenRange(window.startsAt, window.endsAt)} is open in your timetable. Would you like to see possible activities?`,
    createdAt: new Date().toISOString(),
    read: false,
    href: activitiesPath(window),
    tone: 'free-time',
  }
}

interface Seed {
  id: string
  dow: number
  hour: number
  minute?: number
  minutes: number
  title: string
  kind: ScheduleKind
}

const STUDENT_WEEK: Seed[] = [
  { id: 'mon-lec', dow: 1, hour: 9, minutes: 180, title: 'Lectures', kind: 'class' },
  { id: 'mon-sem', dow: 1, hour: 14, minutes: 120, title: 'Seminar', kind: 'class' },
  { id: 'tue-lec', dow: 2, hour: 9, minutes: 150, title: 'Lectures', kind: 'class' },
  { id: 'tue-study', dow: 2, hour: 13, minutes: 180, title: 'Study group', kind: 'study' },
  { id: 'tue-dinner', dow: 2, hour: 19, minutes: 90, title: 'Dinner with flatmates', kind: 'social' },
  { id: 'wed-lec', dow: 3, hour: 9, minutes: 180, title: 'Lectures', kind: 'class' },
  { id: 'wed-shop', dow: 3, hour: 14, minutes: 120, title: 'Workshop', kind: 'class' },
  { id: 'thu-lec', dow: 4, hour: 10, minutes: 180, title: 'Lectures', kind: 'class' },
  { id: 'thu-lab', dow: 4, hour: 14, minutes: 180, title: 'Lab', kind: 'study' },
  { id: 'fri-lec', dow: 5, hour: 9, minutes: 180, title: 'Lectures', kind: 'class' },
  { id: 'fri-shift', dow: 5, hour: 13, minutes: 150, title: 'Cafe shift', kind: 'work' },
  { id: 'sat-coffee', dow: 6, hour: 14, minutes: 120, title: 'Coffee with Maya', kind: 'social' },
  { id: 'sun-brunch', dow: 0, hour: 9, minutes: 150, title: 'Brunch', kind: 'social' },
  { id: 'sun-shop', dow: 0, hour: 16, minutes: 90, title: 'Food shop', kind: 'errand' },
]

/** A filled student week for the sample account, this week and the next. */
export function studentWeekSchedule(): ScheduleBlock[] {
  const blocks: ScheduleBlock[] = []
  for (const week of [0, 1]) {
    for (const item of STUDENT_WEEK) {
      const start = onWeekday(-week, item.dow, item.hour, item.minute ?? 0)
      const end = new Date(start.getTime() + item.minutes * 60 * 1000)
      blocks.push({
        id: `${item.id}-w${week}`,
        title: item.title,
        kind: item.kind,
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
        source: 'manual',
      })
    }
  }
  return blocks
}
