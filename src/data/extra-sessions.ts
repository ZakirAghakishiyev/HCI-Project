import type { SkillLevel, SportId, VenueSetting } from '../types'

export interface ExtraSessionRow {
  id: string
  sport: SportId
  name: string
  venueId: string
  setting?: VenueSetting
  dow: number
  hour: number
  minute?: number
  duration?: number
  distanceKm: number
  courtFee: number
  equipmentFee?: number
  equipmentIncluded: boolean
  level: SkillLevel
  hostId: string
  players: number
  tags: string[]
  cardNote: string
  eyebrow?: string
}

interface Bits {
  minute?: number
  duration?: number
  distanceKm: number
  courtFee: number
  equipmentFee?: number
  equipmentIncluded?: boolean
  level: SkillLevel
  hostId: string
  players?: number
  setting?: VenueSetting
  tags?: string[]
  cardNote: string
  eyebrow?: string
}

function row(id: string, sport: SportId, name: string, venueId: string, dow: number, hour: number, bits: Bits): ExtraSessionRow {
  return {
    id: `extra-${id}`,
    sport,
    name,
    venueId,
    dow,
    hour,
    minute: bits.minute,
    duration: bits.duration,
    distanceKm: bits.distanceKm,
    courtFee: bits.courtFee,
    equipmentFee: bits.equipmentFee,
    equipmentIncluded: bits.equipmentIncluded ?? true,
    level: bits.level,
    hostId: bits.hostId,
    players: bits.players ?? 6,
    setting: bits.setting,
    tags: bits.tags ?? [],
    cardNote: bits.cardNote,
    eyebrow: bits.eyebrow,
  }
}

/**
 * Extra sessions spread across sports, days, prices, distances, and levels.
 * Weekday daytime slots sit inside a typical lecture block so they show in Explore
 * without flooding one free evening. A few land in open hours so a real timetable
 * still finds something.
 */
