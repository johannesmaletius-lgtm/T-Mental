import { motionValue } from 'motion/react'
import type { DayKey, EntryKind } from '../data/types'
import { createStore } from '../lib/store'

export type Tab = 'today' | 'journal' | 'practice' | 'history'

/** Seiten, die sich von rechts hereinschieben */
export type Route =
  | { name: 'day'; date: DayKey }
  | { name: 'entry'; id: string }
  | { name: 'sleep' }
  | { name: 'settings' }

/** Karten von unten und Vollbild-Ansichten */
export type ModalRoute =
  | { name: 'checkin'; date: DayKey }
  | { name: 'closeDay'; date: DayKey }
  | { name: 'newEntry' }
  | { name: 'compose'; kind: EntryKind; prompt?: string }
  | { name: 'sleepLog'; date: DayKey }
  | { name: 'calm' }
  | { name: 'breath'; id: string }
  | { name: 'audio'; id: string }
  | { name: 'meditation' }
  | { name: 'grounding' }
  | { name: 'helps' }
  | { name: 'about' }
  | { name: 'confirm'; title: string; text?: string; action: string; danger?: boolean; resolve: (ok: boolean) => void }

export interface StackItem {
  key: number
  route: Route
  leaving: boolean
}
export interface ModalItem {
  key: number
  route: ModalRoute
  leaving: boolean
}
interface NavState {
  tab: Tab
  stacks: Record<Tab, StackItem[]>
  modals: ModalItem[]
}

const store = createStore<NavState>({ tab: 'today', stacks: { today: [], journal: [], practice: [], history: [] }, modals: [] })
export const useNav = store.use
export const getNav = store.get

let counter = 0
const setStack = (tab: Tab, items: StackItem[]) => store.set({ ...store.get(), stacks: { ...store.get().stacks, [tab]: items } })
const setModals = (modals: ModalItem[]) => store.set({ ...store.get(), modals })
const staying = <T extends { leaving: boolean }>(items: T[]) => items.filter((i) => !i.leaving)

// ── Seiten ──

export function push(route: Route) {
  const { tab, stacks } = store.get()
  const top = staying(stacks[tab]).at(-1)
  // Doppeltes Tippen öffnet nicht zweimal dasselbe.
  if (top && JSON.stringify(top.route) === JSON.stringify(route)) return
  setStack(tab, [...stacks[tab], { key: ++counter, route, leaving: false }])
}
export function pop() {
  const { tab, stacks } = store.get()
  const top = staying(stacks[tab]).at(-1)
  if (top) setStack(tab, stacks[tab].map((i) => (i === top ? { ...i, leaving: true } : i)))
}
/** Nach der Animation wirklich entfernen */
export function dropPage(tab: Tab, key: number) {
  setStack(tab, store.get().stacks[tab].filter((i) => i.key !== key))
}

export const SCROLL_TOP = 'app:scroll-top'

/** Tippen auf den aktiven Bereich: erst zurück zur ersten Seite, dann nach oben. */
export function switchTab(tab: Tab) {
  const s = store.get()
  if (s.tab !== tab) return store.set({ ...s, tab })
  const open = staying(s.stacks[tab])
  if (open.length) {
    // Dazwischenliegende Seiten verschwinden sofort, die oberste gleitet heraus.
    setStack(tab, [{ ...open.at(-1)!, leaving: true }])
  } else {
    window.dispatchEvent(new CustomEvent(SCROLL_TOP, { detail: tab }))
  }
}

// ── Karten ──

export function openModal(route: ModalRoute) {
  const { modals } = store.get()
  if (route.name !== 'confirm' && staying(modals).at(-1)?.route.name === route.name) return
  // Reine Bestätigungen würden sonst Knöpfe der Karte verdecken.
  if (!toastStore.get()?.action) hideToast()
  setModals([...modals, { key: ++counter, route, leaving: false }])
}
export function closeModal(key?: number) {
  const { modals } = store.get()
  const target = key === undefined ? staying(modals).at(-1) : modals.find((m) => m.key === key && !m.leaving)
  if (!target) return
  if (target.route.name === 'confirm') target.route.resolve(false)
  setModals(modals.map((m) => (m === target ? { ...m, leaving: true } : m)))
}
export function dropModal(key: number) {
  setModals(store.get().modals.filter((m) => m.key !== key))
}
/** Schließt die oberste Karte und öffnet gleichzeitig eine andere. */
export function replaceModal(route: ModalRoute) {
  closeModal()
  openModal(route)
}

export function confirm(options: { title: string; text?: string; action: string; danger?: boolean }): Promise<boolean> {
  return new Promise((resolve) => openModal({ name: 'confirm', ...options, resolve }))
}

/** Eine Ebene zurück. `false`, wenn es nichts mehr zu schließen gibt. */
export function goBack(): boolean {
  const { tab, stacks, modals } = store.get()
  if (staying(modals).length) closeModal()
  else if (staying(stacks[tab]).length) pop()
  else return false
  return true
}
export const depth = () => {
  const { tab, stacks, modals } = store.get()
  return staying(modals).length + staying(stacks[tab]).length
}
export const onNavChange = store.subscribe

export function resetNav() {
  store.set({ tab: 'today', stacks: { today: [], journal: [], practice: [], history: [] }, modals: [] })
}

/** 0 = keine Karte offen, 1 = ganz offen. Die App dahinter wird passend kleiner. */
export const sheetProgress = motionValue(0)
const openness = new Map<number, number>()
export function reportSheet(key: number, value: number | null) {
  if (value === null) openness.delete(key)
  else openness.set(key, value)
  sheetProgress.set(Math.max(0, ...openness.values()))
}

// ── Hinweise ──

export interface Toast {
  key: number
  text: string
  action?: { label: string; run: () => void }
}
const toastStore = createStore<Toast | null>(null)
export const useToast = toastStore.use
let toastTimer: ReturnType<typeof setTimeout> | undefined

export function toast(text: string, action?: Toast['action'], seconds = action ? 6 : 2.5) {
  clearTimeout(toastTimer)
  const key = ++counter
  toastStore.set({ key, text, action })
  if (Number.isFinite(seconds)) toastTimer = setTimeout(() => toastStore.get()?.key === key && toastStore.set(null), seconds * 1000)
}
export const hideToast = () => toastStore.set(null)

