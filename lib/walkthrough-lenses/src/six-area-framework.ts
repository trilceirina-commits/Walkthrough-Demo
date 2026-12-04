// ─── The six-area walkthrough framework (plain language) ─────────────────────
// Single source for the demo's framework content. Focus domains, examples,
// watch-fors, and the Planning / Instruction / Assessment / Environment
// crosswalk sets are all derived from this file. Keep codes stable once
// districts start saving walkthroughs, since saved records refer to them.

export type FrameworkCategory = "planning" | "instruction" | "assessment" | "environment";

export type SixAreaLookFor = {
  code: string;
  text: string;
  /** Traditional categories this look-for is tagged to (first = primary). */
  categories: FrameworkCategory[];
  examples: string[];
  question: string;
};

export type SixAreaWatchFor = {
  text: string;
  example: string;
};

export type SixArea = {
  key: string;
  number: number;
  title: string;
  description: string;
  quickWalk: SixAreaLookFor[];
  fullObservation: SixAreaLookFor[];
  watchFors: SixAreaWatchFor[];
  reflection: string;
};

export const OBSERVER_STANCE_QUESTIONS: string[] = [
  "What am I expecting to see from these students, and where did that expectation come from?",
  "Whose behavior am I most likely to read as off task, and whose as engaged?",
  "What would surprise me in this room, and am I ready to write it down if I see it?",
];

