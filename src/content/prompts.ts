/** Fragen als Starthilfe beim freien Schreiben */
export const PROMPTS = [
  'Was geht dir gerade durch den Kopf?',
  'Welcher Moment heute war schön, auch wenn er klein war?',
  'Was hat dich heute überrascht?',
  'Worüber hast du dich heute geärgert, und was steckt dahinter?',
  'Was würdest du heute gern noch einmal erleben?',
  'Mit wem hast du heute gern geredet?',
  'Wofür hättest du gern mehr Zeit?',
  'Was hast du heute für dich getan?',
  'Was fällt dir gerade leicht?',
  'Was schiebst du vor dir her, und warum?',
  'Wann warst du heute ganz bei der Sache?',
  'Was würdest du einem Freund raten, der deinen Tag hatte?',
  'Was hat dir heute Energie gegeben?',
  'Was hat dir heute Energie genommen?',
  'Worauf freust du dich?',
  'Was brauchst du gerade?',
  'Was möchtest du nicht vergessen?',
  'Was hast du zuletzt über dich selbst gelernt?',
  'Welche Entscheidung beschäftigt dich?',
  'Was wäre heute anders gelaufen, wenn du mutiger gewesen wärst?',
  'Wofür bist du dir selbst dankbar?',
  'Was darf morgen leichter sein als heute?',
  'Welches Lied, welcher Film oder welches Buch passt zu deinem Tag?',
  'Was würdest du deinem Ich von vor einem Jahr erzählen?',
]

/** Jeden Tag eine andere Frage, über den ganzen Tag dieselbe */
export function promptFor(date: string): string {
  const days = Math.round(Date.UTC(...(date.split('-').map(Number) as [number, number, number])) / 86_400_000)
  return PROMPTS[days % PROMPTS.length]
}
export function otherPrompt(current: string): string {
  const rest = PROMPTS.filter((p) => p !== current)
  return rest[Math.floor(Math.random() * rest.length)]
}
