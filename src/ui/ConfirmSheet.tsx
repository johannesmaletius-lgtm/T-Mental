import { Icon } from '../design/icons'
import { closeModal, type ModalItem, type ModalRoute } from '../nav/nav'
import { Button } from './controls'
import { Sheet } from './Sheet'
import s from './Shell.module.css'

/** Rückfrage vor Dingen, die sich nicht zurücknehmen lassen. */
export function ConfirmSheet({ item, route }: { item: ModalItem; route: Extract<ModalRoute, { name: 'confirm' }> }) {
  const close = () => closeModal(item.key)
  return (
    <Sheet item={item} size="auto" title={route.title} end={<span />}>
      <div className={s.confirm}>
        {route.danger && <i><Icon name="trash" /></i>}
        {route.text && <p>{route.text}</p>}
        <Button
          wide
          variant={route.danger ? 'danger' : 'primary'}
          onClick={() => {
            route.resolve(true)
            close()
          }}
        >
          {route.action}
        </Button>
        <Button wide variant="secondary" onClick={close}>Abbrechen</Button>
      </div>
    </Sheet>
  )
}
