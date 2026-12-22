import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { stopSound, useSound } from '../audio/soundscape'
import { soundName } from '../content/sounds'
import { Icon, type IconName } from '../design/icons'
import { motionTokens } from '../design/motion'
import { art } from '../design/scenes'
import { hideToast, openModal, switchTab, useNav, useToast, type Tab } from '../nav/nav'
import { IconButton } from './controls'
import s from './Shell.module.css'

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'today', label: 'Heute', icon: 'today' },
  { id: 'journal', label: 'Tagebuch', icon: 'journal' },
  { id: 'practice', label: 'Üben', icon: 'practice' },
  { id: 'history', label: 'Verlauf', icon: 'history' },
]

export function Dock() {
  const { tab } = useNav()
  return (
    <nav className={s.dock} aria-label="Bereiche">
      <div className={s.tabs}>
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-current={t.id === tab ? 'page' : undefined} onClick={() => switchTab(t.id)}>
            {t.id === tab && <motion.div layoutId="dock" className={s.pill} style={{ borderRadius: 999 }} transition={motionTokens.soft} />}
            <Icon name={t.icon} size={23} />
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      <button type="button" className={s.calm} onClick={() => openModal({ name: 'calm' })}>
        <Icon name="calm" size={23} />
        <span>Ruhe</span>
      </button>
    </nav>
  )
}

function useMinutesLeft(endsAt: number | null) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    setNow(Date.now())
    if (endsAt === null) return
    const id = setInterval(() => setNow(Date.now()), 5000)
    return () => clearInterval(id)
  }, [endsAt])
  return endsAt === null ? null : Math.max(1, Math.ceil((endsAt - now) / 60_000))
}

export function PlayingBar() {
  const { kind, endsAt } = useSound()
  const minutes = useMinutesLeft(endsAt)
  return (
    <AnimatePresence>
      {kind && (
        <motion.div className={s.playing} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} transition={motionTokens.soft}>
          <img src={art(`sound-${kind}`)} alt="" draggable={false} />
          <span>
            <strong>{soundName(kind)}</strong>
            {minutes !== null && <small>noch {minutes} Min.</small>}
          </span>
          <IconButton icon="pause" label="Klang stoppen" onClick={stopSound} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Toaster() {
  const t = useToast()
  return (
    <div className={s.toastArea} role="status" aria-live="polite">
      <AnimatePresence mode="popLayout">
        {t && (
          <motion.div key={t.key} className={s.toast} initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={motionTokens.soft}>
            <span>{t.text}</span>
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action!.run()
                  hideToast()
                }}
              >
                {t.action.label}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
