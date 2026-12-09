import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight, Plus } from 'lucide-react'
import type { ScheduleBlock, ScheduleKind, ScheduleSource } from '../types'
import { Button, Sheet, Shell, TopBar, useTitle } from '../components/ui'
import { useApp } from '../store/store'
import {
  DAY_END_HOUR,
  DAY_START_HOUR,
  SCHEDULE_KINDS,
  activitiesPath,
  blocksOnDay,
  dayKey,
  findSuggestibleWindow,
  weekDays,
  type FreeWindow,
} from '../lib/schedule'
import { clock, dayMonth, durationLabel, shortWeekday, weekday, whenRange } from '../lib/format'
import { startOfWeek } from '../lib/dates'

const HOUR_PX = 52
type ProviderId = Exclude<ScheduleSource, 'manual'>

const PROVIDERS: { id: ProviderId; name: string; short: string }[] = [
  { id: 'apple', name: 'Apple Calendar', short: 'Apple' },
  { id: 'google', name: 'Google Calendar', short: 'Google' },
  { id: 'microsoft', name: 'Microsoft Calendar', short: 'Microsoft' },
]

interface Draft {
  id?: string
  title: string
  kind: ScheduleKind
  startsAt: string
  endsAt: string
}

function initialFocus(free: FreeWindow | null): { week: number; day: number } {
  const today = new Date()
  const todayIndex = (today.getDay() + 6) % 7
  if (!free) return { week: 0, day: todayIndex }
  const when = new Date(free.startsAt)
  const diff = Math.round((startOfWeek(when).getTime() - startOfWeek(today).getTime()) / (7 * 86400000))
  if (diff < 0 || diff > 1) return { week: 0, day: todayIndex }
  return { week: diff, day: (when.getDay() + 6) % 7 }
}

function AppleMark() {
  return (
    <svg className="sync-mark" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M16.4 12.6c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.6-1.7-3.2-1.7-1.3-.1-2.6.8-3.3.8s-1.7-.8-2.8-.7c-1.5.1-2.8.8-3.5 2.1-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7s1.6.7 2.8.7 1.9-1.1 2.6-2.1c.8-1.2 1.1-2.3 1.2-2.4-.1 0-2.2-.9-2.3-3.3zM14.7 6.3c.6-.7 1-1.7.9-2.7-1 .1-2.1.6-2.7 1.4-.6.7-1.1 1.7-.9 2.6 1 .1 2.1-.5 2.7-1.3z" />
    </svg>
  )
}

function GoogleMark() {
  return (
    <svg className="sync-mark" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" />
      <path fill="#34A853" d="M12 22c2.7 0 5-0.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" />
      <path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1A10 10 0 0 0 2 12c0 1.6.4 3.1 1.1 4.6l3.3-2.6z" />
      <path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8C16.9 2.9 14.7 2 12 2A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.4 3-4.1 5.6-4.1z" />
    </svg>
  )
}

function MicrosoftMark() {
  return (
    <svg className="sync-mark" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#F25022" d="M3 3h8.2v8.2H3z" />
      <path fill="#7FBA00" d="M12.8 3H21v8.2h-8.2z" />
      <path fill="#00A4EF" d="M3 12.8h8.2V21H3z" />
      <path fill="#FFB900" d="M12.8 12.8H21V21h-8.2z" />
    </svg>
  )
}

function ProviderMark({ id }: { id: ProviderId }) {
  if (id === 'apple') return <AppleMark />
  if (id === 'google') return <GoogleMark />
  return <MicrosoftMark />
}

