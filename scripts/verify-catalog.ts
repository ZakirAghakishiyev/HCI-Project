import { hosts, people, sessions, venues } from '../src/data/catalog'
import { createAlex } from '../src/lib/user'
import { findSuggestibleWindow, sessionsDuring } from '../src/lib/schedule'
import { dayBucket } from '../src/lib/dates'
import { matchBuddies } from '../src/lib/filter'
import type { DayBucket, SkillLevel, SportId, TimePref } from '../src/types'

const sports: SportId[] = ['badminton', 'football', 'tennis', 'basketball', 'running', 'swimming']
const levels: SkillLevel[] = ['starting', 'recreational', 'intermediate', 'advanced']
const days: DayBucket[] = ['mon-wed', 'thursday', 'friday', 'weekends']
const times: TimePref[] = ['weekday-mornings', 'weekday-evenings', 'weekends', 'flexible']
const problems: string[] = []

function fail(message: string) {
  problems.push(message)
}

const venueIds = new Set(venues.map((venue) => venue.id))
const hostIds = new Set(hosts.map((host) => host.id))
const personIds = new Set(people.map((person) => person.id))
const sessionIds = new Set<string>()

if (people.length < 34) fail(`expected at least 34 buddies, found ${people.length}`)
if (sessions.length < 75) fail(`expected at least 75 sessions, found ${sessions.length}`)

for (const person of people) {
  if (personIds.size !== people.length) break
  if (!person.name || person.age < 18) fail(`buddy ${person.id} needs an adult age`)
  if (!person.sports.length) fail(`buddy ${person.id} has no sport`)
  if (!person.discoverable) fail(`buddy ${person.id} is hidden`)
}
if (new Set(people.map((person) => person.id)).size !== people.length) fail('duplicate buddy ids')

for (const session of sessions) {
  if (sessionIds.has(session.id)) fail(`duplicate session ${session.id}`)
  sessionIds.add(session.id)
  if (!venueIds.has(session.venueId)) fail(`${session.id} venue ${session.venueId}`)
  if (!hostIds.has(session.hostId)) fail(`${session.id} host ${session.hostId}`)
  for (const personId of session.attendeeIds) {
    if (!personIds.has(personId)) fail(`${session.id} attendee ${personId}`)
  }
  const price = Math.round((session.courtFee + session.equipmentFee) * 100) / 100
  if (Math.abs(price - session.price) > 0.001) fail(`${session.id} price ${session.price} != ${price}`)
  if (+new Date(session.endsAt) <= +new Date(session.startsAt)) fail(`${session.id} ends before it starts`)
  if (session.minutes < 15 || session.minutes > 120) fail(`${session.id} odd duration ${session.minutes}`)
}

for (const sport of sports) {
  const sportSessions = sessions.filter((session) => session.sport === sport)
  if (sportSessions.length < 8) fail(`${sport} has only ${sportSessions.length} sessions`)
  for (const level of levels) {
    if (!sportSessions.some((session) => session.level === level)) fail(`${sport} missing level ${level}`)
  }
  for (const day of days) {
    if (!sportSessions.some((session) => dayBucket(new Date(session.startsAt)) === day)) fail(`${sport} missing day ${day}`)
  }
  if (!sportSessions.some((session) => session.price <= 0.001)) fail(`${sport} has no free session`)
  if (!sportSessions.some((session) => session.price > 5)) {
    if (sport !== 'running') fail(`${sport} has nothing above £5`)
  }
  if (!sportSessions.some((session) => session.distanceKm <= 1)) fail(`${sport} has nothing within 1 km`)
  if (!sportSessions.some((session) => session.distanceKm > 2)) fail(`${sport} has nothing beyond 2 km`)
  if (!sportSessions.some((session) => session.equipmentIncluded)) fail(`${sport} has no included kit`)
  if (!sportSessions.some((session) => session.level === 'advanced' && session.price <= 5.001)) fail(`${sport} advanced is above a £5 budget`)
  if (sport !== 'running' && !sportSessions.some((session) => session.setting === 'indoor')) fail(`${sport} has no indoor session`)
  if (!people.some((person) => person.sports.includes(sport))) fail(`no buddy plays ${sport}`)
}

if (!sessions.some((session) => session.setting === 'indoor')) fail('no indoor sessions')
if (!sessions.some((session) => session.setting === 'outdoor')) fail('no outdoor sessions')
if (!sessions.some((session) => session.setting === 'mixed')) fail('no mixed sessions')
if (!sessions.some((session) => !session.equipmentIncluded)) fail('equipment filter cannot change the list')

for (const level of levels) {
  if (!people.some((person) => person.level === level)) fail(`no buddy at ${level}`)
}
for (const time of times) {
  if (!people.some((person) => person.times.includes(time))) fail(`no buddy at ${time}`)
}

const alex = createAlex()
for (const sport of sports) {
  for (const level of levels) {
    if (!matchBuddies(alex, { sport, level, time: 'all' }).length) fail(`no ${level} ${sport} buddy`)
  }
  if (!matchBuddies(alex, { sport, level: 'advanced', time: 'weekday-evenings' }).length) {
    fail(`advanced ${sport} buddy is hidden on weekday evenings`)
  }
}
const window = findSuggestibleWindow(alex)
if (!window) fail('Alex has no free window')
else {
  const fits = sessionsDuring(alex, window.startsAt, window.endsAt)
  if (!fits.length) fail('Alex free window lists nothing')
  if (fits.length > 8) fail(`Alex free window lists ${fits.length}, which is too many for one slot`)
  if (!fits.some((session) => session.sport === 'badminton')) fail('Alex free window missed badminton')
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}

console.log(`ok sessions=${sessions.length} buddies=${people.length} free=${window ? `${window.startsAt} → ${window.endsAt}` : ''}`)
