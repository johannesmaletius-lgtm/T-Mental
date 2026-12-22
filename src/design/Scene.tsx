import { motion, useScroll, useTransform } from 'motion/react'
import type { RefObject } from 'react'
import { prefersReducedMotion } from './motion'
import s from './Scene.module.css'
import { sceneArt, type SceneId } from './scenes'

interface SceneProps {
  id: SceneId
  scroller: RefObject<HTMLElement | null>
  /** Freier Raum über der Überschrift. Dort, wo sie beginnt, löst sich das Bild im Dunkel auf. */
  hero?: 's' | 'm' | 'l'
}

/** Bild hinter einer Seite. Treibt langsam, wandert beim Scrollen mit und tritt dann zurück. */
export function Scene({ id, scroller, hero }: SceneProps) {
  const { back, front } = sceneArt(id)
  const { scrollY } = useScroll({ container: scroller })
  const depth = prefersReducedMotion() ? 0 : 1
  const y = useTransform(scrollY, (v) => v * -0.35 * depth)
  const frontY = useTransform(scrollY, (v) => v * -0.6 * depth)
  const opacity = useTransform(scrollY, [0, 280], [1, 0.22])
  return (
    <motion.div className={s.scene} data-hero={hero} style={{ opacity }} aria-hidden="true">
      {back && <motion.div style={{ y }}><img src={back} alt="" draggable={false} /></motion.div>}
      {front && <motion.div className={s.front} style={{ y: frontY }}><img src={front} alt="" draggable={false} /></motion.div>}
    </motion.div>
  )
}
