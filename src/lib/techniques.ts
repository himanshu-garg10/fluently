import type { Technique } from "./types";

/**
 * The full technique library. "steps" entries:
 *   "tip:..."   → tip box
 *   "demo:..."  → TTS demonstrates this phrase
 *   "steps:..." → start of the numbered list; following items are list rows
 *   other text  → plain bullet
 */
export const TECHNIQUES: Technique[] = [
  {
    id: "breathing",
    title: "Diaphragm Breathing",
    level: "Starter",
    focus: "breathing",
    short: "Full, low breaths that keep your voice steady and your fear small.",
    detail:
      "Most of us breathe shallowly into our chest, and a shallow breath is a shaky voice. Diaphragm breathing gives your speech a deep, calm foundation — it is the base of every other technique on this page.",
    steps: [
      "tip: Lie down or lean back in a chair. One hand on your chest, the other on your belly.",
      "demo: Breathe in slowly through your nose. Count to four. Hold gently. Now let it out through a soft, open mouth, counting to six.",
      "steps: Do this 5 times, then stand up and speak the next demo with the same calm breathing.",
      "demo: I spoke calmly because my breath was deep, my shoulders were loose, and my mind was on the listener.",
      "tip: Repeat 5 times a day. Two minutes is enough — consistency beats duration.",
    ],
  },
  {
    id: "hand-mouth",
    title: "Hand-on-Mouth Speaking",
    level: "Intermediate",
    focus: "articulation",
    short: "Place your hand over your mouth while speaking — the classic actor's trick to slow you down.",
    detail:
      "When a hand covers your mouth, you can't see your own face, so instinct makes you slower, softer, and more careful with each syllable. Actors use it to break rushed, blurry speech. Do it in private — it feels strange and it works.",
    steps: [
      "tip: Cover your mouth fully with your palm. You should hear yourself muffled and feel your breath move.",
      "demo: The quiet room was full of soft sounds, the rain against the window, the clock against the wall.",
      "steps: Now say it again with your hand over your mouth. Do not rush. Feel your lips shape every vowel.",
      "tip: Three rounds, then remove the hand and say it normally. The difference is immediately obvious.",
      "demo: The quiet room was full of soft sounds, the rain against the window, the clock against the wall.",
    ],
  },
  {
    id: "tongue-twisters",
    title: "Tongue-Twister Warm-ups",
    level: "Starter",
    focus: "fluency",
    short: "Twisters stretch your tongue and lips before the real speaking.",
    detail:
      "Tongue twisters force precise, fast movement of the tongue and lips. Start painfully slow, then raise the speed only when every letter stays clean. This is exactly how actors warm up before a show.",
    steps: [
      "demo: She sells seashells by the seashore.",
      "steps: Say that three times, slower than feels necessary.",
      "demo: Unique New York, yellow Yukon.",
      "steps: Now this one. Watch how your lips switch between Y and N.",
      "tip: When one is clean, speed it up by 10%. The letter is always more important than the pace.",
      "demo: Red lorry, yellow lorry, blue lorry.",
    ],
  },
  {
    id: "slow-motions",
    title: "Slow-Motion Articulation",
    level: "Intermediate",
    focus: "articulation",
    short: "Stretch each word out: touch every consonant, every vowel, every ending.",
    detail:
      "Blurry speech is missing word-endings: 'didn't' becomes 'did', 'thirty' becomes 'fty'. Slow motion makes every sound audible, and speed comes back on its own once your muscles know the path.",
    steps: [
      "demo: I did not forget the little detail that changed everything.",
      "steps: Count six seconds for that sentence. Exaggerate every ending sound: did-did-not, for-got.",
      "tip: Record yourself doing slow motion, then at normal speed — the crispness carries over.",
    ],
  },
  {
    id: "shadowing",
    title: "Shadowing a Voice",
    level: "Intermediate",
    focus: "shadowing",
    short: "Listen to a speaker and repeat them half a second behind — copy rhythm, pitch, emotion.",
    detail:
      "Shadowing is the single fastest way to sound natural in a second language: you are not translating, you are mirroring a human voice in near real time. The demo below gives you the original line — the app's voice becomes the 'actor' you shadow.",
    steps: [
      "demo: Good morning! How are you today? I hope you had a wonderful week, and that you get a great start to your day.",
      "steps: Press play, then speak along, half a beat behind the voice. Copy the rise and fall of every phrase.",
      "steps: Repeat the demo two more times. Each time, make it smoother, not faster.",
      "tip: 10 minutes of shadowing a day beats 2 hours of once-a-week sessions.",
    ],
  },
  {
    id: "intonation",
    title: "Pitch Contour & Intonation",
    level: "Advanced",
    focus: "intonation",
    short: "Your voice is music: practice falling for statements, rising for questions.",
    detail:
      "A flat voice sounds bored even when the content is exciting. English rides on pitch: questions float up at the end, statements fall, emphasis lands on the strong word.",
    steps: [
      "demo: I really like this book.",
      "tip: Say it again, but this time let 'really' rise sharply. Listen how the meaning moved from the book to the degree.",
      "demo: Do you like this book?",
      "tip: Notice the upward float at the end. Now say it flat, and it becomes an order, not a question.",
    ],
  },
  {
    id: "record-compare",
    title: "Record & Compare",
    level: "Intermediate",
    focus: "confidence",
    short: "Hear yourself the way others hear you, then fix the one thing you notice.",
    detail:
      "Hearing your own voice on playback is uncomfortable at first — that's normal, even professional speakers flinch. Within a few sessions it becomes your most honest coach.",
    steps: [
      "steps: Use the Practice page: listen to the model, record yourself, play both back back-to-back.",
      "tip: Pick exactly ONE thing to improve each session: one sound, one pace, one word you mumble.",
      "demo: The early bird catches the worm.",
      "steps: Record that now. Was your 'w' clean? Was 'bird' one syllable? Fix just that, then re-record.",
    ],
  },
  {
    id: "exaggeration",
    title: "Exaggerated Mannerisms",
    level: "Advanced",
    focus: "confidence",
    short: "Overspeak: bigger gestures, clearer face, louder endings — then halve it. That's your natural.",
    detail:
      "Actors train by overdoing everything so that 'normal' finally looks alive. If your stage version is too big, your everyday version is probably too small.",
    steps: [
      "tip: Stand up. Make a full gesture with every strong word — hands open, feet planted, face moving.",
      "demo: I am telling you that this idea will work, because we tested it, we measured it, and it worked twice.",
      "steps: Now say the same line with everything reduced by half. That half-size version is the energy you want in normal life.",
      "tip: End your important sentences on a downward, finished note — never trail off upward into a question mark.",
    ],
  },
  {
    id: "pausing",
    title: "Strategic Pausing",
    level: "Advanced",
    focus: "confidence",
    short: "Silence is a tool: pause before the point, pause after it.",
    detail:
      "Filler sounds like 'um' and 'uh' disappear when you simply stop. A clean pause reads as confidence; a filler reads as hesitation.",
    steps: [
      "steps: Choose a 2-minute topic, e.g. why you like coffee. Speak, but every time you catch an 'um', stop silently for a full beat instead.",
      "demo: So, we tested the idea. It failed. And that failure was the most valuable thing we did all year.",
      "tip: Count your ums before and after 3 sessions — you will hear the drop yourself.",
    ],
  },
];

export function getTechnique(id: string) {
  return TECHNIQUES.find((t) => t.id === id);
}
