import { CONFIDENCE, ENTRY_KINDS } from '../../content/entries'
import type { Entry } from '../../data/types'
import { MoodGlyph } from '../../design/MoodGlyph'
import { formatTime } from '../../lib/dates'
import { dayTexts, entryTexts, type FeedItem } from '../../lib/feed'
import { push } from '../../nav/nav'
import { Row } from '../../ui/list'

function describe(e: Entry): { title: string; detail: string } {
  const [first, ...rest] = entryTexts(e)
  switch (e.kind) {
    case 'gratitude':
      return { title: 'Dankbar für', detail: entryTexts(e).join(', ') }
    case 'learning': {
      const sure = CONFIDENCE.find((c) => c.value === e.confidence)?.label
      return { title: e.topic.trim() || 'Gelernt', detail: [e.text.trim() || e.open.trim(), sure].filter(Boolean).join(', ') }
    }
    default:
      return { title: first ?? ENTRY_KINDS[e.kind].title, detail: rest[0] ?? '' }
  }
}

export function FeedRow({ item }: { item: FeedItem }) {
  if (item.type === 'day') {
    const [first, second] = dayTexts(item.day)
    return <Row lead={<MoodGlyph level={item.day.mood} size={40} />} title={first} detail={second} onClick={() => push({ name: 'day', date: item.day.date })} />
  }
  const { title, detail } = describe(item.entry)
  return (
    <Row
      icon={ENTRY_KINDS[item.entry.kind].icon}
      title={title.length > 90 ? `${title.slice(0, 90).trimEnd()} …` : title}
      detail={detail}
      trail={formatTime(item.entry.createdAt)}
      onClick={() => push({ name: 'entry', id: item.entry.id })}
    />
  )
}
