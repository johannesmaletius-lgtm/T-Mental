import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { keepStorage, openDatabase } from './data/db'
import { recoverPending } from './data/pending'
import { useSettings } from './data/settings'
import './design/tokens.css'
import './design/base.css'
import { useEffect } from 'react'
import { setUpPlatform } from './platform'

const systemDark = matchMedia('(prefers-color-scheme: dark)')

/** Setzt Hell oder Dunkel für die ganze App und färbt die Statusleiste passend. */
function Theme() {
  const { theme } = useSettings()
  useEffect(() => {
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && systemDark.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
      const bg = getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim()
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', bg)
    }
    apply()
    systemDark.addEventListener('change', apply)
    return () => systemDark.removeEventListener('change', apply)
  }, [theme])
  return null
}

async function start() {
  if (import.meta.env.MODE === 'preview') await (await import('./preview')).setUpPreview()
  const canStore = await openDatabase()
  if (canStore) await recoverPending()
  void keepStorage()
  setUpPlatform()
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Theme />
      <App canStore={canStore} />
    </StrictMode>,
  )
}
void start()