export function Schedule() {
  useTitle('Your week')
  const { user, addScheduleBlock, updateScheduleBlock, removeScheduleBlock } = useApp()
  const navigate = useNavigate()
  const free = user ? findSuggestibleWindow(user) : null
  const [focus] = useState(() => initialFocus(free))
  const [weekOffset, setWeekOffset] = useState(focus.week)
  const [dayIndex, setDayIndex] = useState(focus.day)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [provider, setProvider] = useState<ProviderId | null>(null)
  const [error, setError] = useState('')
  if (!user) return null

  const days = weekDays(weekOffset)
  const day = days[dayIndex] ?? days[0]
  const blocks = blocksOnDay(user.schedule, day)
  const bookings = user.bookings.filter(
    (booking) => booking.status !== 'cancelled' && dayKey(new Date(booking.snapshot.startsAt)) === dayKey(day),
  )
  const providerInfo = PROVIDERS.find((item) => item.id === provider)
  const draftMinutes = draft ? Math.round((+new Date(draft.endsAt) - +new Date(draft.startsAt)) / 60000) : 60
  const draftCap = draft ? (() => {
    const start = new Date(draft.startsAt)
    const cap = new Date(start)
    cap.setHours(DAY_END_HOUR, 0, 0, 0)
    return Math.floor((cap.getTime() - start.getTime()) / 60000)
  })() : 120

  function openHour(hour: number) {
    const start = new Date(day)
    start.setHours(hour, 0, 0, 0)
    const end = new Date(start.getTime() + 60 * 60000)
    const cap = new Date(start)
    cap.setHours(DAY_END_HOUR, 0, 0, 0)
    setError('')
    setDraft({
      title: 'Lecture',
      kind: 'class',
      startsAt: start.toISOString(),
      endsAt: (end > cap ? cap : end).toISOString(),
    })
  }

  function openBlock(block: ScheduleBlock) {
    setError('')
    setDraft({ id: block.id, title: block.title, kind: block.kind, startsAt: block.startsAt, endsAt: block.endsAt })
  }

  function pickKind(kind: ScheduleKind) {
    if (!draft) return
    const defaults = new Set(SCHEDULE_KINDS.map((item) => item.title))
    const preset = SCHEDULE_KINDS.find((item) => item.id === kind)?.title ?? draft.title
    const title = !draft.title.trim() || defaults.has(draft.title.trim()) ? preset : draft.title
    setDraft({ ...draft, kind, title })
    setError('')
  }

  function pickDuration(minutes: number) {
    if (!draft || minutes > draftCap) return
    const end = new Date(new Date(draft.startsAt).getTime() + minutes * 60000)
    setDraft({ ...draft, endsAt: end.toISOString() })
    setError('')
  }

  function saveDraft() {
    if (!draft) return
    const input = { title: draft.title, kind: draft.kind, startsAt: draft.startsAt, endsAt: draft.endsAt }
    const message = draft.id ? updateScheduleBlock(draft.id, input) : addScheduleBlock(input)
    if (message) {
      setError(message)
      return
    }
    setDraft(null)
  }

  const hours = Array.from({ length: DAY_END_HOUR - DAY_START_HOUR }, (_, index) => DAY_START_HOUR + index)
  const dayStart = new Date(day)
  dayStart.setHours(DAY_START_HOUR, 0, 0, 0)
  const showNow = dayKey(day) === dayKey(new Date())
  const nowTop = ((Date.now() - dayStart.getTime()) / 3600000) * HOUR_PX
  const freeOnDay = free && dayKey(new Date(free.startsAt)) === dayKey(day)

  function place(startsAt: string, endsAt: string) {
    const start = new Date(Math.max(+new Date(startsAt), dayStart.getTime()))
    const endLimit = new Date(day)
    endLimit.setHours(DAY_END_HOUR, 0, 0, 0)
    const end = new Date(Math.min(+new Date(endsAt), endLimit.getTime()))
    if (end <= start) return null
    return {
      top: ((start.getTime() - dayStart.getTime()) / 3600000) * HOUR_PX,
      height: Math.max(28, ((end.getTime() - start.getTime()) / 3600000) * HOUR_PX - 4),
    }
  }

  return (
    <Shell
      nav
      overlay={
        providerInfo ? (
          <Sheet title={providerInfo.name} onClose={() => setProvider(null)}>
            <div className="cluster"><ProviderMark id={providerInfo.id} /><span className="pill">Coming soon</span></div>
            <p className="help">Syncing from {providerInfo.name} is coming. You’ll be able to bring lectures, shifts, and the rest of your week in automatically.</p>
            <p className="help">For now, tap an open hour and add what you’re doing.</p>
            <Button onClick={() => setProvider(null)}>Add timeslots instead</Button>
          </Sheet>
        ) : draft ? (
          <Sheet title={draft.id ? 'Edit activity' : 'Add to this hour'} onClose={() => setDraft(null)}>
            <p className="tiny">{whenRange(draft.startsAt, draft.endsAt)}</p>
            <label className="field">
              <span>What is it?</span>
              <input
                value={draft.title}
                onChange={(event) => { setDraft({ ...draft, title: event.target.value }); setError('') }}
                placeholder="Lecture, shift, study…"
              />
            </label>
            <div className="cluster">
              {SCHEDULE_KINDS.map((item) => (
                <button key={item.id} type="button" className={draft.kind === item.id ? 'chip on' : 'chip'} onClick={() => pickKind(item.id)}>{item.label}</button>
              ))}
            </div>
            <div className="kicker">How long</div>
            <div className="cluster">
              {[30, 60, 90, 120].map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  className={draftMinutes === minutes ? 'chip on' : 'chip'}
                  disabled={minutes > draftCap}
                  onClick={() => pickDuration(minutes)}
                >
                  {durationLabel(minutes)}
                </button>
              ))}
            </div>
            {error ? <p className="err" role="alert">{error}</p> : null}
            <Button onClick={saveDraft}>{draft.id ? 'Save changes' : 'Add to my week'}</Button>
            {draft.id ? (
              <Button variant="outline" onClick={() => { removeScheduleBlock(draft.id!); setDraft(null) }}>Remove</Button>
            ) : null}
          </Sheet>
        ) : null
      }
    >
      <div className="stack-lg">
        <TopBar back={() => navigate(-1)} title="Your week" />
        <p className="tiny">Tap an open hour to add lectures, shifts, study, and other plans. Booked sessions stay on the week so free time is real.</p>

        <section className="stack">
          <div className="between">
            <h2 className="section-label">Sync a calendar</h2>
            <span className="pill">Coming soon</span>
          </div>
          <div className="sync-grid">
            {PROVIDERS.map((item) => (
              <button key={item.id} type="button" className="sync-btn" aria-label={`Sync from ${item.name}`} onClick={() => setProvider(item.id)}>
                <ProviderMark id={item.id} />
                <b>{item.short}</b>
                <small>Sync</small>
              </button>
            ))}
          </div>
        </section>

        {free ? (
          <Link to={activitiesPath(free)} className="free-banner">
            <span>
              <b>Free time spotted</b>
              <p>{whenRange(free.startsAt, free.endsAt)} is open in your timetable. Would you like to see possible activities?</p>
            </span>
            <ChevronRight size={18} />
          </Link>
        ) : user.schedule.length === 0 ? (
          <div className="notice">
            <b>Build your week</b>
            <p className="tiny">Add a few plans and we’ll point out a free window with activities that fit.</p>
          </div>
        ) : null}

        <div className="seg">
          <button type="button" className={weekOffset === 0 ? 'on' : ''} onClick={() => setWeekOffset(0)}>This week</button>
          <button type="button" className={weekOffset === 1 ? 'on' : ''} onClick={() => setWeekOffset(1)}>Next week</button>
        </div>

        <div className="day-strip" role="tablist" aria-label="Days">
          {days.map((date, index) => {
            const key = dayKey(date)
            const count = blocksOnDay(user.schedule, date).length
            const selected = index === dayIndex
            const isFree = free ? dayKey(new Date(free.startsAt)) === key : false
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                className={['day-btn', selected ? 'on' : '', isFree ? 'free' : ''].filter(Boolean).join(' ')}
                onClick={() => setDayIndex(index)}
              >
                <small>{shortWeekday(date).slice(0, 3)}</small>
                <b>{date.getDate()}</b>
                {count > 0 ? <i className="mark" /> : <i className="mark ghost" />}
              </button>
            )
          })}
        </div>

        <div className="between">
          <div>
            <h2 className="section-label">{weekday(day)}</h2>
            <p className="tiny">{dayMonth(day)} · tap an open hour</p>
          </div>
        </div>

        <div className="day-cal">
            {hours.map((hour) => {
              const labelDate = new Date(day)
              labelDate.setHours(hour, 0, 0, 0)
              const label = clock(labelDate)
              return (
                <div key={hour} className="hour-row">
                  <div className="hour-label">{label}</div>
                  <button type="button" className="hour-slot" aria-label={`Add an activity at ${label}`} onClick={() => openHour(hour)}>
                    <Plus size={14} />
                  </button>
                </div>
              )
            })}
          <div className="block-layer">
            {showNow && nowTop > 0 && nowTop < hours.length * HOUR_PX ? <div className="now-line" style={{ top: nowTop }} /> : null}
            {blocks.map((block) => {
              const box = place(block.startsAt, block.endsAt)
              if (!box) return null
              return (
                <button
                  key={block.id}
                  type="button"
                  className={`cal-block kind-${block.kind}`}
                  style={{ top: box.top + 2, height: box.height }}
                  onClick={() => openBlock(block)}
                >
                  <b>{block.title}</b>
                  <span>{clock(new Date(block.startsAt))}–{clock(new Date(block.endsAt))}</span>
                </button>
              )
            })}
            {bookings.map((booking) => {
              const box = place(booking.snapshot.startsAt, booking.snapshot.endsAt)
              if (!box) return null
              return (
                <Link
                  key={booking.id}
                  to={`/sessions/${booking.sessionId}`}
                  className="cal-block kind-play"
                  style={{ top: box.top + 2, height: box.height }}
                >
                  <b>{booking.snapshot.name}</b>
                  <span>{booking.status === 'upcoming' ? 'Booked' : 'Played'}</span>
                </Link>
              )
            })}
            {freeOnDay && free ? (() => {
              const box = place(free.startsAt, free.endsAt)
              if (!box) return null
              return (
                <Link to={activitiesPath(free)} className="cal-free" style={{ top: box.top + 4 }} aria-label={`See possible activities ${whenRange(free.startsAt, free.endsAt)}`}>
                  Free · see activities
                </Link>
              )
            })() : null}
          </div>
        </div>
      </div>
    </Shell>
  )
}
