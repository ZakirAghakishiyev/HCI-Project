import { useNavigate, useSearchParams } from 'react-router-dom'
import { ButtonLink, SessionCard, Shell, TopBar, useTitle } from '../components/ui'
import { useApp } from '../store/store'
import { sessionsDuring } from '../lib/schedule'
import { whenRange } from '../lib/format'
import { assessSessionWeather } from '../lib/weather/assessment'
import { useWeather } from '../hooks/useWeather'

export function FreeActivities() {
  useTitle('Possible activities')
  const { user } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const start = params.get('start') ?? ''
  const end = params.get('end') ?? ''
  const { forecast, error, loading } = useWeather(user?.area)
  if (!user) return null

  const startDate = new Date(start)
  const endDate = new Date(end)
  const valid = start && end && !Number.isNaN(startDate.getTime()) && !Number.isNaN(endDate.getTime()) && endDate > startDate
  const passed = valid && endDate.getTime() <= Date.now()
  const list = valid && !passed ? sessionsDuring(user, start, end) : []
  const sports = new Set(user.preferences.sports)
  const preferred = sports.size ? list.filter((session) => sports.has(session.sport)) : list
  const others = sports.size ? list.filter((session) => !sports.has(session.sport)) : []
  const split = preferred.length > 0 && others.length > 0

  return (
    <Shell footer={<ButtonLink to="/schedule" variant="outline" block>Back to my timetable</ButtonLink>}>
      <TopBar back={() => navigate(-1)} title="Possible activities" />
      <div className="stack-lg">
        {!valid ? (
          <div className="empty">
            <b>That timeslot is missing.</b>
            <p className="tiny">Open your timetable and pick a free window again.</p>
          </div>
        ) : passed ? (
          <div className="empty">
            <b>That free window has passed.</b>
            <p className="tiny">Your timetable will spot the next open slot.</p>
          </div>
        ) : (
          <>
            <section className="navy-card">
              <div className="kicker" style={{ color: 'var(--lime)' }}>Free in your timetable</div>
              <h1 className="h2">{whenRange(start, end)}</h1>
              <p>{list.length === 1 ? '1 activity fits' : `${list.length} activities fit`} this open slot, around the plans you already added.</p>
            </section>
            {list.length === 0 ? (
              <div className="empty">
                <b>Nothing listed fits this window anymore.</b>
                <p className="tiny">Your price, distance, or plans may have filled it. Try another hour, or browse the full list.</p>
                <ButtonLink to="/explore" variant="navy">Explore sessions</ButtonLink>
              </div>
            ) : (
              <>
                {split ? <h2 className="section-label">Matches your sports</h2> : <h2 className="section-label">In this window</h2>}
                <div className="stack">
                  {preferred.map((session) => (
                    <SessionCard
                      key={session.id}
                      session={session}
                      weather={loading ? null : assessSessionWeather(session, forecast, Boolean(error))}
                      forecast={forecast}
                      booked={user.bookings.some((booking) => booking.sessionId === session.id && booking.status === 'upcoming')}
                    />
                  ))}
                </div>
                {split ? (
                  <>
                    <h2 className="section-label">Also in this window</h2>
                    <div className="stack">
                      {others.map((session) => (
                        <SessionCard
                          key={session.id}
                          session={session}
                          weather={loading ? null : assessSessionWeather(session, forecast, Boolean(error))}
                          forecast={forecast}
                          booked={user.bookings.some((booking) => booking.sessionId === session.id && booking.status === 'upcoming')}
                        />
                      ))}
                    </div>
                  </>
                ) : null}
              </>
            )}
          </>
        )}
      </div>
    </Shell>
  )
}
