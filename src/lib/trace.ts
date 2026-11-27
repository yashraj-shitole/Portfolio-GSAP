// Presentation data derived from portfolio.json: sheet index, timeline and revisions.
import { data } from '../data'

export const SHEETS = [
  { id: 'top', title: 'Cover' },
  { id: 'experience', title: 'Timeline' },
  { id: 'projects', title: 'Vibe coded' },
  { id: 'parts', title: 'Parts list' },
  { id: 'education', title: 'Revisions' },
  { id: 'contact', title: 'Contact' },
] as const

export const CV_PATH = '/Yashraj-Shitole-CV.pdf'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const shortName = (name: string) =>
  name
    .split(' - ')[0]
    .replace(/^Portfolio Website for /i, '')
    .replace(/\s+(Developers\s+)?PVT\.?\s*LTD\.?/i, '')
    .replace(/\s+Website$/i, '')

/* ── timeline ───────────────────────────────────────────── */

export interface TimelineItem {
  name: string
  sub: string
  kind: 'work' | 'edu' | 'proj'
  /** True when the data only gives years, so the month edges are assumed. */
  approx?: boolean
  start: number
  end: number
  stack: string[]
  notes: string[]
}

const today = new Date()

const startYears = [
  ...data.education.map((e) => e.start),
  ...data.experience.map((x) => x.start),
  ...data.projects.flatMap((p) => (p.year ? [String(p.year)] : [])),
].map((d) => Number(d.slice(0, 4)))

const FIRST_YEAR = Math.min(...startYears)
export const YEARS = Array.from({ length: today.getFullYear() - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i)
export const SPAN = YEARS.length * 12

const monthIndex = (year: number, month: number) => (year - FIRST_YEAR) * 12 + month - 1
export const NOW = monthIndex(today.getFullYear(), today.getMonth() + 1)

const fromIso = (iso: string) => {
  const [y, m] = iso.split('-').map(Number)
  return monthIndex(y, m)
}

export const monthLabel = (m: number) => `${MONTHS[m % 12]} ${FIRST_YEAR + Math.floor(m / 12)}`

const ALIAS: Record<string, string> = {
  NodeJS: 'Node.js',
  ExpressJS: 'Express.js',
  Express: 'Express.js',
  ReactJS: 'React',
  'React.js': 'React',
}
const tools = (names: string[]) => names.map((n) => ALIAS[n] ?? n)

/** Parses durations such as "Feb 2024 - May 2024"; other strings return null. */
function parseDuration(duration: string) {
  const match = duration.match(/^(\w{3}) (\d{4}) - (\w{3}) (\d{4})$/)
  if (!match) return null
  const [, m1, y1, m2, y2] = match
  const a = MONTHS.indexOf(m1)
  const b = MONTHS.indexOf(m2)
  if (a < 0 || b < 0) return null
  return { start: monthIndex(Number(y1), a + 1), end: monthIndex(Number(y2), b + 1) }
}

const education: TimelineItem[] = data.education.map((e) => {
  const yearsOnly = e.start.length === 4
  const end = e.end ?? e.start
  return {
    name: e.degree.replace(/ \(.*\)/, ''),
    sub: e.field ?? '',
    kind: 'edu',
    approx: yearsOnly,
    // Year-only courses are assumed to run July to June.
    start: fromIso(yearsOnly ? `${e.start}-07` : e.start),
    end: fromIso(end.length === 4 ? `${end}-06` : end),
    stack: tools(e.stack ?? []),
    notes: [e.institution, `${e.start} – ${end}`],
  }
})

const work: TimelineItem[] = data.experience.map((x) => ({
  name: shortName(x.company),
  sub: x.role,
  kind: 'work',
  start: fromIso(x.start),
  end: x.end ? fromIso(x.end) : NOW,
  stack: tools(x.stack ?? []),
  notes: x.highlights.slice(0, 3),
}))

const datedProjects: TimelineItem[] = data.projects.flatMap((p): TimelineItem[] => {
  const range = parseDuration(p.duration)
  if (!range) return []
  return [
    {
      name: shortName(p.name),
      sub: 'Client website',
      kind: 'proj',
      ...range,
      stack: tools(p.techStack.map((t) => t.name)),
      notes: [p.tagline],
    },
  ]
})

export const TIMELINE = [...education, ...work, ...datedProjects].sort((a, b) => a.start - b.start)

/** Projects dated by year only count for that whole year. */
export const YEAR_PROJECTS = data.projects.flatMap((p) => {
  if (!p.year || parseDuration(p.duration)) return []
  return [
    {
      name: shortName(p.name),
      start: monthIndex(p.year, 1),
      end: monthIndex(p.year, 12),
      stack: tools(p.techStack.map((t) => t.name)),
    },
  ]
})

export const ALL_TOOLS = [
  ...new Set([...TIMELINE, ...YEAR_PROJECTS].sort((a, b) => a.start - b.start).flatMap((i) => i.stack)),
]

/* ── revision history ───────────────────────────────────── */

export const formatDate = (iso: string) => {
  const [y, m] = iso.split('-')
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y
}

export const REVISIONS = [
  ...data.awards.map((a) => ({ date: a.date, title: a.title, detail: a.description })),
  ...data.publications.map((p) => ({ date: p.date, title: `Published: ${p.title}`, detail: p.venue })),
  ...data.education.map((e) => ({
    date: e.end ?? e.start,
    title: e.field ? `${e.degree}, ${e.field}` : e.degree,
    detail: e.institution,
  })),
].sort((a, b) => a.date.localeCompare(b.date))
