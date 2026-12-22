import { useState } from 'react'
import { ENTRY_KINDS } from '../../content/entries'
import { promptFor } from '../../content/prompts'
import { draftEntry } from '../../data/entries'
import type { Entry, EntryKind, ThoughtEntry } from '../../data/types'
import type { SceneId } from '../../design/scenes'
import { dayKey } from '../../lib/dates'
import { closeModal, replaceModal, type ModalItem } from '../../nav/nav'
import { Button } from '../../ui/controls'
import { useAutosave } from '../../ui/hooks'
import { Group, Row } from '../../ui/list'
import { Sheet } from '../../ui/Sheet'
import { EntryForm, ThoughtSteps } from './EntryForm'
import s from './journal.module.css'

/** Die offene Frage über den Feldern. Beim freien Schreiben steht dort schon der Schreibimpuls. */
const HEADLINES: Partial<Record<EntryKind, string>> = { learning: 'Was hast du gelernt?', gratitude: 'Was war heute gut?', parked: 'Leg es hier ab.' }
const SCENES: Record<EntryKind, SceneId> = { free: 'journal', learning: 'learning', gratitude: 'gratitude', thought: 'thought', parked: 'park' }

/** Neuer Eintrag. Gespeichert wird beim Schreiben, Leeres verschwindet von selbst. */
export function ComposeSheet({ item, kind, prompt }: { item: ModalItem; kind: EntryKind; prompt?: string }) {
  const [draft] = useState<Entry>(() => draftEntry(kind, kind === 'free' ? { prompt: prompt ?? promptFor(dayKey()) } : {}))
  const { value, change } = useAutosave<Entry>(draft, (entry) => ({ type: 'entry', entry }))
  const close = () => closeModal(item.key)
  const stepwise = kind === 'thought'
  return (
    <Sheet
      item={item}
      size={stepwise ? 'full' : 'large'}
      title={kind === 'parked' ? 'Gedanken parken' : ENTRY_KINDS[kind].title}
      scene={SCENES[kind]}
      hero="m"
      end={stepwise ? undefined : <Button variant="plain" onClick={close}>Fertig</Button>}
    >
      {stepwise ? <ThoughtSteps value={value as ThoughtEntry} change={change} onFinish={close} /> : (
        <>
          {HEADLINES[kind] && <h3 className={s.headline}>{HEADLINES[kind]}</h3>}
          <EntryForm value={value} change={change} />
        </>
      )}
    </Sheet>
  )
}

export function NewEntrySheet({ item }: { item: ModalItem }) {
  const kinds: EntryKind[] = ['free', 'learning', 'gratitude', 'thought']
  return (
    <Sheet item={item} size="auto" title="Neuer Eintrag">
      <Group>
        <Row icon="today" title="Tag zusammenfassen" detail="Stimmung, Erlebtes, Gutes und Gelerntes" onClick={() => replaceModal({ name: 'closeDay', date: dayKey() })} />
        {kinds.map((kind) => (
          <Row key={kind} icon={ENTRY_KINDS[kind].icon} title={ENTRY_KINDS[kind].title} detail={ENTRY_KINDS[kind].hint} onClick={() => replaceModal({ name: 'compose', kind })} />
        ))}
      </Group>
    </Sheet>
  )
}
