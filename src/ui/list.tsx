import type { ReactNode } from 'react'
import { Icon, type IconName } from '../design/icons'
import s from './list.module.css'

export function Section({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className={s.section}>
      {title && (
        <div className={s.sectionHead}>
          <h2>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => <div className={`${s.card} ${className ?? ''}`}>{children}</div>
export const Group = ({ children }: { children: ReactNode }) => <div className={s.group}>{children}</div>

interface RowProps {
  title: string
  detail?: ReactNode
  icon?: IconName
  lead?: ReactNode
  trail?: ReactNode
  danger?: boolean
  onClick?: () => void
}
/** Zeile in einer Gruppe. Mit `onClick` wird sie zum Knopf mit Pfeil. */
export function Row({ title, detail, icon, lead, trail, danger, onClick }: RowProps) {
  const inner = (
    <>
      {icon && <span className={s.lead}><Icon name={icon} size={21} /></span>}
      {lead && <span className={s.lead} data-plain>{lead}</span>}
      <span className={`${s.texts} ${danger ? s.danger : ''}`}>
        <strong>{title}</strong>
        {detail && <small>{detail}</small>}
      </span>
      <span className={s.trail}>
        {trail}
        {onClick && !danger && <Icon name="forward" size={18} />}
      </span>
    </>
  )
  return onClick ? <button type="button" className={s.row} onClick={onClick}>{inner}</button> : <div className={s.row}>{inner}</div>
}

/** Übung mit Bild. Ohne Bild bleibt es bei Glas und Symbol. */
export function Pill({ title, detail, icon, image, trail, onClick }: Pick<RowProps, 'title' | 'detail' | 'trail'> & { icon: IconName; image?: string; onClick: () => void }) {
  return (
    <button type="button" className={s.pill} onClick={onClick}>
      {image && <img src={image} alt="" draggable={false} />}
      <span className={s.lead}><Icon name={icon} size={22} /></span>
      <span className={s.texts}>
        <span className={s.heading}>
          <strong>{title}</strong>
          {trail && <small>{trail}</small>}
        </span>
        {detail && <small>{detail}</small>}
      </span>
    </button>
  )
}
export const Pills = ({ children }: { children: ReactNode }) => <div className={s.pills}>{children}</div>

export function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className={s.empty}>
      <h2>{title}</h2>
      <p>{text}</p>
      {action}
    </div>
  )
}