export const EXTRA_SESSIONS: ExtraSessionRow[] = [
  // Badminton
  row('bd-lunch', 'badminton', 'Lunchtime rally', 'uni-hall', 1, 12, { minute: 15, duration: 45, distanceKm: 0.8, courtFee: 3, equipmentFee: 0.5, level: 'recreational', hostId: 'sarah', cardNote: 'A short hit between lectures', tags: ['Indoor', 'Lunch'], players: 8 }),
  row('bd-free', 'badminton', 'Free freshers rally', 'community', 1, 18, { distanceKm: 1.8, courtFee: 0, level: 'starting', hostId: 'lena', cardNote: 'No fee, loan rackets on the side', tags: ['Indoor', 'Free'], eyebrow: 'Free', players: 10 }),
  row('bd-morning', 'badminton', 'Morning clear-out', 'city', 2, 8, { distanceKm: 1.2, courtFee: 3.5, equipmentFee: 0.5, level: 'starting', hostId: 'sarah', cardNote: 'Easy shuttles before the day starts', tags: ['Indoor', 'Morning'] }),
  row('bd-advanced', 'badminton', 'Quicker doubles', 'uni-hall', 2, 19, { distanceKm: 0.8, courtFee: 5, level: 'advanced', hostId: 'sarah', equipmentIncluded: false, cardNote: 'Faster rallies, still no ranking', tags: ['Indoor', 'Quicker'], eyebrow: 'Bring a racket if you can', players: 8 }),
  row('bd-breeze', 'badminton', 'Outdoor breeze', 'outdoor-badminton', 3, 12, { minute: 30, duration: 45, distanceKm: 1, courtFee: 3, level: 'recreational', hostId: 'sarah', setting: 'outdoor', cardNote: 'Open air, weather aware', tags: ['Outdoor', 'Lunch'] }),
  row('bd-social-wed', 'badminton', 'Hall social', 'community', 3, 17, { minute: 30, distanceKm: 1.6, courtFee: 3, level: 'starting', hostId: 'lena', cardNote: 'Chatty games after lectures', tags: ['Indoor', 'Social'], players: 8 }),
  row('bd-rain', 'badminton', 'Rainy-day indoor', 'city', 4, 8, { minute: 30, distanceKm: 1.5, courtFee: 3.5, equipmentFee: 0.5, level: 'recreational', hostId: 'sarah', cardNote: 'A dry hall if the courts are wet', tags: ['Indoor', 'Morning'] }),
  row('bd-faster-thu', 'badminton', 'Thursday pace-up', 'uni-hall', 4, 12, { distanceKm: 0.8, courtFee: 4, equipmentFee: 0.5, level: 'intermediate', hostId: 'sarah', cardNote: 'A step up from beginner, still friendly', tags: ['Indoor', 'Social'], players: 8 }),
  row('bd-friday', 'badminton', 'Friday feeder', 'city', 5, 16, { minute: 30, duration: 45, distanceKm: 1.4, courtFee: 2, equipmentFee: 0.5, level: 'recreational', hostId: 'lena', cardNote: 'Short games before the weekend', tags: ['Indoor', 'After lectures'] }),
  row('bd-sat-club', 'badminton', 'Saturday club hit', 'uni-hall', 6, 16, { minute: 30, duration: 75, distanceKm: 0.9, courtFee: 5, equipmentFee: 1.5, level: 'intermediate', hostId: 'sarah', cardNote: 'Longer games, easy subs', tags: ['Indoor', 'Weekend'], players: 10 }),
  row('bd-sun-family', 'badminton', 'Sunday family rally', 'community', 0, 11, { distanceKm: 2.6, courtFee: 3, level: 'starting', hostId: 'lena', cardNote: 'All ages, no keeping score', tags: ['Indoor', 'Sunday'], players: 8 }),

  // Football
  row('fb-mon', 'football', 'Monday astro', 'astro', 1, 17, { distanceKm: 0.6, courtFee: 3, level: 'recreational', hostId: 'dan', setting: 'outdoor', cardNote: 'Lights on, sides mixed', tags: ['Outdoor', '5-a-side'], players: 10 }),
  row('fb-lunch', 'football', 'Tuesday lunch kick', 'astro', 2, 12, { minute: 30, duration: 45, distanceKm: 0.7, courtFee: 2, level: 'starting', hostId: 'dan', setting: 'outdoor', cardNote: 'A short kick between classes', tags: ['Outdoor', 'Lunch'], players: 8 }),
  row('fb-inter', 'football', 'Press and pass', 'astro', 2, 18, { distanceKm: 1.1, courtFee: 4, equipmentFee: 1, level: 'intermediate', hostId: 'dan', setting: 'outdoor', cardNote: 'Quicker play, rolling subs', tags: ['Outdoor', '5-a-side'], players: 10 }),
  row('fb-walk', 'football', 'Walking football', 'astro', 3, 11, { duration: 45, distanceKm: 0.6, courtFee: 0, level: 'starting', hostId: 'dan', setting: 'outdoor', cardNote: 'No running required', tags: ['Outdoor', 'Free'], eyebrow: 'Free', players: 10 }),
  row('fb-adv', 'football', 'Sharper 6-a-side', 'astro', 3, 19, { minute: 30, duration: 75, distanceKm: 0.6, courtFee: 4, equipmentFee: 1, level: 'advanced', hostId: 'dan', setting: 'outdoor', equipmentIncluded: true, cardNote: 'Faster, still no league table', tags: ['Outdoor', '6-a-side'], players: 12 }),
  row('fb-futsal', 'football', 'Thursday futsal', 'uni-hall', 4, 20, { minute: 15, distanceKm: 1.2, courtFee: 4, level: 'recreational', hostId: 'dan', setting: 'indoor', cardNote: 'Indoor ball, trainers fine', tags: ['Indoor', 'Evening'], players: 10 }),
  row('fb-fri-am', 'football', 'Friday wake-up kick', 'astro', 5, 8, { duration: 45, distanceKm: 0.8, courtFee: 2.5, level: 'recreational', hostId: 'dan', setting: 'outdoor', cardNote: 'A light game before lectures', tags: ['Outdoor', 'Morning'], players: 8 }),
  row('fb-fri-hall', 'football', 'Hall futsal', 'community', 5, 12, { distanceKm: 1.7, courtFee: 3, level: 'starting', hostId: 'dan', setting: 'indoor', cardNote: 'Small hall, lots of touches', tags: ['Indoor', 'Lunch'], players: 8 }),
  row('fb-far', 'football', 'Far-side pitch', 'astro', 6, 10, { distanceKm: 3.4, courtFee: 5, equipmentFee: 1, level: 'recreational', hostId: 'dan', setting: 'outdoor', cardNote: 'A little further from campus', tags: ['Outdoor', 'Kickabout'], players: 12 }),
  row('fb-lights', 'football', 'Saturday night lights', 'astro', 6, 18, { distanceKm: 0.6, courtFee: 4, level: 'recreational', hostId: 'dan', setting: 'outdoor', cardNote: 'Floodlights and mixed sides', tags: ['Outdoor', 'Evening'], players: 10 }),
  row('fb-sun-small', 'football', 'Sunday small-sided', 'astro', 0, 12, { minute: 30, distanceKm: 0.9, courtFee: 3.5, level: 'recreational', hostId: 'dan', setting: 'outdoor', cardNote: 'Short halves, anyone can sub', tags: ['Outdoor', 'Sunday'], players: 10 }),

  // Tennis
  row('tn-wall', 'tennis', 'Monday wall rally', 'courts', 1, 8, { minute: 15, duration: 45, distanceKm: 1, courtFee: 3, level: 'starting', hostId: 'amira', setting: 'outdoor', cardNote: 'Feeds and easy rallies', tags: ['Outdoor', 'Morning'], players: 4 }),
  row('tn-free', 'tennis', 'Free park hit', 'courts', 1, 16, { minute: 30, duration: 45, distanceKm: 0.7, courtFee: 0, level: 'starting', hostId: 'amira', setting: 'outdoor', equipmentIncluded: false, cardNote: 'No fee. Two loan rackets if you need one', tags: ['Outdoor', 'Free'], eyebrow: 'Free', players: 4 }),
  row('tn-lunch', 'tennis', 'Tuesday court lunch', 'courts', 2, 12, { duration: 45, distanceKm: 1, courtFee: 4, level: 'recreational', hostId: 'amira', setting: 'outdoor', cardNote: 'Half an hour of rallies', tags: ['Outdoor', 'Lunch'], players: 4 }),
  row('tn-adv', 'tennis', 'Longer evening rallies', 'courts', 2, 20, { duration: 90, distanceKm: 1.4, courtFee: 5, level: 'advanced', hostId: 'amira', setting: 'outdoor', equipmentIncluded: false, cardNote: 'For people who want more points, still no ladder', tags: ['Outdoor', 'Evening'], players: 4 }),
  row('tn-hall', 'tennis', 'Hall tennis', 'uni-hall', 3, 13, { distanceKm: 1.2, courtFee: 4, level: 'recreational', hostId: 'amira', setting: 'indoor', cardNote: 'Indoor court when the weather turns', tags: ['Indoor', 'Covered'], eyebrow: 'Indoor hall', players: 4 }),
  row('tn-inter', 'tennis', 'Midweek drill', 'courts', 3, 18, { minute: 30, duration: 75, distanceKm: 1, courtFee: 5.5, equipmentFee: 1, level: 'intermediate', hostId: 'amira', setting: 'outdoor', cardNote: 'A few patterns, then free rallies', tags: ['Outdoor', 'Evening'], players: 4 }),
  row('tn-thu-am', 'tennis', 'Thursday early rally', 'courts', 4, 8, { distanceKm: 1, courtFee: 4, level: 'recreational', hostId: 'amira', setting: 'outdoor', cardNote: 'Quiet courts before campus fills', tags: ['Outdoor', 'Morning'], players: 4 }),
  row('tn-thu-in', 'tennis', 'Thursday indoor rally', 'uni-hall', 4, 18, { minute: 30, distanceKm: 1.2, courtFee: 4.5, level: 'recreational', hostId: 'lena', setting: 'indoor', cardNote: 'A dry option beside the outdoor courts', tags: ['Indoor', 'Evening'], players: 4 }),
  row('tn-fri', 'tennis', 'Friday after lectures', 'courts', 5, 16, { distanceKm: 1.2, courtFee: 4, equipmentFee: 0.5, level: 'recreational', hostId: 'amira', setting: 'outdoor', cardNote: 'Rallies while the light holds', tags: ['Outdoor', 'After lectures'], players: 4 }),
  row('tn-far', 'tennis', 'Further club rally', 'courts', 6, 11, { minute: 30, distanceKm: 4.2, courtFee: 8, equipmentFee: 1, level: 'recreational', hostId: 'amira', setting: 'outdoor', equipmentIncluded: false, cardNote: 'Worth the walk if you want more court time', tags: ['Outdoor', 'Further'], players: 4 }),
  row('tn-dusk', 'tennis', 'Saturday dusk rally', 'courts', 6, 17, { distanceKm: 1, courtFee: 5, level: 'intermediate', hostId: 'amira', setting: 'outdoor', cardNote: 'Lights on after 5', tags: ['Outdoor', 'Evening'], players: 4 }),

  // Basketball
  row('bb-lunch', 'basketball', 'Monday shootaround', 'uni-hall', 1, 12, { duration: 45, distanceKm: 1.2, courtFee: 2, level: 'starting', hostId: 'lena', cardNote: 'Shots, passes, no full-court sprint', tags: ['Indoor', 'Lunch'], players: 8 }),
  row('bb-free', 'basketball', 'Free campus hoops', 'uni-hall', 1, 20, { distanceKm: 1.1, courtFee: 0, level: 'starting', hostId: 'lena', cardNote: 'Balls out, no entry fee', tags: ['Indoor', 'Free'], eyebrow: 'Free', players: 10 }),
  row('bb-tue', 'basketball', 'Tuesday half-court', 'uni-hall', 2, 16, { minute: 30, distanceKm: 1.2, courtFee: 3, level: 'recreational', hostId: 'lena', cardNote: 'Half court and rolling subs', tags: ['Indoor', 'Social'], players: 8 }),
  row('bb-wed-lunch', 'basketball', 'Midweek shootaround', 'community', 3, 12, { minute: 15, duration: 45, distanceKm: 1.6, courtFee: 2.5, level: 'starting', hostId: 'lena', cardNote: 'A smaller hall, same easy rules', tags: ['Indoor', 'Lunch'], players: 8 }),
  row('bb-outdoor', 'basketball', 'Outdoor shootaround', 'astro', 3, 15, { duration: 45, distanceKm: 0.7, courtFee: 0, level: 'recreational', hostId: 'dan', setting: 'outdoor', cardNote: 'Hard court beside the pitch', tags: ['Outdoor', 'Free'], eyebrow: 'Free', players: 8 }),
  row('bb-inter', 'basketball', 'Passing patterns', 'uni-hall', 3, 20, { distanceKm: 1.2, courtFee: 4, equipmentFee: 1, level: 'intermediate', hostId: 'lena', cardNote: 'A bit sharper, still friendly', tags: ['Indoor', 'Evening'], players: 10 }),
  row('bb-thu-skill', 'basketball', 'Thursday skills', 'uni-hall', 4, 12, { minute: 30, distanceKm: 1.2, courtFee: 4, level: 'intermediate', hostId: 'lena', cardNote: 'Layups and passing, then a short game', tags: ['Indoor', 'Lunch'], players: 8 }),
  row('bb-adv', 'basketball', 'Quicker half-court', 'uni-hall', 4, 20, { minute: 30, distanceKm: 1.3, courtFee: 5, level: 'advanced', hostId: 'lena', cardNote: 'For people who want pace without a try-out', tags: ['Indoor', 'Evening'], players: 10 }),
  row('bb-fri', 'basketball', 'Friday social hoops', 'uni-hall', 5, 17, { minute: 30, distanceKm: 1.2, courtFee: 3, level: 'recreational', hostId: 'lena', cardNote: 'Short games to close the week', tags: ['Indoor', 'Social'], players: 10 }),
  row('bb-sat', 'basketball', 'Saturday open gym', 'uni-hall', 6, 16, { duration: 90, distanceKm: 1.2, courtFee: 6, level: 'recreational', hostId: 'lena', cardNote: 'Stay for a game or just shoot', tags: ['Indoor', 'Weekend'], players: 12 }),
  row('bb-sun', 'basketball', 'Sunday shootaround', 'community', 0, 17, { minute: 45, duration: 45, distanceKm: 2.5, courtFee: 2, level: 'starting', hostId: 'lena', cardNote: 'A calm end to the weekend', tags: ['Indoor', 'Sunday'], players: 8 }),

  // Running
  row('run-mon', 'running', 'Monday river loop', 'loop', 1, 7, { minute: 15, duration: 40, distanceKm: 0.5, courtFee: 0, level: 'starting', hostId: 'josh', setting: 'outdoor', cardNote: 'A short loop, walk breaks included', tags: ['Outdoor', 'Free'], eyebrow: 'Free', players: 8 }),
  row('run-lunch', 'running', 'Lunchtime lap', 'loop', 2, 12, { minute: 20, duration: 30, distanceKm: 0.4, courtFee: 0, level: 'starting', hostId: 'josh', setting: 'outdoor', cardNote: 'Thirty minutes, then back to class', tags: ['Outdoor', 'Free'], eyebrow: 'Free', players: 6 }),
  row('run-hills', 'running', 'Easy hill loop', 'loop', 2, 18, { minute: 15, duration: 40, distanceKm: 1.8, courtFee: 0, level: 'intermediate', hostId: 'josh', setting: 'outdoor', cardNote: 'One gentle rise, then flat chat', tags: ['Outdoor', 'Free'], eyebrow: 'Free', players: 8 }),
  row('run-track', 'running', 'Early track jog', 'loop', 3, 6, { minute: 45, duration: 50, distanceKm: 2.8, courtFee: 0, level: 'advanced', hostId: 'josh', setting: 'outdoor', cardNote: 'Quicker if you want, never a race', tags: ['Outdoor', 'Early'], eyebrow: 'Free', players: 6 }),
  row('run-wed', 'running', 'Wednesday social jog', 'loop', 3, 17, { minute: 15, duration: 45, distanceKm: 0.6, courtFee: 0, level: 'recreational', hostId: 'josh', setting: 'outdoor', cardNote: 'The group stays together', tags: ['Outdoor', 'Free'], eyebrow: 'Free', players: 10 }),
  row('run-tempo', 'running', 'Thursday kind tempo', 'loop', 4, 7, { minute: 45, duration: 40, distanceKm: 2.4, courtFee: 0, level: 'intermediate', hostId: 'josh', setting: 'outdoor', cardNote: 'A little quicker, still conversational', tags: ['Outdoor', 'Morning'], eyebrow: 'Free', players: 6 }),
  row('run-fri-am', 'running', 'Friday shakeout', 'loop', 5, 8, { minute: 20, duration: 30, distanceKm: 0.5, courtFee: 0, level: 'starting', hostId: 'josh', setting: 'outdoor', cardNote: 'Legs loose before the weekend', tags: ['Outdoor', 'Free'], eyebrow: 'Free', players: 6 }),
  row('run-lantern', 'running', 'Lantern loop', 'loop', 5, 19, { duration: 40, distanceKm: 0.9, courtFee: 0, level: 'recreational', hostId: 'josh', setting: 'outdoor', cardNote: 'Lit campus paths only', tags: ['Outdoor', 'Evening'], eyebrow: 'Free', players: 8 }),
  row('run-far', 'running', 'Further park jog', 'loop', 6, 9, { minute: 30, distanceKm: 3.6, courtFee: 0, level: 'recreational', hostId: 'josh', setting: 'outdoor', cardNote: 'A longer meet-up, same walk breaks', tags: ['Outdoor', 'Further'], eyebrow: 'Free', players: 8 }),
  row('run-sat', 'running', 'Saturday easy long', 'loop', 6, 16, { minute: 30, duration: 50, distanceKm: 1.2, courtFee: 0, level: 'recreational', hostId: 'josh', setting: 'outdoor', cardNote: 'Out and back, nobody dropped', tags: ['Outdoor', 'Free'], eyebrow: 'Free', players: 10 }),
  row('run-sun-park', 'running', 'Sunday park company', 'loop', 0, 15, { duration: 45, distanceKm: 0.8, courtFee: 0, level: 'starting', hostId: 'josh', setting: 'outdoor', cardNote: 'Walk-jog around the park edge', tags: ['Outdoor', 'Sunday'], eyebrow: 'Free', players: 9 }),

  // Swimming
  row('sw-mon', 'swimming', 'Monday quiet lanes', 'pool', 1, 7, { duration: 45, distanceKm: 0.9, courtFee: 3, level: 'recreational', hostId: 'amira', cardNote: 'Shared lanes, no clock', tags: ['Indoor', 'Morning'], players: 6 }),
  row('sw-adv', 'swimming', 'Early lane, your pace', 'pool', 2, 6, { minute: 30, distanceKm: 1.1, courtFee: 5, level: 'advanced', hostId: 'amira', cardNote: 'A steadier lane if you want it', tags: ['Indoor', 'Early'], players: 4 }),
  row('sw-lunch', 'swimming', 'Tuesday pool lunch', 'pool', 2, 12, { minute: 40, duration: 40, distanceKm: 0.9, courtFee: 3, level: 'starting', hostId: 'amira', cardNote: 'A short swim, then a towel', tags: ['Indoor', 'Lunch'], players: 6 }),
  row('sw-wed-am', 'swimming', 'Wednesday quiet swim', 'pool', 3, 8, { minute: 10, duration: 45, distanceKm: 0.9, courtFee: 3.5, level: 'recreational', hostId: 'amira', cardNote: 'Lanes kept gentle', tags: ['Indoor', 'Morning'], players: 6 }),
  row('sw-tech', 'swimming', 'Technique, no stopwatch', 'pool', 3, 19, { distanceKm: 1, courtFee: 5, equipmentFee: 1.5, level: 'intermediate', hostId: 'amira', cardNote: 'A few tips, then free lengths', tags: ['Indoor', 'Evening'], players: 6 }),
  row('sw-lido', 'swimming', 'Lido lunch', 'outdoor-pool', 4, 12, { duration: 40, distanceKm: 2.2, courtFee: 4, level: 'recreational', hostId: 'amira', setting: 'outdoor', cardNote: 'Outdoor deck, weather willing', tags: ['Outdoor', 'Lido'], eyebrow: 'Outdoor lido', players: 6 }),
  row('sw-skills', 'swimming', 'Thursday lane skills', 'pool', 4, 16, { minute: 30, duration: 45, distanceKm: 0.9, courtFee: 4, level: 'intermediate', hostId: 'amira', cardNote: 'Kickboard there if you want it', tags: ['Indoor', 'Afternoon'], players: 6 }),
  row('sw-fri', 'swimming', 'Friday early swim', 'pool', 5, 7, { minute: 10, duration: 45, distanceKm: 1.2, courtFee: 0, level: 'starting', hostId: 'amira', cardNote: 'A calm free swim to start Friday', tags: ['Indoor', 'Free'], eyebrow: 'Free', players: 6 }),
  row('sw-sat-family', 'swimming', 'Saturday family swim', 'pool', 6, 16, { minute: 15, duration: 45, distanceKm: 1.5, courtFee: 2.5, level: 'starting', hostId: 'amira', cardNote: 'No lengths to count', tags: ['Indoor', 'Weekend'], players: 8 }),
  row('sw-sun', 'swimming', 'Sunday lane', 'pool', 0, 8, { duration: 45, distanceKm: 0.9, courtFee: 3, level: 'recreational', hostId: 'amira', cardNote: 'Shared lane, pause whenever', tags: ['Indoor', 'Morning'], players: 6 }),

  // One covered, weather-dependent option
  row('bd-covered', 'badminton', 'Covered court rally', 'outdoor-badminton', 0, 16, { duration: 60, distanceKm: 1, courtFee: 3.5, equipmentFee: 0.5, level: 'recreational', hostId: 'sarah', setting: 'mixed', cardNote: 'Roof if it spits, open sides if it is fair', tags: ['Covered', 'Sunday'], eyebrow: 'Covered court', players: 6 }),
]
