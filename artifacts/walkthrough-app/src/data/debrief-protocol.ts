// Walkthrough Debrief Protocol, from the doc "Walkthrough Debrief Protocol:
// The Pichona Method". Edit the doc first, then update this file to match.

export type DebriefStep = {
  title: string;
  quick: string;
  full: string;
  what: string;
  stems: string[];
  fullOnly?: string;
};

export const DEBRIEF_PURPOSE =
  "A short conversation after the visit, for reflection and coaching, not evaluation. The teacher talks first and talks most, you bring evidence, and the teacher picks one next step.";

export const DEBRIEF_STEPS: DebriefStep[] = [
  {
    title: "Open",
    quick: "1 min",
    full: "2 min",
    what: "Thank them, name the framework category you were looking at, and say it's for thinking together.",
    stems: [
      "Thanks for having me in. I was looking at {category} today, so that's mostly what I'll bring, and this is just for us to think together.",
      "Before I say anything, how did that lesson feel to you?",
    ],
  },
  {
    title: "Teacher goes first",
    quick: "2 to 3 min",
    full: "5 min",
    what: "Listen for what they were going for and what they noticed about students. Paraphrase back and ask one follow-up, but don't add your own read yet.",
    stems: [
      "What were you hoping students would walk away with from the part I saw?",
      "Was there a moment where it went the way you hoped? Where it didn't?",
      "Who do you think got the most out of that part? Who might have gotten less?",
    ],
  },
  {
    title: "What I saw and heard",
    quick: "2 to 3 min",
    full: "5 min",
    what: "Share two or three pieces of evidence, starting with the strength, and say which look-for it connects to. Share one student voice line, as students said it.",
    stems: [
      "Here's something I wrote down...",
      "When I asked a student what helps them learn in here, they said...",
      "Here's a pattern I noticed, and I want to check it with you, because you know these students and I only saw a short part of the lesson.",
    ],
  },
  {
    title: "Wonder together",
    quick: "2 min",
    full: "5 to 7 min",
    what: "Bring your one wondering as a real question. Ask, then wait. The teacher's read on it matters more than yours.",
    stems: [
      "I'm wondering about... What do you make of that?",
      "What do you think was going on for the students who didn't talk much in that part?",
      "What would it look like if every student had a chance to do that kind of thinking?",
    ],
    fullOnly: "If you used the Pattern Tally, look at the counts together (no names) and ask what the teacher sees in them.",
  },
  {
    title: "One next step",
    quick: "1 to 2 min",
    full: "3 to 5 min",
    what: "The teacher picks a next step small enough to try this week. Offer the rubric's next step for that look-for if they want a starting place. Agree on when to check back.",
    stems: [
      "Out of what we talked about, what's one thing you want to try?",
      "What would make that easier to try this week? Is there anything you need from me?",
      "When do you want me to come back and look for it with you?",
    ],
  },
];

export const DEBRIEF_REMEMBER = [
  "The teacher talks most.",
  "Evidence over judgment.",
  "No student names, and leave out details that would point to one student.",
  "One visit is one visit. Patterns mean more across several walks.",
  "Don't trade the wondering away to make the moment easier.",
];

export const DEBRIEF_HARD_MOMENTS: { sounds: string; move: string }[] = [
  { sounds: "\"That's just how this class is.\"", move: "Get curious about the class with them, then come back to what's in the teacher's control. \"What have you seen work with this group, even once?\"" },
  { sounds: "\"I didn't have time to get to everyone.\"", move: "Agree that time is real, then look at who the time went to. \"If you only had five minutes for it, who would you want to make sure gets it?\"" },
  { sounds: "Defensiveness or hurt", move: "Slow down and name it without making it bigger. \"I can tell that landed hard. I'm not here to grade this. I brought it up because I think you'd want to know.\"" },
  { sounds: "Tears or real distress", move: "Stop the protocol. Ask what they need, and offer to pick it back up another day." },
  { sounds: "Pushback on the framework", move: "Hear it, and don't argue the research in the moment. \"I hear you, and it's still the work we're doing as a district. Let's figure out what it looks like in your room.\"" },
];

export const DEBRIEF_EXPLICIT = {
  selfCheck:
    "Looking at the tally and your notes, what role might race have played in what you noticed and in what you didn't, including how your own racial identity shapes what you read as engagement, respect, or rigor?",
  naming:
    "When the pattern is about race, name it plainly in steps 3 and 4. Perceived race is your perception, not a student's identity, and it's shared only as counts with no names.",
  stem: "Here's what the tally showed. One visit isn't the whole picture, but I want to look at it with you.",
};