const PLAIN_SIX_AREAS: SixArea[] = [
  {
    key: "area_1_identity_language",
    number: 1,
    title: "Identity, Language, and Community Knowledge",
    description:
      "Students' identities, languages, and the knowledge they bring from home and community are used as resources for the learning.",
    quickWalk: [
      {
        code: "1.1",
        text: "Students use their home languages or everyday ways of speaking to make sense of the work, and adults respond to the idea before correcting the form.",
        categories: ["instruction", "assessment"],
        examples: [
          "In a 2nd grade math group, two students argue about a strategy in Spanish, then explain it to the teacher in English, and the teacher asks them to show it again.",
          "A 9th grader answers in casual speech (\"nah, he was lowkey scared the whole time\"), and the teacher says, \"Say more about scared. What in the text shows that?\"",
          "A bilingual word wall or a student-made glossary is up, and students add to it themselves.",
        ],
        question: "When a student's language didn't match the expected form, what happened to their idea?",
      },
      {
        code: "1.2",
        text: "The task gives students a chance to draw on what they know from family, community, or their own interests, and students choose what they share.",
        categories: ["planning"],
        examples: [
          "In a 4th grade measurement lesson, students can use a recipe, a sport, or a building project they know, or the class example.",
          "In a science lab, students suggest a local example (a creek, a garden, a job a family member does) to test the concept.",
          "The prompt reads \"Choose one\" or \"If you'd like,\" with a classroom-based option right next to it.",
        ],
        question: "Did students get to choose what they brought in, or was something asked of them?",
      },
      {
        code: "1.3",
        text: "Names, texts, images, and examples in the lesson reflect the students in the room as well as people and places beyond it.",
        categories: ["planning", "environment"],
        examples: [
          "Word problems use a range of names and everyday settings, not the same ones every time.",
          "The anchor text, the slides, or the mentor work include authors, artists, or scientists from many backgrounds.",
          "Student work on the walls comes from many students, not just a few.",
        ],
        question: "Who could see themselves in today's materials, and who would have to look harder?",
      },
    ],
    fullObservation: [
      {
        code: "1.4",
        text: "Something a student knows from outside school gets used to move the whole class's thinking forward, and is treated as real knowledge the class learns from, not only as a bridge to the lesson.",
        categories: ["instruction"],
        examples: [
          "A student explains how their grandmother estimates without measuring, and the teacher has the class test that method.",
          "In social studies, a student's knowledge of how a community group they belong to makes decisions becomes a comparison point for the reading.",
          "The teacher comes back to a student's earlier contribution later in the lesson (\"Remember what Marcus said about...\").",
        ],
        question: "Whose outside knowledge became part of the lesson, and whose stayed on the side?",
      },
      {
        code: "1.5",
        text: "Students study how language works, including the rules of the languages and dialects they speak, and talk about who decides what counts as \"proper\" and why.",
        categories: ["instruction"],
        examples: [
          "In ELA, students look at a character who speaks Black Language or another dialect and name the consistent grammar patterns the author uses.",
          "Students discuss why some ways of speaking get judged in places like job interviews, and whether those judgments are fair.",
          "When a student says \"she be working,\" the teacher names it as a pattern with its own meaning (something that happens regularly) instead of calling it wrong.",
        ],
        question: "What messages did students get today about whose language is \"right,\" and who decides?",
      },
    ],
    watchFors: [
      {
        text: "A student's grammar or pronunciation gets corrected while the idea they shared goes unanswered.",
        example: "\"It's ask, not aks,\" and the conversation moves on without the student's point.",
      },
      {
        text: "A personal or family prompt is required, or asks about private matters at home, with no classroom-based option.",
        example: "\"Write about a hard time your family went through.\"",
      },
      {
        text: "Culture shows up only as an add-on and not in the academic work.",
        example: "A heritage month poster is up, but none of the texts or examples in the unit draw on it.",
      },
    ],
    reflection: "Whose ways of knowing and speaking counted as smart in this room today?",
  },
  {
    key: "area_2_rigor_struggle",
    number: 2,
    title: "Rigor and Productive Struggle",
    description:
      "Every student does grade-level intellectual work, and adults hold high expectations with warmth and the support to get there.",
    quickWalk: [
      {
        code: "2.1",
        text: "Every student is working on the grade-level task, and supports help them reach that same task instead of replacing it with an easier one.",
        categories: ["planning"],
        examples: [
          "In 6th grade science, multilingual learners use a sentence frame to write the same claim, evidence, and reasoning paragraph as everyone else.",
          "A student uses the accommodation in their plan without it being called out, and works the same problem set as the class.",
          "The small group at the back table is working on the same anchor problem, with a worked example beside it.",
        ],
        question: "Who was doing the main task, and who was doing something else?",
      },
      {
        code: "2.2",
        text: "The task asks students to explain, justify, compare, or create, not only recall or copy.",
        categories: ["planning"],
        examples: [
          "In 3rd grade math, students decide which of two strategies is more efficient and say why.",
          "In high school history, students rank the causes of an event and defend their ranking.",
          "In kindergarten, students sort objects and explain the rule they used.",
        ],
        question: "Who got to do the hardest thinking today?",
      },
      {
        code: "2.3",
        text: "When a student is stuck, the adult asks a question or offers a tool before giving the answer, and shows confidence the student can get there.",
        categories: ["instruction"],
        examples: [
          "\"What do you already know? Try it with smaller numbers. I'll come back in two minutes.\"",
          "The teacher points to the anchor chart instead of solving the problem.",
          "\"I know you can do this. Show me your first step.\"",
        ],
        question: "Who was given time to work through the challenge, and who was rescued early?",
      },
    ],
    fullObservation: [
      {
        code: "2.4",
        text: "Students have tools to get unstuck and to check their own work, like success criteria, worked examples, or a partner check, so they're building independence instead of waiting for an adult.",
        categories: ["assessment", "environment"],
        examples: [
          "A student checks a worked example on the wall before raising a hand.",
          "Partners use a routine like \"ask two classmates, then the teacher.\"",
          "Before turning in work, students check it against the success criteria and fix one thing.",
        ],
        question: "Are the supports in this room building independence, or keeping students waiting?",
      },
      {
        code: "2.5",
        text: "Feedback is specific, holds a high bar, and reaches every student.",
        categories: ["assessment"],
        examples: [
          "\"Your claim is clear. Your evidence doesn't connect yet. Which sentence in the text shows it?\"",
          "The teacher confers with a range of students, not only the ones who ask.",
          "Work comes back marked \"not yet\" with a next step, and revising is expected.",
        ],
        question: "Whose work was held to the highest bar, and whose was accepted as good enough?",
      },
    ],
    watchFors: [
      {
        text: "Some students work on a simpler version while others do the main learning.",
        example: "One group gets a coloring or matching packet during the lesson the rest of the class is doing.",
      },
      {
        text: "Help that does the thinking for the student.",
        example: "The teacher takes the pencil and finishes the problem.",
      },
      {
        text: "Low expectations that sound like kindness.",
        example: "\"Don't worry about that part, just do the first two.\"",
      },
    ],
    reflection: "Who was expected to do challenging thinking today, and how did they know it?",
  },
  {
    key: "area_3_voice_coconstruction",
    number: 3,
    title: "Student Voice and Co-Construction",
    description:
      "Students help shape how the learning happens, and their ideas, questions, and feedback change what goes on in the room.",
    quickWalk: [
      {
        code: "3.1",
        text: "Students talk with each other about the content, with talk moving from student to student instead of always back through the teacher, while the teacher listens in to learn what students understand and adjusts.",
        categories: ["instruction", "assessment"],
        examples: [
          "In 1st grade, partners turn and talk with a clear prompt (\"Tell your partner how you know it's a pattern\").",
          "A middle schooler says, \"I disagree with Ana because the graph goes down after day four,\" and Ana answers her directly.",
          "During a high school seminar, the teacher sits outside the circle and takes notes on what students understand, then uses them to choose the next question.",
        ],
        question: "How many different students shared an idea, and who were they talking to?",
      },
      {
        code: "3.2",
        text: "Students ask real questions, and the lesson follows at least one of them.",
        categories: ["instruction"],
        examples: [
          "A wonder wall is up, and the teacher picks today's opening question from it.",
          "\"Jaylen's question is better than mine. Let's take his.\"",
          "In chemistry, a student asks why the reaction slowed, and the class spends ten minutes testing it.",
        ],
        question: "Whose questions shaped the learning today?",
      },
      {
        code: "3.3",
        text: "Students make meaningful choices about how they work or how they show what they know.",
        categories: ["assessment", "planning"],
        examples: [
          "Students choose between two texts on the same topic.",
          "In math, students pick a strategy and are asked to explain why they chose it.",
          "Students can show learning with a written explanation, a labeled model, or a short recorded talk.",
        ],
        question: "Who got to make real choices, and who followed someone else's?",
      },
    ],
    fullObservation: [
      {
        code: "3.4",
        text: "Students teach each other or lead part of the lesson.",
        categories: ["instruction"],
        examples: [
          "A student works a problem at the board and takes questions from classmates.",
          "The expert role at each station rotates, so different students lead each day.",
          "A student who missed yesterday is caught up by a peer, not the teacher.",
        ],
        question: "Who was treated as the expert in the room today?",
      },
      {
        code: "3.5",
        text: "Students give input on how the class runs, and the teacher acts on it.",
        categories: ["environment"],
        examples: [
          "\"You told me group work felt rushed, so today you have twelve minutes instead of eight.\"",
          "Class norms on the wall were written with students, in their words.",
          "The lesson ends with a short circle where students say what helped and what didn't.",
        ],
        question: "Where could students see that their input changed something?",
      },
    ],
    watchFors: [
      {
        text: "A few voices carry the whole discussion.",
        example: "The same three hands go up, and the rest of the class never speaks.",
      },
      {
        text: "Every exchange runs through the teacher.",
        example: "Teacher asks, one student answers, teacher evaluates, then repeats.",
      },
      {
        text: "Choice only for some students.",
        example: "Students who finish early get to pick a project, and everyone else does the worksheet.",
      },
    ],
    reflection: "Who shaped the learning today, and who only received it?",
  },
  {
    key: "area_4_critical_thinking",
    number: 4,
    title: "Critical Thinking and Real-World Application",
    description:
      "Students investigate real questions, weigh evidence and perspectives, and reach their own conclusions, with no answer handed to them on questions that are genuinely open.",
    quickWalk: [
      {
        code: "4.1",
        text: "Students work on a question that matters beyond the classroom.",
        categories: ["planning"],
        examples: [
          "In a math lesson, the problems use real local data, like bus times or prices at a nearby store.",
          "In high school statistics, students collect data on lunch line wait times and look for patterns.",
          "A science warm-up asks about something students noticed on the way to school, like puddles that stay for days after rain.",
        ],
        question: "Would this question matter to someone outside school?",
      },
      {
        code: "4.2",
        text: "Students back up claims with evidence, more than one reasoned conclusion is welcome, and the teacher responds to students' reasoning, not only whether the answer is right.",
        categories: ["instruction", "assessment", "environment"],
        examples: [
          "\"What's your evidence?\" is a routine students ask each other.",
          "Two groups reach different conclusions, and both are asked to defend them.",
          "The teacher doesn't reveal a \"right\" answer to a question that is genuinely open.",
        ],
        question: "Were students reaching their own conclusions, or looking for the teacher's?",
      },
      {
        code: "4.3",
        text: "Students look at whose perspective a text, data set, or source represents, and whose is missing.",
        categories: ["instruction"],
        examples: [
          "\"Who wrote this, and who might tell it differently?\"",
          "Students compare two firsthand accounts of the same event.",
          "In science, students ask who collected the data, how, and what might have been left out.",
        ],
        question: "Did students get to question the sources, or only take them in?",
      },
    ],
    fullObservation: [
      {
        code: "4.4",
        text: "Students use what they learned to make, propose, or share something for an audience beyond the teacher.",
        categories: ["assessment"],
        examples: [
          "Students write to the cafeteria manager with their survey results.",
          "Students are getting work ready for a gallery walk with another class, and the rubric names that audience.",
          "Students rehearse a short presentation they'll give to a younger grade next week.",
        ],
        question: "Who is this work for, and does it reach them?",
      },
      {
        code: "4.5",
        text: "Students connect the content to their community, and they decide for themselves what, if anything, to do with what they learned.",
        categories: ["planning"],
        examples: [
          "Students choose a local question to apply the math to.",
          "The class closes with \"What would you want to find out next?\"",
          "Sharing findings outside the class is an option, not a requirement.",
        ],
        question: "Who decided what the learning was for?",
      },
    ],
    watchFors: [
      {
        text: "One view presented as the only acceptable answer to an open question.",
        example: "Students are graded on agreeing with the conclusion the teacher holds.",
      },
      {
        text: "\"Real world\" in name only.",
        example: "A word problem about buying 47 watermelons gets called a real-world task.",
      },
      {
        text: "Sources treated as neutral.",
        example: "The textbook is the only voice, and no one asks where its account comes from.",
      },
    ],
    reflection: "Where did students get to think for themselves about something that matters to them?",
  },
  {
    key: "area_5_joy_relationships",
    number: 5,
    title: "Joy, Imagination, and Relationships",
    description:
      "Learning is a place students want to be, relationships are the ground everything else stands on, and students get to imagine and create as part of the work.",
    quickWalk: [
      {
        code: "5.1",
        text: "Students show signs of enjoying the learning itself, like laughter, energy, or wanting to keep going.",
        categories: ["environment"],
        examples: [
          "\"Wait, can we do one more?\" when the timer goes off.",
          "Students laugh during a math game, and the laughing is about the math.",
          "The room leans in during a read-aloud.",
        ],
        question: "Where did joy come from the learning itself, and not from a reward?",
      },
      {
        code: "5.2",
        text: "Adults show they know students as people, and that warmth reaches every student.",
        categories: ["environment"],
        examples: [
          "The teacher asks a student how her soccer game went.",
          "Names are said the way students say them.",
          "The teacher checks in quietly with a student who seems off today.",
        ],
        question: "Who got warmth from adults today, and who got mostly directions?",
      },
      {
        code: "5.3",
        text: "Students make, imagine, or create something as part of the learning.",
        categories: ["instruction", "assessment"],
        examples: [
          "In 2nd grade, students build a model of a habitat out of classroom materials.",
          "In ELA, students write a new scene where a character makes a different choice.",
          "In engineering, students sketch a redesign of something at school they would change.",
        ],
        question: "Where did students get to imagine something that doesn't exist yet?",
      },
    ],
    fullObservation: [
      {
        code: "5.4",
        text: "Care shows up as attention to who students are, not only to whether the work gets done.",
        categories: ["environment"],
        examples: [
          "The teacher notices a student is having a hard morning and offers a gentler way in, like starting with a partner or working the first problem together, while the goal stays the same.",
          "The teacher mentions something a student shared last week.",
          "A student who has been absent is welcomed back, not just handed the missed work.",
        ],
        question: "Was the care in this room about students, or mostly about their compliance?",
      },
      {
        code: "5.5",
        text: "Art, movement, music, or storytelling are used to think, not just to decorate or reward.",
        categories: ["instruction", "planning"],
        examples: [
          "Students act out a word problem to figure out which operation it needs.",
          "Students pick a song for a scene in a novel and explain why it fits.",
          "In science, students draw the steps of a process and explain their drawing to a partner.",
        ],
        question: "Did the creative work carry real thinking, or was it the fun part after the thinking?",
      },
    ],
    watchFors: [
      {
        text: "Joy only as a reward.",
        example: "\"If you finish your work, you can draw.\"",
      },
      {
        text: "Warmth that depends on compliance.",
        example: "The teacher is friendly with some students and clipped with others for similar behavior.",
      },
      {
        text: "Creative work reserved for some.",
        example: "Projects and art happen in the advanced class, and the other sections get worksheets.",
      },
    ],
    reflection: "Would students want to come back to this room tomorrow, and why?",
  },
  {
    key: "area_6_rightful_presence",
    number: 6,
    title: "Rightful Presence (Who Stays in the Learning)",
    description:
      "Every student is a full member of the class, adults respond to behavior in ways that keep students in the learning, and no label decides who belongs where.",
    quickWalk: [
      {
        code: "6.1",
        text: "When a student is redirected, it's calm, private, and brief, and the student is back in the learning within a few minutes.",
        categories: ["environment"],
        examples: [
          "The teacher moves closer and says something quietly, then walks away.",
          "A hand signal or a tap on the desk instead of calling a name across the room.",
          "\"Let's get you started on number two,\" instead of a public warning.",
        ],
        question: "How long did it take a redirected student to get back into the learning?",
      },
      {
        code: "6.2",
        text: "Every student is physically and socially inside the learning, not seated apart, in the hall, or left out of a group.",
        categories: ["environment", "instruction"],
        examples: [
          "Every desk is part of a group or a pair.",
          "A student with an IEP works in the same group as their peers.",
          "No one is sitting in the hallway or at a separate desk during instruction.",
        ],
        question: "Was anyone outside the learning during the visit, and how did that come to be?",
      },
      {
        code: "6.3",
        text: "Similar behavior gets similar responses across students.",
        categories: ["environment"],
        examples: [
          "Two pairs talking during work time get the same quiet reminder.",
          "Movement or humor from different students is read the same way.",
          "Students who call out are all redirected the same way, or all welcomed the same way.",
        ],
        question: "Did similar behavior from different students get the same response?",
      },
    ],
    fullObservation: [
      {
        code: "6.4",
        text: "When something goes wrong, the response repairs the relationship and protects the student's dignity.",
        categories: ["environment"],
        examples: [
          "After a tense moment, the teacher checks back in: \"Are we good?\"",
          "The adult asks what happened and who was affected, instead of only naming a consequence.",
          "The student is given a clear, low-key way to rejoin the work.",
        ],
        question: "After a hard moment, what helped the student come back in?",
      },
      {
        code: "6.5",
        text: "Supports and labels don't decide where students sit or what they get to do, and students with IEPs, multilingual learners, and students with behavior plans are full members of the class, with the same chances to show what they know.",
        categories: ["planning", "assessment"],
        examples: [
          "Support staff work with the whole room instead of pulling the same fixed group every time.",
          "A student's behavior plan supports happen quietly inside the class.",
          "Groups mix students, and they change from task to task.",
        ],
        question: "Did any label decide where a student sat or what they could do?",
      },
    ],
    watchFors: [
      {
        text: "Public correction.",
        example: "A name goes on the board, a clip moves down a chart, or a student is called out in front of the class.",
      },
      {
        text: "Removal as a first response.",
        example: "A student is sent to the hall or the office for something minor, like talking or not starting.",
      },
      {
        text: "The same few students corrected again and again.",
        example: "Similar behavior from other students goes unaddressed.",
      },
    ],
    reflection: "Who belonged in this room without conditions today, and whose place felt conditional?",
  },
];

