export interface GlossaryWord {
  word: string; // the English word/phrase
  hindi: string; // plain Hindi meaning in Devanagari, one line
  example: string; // short English sentence using the word
}

export const GLOSSARY: GlossaryWord[] = [
  {
    word: "less vs fewer",
    hindi:
      "Jise gine ja sake, uske liye \"fewer\" bolo (fewer apples). Jise gine na ja sake, uske liye \"less\" (less time).",
    example: "I had fewer meetings today, so I got less work done.",
  },
  {
    word: "advise vs advice",
    hindi:
      "Advise verb hai (suggestion dena). Advice noun hai (suggestion khud). Sentence mein \"advice\" ka bharosa karo.",
    example: "My doctor advised me to take a few days off.",
  },
  {
    word: "borrow vs lend",
    hindi:
      "Borrow matlab kisi se cheez lena. Lend matlab kisi ko cheez dena. Dono alag direction hain.",
    example: "Can I borrow your pen? Sure, here you can keep it — I am lending it to you.",
  },
  {
    word: "say vs speak",
    hindi:
      "Say se pata chalta hai kya kaha. Speak se pata chalta hai kis bhasha mein baat hui.",
    example: "I speak two languages, and I say what I think.",
  },
  {
    word: "weather vs whether",
    hindi:
      "Weather matlab mausam (bahaar ya baarish). Whether matlab \"ya\" (sochana ki kaunsi cheez hogi).",
    example: "I do not know whether the weather will be good tomorrow.",
  },
  {
    word: "your vs you're",
    hindi:
      "Your matlab \"aapka\" (milta hua). You're ka matlab \"you are\" (hota hai). Apni book \"your\" hai, aur aap \"you're\" happy.",
    example: "Is this your bag? Yes, and you're holding it upside down.",
  },
  {
    word: "could vs can",
    hindi:
      "Can se aap kya kar sakte ho, wo batate hain. Could se pichle din ke baare mein, ya thoda polite request.",
    example: "I can drive. I could have helped you, but I was at the office.",
  },
  {
    word: "affect vs effect",
    hindi:
      "Affect verb hai (asaram phelana). Effect noun hai (asaram khud). \"Affect\" karo, \"effect\" kaho.",
    example: "Sleep affects how I feel, and the effect is very visible.",
  },
  {
    word: "diligent",
    hindi:
      "Diligent matlab jiske haal mein mehnat chalti rahe, aur wo apni raah se mat utre. Kaam aaram se, par roz.",
    example: "She is a diligent worker — you can always count on her.",
  },
  {
    word: "reluctant",
    hindi:
      "Reluctant matlab \"dil nahi hai par karna padega\" wala ahass. Baat karne se pehle dil se mat mana.",
    example: "He was reluctant to leave, but the bus was already at the gate.",
  },
  {
    word: "genuine",
    hindi:
      "Genuine matlab asli, sachcha, banaya hua nahi. Baat mein sachchai hai toh genuine hai.",
    example: "Her smile was genuine, not the one she puts on for photos.",
  },
  {
    word: "procrastinate",
    hindi:
      "Procrastinate matlab \"kal karunga\" bolke kal se bhi aage ka aage chalna. Roz ki cheez aaj karo.",
    example: "I procrastinate on big tasks, so I break them into small ones.",
  },
  {
    word: "sturdy",
    hindi:
      "Sturdy matlab strong, bharoosa dene wala, achhi bina hua cheez. Toota nahi, aur thaka bhi nahi.",
    example: "This wooden chair has been in the family for fifty years — it is very sturdy.",
  },
  {
    word: "amongst",
    hindi:
      "Amongst matlab \"keech mein, beech mein.\" \"Among\" se matlab same hai, par thoda formal lagta hai.",
    example: "The decision was made amongst the senior team members.",
  },
  {
    word: "durable",
    hindi:
      "Durable matlab zyada din bina toote rehta cheez. Quality aisi jo waqt ke saath saath chalti hai.",
    example: "Buy a durable water bottle, not the kind that bends after a week.",
  },
  {
    word: "intelligible",
    hindi:
      "Intelligible matlab clearly sunai, aur dimag mein bhi aaye. Baat fast nahi, par clear.",
    example: "Speak slowly — I could not quite make out what you were saying, it was not fully intelligible.",
  },
  {
    word: "complaint",
    hindi:
      "Complaint matlab kisi issue ko kisi aur ko batana, jaise manager ko ya customer care ko.",
    example: "He filed a complaint about the late bus service.",
  },
  {
    word: "ritual",
    hindi:
      "Ritual matlab wo cheez jo aap dobara-dobara karte hain, jaise subah chai peena. Wo aapke din ka hissa ban jaati hai.",
    example: "Having a cup of chai before work has become my morning ritual.",
  },
];
