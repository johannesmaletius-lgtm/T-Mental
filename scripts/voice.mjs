// Lässt geführte Meditationen von ElevenLabs einsprechen und schneidet sie in ihre Abschnitte.
//   node scripts/voice.mjs text <stimme> <id>            → Text zum Einsprechen
//   node scripts/voice.mjs speak <stimme> <id>           → einsprechen lassen und schneiden (kostet Credits)
//   node scripts/voice.mjs cut <stimme> <id> <datei.mp3> → src/content/audio/<stimme>/<id>/01.mp3 …
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'

/** Otto ohne Zusatz: Mit „softly“ wird aus seiner Stimme ein Flüstern. */
const VOICES = {
  otto: { voice: 'FTNCalFNG5bRnkkaP5Ug', style: '' },
  lana: { voice: 'rAmra0SCIYOxYmRNDSm3', style: '[softly] ' },
}
const MODEL = 'eleven_v4'

const [cmd, who, id, given] = process.argv.slice(2)
const root = join(import.meta.dirname, '..')
const vite = await createServer({ root, configFile: false, logLevel: 'error', server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true } })
const { GUIDED } = await vite.ssrLoadModule('/src/content/guided.ts')
await vite.close()

const session = GUIDED.find((g) => g.id === id)
if (!VOICES[who] || !session || !['text', 'speak', 'cut'].includes(cmd) || (cmd === 'cut' && !given)) {
  console.error(`node scripts/voice.mjs text|speak|cut <${Object.keys(VOICES).join('|')}> <${GUIDED.map((g) => g.id).join('|')}> [datei]`)
  process.exit(1)
}
const texts = session.segments.map(([text]) => text)
const script = VOICES[who].style + texts.join('\n\n')
if (cmd === 'text') {
  console.log(script)
  process.exit()
}

/** Holt die Aufnahme. Sie bleibt in .aufnahmen/ liegen, damit neues Schneiden nichts kostet. */
async function speak() {
  const target = join(root, '.aufnahmen', who, `${id}.mp3`)
  if (existsSync(target)) {
    console.log(`Vorhandene Aufnahme benutzt. Für eine neue ${target} löschen.`)
    return target
  }
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICES[who].voice}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'xi-api-key': process.env.ELEVENLABS_API_KEY || 'kommt-vom-proxy' },
    body: JSON.stringify({ text: script, model_id: MODEL }),
  })
  if (!res.ok) throw new Error(`ElevenLabs antwortet mit ${res.status}: ${(await res.text()).slice(0, 300)}`)
  mkdirSync(join(root, '.aufnahmen', who), { recursive: true })
  writeFileSync(target, Buffer.from(await res.arrayBuffer()))
  return target
}
const file = cmd === 'speak' ? await speak() : given

const total = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]))
const log = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'silencedetect=noise=-38dB:d=0.25', '-f', 'null', '-'], { encoding: 'utf8' }).stderr
const starts = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, +m[1]))
const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1])
const gaps = starts.map((from, i) => ({ from, to: ends[i] ?? total }))
const begin = gaps[0]?.from < 0.05 ? gaps.shift().to : 0
const end = gaps.at(-1)?.to >= total - 0.05 ? gaps.pop().from : total

// Jedes gesprochene Stück bekommt die Wörter, deren Länge am besten zu seiner Dauer passt.
// Ein Stück darf nie über das Ende eines Abschnitts hinausgehen.
const chunks = [begin, ...gaps.map((g) => g.to)].map((from, i) => ({ from, to: gaps[i]?.from ?? end }))
const words = texts.flatMap((text, s) => text.split(' ').map((word, i, all) => ({ word, s, last: i === all.length - 1 })))
const breakCost = ({ word, last }) => (last ? 0 : /[.?!:]$/.test(word) ? 0.1 : /,$/.test(word) ? 0.5 : 4)
/** Kleine Abweichungen zählen quadratisch, große nur linear: „Und lang aus“ wird bewusst gedehnt. */
const offBy = (z) => (Math.abs(z) < 1 ? z * z : 2 * Math.abs(z) - 1)

/** Ordnet die Wörter zu. Ein Stück mit n Zeichen dauert etwa base + n * perChar Sekunden. */
function align(base, perChar) {
  let best = words.map(() => null)
  chunks.forEach((c, k) => {
    best = words.map((end, w) => {
      let top = null
      let chars = 0
      let missed = 0
      for (let from = w; from >= 0 && words[from].s === end.s; from--) {
        chars += words[from].word.length + 1
        if (from < w && /[.?!:]$/.test(words[from].word)) missed += 4
        const before = from ? (k ? best[from - 1] : null) : k ? null : { cost: 0, path: [] }
        if (!before) continue
        const expected = base + (chars - 1) * perChar
        const cost = before.cost + offBy((c.to - c.from - expected) / (0.1 + 0.15 * expected)) + missed + breakCost(end)
        if (!top || cost < top.cost) top = { cost, path: [...before.path, { ...c, s: end.s, chars: chars - 1, text: words.slice(from, w + 1).map((x) => x.word).join(' '), expected }] }
      }
      return top
    })
  })
  return best.at(-1) ?? {}
}

// Erst mit einem üblichen Tempo zuordnen, dann das Tempo der Stimme daraus lernen, bis sich nichts mehr ändert.
let { cost, path } = align(0.4, 0.052)
for (let round = 0; path && round < 6; round++) {
  const mean = (f) => path.reduce((sum, c) => sum + f(c), 0) / path.length
  const x = mean((c) => c.chars)
  const y = mean((c) => c.to - c.from)
  const perChar = Math.min(0.09, Math.max(0.03, mean((c) => (c.chars - x) * (c.to - c.from - y)) / mean((c) => (c.chars - x) ** 2)))
  const next = align(y - x * perChar, perChar)
  const same = next.path.every((c, i) => c.text === path[i].text)
  ;({ cost, path } = next)
  if (same) break
}
if (!path) throw new Error('Aufnahme und Text passen nicht zusammen')
for (const c of path) console.log(`${c.from.toFixed(2).padStart(7)}  ${(c.to - c.from).toFixed(2)} s (erwartet ${c.expected.toFixed(2)})  ${c.text}`)
console.log(`Abweichung je Stück: ${(cost / path.length).toFixed(2)} (unter 1 ist gut)\n`)

// Übliche Lautheit für Sprache. Ein Wert für die ganze Aufnahme, damit leise Stellen leise bleiben.
const loudness = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr
const gain = -19 - Number(loudness.match(/Integrated loudness:\s+I:\s+(-?[\d.]+)/)[1])

const out = join(root, 'src/content/audio', who, id)
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
texts.forEach((text, i) => {
  const own = path.filter((c) => c.s === i)
  const from = Math.max(0, own[0].from - 0.12)
  const len = Math.min(total, own.at(-1).to + 0.25) - from
  const name = `${String(i + 1).padStart(2, '0')}.mp3`
  const filter = `atrim=${from}:${from + len},asetpts=PTS-STARTPTS,volume=${gain}dB,alimiter=limit=0.89:level=false,afade=t=in:d=0.05,afade=t=out:st=${len - 0.2}:d=0.2`
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-af', filter, '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', join(out, name)])
  console.log(name, `${len.toFixed(1)} s`, text)
})
