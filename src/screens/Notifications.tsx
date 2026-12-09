import { Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Shell, TopBar, useTitle } from '../components/ui'
import { useApp } from '../store/store'

export function Notifications() {
  useTitle('Notifications')
  const { user, markNotificationsRead } = useApp()
  const navigate = useNavigate()
  useEffect(() => { markNotificationsRead() }, [])
  if (!user) return null
  return (
    <Shell>
      <TopBar back={() => navigate(-1)} title="Notifications" />
      <div className="stack">
        {user.notifications.length === 0 && <p className="tiny">Nothing waiting. We’ll only nudge you about buddies, flex, free time in your week, and sessions you asked for.</p>}
        {user.notifications.map((item) => (
          <Link key={item.id} to={item.href || '/home'} className={item.tone === 'free-time' ? 'card pad stack free-note' : 'card pad stack'}>
            {item.tone === 'free-time' ? <span className="pill">Timetable</span> : null}
            <b>{item.title}</b>
            <p className="tiny">{item.body}</p>
            {item.tone === 'free-time' ? <b>See activities</b> : null}
          </Link>
        ))}
      </div>
    </Shell>
  )
}
