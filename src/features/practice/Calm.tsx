import { breathingById } from '../../content/breathing'
import { Icon, type IconName } from '../../design/icons'
import { replaceModal, type ModalItem, type ModalRoute } from '../../nav/nav'
import { Sheet } from '../../ui/Sheet'
import { BreathPlayer } from './Breath'
import s from './practice.module.css'

const OTHERS: { label: string; icon: IconName; route: ModalRoute }[] = [
  { label: '5-4-3-2-1', icon: 'hand', route: { name: 'grounding' } },
  { label: 'Zuhören', icon: 'headphones', route: { name: 'audio', id: 'hear' } },
  { label: 'Aufschreiben', icon: 'edit', route: { name: 'compose', kind: 'free', prompt: 'Was ist gerade los?' } },
]

/** Der schnelle Weg zur Ruhe: Die Atemübung läuft sofort, ohne Auswahl vorher. */
export function CalmSheet({ item }: { item: ModalItem }) {
  return (
    <Sheet item={item} size="full" scene="breath" title="Ruhe" hideTitle>
      <BreathPlayer pattern={breathingById('calm')} autoStart>
        <div className={s.others} style={{ marginTop: 'var(--space-6)' }}>
          {OTHERS.map((o) => (
            <button key={o.label} type="button" onClick={() => replaceModal(o.route)}>
              <Icon name={o.icon} />
              {o.label}
            </button>
          ))}
        </div>
      </BreathPlayer>
    </Sheet>
  )
}
