import { useDeferredValue, useMemo, useState } from 'react'
import { useDays, useEntries } from '../../data/hooks'
import { Icon } from '../../design/icons'
import { formatDay } from '../../lib/dates'
import { buildFeed, type FeedFilter } from '../../lib/feed'
import { openModal } from '../../nav/nav'
import { Button, ChipRow, IconButton } from '../../ui/controls'
import { useToday } from '../../ui/hooks'
import { Empty, Group } from '../../ui/list'
import { Screen } from '../../ui/Screen'
import { FeedRow } from './FeedRow'
import s from './journal.module.css'

const FILTERS: { value: FeedFilter; label: string }[] = [
  { value: 'all', label: 'Alle' },
  { value: 'day', label: 'Tage' },
  { value: 'learning', label: 'Gelernt' },
  { value: 'free', label: 'Geschrieben' },
  { value: 'gratitude', label: 'Dankbar' },
  { value: 'thought', label: 'Gedanken' },
  { value: 'parked', label: 'Geparkt' },
]
const PAGE = 40

export function JournalScreen() {
  const today = useToday()
  const days = useDays()
  const entries = useEntries()
  const [filter, setFilter] = useState<FeedFilter>('all')
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState(PAGE)
  const search = useDeferredValue(query)
  const feed = useMemo(() => (days && entries ? buildFeed(days, entries, { filter, query: search }) : undefined), [days, entries, filter, search])
  const untouched = filter === 'all' && !query

  return (
    <Screen tab="journal" title="Tagebuch" headline="Raum für Gedanken." scene="journal" hero="l" actions={<IconButton icon="plus" label="Neuer Eintrag" onClick={() => openModal({ name: 'newEntry' })} />}>
      {feed && !(untouched && feed.length === 0) && (
        <div className={s.tools}>
          <div className={s.search}>
            <Icon name="search" size={20} />
            <input type="search" aria-label="Tagebuch durchsuchen" placeholder="Suchen" value={query} enterKeyHint="search" onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
            {query && <IconButton icon="close" size={18} label="Suche leeren" onClick={() => setQuery('')} />}
          </div>
          <ChipRow label="Art der Einträge" options={FILTERS} value={filter} onChange={(f) => { setFilter(f); setShown(PAGE) }} />
        </div>
      )}
      {feed?.slice(0, shown).map((g) => (
        <section key={g.date} className={s.day}>
          <h2>{formatDay(g.date, today)}</h2>
          <Group>
            {g.items.map((item) => (
              <FeedRow key={item.type === 'day' ? 'day' : item.entry.id} item={item} />
            ))}
          </Group>
        </section>
      ))}
      {feed && feed.length > shown && <Button variant="secondary" onClick={() => setShown(shown + PAGE)}>Ältere anzeigen</Button>}
      {feed?.length === 0 &&
        (untouched ? (
          <Empty title="Noch ganz leer" text="Hier sammelt sich alles, was du festhältst." action={<Button onClick={() => openModal({ name: 'newEntry' })}>Ersten Eintrag schreiben</Button>} />
        ) : (
          <Empty title="Nichts gefunden" text={query ? 'Versuch es mit einem anderen Wort.' : 'Davon gibt es noch keine Einträge.'} />
        ))}
    </Screen>
  )
}