// ─── Explicit mode ───────────────────────────────────────────────────────────
// Districts and schools that choose explicit mode (LANGUAGE_MODE=explicit) get
// race-conscious wording layered onto the plain framework. Look-fors not listed
// here stay exactly as they are in plain mode.

declare const process: { env: Record<string, string | undefined> };

export type FrameworkLanguageMode = "plain" | "explicit";

/**
 * Read once at load. On the server this is the LANGUAGE_MODE secret; in the
 * browser, Vite replaces the expression with the same secret at build time.
 */
export const FRAMEWORK_LANGUAGE_MODE: FrameworkLanguageMode =
  String(process.env.LANGUAGE_MODE ?? "").trim().toLowerCase() === "explicit" ? "explicit" : "plain";

type LookForOverride = { text?: string; examples?: string[]; question?: string };

const EXPLICIT_OVERRIDES: Record<string, LookForOverride> = {
  "1.1": {
    text: "Students use their home languages, including Black Language, Spanish, and other languages and dialects, to make sense of the work, and adults respond to the idea before correcting the form.",
    examples: [
      "A Black student explains a character's motive in Black Language, and the teacher builds on the point instead of restating it in \"proper\" English.",
      "In a 2nd grade math group, two students argue about a strategy in Spanish, then explain it to the teacher in English, and the teacher asks them to show it again.",
      "A bilingual word wall or a student-made glossary is up, and students add to it themselves.",
    ],
  },
  "1.2": {
    text: "The task gives students a chance to draw on what they know from family, community, or their own interests, including the knowledge of Black, Latine, Indigenous, Asian, and immigrant communities, and students choose what they share.",
  },
  "1.3": {
    text: "Names, texts, images, and examples show students of color as full people, in stories of joy, science, and everyday life, not only in stories of struggle.",
    examples: [
      "The class library and anchor texts include Black and Indigenous authors writing about more than racism.",
      "Word problems use a range of names and everyday settings, not the same ones every time.",
      "Student work on the walls comes from many students, not just a few.",
    ],
    question: "Who could see themselves in today's materials, and in what kinds of stories?",
  },
  "1.4": {
    text: "Knowledge that students of color bring from outside school is treated as real knowledge the class learns from, not only as a bridge to the lesson.",
    question: "Whose community knowledge became part of the lesson, and did that follow race?",
  },
  "1.5": {
    text: "Students study how language works and who decides what counts as \"proper,\" including how that judgment has fallen hardest on Black Language and other racialized ways of speaking.",
  },
  "2.1": {
    text: "Every student, including Black, Latine, and Indigenous students, is working on the grade-level task, and supports help them reach that same task instead of replacing it with an easier one.",
    examples: [
      "The students at the support table are working on the same anchor problem, and the group isn't made up mostly of students of color.",
      "In 6th grade science, multilingual learners use a sentence frame to write the same claim, evidence, and reasoning paragraph as everyone else.",
      "A student uses the accommodation in their plan without it being called out, and works the same problem set as the class.",
    ],
  },
  "2.2": {
    text: "The task asks students to explain, justify, compare, or create, and the most demanding thinking goes to students across racial groups.",
    question: "Who got to do the hardest thinking today, and did that follow race?",
  },
  "2.3": {
    text: "When a student is stuck, the adult asks a question or offers a tool before giving the answer, and shows the same confidence in students of color that they show in white students.",
  },
  "2.5": {
    text: "Feedback is specific and reaches every student, and Black and brown students are held to the same high bar without it being softened.",
    question: "Whose work was accepted as good enough, and did that follow race?",
  },
  "3.1": {
    text: "Students talk with each other about the content, with talk moving from student to student while the teacher listens in and adjusts, and students of color get real airtime, not only the same few voices.",
  },
  "3.2": {
    text: "Students ask real questions, and questions from students of color shape the lesson as often as anyone's.",
  },
  "3.4": {
    text: "Students teach each other or lead part of the lesson, and students of color are positioned as intellectual leaders and experts, not only as students who receive support.",
    examples: [
      "A Black student's solution is the one the whole class analyzes.",
      "Latine multilingual students lead a group's thinking, in English, Spanish, or both.",
      "The extension group includes students of color in real numbers.",
    ],
    question: "Who was positioned as smart today?",
  },
  "4.1": {
    text: "Students work on a question that matters beyond the classroom, including questions about race and fairness in their own school and community when students raise them.",
  },
  "4.3": {
    text: "Students look at whose perspective a source represents, including how race shapes whose stories get told and whose are missing.",
    examples: [
      "Students compare a textbook account of an event with firsthand accounts from Black or Indigenous people who lived it.",
      "\"Who wrote this, and who might tell it differently?\"",
      "In science, students ask who collected the data, how, and what might have been left out.",
    ],
  },
  "5.1": {
    text: "Students show signs of enjoying the learning itself, and the joy of Black and brown students is welcomed, not policed as too loud.",
  },
  "5.2": {
    text: "Adults show they know students as people, and that warmth reaches every student, including the students of color adults may know least.",
    question: "Who got warmth from adults today, who got mostly directions, and did that follow race?",
  },
  "5.4": {
    text: "Care shows up as attention to who students are, including how racism shows up in their lives, not only to whether the work gets done.",
  },
  "6.1": {
    text: "When a student is redirected, it's calm, private, and brief, the student is back in the learning within a few minutes, and who gets redirected doesn't follow race.",
  },
  "6.2": {
    text: "Every student is physically and socially inside the learning, and the students seated apart, in the hall, or left out of a group aren't mostly students of color.",
  },
  "6.3": {
    text: "The same behavior gets the same response, whatever the student's race.",
    examples: [
      "Talking during work time gets the same quiet reminder for a Black student and a white student.",
      "A Black girl's direct question is treated as engagement, not as attitude.",
      "Movement and energy from Black boys is read the same way as from white boys.",
    ],
    question: "Whose behavior was read as defiance, and whose as personality?",
  },
  "6.5": {
    text: "Supports and labels don't decide where students sit or what they get to do, and labels don't stack up by race in who is referred for special education, put on a behavior plan, or placed in the advanced group, and every student gets the same chances to show what they know.",
    question: "Did any label decide where a student sat or what they could do, and did those labels follow race?",
  },
};

