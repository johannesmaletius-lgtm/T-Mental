import { ENTRY_KINDS } from '../../content/entries'
import { getEntry, removeEntry, restoreEntry } from '../../data/entries'
import { useOnce } from '../../data/hooks'
import type { Entry } from '../../data/types'
import { formatDay, formatTime } from '../../lib/dates'
import { pop, toast } from '../../nav/nav'
import { IconButton } from '../../ui/controls'
import { useAutosave } from '../../ui/hooks'
import { Empty } from '../../ui/list'
import { Screen } from '../../ui/Screen'
import { EntryForm } from './EntryForm'

function Editor({ entry }: { entry: Entry }) {
  const { value, change, flush, discard } = useAutosave<Entry>(entry, (e) => ({ type: 'entry', entry: e }))

  async function remove() {
    // Erst das zuletzt Getippte sichern, damit „Rückgängig“ alles zurückbringt.
    await flush()
    discard()
    const removed = await removeEntry(entry.id)
    pop()
    if (removed) toast('Eintrag gelöscht', { label: 'Rückgängig', run: () => void restoreEntry(removed) })
  }
  return (
    <Screen
      scene="journal"
      hero="m"
      title={ENTRY_KINDS[entry.kind].title}
      subtitle={`${formatDay(entry.date)}, ${formatTime(entry.createdAt)} Uhr`}
      actions={<IconButton icon="trash" label="Eintrag löschen" onClick={() => void remove()} />}
    >
      <EntryForm value={value} change={change} />
    </Screen>
  )
}

export function EntryScreen({ id }: { id: string }) {
  const entry = useOnce(() => getEntry(id))
  if (entry) return <Editor entry={entry} />
  return <Screen scene="journal" hero="m" title="">{entry === null && <Empty title="Nicht mehr da" text="Dieser Eintrag wurde gelöscht." />}</Screen>
}
