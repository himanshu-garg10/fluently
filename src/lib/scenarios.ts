import type { Level } from "./types";

export interface Scenario {
  id: string; // kebab-case, e.g. "job-interview"
  title: string; // 2–4 words, e.g. "Job interview"
  level: Level; // "basic" | "good" | "hard"
  /** one line: the moment / where you are */
  context: string;
  /** the paragraph or short dialogue the learner says aloud */
  lines: string;
  /** 3 short follow-up questions the learner answers out loud */
  followUps: string[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: "ordering-food",
    title: "Ordering food",
    level: "basic",
    context: "A street stall. No menu, and you have not eaten here before.",
    lines:
      "Good morning. I would like one masala dosa and a small cup of chai, please. Can I take the chutney on the side? Also, my friend and I will share half a plate of paneer bhaji, so two plates, please. How much will it be? Good, I have cash. Here you go. Thank you.",
    followUps: [
      "Did they have everything you wanted?",
      "How much did you pay in the end?",
      "Will you go back there again?",
    ],
  },
  {
    id: "doctor-visit",
    title: "Visiting a doctor",
    level: "basic",
    context: "A small clinic. You tell the doctor what is wrong, in your own words.",
    lines:
      "Doctor, since Tuesday I have had a fever and a sore throat. I could not sleep well. I took paracetamol twice, but the fever comes back every night. When I am sick, I eat very little. What should I do? Should I get some tests done?",
    followUps: [
      "How long have you had the fever?",
      "What did the doctor say?",
      "Did they give you any medicine?",
    ],
  },
  {
    id: "market-bargaining",
    title: "Bargaining at a market",
    level: "basic",
    context: "A saree shop. The seller has named a price, and you want to be polite but firm.",
    lines:
      "It is very pretty, but the price is a little high. I am taking three pieces, so can you make it two thousand? Two thousand five hundred is my last offer. If you put the tags on and give me a bag, I will carry it home now.",
    followUps: [
      "Did the seller agree to that price?",
      "What were you buying there?",
      "How much did you pay in the end?",
    ],
  },
  {
    id: "job-interview",
    title: "Job interview",
    level: "good",
    context: "The final round, in an office. They ask about your last job and why this one.",
    lines:
      "I worked at a small software company in Pune for three years. I was on the team that builds tools for the billing department. Our last project was a success. We finished it before the deadline, and my manager said my code was clean and easy to review. I enjoy working with numbers and people at the same time. That is why this job feels like a good fit.",
    followUps: [
      "What made you leave that company?",
      "Why do you want this particular job?",
      "What do you want to be doing in two years?",
    ],
  },
  {
    id: "hospital-phone",
    title: "Hospital phone call",
    level: "good",
    context: "You call the hospital desk to confirm your mother's appointment.",
    lines:
      "Good afternoon. My name is Anjali, and I am calling about my mother, Sunita Sharma. She has an appointment on Thursday at eleven. We will come early, so if there is anything we should carry with us, like her old reports or insurance papers, please tell us. Also, is the parking lot open that day?",
    followUps: [
      "Did they confirm her appointment?",
      "What papers did they ask you to bring?",
      "When will you take her?",
    ],
  },
  {
    id: "neighbour-smalltalk",
    title: "Neighbour small talk",
    level: "good",
    context: "The water tank on the roof. You are standing with the neighbour from upstairs.",
    lines:
      "Our building's water tank is acting up again. Yesterday we had no water from six in the morning till evening. My wife keeps asking when the plumber will come. In the last three months it has happened at least five or six times. I think we should talk to the landlord and ask for proper repair work.",
    followUps: [
      "How long has it been bothering you?",
      "What did your neighbour say?",
      "What will you do if it happens again?",
    ],
  },
  {
    id: "short-presentation",
    title: "Short presentation",
    level: "hard",
    context: "A team meeting. Your manager is in the room, and you have five minutes to make a case.",
    lines:
      "I will keep it short. Complaint rates have doubled since March. Most of them are about slow replies, not about the product. I propose two things. We reply to every complaint within twenty-four hours, and we ask each customer one extra question at the end. It costs two people one hour a day. The cost is small. The damage of doing nothing is not.",
    followUps: [
      "Why do you think the complaints went up?",
      "What will you say if the team says no?",
      "How will you measure whether it worked?",
    ],
  },
  {
    id: "problem-to-manager",
    title: "Talking to your manager",
    level: "hard",
    context: "You request a private meeting to raise a problem between two teams, without sounding like you are blaming anyone.",
    lines:
      "I need five minutes when you have time. There is a disagreement between my team and the design team, and it has been going on for three weeks. I am not blaming either side. I just think that if we keep going like this, the launch will be late. I would like to suggest we sit together and pick one owner for each part. It will not fix everything, but I think it will help.",
    followUps: [
      "What is the disagreement actually about?",
      "What have you already tried to fix it?",
      "What would you do if you were the manager?",
    ],
  },
];

export function getScenario(id: string) {
  return SCENARIOS.find((s) => s.id === id);
}