const EXPLICIT_EXTRA_LOOK_FORS: Record<string, SixAreaLookFor[]> = {
  area_4_critical_thinking: [
    {
      code: "4.6",
      text: "Race and racism can be named in the content when they're relevant, and adults handle it accurately and with care.",
      categories: ["instruction"],
      examples: [
        "In history, the lesson says \"enslaved people\" and names the people who resisted, not only the people in power.",
        "When a student raises race, the teacher takes it up instead of steering away.",
        "The lesson treats racism as something students can study with evidence, not as a topic to avoid or a single right opinion.",
      ],
      question: "When race came up, did adults lean in or move on?",
    },
  ],
  area_5_joy_relationships: [
    {
      code: "5.6",
      text: "Classroom norms make room for many cultural ways of participating, instead of treating one way (quiet, still, individual, fast) as the only right way to be a student.",
      categories: ["environment"],
      examples: [
        "During discussion, overlapping talk and call-and-response are welcome, not shushed.",
        "Working together counts as much as working alone.",
        "Students can move, stand, or use their hands while they think.",
      ],
      question: "Whose way of being a student was treated as the norm?",
    },
  ],
};

const EXPLICIT_EXTRA_WATCH_FORS: Record<string, SixAreaWatchFor[]> = {
  area_1_identity_language: [
    { text: "Black Language corrected as wrong or slang while the student's idea goes unanswered.", example: "\"We say 'he is,' not 'he be,'\" and the student's point about the text is dropped." },
  ],
  area_2_rigor_struggle: [
    { text: "Students of color are concentrated in the simplified version of the task.", example: "The packet group is mostly Black and Latine students while the main task group is mostly white." },
  ],
  area_3_voice_coconstruction: [
    { text: "A student of color is asked to speak for their whole race.", example: "\"What do Black people think about this?\"" },
  ],
  area_4_critical_thinking: [
    { text: "Colorblind silence.", example: "A student raises race, and the teacher says, \"We don't need to talk about that here.\"" },
  ],
  area_5_joy_relationships: [
    { text: "Laughter or volume from Black students is treated as a disruption.", example: "The same energy from white students is treated as engagement." },
  ],
  area_6_rightful_presence: [
    { text: "A racial pattern in who gets sent out.", example: "Black boys are sent to the hall or the office for things other students do without consequence." },
    { text: "Black girls corrected for tone.", example: "\"Watch your tone\" goes to a Black girl who asked a fair question, while a white classmate's similar question gets an answer." },
    { text: "Sorting by race inside the room.", example: "Most of the students of color are at the support table, and most of the white students are at the extension table." },
  ],
};

