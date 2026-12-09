import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import type { SkillLevel, SportId, TimePref } from '../types'
import { LEVELS, SPORT_ORDER, TIMES } from '../data/options'
import { getSession } from '../data/catalog'
import { matchBuddies, proposedSession } from '../lib/filter'
import { sportLabel } from '../lib/format'
import { Avatar, Button, Shell, useTitle } from '../components/ui'
import { useApp } from '../store/store'

const SPORT_CHOICES: Array<SportId | 'all'> = ['all', 'badminton', 'football', 'tennis', 'basketball', 'running', 'swimming']
const LEVEL_CHOICES: Array<SkillLevel | 'all'> = ['all', 'starting', 'recreational', 'intermediate', 'advanced']
const TIME_CHOICES: Array<TimePref | 'all'> = ['all', 'weekday-mornings', 'weekday-evenings', 'weekends', 'flexible']

function readChoice<T extends string>(value: string | null, allowed: T[], fallback: T): T {
  return value && allowed.includes(value as T) ? (value as T) : fallback
}

export function Buddies() {
  useTitle('Sport buddies')
  const { user, sendInvite } = useApp()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [menu, setMenu] = useState<'sport' | 'level' | 'time' | null>(null)
  if (!user) return null
  const sport = readChoice(params.get('sport'), SPORT_CHOICES, user.preferences.sports[0] ?? 'all')
  const level = readChoice(params.get('level'), LEVEL_CHOICES, user.preferences.level ?? 'all')
  const time = readChoice(params.get('time'), TIME_CHOICES, user.preferences.times[0] ?? 'all')
  const list = matchBuddies(user, { sport, level, time })
  const timeLabel = time === 'all' ? 'Any time' : TIMES.find((item) => item.id === time)?.title
  function choose(key: 'sport' | 'level' | 'time', value: string) {
    const next = new URLSearchParams(params)
    next.set(key, value)
    setParams(next, { replace: true })
    setMenu(null)
  }

  return (
    <Shell nav>
      <div className="stack-lg">
        <div className="seg">
          <button onClick={() => navigate('/explore')}>Sessions</button>
          <button className="on">Buddies</button>
        </div>
        <div className="stack">
          <h1 className="h1">You don’t have to come back alone.</h1>
          <p className="muted">Meet people who enjoy the same sports as you, and play at your pace.</p>
        </div>
        <div className="cluster">
          <button className="chip on" onClick={() => setMenu(menu === 'sport' ? null : 'sport')}>{sport === 'all' ? 'All sports' : sportLabel(sport)} ▾</button>
          <button className="chip on" onClick={() => setMenu(menu === 'level' ? null : 'level')}>{level === 'all' ? 'Any level' : LEVELS.find((item) => item.id === level)?.title} ▾</button>
          <button className="chip on" onClick={() => setMenu(menu === 'time' ? null : 'time')}>{timeLabel} ▾</button>
        </div>
        {menu === 'sport' && <div className="cluster">{SPORT_ORDER.map((item) => <button key={item} className={sport === item ? 'chip navy' : 'chip'} onClick={() => choose('sport', item)}>{sportLabel(item)}</button>)}<button className="chip" onClick={() => choose('sport', 'all')}>All</button></div>}
        {menu === 'level' && <div className="cluster">{LEVELS.map((item) => <button key={item.id} className={level === item.id ? 'chip navy' : 'chip'} onClick={() => choose('level', item.id)}>{item.title}</button>)}<button className="chip" onClick={() => choose('level', 'all')}>Any</button></div>}
        {menu === 'time' && <div className="cluster">{TIMES.map((item) => <button key={item.id} className={time === item.id ? 'chip navy' : 'chip'} onClick={() => choose('time', item.id)}>{item.title}</button>)}<button className="chip" onClick={() => choose('time', 'all')}>Any</button></div>}
        <p className="tiny">Looking for returning buddies? <b style={{ color: 'var(--ink)' }}>{list.length} {list.length === 1 ? 'match' : 'matches'} near campus</b></p>
        <div className="stack">
          {list.map((person, index) => {
            const session = proposedSession(user, person)
            const invite = session ? user.invitations.find((item) => item.buddyId === person.id && item.sessionId === session.id && item.status !== 'declined') : undefined
            const featured = index === 0
            return (
              <article key={person.id} className="person-card">
                <div className="between">
                  <div className="cluster">
                    <Avatar src={person.avatar} name={person.name} size={featured ? 64 : 48} />
                    <div>
                      <b>{person.name}, {person.age}</b>
                      <div className="tiny">{person.sportLabel} · {person.levelLabel}</div>
                      <div className="tiny">{person.distanceKm} km away · Campus area</div>
                    </div>
                  </div>
                  <span className="compat">{person.compatibility}%</span>
                </div>
                {featured && person.breakNote && <div className="green-box"><b>{person.breakNote}</b><span className="tiny">{person.availability}</span></div>}
                <p className="quote">“{person.quote}”</p>
                {featured && <div className="cluster">{person.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}</div>}
                <div className="between">
                  <Link className="btn btn-outline btn-sm" to={`/buddies/${person.id}`}>View Profile</Link>
                  <Button size="sm" variant="navy" disabled={!session || Boolean(invite)} onClick={() => session && sendInvite(person.id, session.id)}>
                    {invite ? (invite.status === 'accepted' ? 'Accepted' : 'Pending') : 'Invite to Session'}
                  </Button>
                </div>
                {session && <p className="tiny">Shared idea: {getSession(session.id)?.name}</p>}
              </article>
            )
          })}
          {list.length === 0 && <div className="empty card pad"><b>No one fits these filters right now.</b><p className="tiny">Widening the day or the level usually helps. People here are also coming back.</p></div>}
        </div>
      </div>
    </Shell>
  )
}
