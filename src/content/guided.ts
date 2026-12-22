/** Ein Abschnitt: gesprochener Text und danach die Stille in Sekunden. */
export type GuidedSegment = readonly [text: string, pause: number]

export interface GuidedSession {
  id: string
  name: string
  hint: string
  /** `sleep` erscheint zusätzlich im Schlafbereich */
  place: 'day' | 'sleep'
  segments: GuidedSegment[]
}

/** Wer die Audios spricht. Die erste Stimme ist der Standard. */
export const VOICES = [
  { id: 'otto', name: 'Otto' },
  { id: 'lana', name: 'Lana' },
] as const
export type VoiceId = (typeof VOICES)[number]['id']

/*
 * Aufnahmen liegen in src/content/audio/<stimme>/<id>/01.mp3, 02.mp3 …, eine pro Abschnitt.
 * Sie ersetzen automatisch die Gerätestimme. Ändert sich ein Text, neu einsprechen
 * lassen (siehe „Stimme“ in der README).
 */
export const GUIDED: GuidedSession[] = [
  {
    id: 'arrive',
    name: 'Kurz ankommen',
    hint: 'Eine Pause mitten am Tag',
    place: 'day',
    segments: [
      ['Schön, dass du dir kurz Zeit nimmst.', 3],
      ['Setz dich so hin, dass es bequem ist. Du musst nichts richtig machen.', 5],
      ['Wenn du magst, schließ die Augen. Oder lass den Blick weich auf einem Punkt ruhen.', 6],
      ['Atme einmal tief ein. Und lang wieder aus.', 7],
      ['Und noch einmal. Tief ein. Und lang aus.', 8],
      ['Lass den Atem jetzt einfach kommen und gehen, so wie er will.', 10],
      ['Spür deine Füße auf dem Boden. Das Gewicht. Vielleicht Wärme oder Kälte.', 12],
      ['Spür, wo dein Körper die Unterlage berührt. Du wirst gerade getragen.', 12],
      ['Lass die Schultern ein kleines Stück sinken.', 8],
      ['Und lass den Kiefer locker.', 8],
      ['Wenn Gedanken kommen, ist das in Ordnung. Merk es, und komm zurück zum nächsten Atemzug.', 20],
      ['Einatmen. Und ausatmen.', 20],
      ['Frag dich leise: Was brauche ich gerade?', 15],
      ['Vielleicht kommt eine Antwort. Vielleicht nicht. Beides ist gut.', 8],
      ['Beweg langsam deine Finger und deine Zehen.', 5],
      ['Und wenn du so weit bist, öffne die Augen. Nimm etwas von dieser Ruhe mit.', 3],
    ],
  },
  {
    id: 'focus',
    name: 'Vor dem Lernen',
    hint: 'Den Kopf frei machen',
    place: 'day',
    segments: [
      ['Bevor du anfängst, sammeln wir uns kurz.', 3],
      ['Setz dich aufrecht hin, ohne dich anzuspannen. Beide Füße auf dem Boden.', 5],
      ['Atme ein und zähl dabei bis vier.', 5],
      ['Und atme aus, und zähl bis sechs.', 7],
      ['Noch einmal ein.', 4],
      ['Und lang aus.', 7],
      ['Was geht dir noch durch den Kopf, das nichts mit dem Lernen zu tun hat? Nenn es innerlich beim Namen.', 10],
      ['Stell dir vor, du legst es neben dich. Es läuft nicht weg. Du kannst es später wieder nehmen.', 10],
      ['Jetzt denk an das, was vor dir liegt. Nicht an alles. Nur an den ersten kleinen Schritt.', 10],
      ['Wie sieht dieser Schritt aus? Stell dir vor, wie du damit anfängst.', 12],
      ['Es muss nicht perfekt werden. Es muss nur beginnen.', 6],
      ['Atme noch einmal tief ein. Und aus. Dann leg los.', 3],
    ],
  },
  {
    id: 'kind',
    name: 'Freundlich zu dir',
    hint: 'Wenn der Tag schwer ist',
    place: 'day',
    segments: [
      ['Vielleicht ist es gerade nicht leicht. Gut, dass du da bist.', 4],
      ['Mach es dir bequem. Und atme einmal in Ruhe aus.', 7],
      ['Wenn es sich gut anfühlt, leg eine Hand auf deine Brust oder auf deinen Bauch.', 6],
      ['Spür die Wärme deiner Hand. Und wie sie sich mit dem Atem hebt und senkt.', 15],
      ['Schau, was gerade da ist. Vielleicht Müdigkeit. Vielleicht Traurigkeit. Vielleicht etwas, für das du kein Wort hast.', 12],
      ['Du musst es nicht wegmachen. Sag dir nur: Das ist gerade schwer.', 12],
      ['Schwere Momente gehören zum Leben dazu. Auch andere kennen sie. Du bist damit nicht falsch.', 12],
      ['Stell dir jetzt jemanden vor, den du sehr gern hast. Und stell dir vor, diese Person fühlt sich genau so wie du jetzt.', 10],
      ['Was würdest du ihr sagen? In welchem Ton?', 15],
      ['Und jetzt sag genau das zu dir. Mit derselben Stimme.', 18],
      ['Wenn dir nichts einfällt, nimm diese Worte: Ich darf es mir leichter machen.', 12],
      ['Ich gebe mir Zeit.', 12],
      ['Ich bin gut zu mir.', 15],
      ['Atme noch ein paar Mal ruhig weiter. Mehr ist gerade nicht nötig.', 25],
      ['Überleg dir eine Kleinigkeit, die dir heute noch guttun könnte. Etwas ganz Kleines.', 12],
      ['Und dann komm langsam zurück. In deinem Tempo.', 3],
    ],
  },
  {
    id: 'hear',
    name: 'Nur hören',
    hint: 'Ohne Atemübung, mit offenen Augen',
    place: 'day',
    segments: [
      ['Hier geht es nicht um deinen Atem. Du darfst einfach nur hören.', 4],
      ['Lass die Augen offen. Such dir einen Punkt, auf dem dein Blick ruhen kann.', 6],
      ['Bleib so sitzen oder stehen, wie es gerade für dich passt. Bewegen darfst du dich jederzeit.', 6],
      ['Und wenn es dir zu viel wird, hör einfach auf. Das ist genauso richtig.', 6],
      ['Was hörst du gerade am lautesten?', 12],
      ['Du musst es nicht mögen. Nur bemerken, dass es da ist.', 10],
      ['Und jetzt etwas Leiseres. Vielleicht im selben Raum.', 14],
      ['Hör weiter hinaus. Was ist weit weg?', 16],
      ['Ein Geräusch kommt, ein anderes geht. Du musst keines festhalten.', 16],
      ['Such dir eines aus, das sich angenehm anhört oder einfach gleich bleibt. Bleib kurz bei ihm.', 20],
      ['Wenn du woanders gelandet bist, ist das in Ordnung. Hör einfach auf das nächste Geräusch.', 18],
      ['Jetzt nimm wieder den ganzen Raum wahr. Die Farben. Das Licht. Wo du gerade bist.', 10],
      ['Du bist hier. Das reicht für jetzt.', 3],
    ],
  },
  {
    id: 'letgo',
    name: 'Den Tag loslassen',
    hint: 'Ein ruhiger Übergang in den Abend',
    place: 'sleep',
    segments: [
      ['Der Tag ist fast vorbei. Du musst heute nichts mehr schaffen.', 5],
      ['Mach es dir gemütlich. Im Sitzen oder schon im Liegen.', 6],
      ['Atme ein. Und lass beim Ausatmen etwas Gewicht in die Unterlage sinken.', 8],
      ['Noch einmal. Ein. Und beim Ausatmen noch etwas schwerer.', 10],
      ['Geh in Gedanken an den Anfang des Tages zurück. An den Moment, als du aufgewacht bist.', 10],
      ['Und jetzt lass den Tag langsam an dir vorbeiziehen, wie einen Film. Den Vormittag.', 14],
      ['Den Mittag.', 12],
      ['Den Nachmittag. Und den Abend.', 14],
      ['Gab es einen Moment, der schön war? Auch ein ganz kleiner zählt. Bleib kurz dort.', 18],
      ['Und gab es etwas, das schwer war oder offen geblieben ist?', 12],
      ['Stell dir vor, du schreibst es auf einen Zettel. Und legst den Zettel in eine Schublade.', 10],
      ['Mach die Schublade zu. Morgen ist genug Zeit dafür.', 12],
      ['Der Tag war, wie er war. Er darf jetzt zu Ende sein.', 14],
      ['Lass die Stirn weich werden. Die Augen. Den Mund.', 14],
      ['Die Schultern. Die Arme. Die Hände.', 14],
      ['Den Bauch. Die Beine. Die Füße.', 16],
      ['Du hast genug getan. Ruh dich aus.', 5],
    ],
  },
  {
    id: 'bodyscan',
    name: 'Körperreise',
    hint: 'Von den Füßen bis zum Kopf, zum Einschlafen',
    place: 'sleep',
    segments: [
      ['Leg dich so hin, wie du gern einschläfst. Es gibt nichts zu tun, außer zuzuhören.', 6],
      ['Atme tief ein. Und lang aus.', 8],
      ['Noch einmal tief ein. Und ganz lang aus.', 10],
      ['Wir wandern jetzt langsam durch deinen Körper. Wenn du dabei einschläfst, ist das genau richtig.', 8],
      ['Beginn bei deinen Füßen. Spür die Zehen, die Fußsohlen, die Fersen.', 14],
      ['Lass die Füße schwer werden.', 12],
      ['Geh weiter zu den Unterschenkeln. Zu den Waden. Lass sie in die Matratze sinken.', 16],
      ['Die Knie. Weich und locker.', 12],
      ['Die Oberschenkel. Große, müde Muskeln. Sie dürfen loslassen.', 16],
      ['Spür dein Becken. Wie es aufliegt. Wie es getragen wird.', 16],
      ['Den unteren Rücken. Mit jedem Ausatmen wird er ein wenig breiter.', 18],
      ['Den Bauch. Er hebt sich. Und er senkt sich. Ganz von allein.', 20],
      ['Die Brust. Dein Herz schlägt, ohne dass du etwas dafür tun musst.', 20],
      ['Den oberen Rücken. Die Schulterblätter. Lass sie sinken.', 18],
      ['Die Schultern. Leg alles ab, was du heute getragen hast.', 18],
      ['Die Oberarme. Die Ellbogen. Die Unterarme.', 16],
      ['Die Hände. Jeder Finger wird warm und schwer.', 18],
      ['Den Hals. Den Nacken. Dein Kopf liegt ganz sicher.', 18],
      ['Den Kiefer. Lass ihn locker. Die Zunge liegt weich im Mund.', 16],
      ['Die Wangen. Die Augen. Sie dürfen tief in ihren Höhlen ruhen.', 18],
      ['Die Stirn. Glatt und weit.', 18],
      ['Jetzt spür deinen ganzen Körper auf einmal. Schwer. Warm. Ruhig.', 25],
      ['Einatmen. Und ausatmen.', 25],
      ['Du bist sicher. Du kannst loslassen.', 30],
      ['Gute Nacht.', 5],
    ],
  },
]
export const guidedById = (id: string) => GUIDED.find((g) => g.id === id) ?? GUIDED[0]
