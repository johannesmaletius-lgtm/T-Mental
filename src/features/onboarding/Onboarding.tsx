import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { setSettings, useSettings } from '../../data/settings'
import { Brand } from '../../design/Brand'
import { motionTokens } from '../../design/motion'
import { Scene } from '../../design/Scene'
import type { SceneId } from '../../design/scenes'
import { isInstalled, isIOS } from '../../platform'
import { Button, TextField } from '../../ui/controls'
import { useImport } from '../settings/ImportButton'
import s from './onboarding.module.css'

type Page = 'install' | 'welcome' | 'private' | 'name'

/*
 * Auf dem iPhone haben Safari und die Homescreen-App getrennte Speicher.
 * Deshalb kommt der Hinweis zum Installieren zuerst, bevor jemand etwas einträgt.
 */
const PAGES: Page[] = [...(isIOS && !isInstalled() ? (['install'] as const) : []), 'welcome', 'private', 'name']

const SCENES: Record<Page, SceneId> = { install: 'welcome', welcome: 'welcome', private: 'private', name: 'mood' }

export function Onboarding() {
  const [index, setIndex] = useState(0)
  const { name } = useSettings()
  const heading = useRef<HTMLHeadingElement>(null)
  const root = useRef<HTMLElement>(null)
  const start = () => setSettings({ onboarded: true })
  const { pick, input } = useImport(start)
  const page = PAGES[index]
  const next = () => (index < PAGES.length - 1 ? setIndex(index + 1) : start())

  useEffect(() => {
    if (index > 0) heading.current?.focus({ preventScroll: true })
  }, [index])

  return (
    <main className={s.root} ref={root}>
      <Scene key={SCENES[page]} id={SCENES[page]} scroller={root} />
      <div className={s.brand}><Brand /></div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={page} className={s.page} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={motionTokens.fade}>
          {page === 'install' && (
            <>
              <h1 ref={heading} tabIndex={-1}>Leg die App auf deinen Homescreen</h1>
              <p>Dann öffnet sie im Vollbild, läuft ohne Internet und deine Einträge bleiben sicher liegen. Mach das am besten, bevor du anfängst.</p>
              <ol>
                <li>Tippe unten in Safari auf „Teilen“.</li>
                <li>Wähle „Zum Home-Bildschirm“.</li>
                <li>Öffne T-Mental von dort.</li>
              </ol>
            </>
          )}
          {page === 'welcome' && (
            <>
              <h1 ref={heading} tabIndex={-1}>Ein ruhiger Ort für deinen Tag</h1>
              <p>Tippe an, wie es dir geht. Fass abends kurz zusammen, was war. Und nimm dir zwischendurch einen Moment zum Durchatmen.</p>
            </>
          )}
          {page === 'private' && (
            <>
              <h1 ref={heading} tabIndex={-1}>Bleibt alles bei dir</h1>
              <p>Kein Konto, keine Anmeldung. Was du schreibst, liegt nur auf diesem Gerät. Du kannst es jederzeit sichern oder löschen.</p>
            </>
          )}
          {page === 'name' && (
            <>
              <h1 ref={heading} tabIndex={-1}>Wie heißt du?</h1>
              <TextField label="Dein Name" hideLabel value={name} onChange={(v) => setSettings({ name: v })} placeholder="Freiwillig" maxLength={40} />
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <div className={s.foot}>
        <Button wide variant={page === 'install' ? 'secondary' : 'primary'} onClick={next}>{page === 'install' ? 'Trotzdem hier weiter' : page === 'name' ? 'Los geht’s' : 'Weiter'}</Button>
        {page !== 'install' && <Button variant="plain" onClick={pick}>Ich habe eine Sicherung</Button>}
      </div>
      {input}
    </main>
  )
}
