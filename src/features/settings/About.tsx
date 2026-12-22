import { Card } from '../../ui/list'
import { closeModal, type ModalItem } from '../../nav/nav'
import { Button } from '../../ui/controls'
import { Sheet } from '../../ui/Sheet'
import s from './about.module.css'

const PARTS: [title: string, text: string][] = [
  ['Wofür die App da ist', 'Zum Innehalten, Aufschreiben und Runterkommen. Du musst sie nicht jeden Tag öffnen, Lücken sind völlig in Ordnung.'],
  ['Was sie nicht ist', 'Sie stellt keine Diagnosen und ersetzt keine Behandlung. Bleibt es länger schwer, sprich mit einem Menschen, dem du vertraust, oder mit einer Praxis.'],
  ['Wenn sich eine Übung nicht gut anfühlt', 'Das kommt vor, auch beim Meditieren. Hör einfach auf, öffne die Augen, steh kurz auf. Tippst du danach auf „Schwerer“, schlägt dir die App erst einmal etwas anderes vor.'],
  ['Wie Vorschläge entstehen', 'Nach festen Regeln auf deinem Gerät: aus deiner Stimmung, der Uhrzeit und dem, was dir gutgetan hat. Dahinter steckt keine KI, und niemand liest mit.'],
  ['Woher die Übungen kommen', 'Langes, ruhiges Ausatmen wurde in Studien untersucht und hilft vielen, aber nicht allen. Der Gedanken-Check stammt aus der Verhaltenstherapie. Kleine angenehme Dinge zu tun, ist auch dort ein bewährter Schritt.'],
  ['Was mit deinen Daten passiert', 'Sie bleiben auf diesem Gerät. Es gibt keine Anmeldung, keine Werbung und keine Auswertung durch andere. Wer dein entsperrtes Handy in der Hand hat, kann die App aber öffnen.'],
]

export function AboutSheet({ item }: { item: ModalItem }) {
  return (
    <Sheet item={item} title="Gut zu wissen" end={<Button variant="plain" onClick={() => closeModal(item.key)}>Fertig</Button>}>
      <Card className={s.parts}>
        {PARTS.map(([title, text]) => (
          <div key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </Card>
    </Sheet>
  )
}
