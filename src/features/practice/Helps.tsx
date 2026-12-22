import { useState } from 'react'
import { HELP_IDEAS } from '../../content/helps'
import { addHelp, removeHelp, useSettings } from '../../data/settings'
import { closeModal, type ModalItem } from '../../nav/nav'
import { Button, Chips, TextField } from '../../ui/controls'
import { Sheet } from '../../ui/Sheet'
import s from './practice.module.css'

/** Die eigene Liste für schwere Tage. Antippen nimmt etwas auf oder wieder heraus. */
export function HelpsSheet({ item }: { item: ModalItem }) {
  const { helps } = useSettings()
  const [own, setOwn] = useState('')
  // Eigenes bleibt sichtbar, bis die Karte zugeht. So lässt sich ein Fehltipp gleich zurücknehmen.
  const [seen, setSeen] = useState(helps)
  const options = [...HELP_IDEAS, ...seen.filter((h) => !HELP_IDEAS.includes(h))].map((text) => ({ id: text, label: text }))

  function toggle(next: string[]) {
    for (const h of helps) if (!next.includes(h)) removeHelp(h)
    for (const h of next) if (!helps.includes(h)) addHelp(h)
  }
  function add() {
    const text = own.trim()
    if (!text) return
    addHelp(text)
    setSeen((old) => (options.some((o) => o.id.toLocaleLowerCase('de-DE') === text.toLocaleLowerCase('de-DE')) ? old : [...old, text]))
    setOwn('')
  }

  return (
    <Sheet item={item} title="Was mir guttut" scene="helps" hero="m" end={<Button variant="plain" onClick={() => closeModal(item.key)}>Fertig</Button>}>
      <div className={s.helps}>
        <div>
          <h3>Was hilft dir, wenn es schwer ist?</h3>
          <p>Kleine Dinge reichen. An schweren Tagen zeigt dir „Heute“ ein paar davon.</p>
        </div>
        <Chips label="Was mir guttut" options={options} value={helps} onChange={toggle} />
        <form
          onSubmit={(e) => {
            e.preventDefault()
            add()
          }}
        >
          <TextField label="Etwas Eigenes" value={own} onChange={setOwn} placeholder="Zum Beispiel Oma anrufen" maxLength={60} />
          <Button type="submit" variant="secondary" disabled={!own.trim()}>Dazu</Button>
        </form>
      </div>
    </Sheet>
  )
}