export const EXPLICIT_OBSERVER_REFLECTION =
  "What role did race play today in who got access, voice, and the benefit of the doubt, and what part of that is mine to notice or change?";

function applyOverride(lf: SixAreaLookFor): SixAreaLookFor {
  const override = EXPLICIT_OVERRIDES[lf.code];
  return override ? { ...lf, ...override } : lf;
}

export function buildSixAreas(mode: FrameworkLanguageMode): SixArea[] {
  if (mode === "plain") return PLAIN_SIX_AREAS;
  return PLAIN_SIX_AREAS.map((area) => ({
    ...area,
    quickWalk: area.quickWalk.map(applyOverride),
    fullObservation: [...area.fullObservation.map(applyOverride), ...(EXPLICIT_EXTRA_LOOK_FORS[area.key] ?? [])],
    watchFors: [...area.watchFors, ...(EXPLICIT_EXTRA_WATCH_FORS[area.key] ?? [])],
  }));
}

/** The framework this deployment uses, in its language mode. */
export const SIX_AREAS: SixArea[] = buildSixAreas(FRAMEWORK_LANGUAGE_MODE);

// ─── Pattern tally (explicit mode) ───────────────────────────────────────────

export const PATTERN_TALLY_ROWS = [
  { key: "called_on", label: "Called on" },
  { key: "praised_thinking", label: "Praised for thinking" },
  { key: "redirected", label: "Redirected" },
  { key: "hardest_work", label: "Given the hardest work" },
] as const;

