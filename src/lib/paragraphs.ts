import type { Paragraph } from "./types";

export const PARAGRAPHS: Paragraph[] = [
  // ─── BASIC ───────────────────────────────────────────────
  {
    id: "basic-morning",
    level: "basic",
    title: "My Morning",
    technique: 1,
    text: "I wake up at seven in the morning. I brush my teeth and wash my face. After that, I drink a cup of tea and eat some breakfast. Usually I eat eggs or bread with butter. Then I walk to the bus stop in the cool morning air. The bus comes at eight, and I sit near the window. I like to look out at the city while it starts to wake up.",
  },
  {
    id: "basic-weekend",
    level: "basic",
    title: "Weekend Plans",
    technique: 2,
    text: "I am planning my weekend. On Saturday, I want to visit my friend and play chess. In the evening, we can watch a movie or make dinner together. On Sunday, I will clean my room and read a book. I like to go for a walk in the park on Sunday afternoons. It is my favorite part of the week.",
  },
  {
    id: "basic-food",
    level: "basic",
    title: "Food and Cooking",
    technique: 3,
    text: "I love to cook simple food at home. On weekdays, I make soup or grilled vegetables. On weekends, I try new recipes from the internet. Yesterday, I made a small cake for my family. It was not perfect, but it was sweet and tasty. Everyone said it was good. Cooking makes me happy, even when it is messy.",
  },
  {
    id: "basic-street",
    level: "basic",
    title: "A Walk on the Street",
    technique: 4,
    text: "Last evening, I walked down the main street after dinner. The shops were closing and the lights were coming on. A man was selling flowers from a small cart, and a dog followed its owner along the sidewalk. People smiled at each other as the sun went down. It was a quiet, kind night.",
  },

  // ─── GOOD ────────────────────────────────────────────────
  {
    id: "good-commute",
    level: "good",
    title: "The Commute",
    technique: 5,
    text: "My commute is a mix of noise and routine. The train is rarely empty, so I spend the ride listening to podcasts or sketching ideas in my notebook. When the platform is crowded, I watch how people find space — some complain, others simply adapt. I have learned to appreciate the small rituals of the morning: the ticket, the doors, the first sip of coffee. By the time I reach the office, I have already begun the day twice.",
  },
  {
    id: "good-learning",
    level: "good",
    title: "Learning a Skill",
    technique: 2,
    text: "I started learning guitar a year ago, and progress has been slower than I expected. The first two months were frustrating because my fingers ached and nothing sounded pleasant. But the turning point came when I stopped chasing speed and focused on patience instead. Now I can play a handful of songs, and I understand why consistent practice matters more than talent. I am a firm believer that skill grows in the quiet hours nobody sees.",
  },
  {
    id: "good-technology",
    level: "good",
    title: "Technology and Attention",
    technique: 3,
    text: "Smartphones have made information effortless to reach, yet attention has become a scarcer resource. We check our phones so often that we have trained ourselves to dislike boredom, which is where ideas usually form. I have noticed that my thinking improves when I keep my phone in another room. The trade-off is real: convenience in exchange for focus. I try to use my phone as a tool, not a default, and the difference is noticeable.",
  },
  {
    id: "good-trip",
    level: "good",
    title: "A Trip I Remember",
    technique: 4,
    text: "The trip was not expensive, but it changed how I see travel. We reached the hill town before sunrise and watched the clouds drop below the ridgeline, as if the mountain were floating. The air smelled of woodsmoke and rain, and the local market was loud, bright, and full of stories. I bought nothing I could carry home, and that was the point. Sometimes you travel less to see more of one place.",
  },

  // ─── HARD ────────────────────────────────────────────────
  {
    id: "hard-silence",
    level: "hard",
    title: "The Value of Silence",
    technique: 5,
    text: "We have constructed a world that regards silence as absence — a void to be filled with music, commentary, or the faint hum of a screen. Yet silence is never truly empty; it is the substrate from which focus, memory, and meaning surface. The philosopher who listens carefully will discover that the most consequential thoughts are rarely those we pursue, but the ones we wait for. A culture that cannot tolerate pauses is also a culture that cannot tolerate uncertainty, and therefore one that mistakes motion for progress.",
  },
  {
    id: "hard-memory",
    level: "hard",
    title: "On Memory",
    technique: 6,
    text: "Memory is not a recording; it is an act of reconstruction, performed anew each time we recall it. The episode we describe as our most formative is frequently the one our minds have quietly revised, trimmed, and reinterpreted until it serves a purpose rather than a past. This is not failure but mechanism: we retain what is useful and discard the rest with equal indifference. To believe we remember faithfully is to confuse the map with the territory, and the honest traveler knows that every journey home redraws the route.",
  },
  {
    id: "hard-slow",
    level: "hard",
    title: "The Case for Slowness",
    technique: 7,
    text: "Efficiency has become a moral claim, not merely a preference: to be slow is to be accused of waste, and to hurry is to be praised. Yet the most durable achievements in human history — cathedrals, constitutions, symphonies — were built in an era that measured quality by patience rather than throughput. Slowness is not the opposite of progress; it is its precondition. A river that never pauses does not carve the canyon; the force that matters is accumulated, deliberate, and unhurried.",
  },
  {
    id: "hard-speech",
    level: "hard",
    title: "Why We Speak",
    technique: 8,
    text: "Speech is older than writing, and perhaps older than settled thought, which is why it carries a weight that sentences on a page never achieve. When a person speaks, they surrender control in real time: the listener judges, interrupts, and rewrites the meaning as it lands. This is precisely why speaking in a language that is not your own is an act of courage — every word is exposed, uncorrectable, and heard before it is finished. Mastery is not the absence of error; it is the confidence to remain intelligible while you make one.",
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
