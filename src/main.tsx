import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { keepStorage, openDatabase } from './data/db'
import { recoverPending } from './data/pending'
import './design/tokens.css'
import './design/base.css'
import { setUpPlatform } from './platform'

async function start() {
  if (import.meta.env.MODE === 'preview') await (await import('./preview')).setUpPreview()
  const canStore = await openDatabase()
  if (canStore) await recoverPending()
  void keepStorage()
  setUpPlatform()
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App canStore={canStore} />
    </StrictMode>,
  )
}
void start()