export const PATTERN_TALLY_COLUMNS = [
  { key: "black", label: "Black" },
  { key: "latine", label: "Latine" },
  { key: "asian", label: "Asian" },
  { key: "indigenous", label: "Indigenous" },
  { key: "white", label: "White" },
  { key: "multiracial_unsure", label: "Multiracial or not sure" },
] as const;

export type PatternTally = Record<string, Record<string, number>>;

/** Plain-text version of a tally for AI prompts. Empty string when nothing was counted. */
export function formatPatternTally(tally: unknown): string {
  if (!tally || typeof tally !== "object") return "";
  const t = tally as PatternTally;
  const lines = PATTERN_TALLY_ROWS.flatMap((row) => {
    const counts = PATTERN_TALLY_COLUMNS
      .map((col) => ({ label: col.label, n: Number(t[row.key]?.[col.key] ?? 0) }))
      .filter((c) => Number.isFinite(c.n) && c.n > 0);
    return counts.length ? [`- ${row.label}: ${counts.map((c) => `${c.label} ${c.n}`).join(", ")}`] : [];
  });
  if (!lines.length) return "";
  return `Pattern tally (counts by the observer's perception of students' race; no names recorded; one visit is a snapshot, so read it next to the room's makeup and treat it as a question, not a finding):\n${lines.join("\n")}`;
}

export const ALL_SIX_AREA_LOOK_FORS: (SixAreaLookFor & { areaKey: string; indicatorType: "quick_walk" | "full_observation_add" })[] =
  SIX_AREAS.flatMap((area) => [
    ...area.quickWalk.map((lf) => ({ ...lf, areaKey: area.key, indicatorType: "quick_walk" as const })),
    ...area.fullObservation.map((lf) => ({ ...lf, areaKey: area.key, indicatorType: "full_observation_add" as const })),
  ]);

/** Look-fors tagged to one traditional category, in framework order. */
export function lookForsForCategory(category: FrameworkCategory) {
  return ALL_SIX_AREA_LOOK_FORS.filter((lf) => lf.categories.includes(category));
}
