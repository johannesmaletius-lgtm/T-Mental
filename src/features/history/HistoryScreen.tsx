import { useMemo, useState } from 'react'
import { HELP_FOR } from '../../content/helps'
import { useDays, useEntries, useSessions } from '../../data/hooks'
import { addHelp, useSettings } from '../../data/settings'
import { dayTexts } from '../../lib/feed'
import { findPatterns, MIN_DAYS, summarize, type Pattern } from '../../lib/insights'
import { moodSeries, rangeStart, type Range } from '../../lib/series'
import { toast } from '../../nav/nav'
import { Button, Segmented } from '../../ui/controls'
import { useToday } from '../../ui/hooks'
import { Card, Section } from '../../ui/list'
import { Screen } from '../../ui/Screen'
import s from './history.module.css'
import { MonthCalendar } from './MonthCalendar'
import { MoodChart } from './MoodChart'

const RANGES: { value: Range; label: string }[] = [
  { value: 'month', label: '4 Wochen' },
  { value: 'quarter', label: '3 Monate' },
  { value: 'year', label: '12 Monate' },
]
const number = (v: number) => v.toLocaleString('de-DE', { maximumFractionDigits: 1 })

function PatternCard({ pattern }: { pattern: Pattern }) {
  const { helps } = useSettings()
  const help = pattern.direction === 'better' ? HELP_FOR[pattern.id] : undefined
  const rows = [
    { label: 'Mit', value: pattern.withAverage, days: pattern.withDays, soft: false },
    { label: 'Ohne', value: pattern.withoutAverage, days: pattern.withoutDays, soft: true },
  ]
  return (
    <Card className={s.pattern}>
      <p>{pattern.text}</p>
      <dl>
        {rows.map((r) => (
          <div key={r.label}>
            <dt>{r.label} ({r.days} Tage)</dt>
            <span className={s.meter} data-soft={r.soft || undefined} aria-hidden="true"><i style={{ width: `${(r.value / 5) * 100}%` }} /></span>
            <dd>{number(r.value)}</dd>
          </div>
        ))}
      </dl>
      {help && !helps.includes(help) && (
        <Button
          variant="secondary"
          icon="sprout"
          onClick={() => {
            addHelp(help)
            toast('Steht auf „Was mir guttut“')
          }}
        >
          Auf meine Liste
        </Button>
      )}
    </Card>
  )
}

export function HistoryScreen() {
  const today = useToday()
  const days = useDays()
  const entries = useEntries()
  const sessions = useSessions()
  const [range, setRange] = useState<Range>('month')

  const view = useMemo(() => {
    if (!days || !entries || !sessions) return null
    const from = rangeStart(range, today)
    const inRange = days.filter((d) => d.date >= from && d.date <= today)
    return {
      points: moodSeries(days, range, today),
      summary: summarize(inRange),
      patterns: findPatterns(inRange, new Set(sessions.map((x) => x.date))).slice(0, 5),
      written: new Set([...entries.map((e) => e.date), ...days.filter((d) => dayTexts(d).length).map((d) => d.date)]),
    }
  }, [days, entries, sessions, range, today])

  return (
    <Screen tab="history" title="Verlauf" headline="Dein Weg." scene="history" hero="l">
      {view && days && (
        <>
          <Segmented label="Zeitraum" options={RANGES} value={range} onChange={setRange} />
          <Card>
            <MoodChart key={range} points={view.points} range={range} />
          </Card>
          <div className={s.stats}>
            <div className={s.stat}>
              <strong>{view.summary.goodDays || view.summary.moodDays}</strong>
              <span>{view.summary.goodDays ? (view.summary.goodDays === 1 ? 'guter Tag' : 'gute Tage') : 'Mal hingespürt'}</span>
            </div>
            <div className={s.stat}>
              <strong>{view.summary.closedDays}</strong>
              <span>{view.summary.closedDays === 1 ? 'Tag festgehalten' : 'Tage festgehalten'}</span>
            </div>
            <div className={s.stat}>
              <strong>{view.summary.sleepAverage === null ? '–' : number(view.summary.sleepAverage)}</strong>
              <span>Std. Schlaf pro Nacht</span>
            </div>
          </div>
          <MonthCalendar today={today} days={days} written={view.written} />
          <Section title="Was auffällt">
            {view.patterns.length ? (
              <>
                {view.patterns.map((p) => (
                  <PatternCard key={p.id} pattern={p} />
                ))}
                <p className={s.fine}>Das sind Zusammenhänge, keine Ursachen, und kein Urteil über dich. Stimmung von 1 bis 5.</p>
              </>
            ) : (
              <Card>
                <p className={s.fine}>Noch zu früh. Sobald du an ein paar Tagen Stimmung und Einflüsse auswählst, zeigt sich hier, was dir guttut. Es braucht mindestens {MIN_DAYS} Tage mit und {MIN_DAYS} ohne.</p>
              </Card>
            )}
          </Section>
        </>
      )}
    </Screen>
  )
}
