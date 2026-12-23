import type { Paragraph } from "./types";

export const PARAGRAPHS: Paragraph[] = [
  // ─── BASIC ───────────────────────────────────────────────
  {
    id: "basic-morning",
    level: "basic",
    title: "My Morning Routine",
    technique: 1,
    text: "I wake up around seven. My mother has already made chai, and the whole house smells like it. I brush my teeth, wash my face, and drink the tea before it gets cold. Today I eat poha and a boiled egg. Then I walk to the bus stop. It is quiet there at that hour. One rickshaw passes. The bus comes at eight, and I sit near the window, watching the shops slowly open.",
  },
  {
    id: "basic-weekend",
    level: "basic",
    title: "My Weekend, Planned Out",
    technique: 2,
    text: "On Saturday, I am visiting my friend Ravi. In the morning we will play chess. I am not very good, but he does not mind. In the evening, we will cook dal and rice together, or order pizza. On Sunday, I will clean my room and read a book. My father will say, How was your week? I will answer, Busy, but good. Then I will go for a walk in the park.",
  },
  {
    id: "basic-food",
    level: "basic",
    title: "Cooking at Home",
    technique: 3,
    text: "I like to cook simple food at home. On weekdays, I make soup or sautéed vegetables. On weekends, I try a new recipe. Last Sunday, I made a small cake for my family. The top burned a little. My sister laughed and said, It looks like a hat. It was not perfect, but it was sweet. We ate it with chai. Cooking makes my kitchen noisy and happy.",
  },
  {
    id: "basic-street",
    level: "basic",
    title: "My Evening Walk",
    technique: 4,
    text: "Last evening, I walked down the main street after dinner. The shops were closing, and the yellow lights were coming on. A man was selling flowers from a small cart. A dog walked slowly beside its owner. A woman stopped and bought a bunch of marigolds. She said, For my mother. I took a few photos. The light was soft, and the street felt calm and kind.",
  },

  // ─── GOOD ────────────────────────────────────────────────
  {
    id: "good-commute",
    level: "good",
    title: "My Morning Ride",
    technique: 5,
    text: "My commute is a mix of noise and routine. The train is rarely empty, so I spend the ride listening to podcasts, or drawing small notes in my notebook. When the platform is crowded, people say, Excuse me, and find space. Some complain. Others simply step aside. I have learned to enjoy the small rituals of the morning. The ticket. The doors. The first sip of coffee. By the time I reach the office, I feel like I have already started the day twice.",
  },
  {
    id: "good-learning",
    level: "good",
    title: "Learning Guitar, Slowly",
    technique: 2,
    text: "I started learning guitar a year ago. For the first two months, progress was slower than I expected, and my fingers ached. Everything sounded a little wrong. Then I made a change. I stopped chasing speed and just practiced the same eight bars, slowly, every day. Now I can play a handful of songs. My teacher said, Talent gets you the first page. Patience gets you the rest. I am beginning to believe that skill grows in the quiet hours nobody sees.",
  },
  {
    id: "good-technology",
    level: "good",
    title: "Phones and Attention",
    technique: 3,
    text: "Our phones make information easy to reach, but attention has become harder to keep. I check my phone so often that I have trained myself to dislike boredom. And boredom is exactly where new ideas usually form. Last month, I tried keeping my phone in another room during my work hours. The first evening felt strange. But by the third day, my thinking was slower and clearer. I still use my phone as a tool, not a default. The difference is small, but noticeable.",
  },
  {
    id: "good-trip",
    level: "good",
    title: "The Hill Town Trip",
    technique: 4,
    text: "Our trip was not expensive, but it changed how I think about travel. We reached the hill town before sunrise and watched the clouds fall below the ridgeline. For a moment, the mountain looked like it was floating. The air smelled of woodsmoke and rain. The local market was loud, bright, and full of stories. A vendor offered us fresh oranges, and we accepted. I bought almost nothing I could carry home, and that was the point. Sometimes, we see more when we travel less, and stay longer.",
  },

  // ─── HARD ────────────────────────────────────────────────
  {
    id: "hard-silence",
    level: "hard",
    title: "Why Silence Matters",
    technique: 5,
    text: "Think of a train platform at midnight. Everyone is on a call, or scrolling, or muttering to a companion. The only true silence is the moment between two announcements. We have built a world that treats silence like an empty room, something to be filled with music, chatter, or the hum of a screen. But silence is not empty. It is the ground from which focus and memory surface. A person who cannot sit with a pause will also struggle with not knowing. Motion is not always progress. Sometimes, the bravest thing is to wait.",
  },
  {
    id: "hard-memory",
    level: "hard",
    title: "How Memory Works",
    technique: 6,
    text: "I remember the summer I first learned to swim. In my memory, the water is always green, and my friend is always there. But ask my friend about that day, and he remembers it differently. A different shade of light. A different song playing. Memory is not a recording. It is a rebuilding, done fresh each time we look back. We keep what is useful and let the rest go. The honest traveler knows that every journey home redraws the map. And every telling of the past is a little different from the last.",
  },
  {
    id: "hard-slow",
    level: "hard",
    title: "In Defence of Slowness",
    technique: 7,
    text: "Somewhere along the way, speed became a virtue, and slowness became a confession. Ask anyone why they did something, and if the answer is slowly, they add an apology. But the things that last rarely move fast. A well-grounded tree grows a centimeter a year. A good recipe takes three tries before it feels like home. Slowness is not the opposite of progress. It is what progress is made of. Hurry is a river that only scatters. Slowness is a river that carves. The canyon does not apologize for the time it took.",
  },
  {
    id: "hard-speech",
    level: "hard",
    title: "The Courage of Speaking",
    technique: 8,
    text: "Speech is older than writing, and perhaps older than settled thought. That is why saying a thing out loud carries a weight that sentences on a page never do. The moment you speak, you hand over control. The listener will judge, interrupt, and rewrite the meaning while it is still landing. This is why speaking in a language that is not your own is a quiet act of courage. Every word is exposed, uncorrectable, and heard before it is finished. Mastery is not the absence of mistakes. It is the confidence to stay clear while you make one.",
  },
];

export function paragraphsByLevel(level: string) {
  return PARAGRAPHS.filter((p) => p.level === level);
}

export function getParagraph(id: string) {
  return PARAGRAPHS.find((p) => p.id === id);
}

export const TECHNIQUE_NAMES: Record<number, string> = {
  1: "Hand-on-Mouth Breathing",
  2: "Shadowing a Voice",
  3: "Tongue-Twister Warm-ups",
  4: "Slow-Motion Articulation",
  5: "Read Aloud at Speaking Speed",
  6: "Exaggerated Mannerisms",
  7: "Record & Compare",
  8: "Imitation of Native Speakers",
};
