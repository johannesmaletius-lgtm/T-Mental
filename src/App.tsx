import { motion, MotionConfig, useTransform } from 'motion/react'
import { useRef } from 'react'
import { useSettings } from './data/settings'
import { SHEET_BACKDROP_SCALE } from './design/motion'
import { DayScreen } from './features/history/DayScreen'
import { HistoryScreen } from './features/history/HistoryScreen'
import { ComposeSheet, NewEntrySheet } from './features/journal/ComposeSheet'
import { EntryScreen } from './features/journal/EntryScreen'
import { JournalScreen } from './features/journal/JournalScreen'
import { Onboarding } from './features/onboarding/Onboarding'
import { AudioSheet } from './features/practice/Audio'
import { BreathSheet } from './features/practice/Breath'
import { CalmSheet } from './features/practice/Calm'
import { GroundingSheet } from './features/practice/Grounding'
import { HelpsSheet } from './features/practice/Helps'
import { MeditationSheet } from './features/practice/Meditation'
import { PracticeScreen } from './features/practice/PracticeScreen'
import { AboutSheet } from './features/settings/About'
import { SettingsScreen } from './features/settings/SettingsScreen'
import { SleepScreen } from './features/sleep/SleepScreen'
import { CheckinSheet } from './features/today/CheckinSheet'
import { CloseDaySheet } from './features/today/CloseDay'
import { SleepSheet } from './features/today/SleepSheet'
import { TodayScreen } from './features/today/TodayScreen'
import { sheetProgress, useNav, type ModalItem, type Route, type Tab } from './nav/nav'
import { ConfirmSheet } from './ui/ConfirmSheet'
import { Dock, PlayingBar, Toaster } from './ui/Dock'
import { NavStack } from './ui/NavStack'
import s from './ui/Shell.module.css'

const ROOTS: Record<Tab, () => React.ReactNode> = {
  today: () => <TodayScreen />,
  journal: () => <JournalScreen />,
  practice: () => <PracticeScreen />,
  history: () => <HistoryScreen />,
}

function renderPage(route: Route) {
  switch (route.name) {
    case 'day':
      return <DayScreen date={route.date} />
    case 'entry':
      return <EntryScreen id={route.id} />
    case 'sleep':
      return <SleepScreen />
    case 'settings':
      return <SettingsScreen />
  }
}

function renderModal(item: ModalItem) {
  const { route } = item
  switch (route.name) {
    case 'checkin':
      return <CheckinSheet item={item} date={route.date} />
    case 'closeDay':
      return <CloseDaySheet item={item} date={route.date} />
    case 'newEntry':
      return <NewEntrySheet item={item} />
    case 'compose':
      return <ComposeSheet item={item} kind={route.kind} prompt={route.prompt} />
    case 'sleepLog':
      return <SleepSheet item={item} date={route.date} />
    case 'calm':
      return <CalmSheet item={item} />
    case 'breath':
      return <BreathSheet item={item} id={route.id} />
    case 'audio':
      return <AudioSheet item={item} id={route.id} />
    case 'meditation':
      return <MeditationSheet item={item} />
    case 'grounding':
      return <GroundingSheet item={item} />
    case 'helps':
      return <HelpsSheet item={item} />
    case 'about':
      return <AboutSheet item={item} />
    case 'confirm':
      return <ConfirmSheet item={item} route={route} />
  }
}

function Shell() {
  const { tab, stacks, modals } = useNav()
  // Bereiche bleiben nach dem ersten Besuch bestehen, samt Scrollposition.
  const visited = useRef(new Set<Tab>()).current.add(tab)
  const scale = useTransform(sheetProgress, [0, 1], [1, SHEET_BACKDROP_SCALE])
  const y = useTransform(sheetProgress, [0, 1], [0, 10])
  const borderRadius = useTransform(sheetProgress, [0, 0.05, 1], [0, 28, 28])

  return (
    <div className={s.shell}>
      <motion.div className={s.app} style={{ scale, y, borderRadius }} inert={modals.some((m) => !m.leaving)}>
        {[...visited].map((t) => (
          <div key={t} className={s.tab} inert={t !== tab}>
            <NavStack tab={t} items={stacks[t]} root={ROOTS[t]()} render={renderPage} />
          </div>
        ))}
        <PlayingBar />
        <Dock />
      </motion.div>
      {modals.map((item) => (
        <div key={item.key}>{renderModal(item)}</div>
      ))}
    </div>
  )
}

export function App({ canStore }: { canStore: boolean }) {
  const { onboarded } = useSettings()
  if (!canStore) {
    return (
      <main className={s.blocked}>
        <h1>Hier kann nichts gespeichert werden</h1>
        <p>Dein Browser lässt T-Mental gerade nichts auf dem Gerät ablegen, vielleicht wegen eines privaten Fensters. Öffne die App in einem normalen Fenster oder vom Homescreen.</p>
      </main>
    )
  }
  return (
    <MotionConfig reducedMotion="user">
      {onboarded ? <Shell /> : <Onboarding />}
      <Toaster />
    </MotionConfig>
  )
}
