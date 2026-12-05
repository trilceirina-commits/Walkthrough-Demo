// Teacher Reflection Rubric content, from the doc "Teacher Reflection Rubric:
// The Pichona Method". Edit the doc first, then regenerate this file so the
// two stay in step.

export type RubricLevel = "emerging" | "developing" | "sustaining" | "transforming";
export type GradeBand = "elementary" | "middle" | "high";
export type RubricCell = { looksLike: string; nextStep: string };

export interface RubricLookFor {
  code: string;
  title: string;
  text: string;
  levels: Record<RubricLevel, RubricCell>;
  gradeBands: Record<RubricLevel, Record<GradeBand, RubricCell>>;
  reflect: string;
}

export interface RubricExplicitOverride {
  text: string;
  levels: Record<RubricLevel, RubricCell>;
}

export const RUBRIC_LEVELS: { key: RubricLevel; label: string; meaning: string }[] = [
  {
    "key": "emerging",
    "label": "Emerging",
    "meaning": "The practice shows up now and then, usually when the adult plans it in or a student brings it up first."
  },
  {
    "key": "developing",
    "label": "Developing",
    "meaning": "The practice is planned for and happens regularly, but it still depends mostly on the adult and doesn't reach every student yet."
  },
  {
    "key": "sustaining",
    "label": "Sustaining",
    "meaning": "The practice is part of how the class runs. It reaches every student, and students use it without being prompted."
  },
  {
    "key": "transforming",
    "label": "Transforming",
    "meaning": "Students help shape the practice and carry it beyond the lesson, and it changes what counts as knowledge or success in the room."
  }
];

export const RUBRIC_PLAIN: Record<string, RubricLookFor> = {
  "1.1": {
    "code": "1.1",
    "title": "Home languages, idea first",
    "text": "Students use their home languages or everyday ways of speaking to make sense of the work, and adults respond to the idea before correcting the form.",
    "levels": {
      "emerging": {
        "looksLike": "Students mostly use school English. When a student uses another language or casual speech, I usually fix the wording first, and sometimes the idea gets lost.",
        "nextStep": "Next time a student answers in their own words, respond to the idea first (\"say more about that\") and leave the wording alone."
      },
      "developing": {
        "looksLike": "I respond to the idea first most of the time, and a few students use their home languages, mostly when I invite it.",
        "nextStep": "Plan one moment in a lesson where partners can think in any language before sharing out."
      },
      "sustaining": {
        "looksLike": "Students move between languages and ways of speaking on their own to figure things out, and the class responds to ideas first, whoever is talking.",
        "nextStep": "Ask students to add their own words to a class glossary or word wall in the languages they speak."
      },
      "transforming": {
        "looksLike": "Students' languages are tools the whole class learns from, like comparing how an idea is said in two languages, and students help decide how languages get used in the room.",
        "nextStep": "Have students teach the class how a key idea is said in a language or dialect they speak."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "A kindergartner says \"I gots two,\" and I say \"You have two\" before asking about her count.",
          "nextStep": "Ask \"Show me how you counted\" first."
        },
        "middle": {
          "looksLike": "A 6th grader explains a science idea to a partner in Spanish, and I ask them to use English.",
          "nextStep": "Let partners talk in either language, then share out in whichever works."
        },
        "high": {
          "looksLike": "A 10th grader says a character was \"lowkey shook,\" and I ask for academic language.",
          "nextStep": "Ask \"What made him shook? Show me in the text.\""
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "At turn-and-talk I say \"use any language you want,\" and two Spanish speakers do.",
          "nextStep": "Post the question in the languages your students speak."
        },
        "middle": {
          "looksLike": "A few multilingual students take notes in their home language because I've said it's allowed.",
          "nextStep": "Model it yourself by jotting a key term in another language."
        },
        "high": {
          "looksLike": "I usually build on casual phrasing (\"say more about shook\"), but I still rephrase it into formal terms a lot.",
          "nextStep": "Leave the student's word on the board next to the formal term."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students explain their math to each other in Spanish, Vietnamese, or English without asking, and the word wall has their own words on it.",
          "nextStep": "Have students add a picture and their home-language word for each new term."
        },
        "middle": {
          "looksLike": "Lab groups switch languages to figure out a procedure, and ideas get credit however they were first said.",
          "nextStep": "Add a \"how did we say it?\" line to lab reports for key terms in any language."
        },
        "high": {
          "looksLike": "Students test ideas in seminar in everyday speech, and peers respond to the reasoning.",
          "nextStep": "Let students annotate texts in whatever language helps them think."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "The class compares how \"more\" and \"less\" are said in the languages in the room, and students pick the words for the anchor chart.",
          "nextStep": "Invite families to share words or phrases for an upcoming unit."
        },
        "middle": {
          "looksLike": "Students build a multilingual glossary for the unit that next year's class will use.",
          "nextStep": "Let students choose the glossary's format and audience."
        },
        "high": {
          "looksLike": "Students study how a writer uses Black Language or Spanglish on purpose, then write their own piece using their full range.",
          "nextStep": "Publish student work in the languages it was written in, for a real audience."
        }
      }
    },
    "reflect": "When a student's language didn't match what I expected, what happened to their idea?"
  },
  "1.2": {
    "code": "1.2",
    "title": "Tasks that draw on what students know",
    "text": "The task gives students a chance to draw on what they know from family, community, or their own interests, and students choose what they share.",
    "levels": {
      "emerging": {
        "looksLike": "Tasks mostly use textbook or classroom examples. When students bring in something from home, it's usually unplanned.",
        "nextStep": "Add one \"choose your own example\" option to an upcoming task, next to the classroom example."
      },
      "developing": {
        "looksLike": "Some tasks invite students to use what they know from home or their interests, usually with one set option for everyone.",
        "nextStep": "Offer a short menu (a recipe, a sport, a job someone in your family does), always with a classroom option so no one has to share."
      },
      "sustaining": {
        "looksLike": "Students regularly choose what to bring in from their lives, and the choice is built into how tasks are written. No one has to share something personal.",
        "nextStep": "Ask students in a quick survey what they know a lot about, and use their answers to plan examples for the next unit."
      },
      "transforming": {
        "looksLike": "Students help design tasks and examples, and what they bring changes the direction of the work.",
        "nextStep": "Co-plan a task with a few students, starting from something they care about."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "The measurement lesson uses the textbook's fence-building problem for everyone.",
          "nextStep": "Add \"or measure something you help with at home, like a recipe\" right next to it."
        },
        "middle": {
          "looksLike": "A student mentions his uncle's food truck during a ratios lesson, and I say \"good connection\" and keep going.",
          "nextStep": "Write that kind of option into the next task on purpose."
        },
        "high": {
          "looksLike": "Everyone writes the persuasive essay on the same assigned topic.",
          "nextStep": "Offer two or three topics, one tied to students' own communities, with the assigned topic still there."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "For a data unit, students can survey the class about pets or favorite foods, two choices I picked.",
          "nextStep": "Ask students what they'd want to survey and add their ideas."
        },
        "middle": {
          "looksLike": "In science, students pick a local example of erosion from my list (a creek, the playground, a road).",
          "nextStep": "Leave a blank \"your own example\" line on the list."
        },
        "high": {
          "looksLike": "In history, students can connect the unit to a family or community story if they want, with a textbook option too.",
          "nextStep": "Share a few examples of what that could look like so it doesn't feel like a test."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students regularly choose their own example for a math or writing task, and \"or use the class example\" is always there.",
          "nextStep": "Keep a list of what students know a lot about and use it when you plan."
        },
        "middle": {
          "looksLike": "Labs and projects always include a choice of real-world context, and students pick without asking permission.",
          "nextStep": "Have students share their choices so classmates learn from each other's contexts."
        },
        "high": {
          "looksLike": "Research topics and data sets come partly from what students bring, and no one has to share anything personal.",
          "nextStep": "At the start of a unit, ask students what they already know about the topic from life."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "The class plans a measurement project around something students care about, like redesigning the reading corner.",
          "nextStep": "Let a small group of students help plan the next project."
        },
        "middle": {
          "looksLike": "Students propose the community issue the class will study with ratios or data.",
          "nextStep": "Have students pitch topics and vote."
        },
        "high": {
          "looksLike": "Students design an inquiry project with a community partner they choose, and the work goes back to that community.",
          "nextStep": "Help students reach out to one community partner for the next unit."
        }
      }
    },
    "reflect": "Did students get to choose what they brought in, or was something asked of them?"
  },
  "1.3": {
    "code": "1.3",
    "title": "Materials that reflect students",
    "text": "Names, texts, images, and examples in the lesson reflect the students in the room as well as people and places beyond it.",
    "levels": {
      "emerging": {
        "looksLike": "Most names, texts, and images come straight from the curriculum, and they reflect some of my students more than others.",
        "nextStep": "Look at this week's materials and notice who's there and who's missing."
      },
      "developing": {
        "looksLike": "I've swapped in some names, texts, or images so more students can see themselves, mostly in certain units or months.",
        "nextStep": "Spread those changes across the year instead of saving them for heritage months."
      },
      "sustaining": {
        "looksLike": "Across units, materials show students' communities as full people, in stories of science, joy, and everyday life, along with people and places beyond our community. Student work on the walls comes from many students.",
        "nextStep": "Ask students which stories, authors, or scientists they'd like to see, and add some."
      },
      "transforming": {
        "looksLike": "Students help choose and create the materials, and they talk about whose stories get told and why.",
        "nextStep": "Have students look at a unit or textbook, suggest what's missing, and add what they find."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "Word problems use the same few names, and the class library reflects some of my students more than others.",
          "nextStep": "Count whose names and families show up in this week's problems and books."
        },
        "middle": {
          "looksLike": "The ELA texts and the scientists in the science unit come straight from the curriculum.",
          "nextStep": "Notice who's missing and find one text or scientist to add."
        },
        "high": {
          "looksLike": "Anchor texts and images come from the course materials, and students rarely see people like them as experts.",
          "nextStep": "Pick one unit and list whose voices are in it."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I put out books with families like my students' during certain months.",
          "nextStep": "Keep those books out all year, not just during heritage months."
        },
        "middle": {
          "looksLike": "I swap student names into word problems and add a scientist from a different background to one unit.",
          "nextStep": "Make it a regular part of planning, one swap per unit."
        },
        "high": {
          "looksLike": "I include a few authors or historians from different backgrounds, mostly as extra readings.",
          "nextStep": "Move one of them into the main reading instead of the extension."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Books, names, and images show students' communities in everyday life, science, and joy all year, and student work on the walls comes from many kids.",
          "nextStep": "Ask students which books or people they want to see next."
        },
        "middle": {
          "looksLike": "Across units, students see people like them, and people unlike them, as authors, scientists, and experts.",
          "nextStep": "Have students suggest a text or expert for the next unit."
        },
        "high": {
          "looksLike": "Course texts and sources reflect many perspectives as core readings, not add-ons.",
          "nextStep": "Have students look at a unit's reading list and name whose perspective is missing."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students help pick books for the class library and make their own books that go on the shelf.",
          "nextStep": "Have students write and illustrate a class book about their families or neighborhood."
        },
        "middle": {
          "looksLike": "Students review the unit materials, name what's missing, and find replacements.",
          "nextStep": "Give a small group the job of reviewing one unit's materials."
        },
        "high": {
          "looksLike": "Students analyze whose stories get told in the course and propose changes.",
          "nextStep": "Share students' recommendations with your department or PLC."
        }
      }
    },
    "reflect": "Who could see themselves in today's materials, and who would have to look harder?"
  },
  "1.4": {
    "code": "1.4",
    "title": "Outside knowledge moves the class forward",
    "text": "Something a student knows from outside school gets used to move the whole class's thinking forward, and is treated as real knowledge the class learns from, not only as a bridge to the lesson.",
    "levels": {
      "emerging": {
        "looksLike": "When students share something from outside school, I appreciate it and then move back to the lesson.",
        "nextStep": "Next time it happens, ask one follow-up question and connect it to what the class is working on."
      },
      "developing": {
        "looksLike": "I sometimes use what students know from outside school as a hook or an example, mostly at the start of a lesson.",
        "nextStep": "Come back to a student's contribution later in the lesson (\"Remember what ___ said about...\")."
      },
      "sustaining": {
        "looksLike": "What students know from outside school is treated as real knowledge the class tests, compares, and learns from.",
        "nextStep": "Plan a moment where the class tests or compares a student's method with the textbook's."
      },
      "transforming": {
        "looksLike": "Students and families are recognized as experts, and their knowledge shapes what the class studies.",
        "nextStep": "Invite a family or community member to share expertise connected to a unit, and build the next lesson on it."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "A student says her grandma bakes without measuring cups, and I say \"how neat\" and keep going.",
          "nextStep": "Ask \"How does she know how much to use?\" and connect it to the measuring lesson."
        },
        "middle": {
          "looksLike": "A student shares how her family figures exchange rates when they send money to relatives, and I move on to the textbook problem.",
          "nextStep": "Ask her to walk the class through how they figure it out."
        },
        "high": {
          "looksLike": "A student mentions how his church votes on decisions, and I note it and go back to the reading.",
          "nextStep": "Ask one follow-up about how it compares to the reading."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I start lessons with \"Where have you seen this at home?\" and take a few answers.",
          "nextStep": "Come back to one of those answers later in the lesson."
        },
        "middle": {
          "looksLike": "I open with a student's example, then switch to the textbook for the rest.",
          "nextStep": "Use the student's example again in the practice problems."
        },
        "high": {
          "looksLike": "Students' outside knowledge comes up in warm-ups, but the analysis uses only course texts.",
          "nextStep": "Put a student's example next to the text and have the class compare them."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "The class tests a student's grandma's estimating method against measuring cups and talks about when each one works.",
          "nextStep": "Keep a \"ways we know\" chart of methods students bring."
        },
        "middle": {
          "looksLike": "A student's exchange-rate method becomes a strategy the class practices and compares with the textbook's.",
          "nextStep": "Name students' methods after them (\"Ana's method\") on the anchor chart."
        },
        "high": {
          "looksLike": "A student's knowledge of how a community group makes decisions becomes a source the class analyzes alongside the reading.",
          "nextStep": "Treat student knowledge as evidence in discussion and writing."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "A family member visits to show how they measure in their work, and the class builds the next lesson on it.",
          "nextStep": "Invite one family expert per unit."
        },
        "middle": {
          "looksLike": "Students interview family or community members and bring that knowledge into a class project.",
          "nextStep": "Have students write the interview questions for a community expert."
        },
        "high": {
          "looksLike": "Community knowledge shapes what the class studies, and students present what they learn back to the community.",
          "nextStep": "Partner with one community group on an upcoming unit."
        }
      }
    },
    "reflect": "Whose outside knowledge became part of the lesson, and whose stayed on the side?"
  },
  "1.5": {
    "code": "1.5",
    "title": "Studying language and who decides",
    "text": "Students study how language works, including the rules of the languages and dialects they speak, and talk about who decides what counts as \"proper\" and why.",
    "levels": {
      "emerging": {
        "looksLike": "We mostly treat one way of speaking and writing as correct, and other languages or dialects come up as mistakes to fix.",
        "nextStep": "Notice when you call something \"wrong\" that's actually a consistent pattern in a language or dialect."
      },
      "developing": {
        "looksLike": "I sometimes name that languages and dialects have their own rules, mostly when it comes up.",
        "nextStep": "Plan a short lesson where students find the consistent grammar in a text or song that uses a language or dialect other than school English."
      },
      "sustaining": {
        "looksLike": "Students regularly study how languages and dialects work, including their own, and talk about when and why some ways of speaking get judged.",
        "nextStep": "Have students compare how the same idea is said in different languages or dialects, and talk about who decides what counts as \"proper.\""
      },
      "transforming": {
        "looksLike": "Students use their full range of languages on purpose and question unfair judgments about language in their school and community.",
        "nextStep": "Have students look at a real example of language being judged (a job ad, a news story, a school rule) and respond to it."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "When a student says \"we was going,\" I correct it right away.",
          "nextStep": "Notice which corrections are actually consistent patterns from a student's home language or dialect."
        },
        "middle": {
          "looksLike": "Grammar lessons teach one correct way, and other dialects only come up as errors.",
          "nextStep": "Find one example where a \"mistake\" follows its own rule."
        },
        "high": {
          "looksLike": "My writing feedback marks dialect features as wrong without naming that they follow rules.",
          "nextStep": "Before marking something wrong, check whether it's a consistent pattern."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I sometimes say \"that's how we say it at home, and that's okay,\" mostly when it comes up.",
          "nextStep": "Read a picture book where characters talk in different ways and talk about it as a class."
        },
        "middle": {
          "looksLike": "I point out that languages and dialects have rules, usually when a student asks.",
          "nextStep": "Plan a short lesson where students find the grammar patterns in a song or poem written in a dialect."
        },
        "high": {
          "looksLike": "I mention that Black Language and other dialects follow rules, but we don't study them.",
          "nextStep": "Plan a mini-lesson where students analyze the grammar in a text that uses a dialect."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "The class regularly notices the different ways people say things in books and at home, and treats them as interesting, not wrong.",
          "nextStep": "Make a class chart of \"ways we say it\" from students' homes."
        },
        "middle": {
          "looksLike": "Students study the rules of the languages and dialects they speak, compare them, and talk about why some get judged.",
          "nextStep": "Have students compare how one idea is said in several languages or dialects."
        },
        "high": {
          "looksLike": "Students analyze how writers use language and dialect on purpose, and talk about who decides what counts as \"proper.\"",
          "nextStep": "Read and discuss a piece by a writer who writes in Black Language or another dialect."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students write class books in their home languages and explain why every way of talking matters.",
          "nextStep": "Share the books with families."
        },
        "middle": {
          "looksLike": "Students look into how people get judged for the way they talk in their school or town, and share what they find.",
          "nextStep": "Have students present their findings to another class."
        },
        "high": {
          "looksLike": "Students use their full range of languages on purpose in their writing and push back on unfair language rules they find.",
          "nextStep": "Have students write a public piece (a letter, op-ed, or podcast) about a language rule they think is unfair."
        }
      }
    },
    "reflect": "What messages did students get today about whose language is \"right,\" and who decides?"
  },
  "2.1": {
    "code": "2.1",
    "title": "Same grade-level task for everyone",
    "text": "Every student is working on the grade-level task, and supports help them reach that same task instead of replacing it with an easier one.",
    "levels": {
      "emerging": {
        "looksLike": "Some students, often those still building a skill or still learning English, get an easier task or a different worksheet.",
        "nextStep": "Pick one student on a different task and plan a support (a frame, a visual, a partner) so they can do the main task next time."
      },
      "developing": {
        "looksLike": "Most students work on the main task with supports, but a small group still sometimes gets a simplified version.",
        "nextStep": "Look at who's in that small group across a week and ask whether the support could come to the main task instead."
      },
      "sustaining": {
        "looksLike": "Every student works on the grade-level task, and supports like frames, visuals, and the accommodations in students' plans help them reach it.",
        "nextStep": "Check that supports are open to anyone who wants them, not only assigned students."
      },
      "transforming": {
        "looksLike": "Students choose the supports they need to reach the grade-level task and can explain why, and groups change with the task, not with labels.",
        "nextStep": "Have students reflect on which supports helped them and why."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "The reading group I think of as \"low\" reads an easier book while everyone else reads the grade-level text.",
          "nextStep": "Read the grade-level text aloud with that group and let them discuss it with everyone."
        },
        "middle": {
          "looksLike": "Students still learning English copy vocabulary definitions while classmates write the lab conclusion.",
          "nextStep": "Give them a sentence frame for the same conclusion."
        },
        "high": {
          "looksLike": "The support section does recall worksheets while the honors section analyzes primary sources.",
          "nextStep": "Bring one primary source into the support section with a guided reading."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "Most of the class does the two-step word problem, and a few students do one-step problems \"for now.\"",
          "nextStep": "Give those students the two-step problem with drawings or manipulatives."
        },
        "middle": {
          "looksLike": "Everyone writes an argument, but a few students get a fill-in-the-blank version.",
          "nextStep": "Swap it for a frame that still asks them to build their own argument."
        },
        "high": {
          "looksLike": "Everyone reads the same text, but some students get a summary instead of the original.",
          "nextStep": "Give the original with the summary alongside it, not instead of it."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "All students work on the grade-level problem, with counters, drawings, and partner talk open to anyone.",
          "nextStep": "Keep tools where students can grab them without asking."
        },
        "middle": {
          "looksLike": "Every student writes the same claim-evidence-reasoning paragraph, with frames, a word bank, and the accommodations in their plans.",
          "nextStep": "Ask a few students which support helped most."
        },
        "high": {
          "looksLike": "Every student works with the same complex text, with audio, a glossary, and chunking available.",
          "nextStep": "Check that students using supports are also in the discussion and the writing."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students pick the tool that helps them (a number line, counters, a partner) and explain why.",
          "nextStep": "Have students share \"what helped me\" at the end of a lesson."
        },
        "middle": {
          "looksLike": "Students set their own support plan for a big task and adjust it as they go.",
          "nextStep": "Build in a short check-in where students revise their plan."
        },
        "high": {
          "looksLike": "Students help design the supports for a hard unit and teach classmates how to use them.",
          "nextStep": "Ask students what support next year's class should have."
        }
      }
    },
    "reflect": "Who was doing the main task, and who was doing something else?"
  },
  "2.2": {
    "code": "2.2",
    "title": "Explain, justify, compare, create",
    "text": "The task asks students to explain, justify, compare, or create, not only recall or copy.",
    "levels": {
      "emerging": {
        "looksLike": "Most tasks ask students to recall facts or follow steps.",
        "nextStep": "Add one \"why\" or \"how do you know\" question to an upcoming task."
      },
      "developing": {
        "looksLike": "Some tasks ask students to explain or justify, usually at the end or for students who finish early.",
        "nextStep": "Put the thinking question at the center of the task so everyone gets to it."
      },
      "sustaining": {
        "looksLike": "Most tasks ask every student to explain, justify, compare, or create, and recall supports that thinking.",
        "nextStep": "Notice who gets the hardest questions in discussion over a week."
      },
      "transforming": {
        "looksLike": "Students pose their own hard questions and create work that goes beyond the assignment.",
        "nextStep": "Let students write one of the questions for the next task."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "Students fill in a worksheet of addition facts.",
          "nextStep": "Add \"Show two ways to solve it.\""
        },
        "middle": {
          "looksLike": "Students answer textbook questions with page numbers.",
          "nextStep": "Add \"Which answer do you agree with, and why?\""
        },
        "high": {
          "looksLike": "Students fill in a notes outline from the lecture.",
          "nextStep": "End with a question students have to argue with evidence."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "Early finishers get \"explain your thinking\" cards.",
          "nextStep": "Make the explaining part of everyone's task."
        },
        "middle": {
          "looksLike": "The lab ends with one \"why\" question that most students skip for time.",
          "nextStep": "Move it earlier and give time for it."
        },
        "high": {
          "looksLike": "Discussion questions ask for analysis, but the same few students answer them.",
          "nextStep": "Use partner talk first so everyone has an answer."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Every student explains a strategy to a partner and compares it with theirs.",
          "nextStep": "Have students say which strategy is more efficient and why."
        },
        "middle": {
          "looksLike": "Every student writes and defends a claim about the lab results.",
          "nextStep": "Have students critique another group's claim."
        },
        "high": {
          "looksLike": "Every student builds an argument from sources and responds to a counterargument.",
          "nextStep": "Have students revise after hearing the counterargument."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students write their own word problems for classmates to solve.",
          "nextStep": "Have the class pick the hardest ones and explain why."
        },
        "middle": {
          "looksLike": "Students design their own experiment to test a question they raised.",
          "nextStep": "Share designs with another class for feedback."
        },
        "high": {
          "looksLike": "Students create original work (a proposal, a model, a piece of writing) that answers a real question.",
          "nextStep": "Find a real audience to respond to it."
        }
      }
    },
    "reflect": "Who got to do the hardest thinking today?"
  },
  "2.3": {
    "code": "2.3",
    "title": "Question or tool before the answer",
    "text": "When a student is stuck, the adult asks a question or offers a tool before giving the answer, and shows confidence the student can get there.",
    "levels": {
      "emerging": {
        "looksLike": "When a student is stuck, I usually show them how or give the answer so they don't get frustrated.",
        "nextStep": "Next time, try one question (\"What do you know so far?\") before helping."
      },
      "developing": {
        "looksLike": "I ask a question or point to a tool first most of the time, but I step in fast with some students.",
        "nextStep": "Notice which students you rescue fastest and give them the same wait time as everyone else."
      },
      "sustaining": {
        "looksLike": "I ask a question or offer a tool first with every student, and what I say shows I believe they can get there.",
        "nextStep": "Write down two or three go-to questions so you use them consistently."
      },
      "transforming": {
        "looksLike": "Students use questions and tools with each other when someone is stuck, and struggle is seen as part of learning.",
        "nextStep": "Teach students your go-to questions so they can use them with partners."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "A student says \"I can't do it,\" and I do the first problem for her.",
          "nextStep": "Ask \"What could you try first?\" and point to the number line."
        },
        "middle": {
          "looksLike": "A student is stuck on a word problem, and I set up the equation.",
          "nextStep": "Ask \"What's the problem asking?\" and wait."
        },
        "high": {
          "looksLike": "A student can't start the essay, and I give them a thesis.",
          "nextStep": "Ask \"What do you think about the question?\" and help turn it into a claim."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I usually ask a question first, but I jump in sooner with students I've already decided need more help.",
          "nextStep": "Give those students the same question and wait time as everyone else."
        },
        "middle": {
          "looksLike": "I give hints before answers, but my hints often give the answer away.",
          "nextStep": "Make the hint a question instead of a step."
        },
        "high": {
          "looksLike": "I ask students to reread before helping, but I step in quickly when time is short.",
          "nextStep": "Plan time in the lesson for students to work through it."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "When students are stuck, I ask a question, point to a tool, and say \"You've done hard things before.\"",
          "nextStep": "Keep a \"what to do when I'm stuck\" chart up in the room."
        },
        "middle": {
          "looksLike": "Every student gets a question or a tool first, and I come back later to check.",
          "nextStep": "Keep track of who you check back with."
        },
        "high": {
          "looksLike": "I respond to struggle with questions and confidence, and students know I'll ask before I tell.",
          "nextStep": "Tell students why you do it."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students ask each other \"What do you know so far?\" before raising a hand.",
          "nextStep": "Celebrate times students helped each other get unstuck."
        },
        "middle": {
          "looksLike": "Students use a \"three before me\" routine and explain how they got unstuck.",
          "nextStep": "Have students reflect on a time when struggling paid off."
        },
        "high": {
          "looksLike": "Students talk openly about productive struggle and support each other through hard problems.",
          "nextStep": "Have students write about a challenge they worked through and what helped."
        }
      }
    },
    "reflect": "Who was given time to work through the challenge, and who was rescued early?"
  },
  "2.4": {
    "code": "2.4",
    "title": "Tools to get unstuck and check their own work",
    "text": "Students have tools to get unstuck and to check their own work, like success criteria, worked examples, or a partner check, so they're building independence instead of waiting for an adult.",
    "levels": {
      "emerging": {
        "looksLike": "When students are stuck or finished, they mostly wait for me.",
        "nextStep": "Post one tool students can use on their own, like a worked example."
      },
      "developing": {
        "looksLike": "Some tools are up, like an anchor chart or success criteria, but students mostly use them when I remind them.",
        "nextStep": "Teach students when and how to use one tool, then practice it together."
      },
      "sustaining": {
        "looksLike": "Students use success criteria, worked examples, or partner checks on their own to get unstuck and check their work.",
        "nextStep": "Ask students which tools help most and adjust what's posted."
      },
      "transforming": {
        "looksLike": "Students help create the tools, like co-written success criteria or student-made examples, and use them to give each other feedback.",
        "nextStep": "Co-write the success criteria for the next task with students."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "Hands go up and students wait while I'm with a small group.",
          "nextStep": "Put a \"help yourself\" basket with a worked example at each table."
        },
        "middle": {
          "looksLike": "Students finish a lab and ask me if it's right.",
          "nextStep": "Give a short checklist they use before asking."
        },
        "high": {
          "looksLike": "Students turn in essays without checking them against the rubric.",
          "nextStep": "Have students highlight where they met each criterion before turning it in."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "The anchor chart is up, but students use it only when I point to it.",
          "nextStep": "Model it out loud by saying \"I'm stuck, so I'll check the chart.\""
        },
        "middle": {
          "looksLike": "Success criteria are on the board, but students don't use them to check their work.",
          "nextStep": "Stop five minutes before the end and have partners check each other's work against them."
        },
        "high": {
          "looksLike": "There's a rubric, but students read it after they get their grade.",
          "nextStep": "Hand out the rubric before the task and use it for a self-check on the draft."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students check their work with a partner using \"I can\" statements and fix it before I see it.",
          "nextStep": "Ask students which \"I can\" statement was hardest and why."
        },
        "middle": {
          "looksLike": "Students use worked examples and success criteria to check and revise lab reports on their own.",
          "nextStep": "Have students explain one revision they made."
        },
        "high": {
          "looksLike": "Students self-assess drafts against criteria and plan their next revision.",
          "nextStep": "Have students set a revision goal from their self-assessment."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students help make the anchor charts and add their own examples.",
          "nextStep": "Have students make a \"how to get unstuck\" guide for next year's class."
        },
        "middle": {
          "looksLike": "Students co-write the success criteria and give each other feedback with them.",
          "nextStep": "Let students revise the criteria after using them."
        },
        "high": {
          "looksLike": "Students design their own rubric for a project and use it for peer review.",
          "nextStep": "Compare the student rubric with yours and talk about the differences."
        }
      }
    },
    "reflect": "Are the supports in this room building independence, or keeping students waiting?"
  },
  "2.5": {
    "code": "2.5",
    "title": "Specific, high-bar feedback for everyone",
    "text": "Feedback is specific, holds a high bar, and reaches every student.",
    "levels": {
      "emerging": {
        "looksLike": "My feedback is mostly short and general (\"good job,\" \"fix this\"), and some students get more of it than others.",
        "nextStep": "Give one specific comment that names what's working and one next step."
      },
      "developing": {
        "looksLike": "I give specific feedback, but the bar is sometimes softer for students I think are struggling.",
        "nextStep": "Check whether every student's feedback pushes toward the same high bar."
      },
      "sustaining": {
        "looksLike": "Every student gets specific feedback that holds a high bar and comes with support to reach it.",
        "nextStep": "Track who gets feedback over a week to make sure it reaches everyone."
      },
      "transforming": {
        "looksLike": "Students give each other specific, high-bar feedback and use feedback to set their own goals.",
        "nextStep": "Teach a feedback routine students can use with partners."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "I put stickers or \"Great!\" on most papers.",
          "nextStep": "Write one sentence about what's strong and one about what to try next."
        },
        "middle": {
          "looksLike": "I write \"good\" or \"needs work\" on lab reports.",
          "nextStep": "Point to one specific line and say what would make it stronger."
        },
        "high": {
          "looksLike": "I give a grade and a short comment at the end.",
          "nextStep": "Add one margin comment where the thinking could go further."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "For some students I accept \"almost\" because I don't want to discourage them.",
          "nextStep": "Name what they did well and what they can do next, with the same bar as everyone."
        },
        "middle": {
          "looksLike": "Feedback is detailed for some students and shorter for students I think won't use it.",
          "nextStep": "Give every student one specific next step."
        },
        "high": {
          "looksLike": "My support section gets feedback on completion, and my honors section gets feedback on ideas.",
          "nextStep": "Give every student feedback on their ideas."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Every student gets a specific \"glow and grow,\" and I check back to see if they used it.",
          "nextStep": "Have students show you how they used the feedback."
        },
        "middle": {
          "looksLike": "All students get feedback that names the goal and the next step, with time to revise.",
          "nextStep": "Build revision time into every major task."
        },
        "high": {
          "looksLike": "Every student gets high-bar feedback, with a conference or note on how to get there.",
          "nextStep": "Meet briefly with students whose work hasn't changed after feedback."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students give each other \"glow and grow\" feedback using the success criteria.",
          "nextStep": "Have students tell you which feedback helped them most."
        },
        "middle": {
          "looksLike": "Students lead peer feedback sessions and set goals from them.",
          "nextStep": "Have students track their goals across a unit."
        },
        "high": {
          "looksLike": "Students run feedback protocols on each other's drafts and revise for a real audience.",
          "nextStep": "Invite an outside reader to respond to final work."
        }
      }
    },
    "reflect": "Whose work was held to the highest bar, and whose was accepted as good enough?"
  },
  "3.1": {
    "code": "3.1",
    "title": "Students talk with each other",
    "text": "Students talk with each other about the content, with talk moving from student to student instead of always back through the teacher, while the teacher listens in to learn what students understand and adjusts.",
    "levels": {
      "emerging": {
        "looksLike": "Most talk goes from me to one student and back, and a few students do most of the talking.",
        "nextStep": "Add one turn-and-talk before you take answers."
      },
      "developing": {
        "looksLike": "Students talk in pairs or groups sometimes, but whole-class talk still runs through me, and I mostly listen in to keep things on track.",
        "nextStep": "While pairs talk, listen for one idea to bring to the whole class."
      },
      "sustaining": {
        "looksLike": "Talk regularly moves from student to student, many different students share, and I listen in and adjust the lesson based on what I hear.",
        "nextStep": "Teach talk moves like \"I agree with ___ because\" or \"Can you say more?\""
      },
      "transforming": {
        "looksLike": "Students run discussions themselves, build on each other's ideas, and notice whose voices are missing.",
        "nextStep": "Have a student facilitate part of a discussion."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "I ask a question and call on the first hands that go up.",
          "nextStep": "Have everyone tell a partner first, then call on a few pairs."
        },
        "middle": {
          "looksLike": "Discussion is me asking and one student answering, over and over.",
          "nextStep": "Ask a second student to respond to the first one's idea."
        },
        "high": {
          "looksLike": "A few students carry seminar while most listen.",
          "nextStep": "Give everyone a quick write first so they have something to say."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "We do turn-and-talk, but I mostly walk around to keep kids on task.",
          "nextStep": "Listen for one partner idea and share it with the class."
        },
        "middle": {
          "looksLike": "Groups talk during labs, but the share-out is me calling on one group at a time.",
          "nextStep": "Have groups respond to each other's findings."
        },
        "high": {
          "looksLike": "Students talk in small groups, but whole-class discussion goes back through me.",
          "nextStep": "Step back and let students respond to each other for a few minutes."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students use talk stems to agree, disagree, and add on, many different kids share, and I change my plan based on what I hear.",
          "nextStep": "Keep track of who talks over a week."
        },
        "middle": {
          "looksLike": "Students discuss in groups while I listen in, then I adjust the next question based on what I heard.",
          "nextStep": "Tell the class what you heard and how it changed the lesson."
        },
        "high": {
          "looksLike": "Seminar moves from student to student, and I step in only to push the thinking.",
          "nextStep": "Have students self-assess their participation."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students lead a short discussion and invite quieter classmates in.",
          "nextStep": "Teach students to notice and invite voices that haven't been heard."
        },
        "middle": {
          "looksLike": "Students run their own discussion protocols and keep track of who has spoken.",
          "nextStep": "Let students choose the protocol."
        },
        "high": {
          "looksLike": "Students design and lead seminars on questions they chose.",
          "nextStep": "Debrief with students about what made the discussion work."
        }
      }
    },
    "reflect": "How many different students shared an idea, and who were they talking to?"
  },
  "3.2": {
    "code": "3.2",
    "title": "Student questions shape the lesson",
    "text": "Students ask real questions, and the lesson follows at least one of them.",
    "levels": {
      "emerging": {
        "looksLike": "I ask most of the questions, and student questions are mostly about directions.",
        "nextStep": "Leave two minutes for students to write a question about the content."
      },
      "developing": {
        "looksLike": "I invite student questions, but I usually answer them and move on.",
        "nextStep": "Pick one student question and use it to start the next lesson."
      },
      "sustaining": {
        "looksLike": "Students regularly ask real questions, and at least one of them shapes where the lesson goes.",
        "nextStep": "Keep a visible \"our questions\" chart and come back to it."
      },
      "transforming": {
        "looksLike": "Students' questions drive the unit, and students investigate them.",
        "nextStep": "Start a unit by having students write the questions the class will study."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "Student questions are mostly \"Do we use a pencil?\" or \"Is this right?\"",
          "nextStep": "Ask \"What do you wonder about this?\" after a read-aloud."
        },
        "middle": {
          "looksLike": "I ask the questions and students answer them.",
          "nextStep": "Have students write one question they still have on an exit ticket."
        },
        "high": {
          "looksLike": "Student questions are mostly about the test.",
          "nextStep": "Start a lesson with \"What do you want to know about this?\""
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I take wonder questions, but they go on a list we don't come back to.",
          "nextStep": "Pick one wonder and explore it the next day."
        },
        "middle": {
          "looksLike": "Students ask good questions in science, and I answer them quickly.",
          "nextStep": "Turn one back to the class with \"How could we find out?\""
        },
        "high": {
          "looksLike": "I invite questions at the end of class, but there's rarely time.",
          "nextStep": "Open with questions instead of ending with them."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "The class keeps a wonder wall, and some lessons start from a student's wonder.",
          "nextStep": "Have students vote on which wonder to explore next."
        },
        "middle": {
          "looksLike": "A student's question becomes the next lab.",
          "nextStep": "Credit the student whose question started it."
        },
        "high": {
          "looksLike": "Discussion and writing prompts often come from students' questions.",
          "nextStep": "Teach students to sort questions by which ones lead to deeper thinking."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students choose a question from the wonder wall and research it in small groups.",
          "nextStep": "Have groups teach the class what they found."
        },
        "middle": {
          "looksLike": "Students build a unit inquiry around questions they wrote.",
          "nextStep": "Let students plan how they'll share their answers."
        },
        "high": {
          "looksLike": "Students develop research questions that drive the whole unit.",
          "nextStep": "Connect students with an expert who can respond to their questions."
        }
      }
    },
    "reflect": "Whose questions shaped the learning today?"
  },
  "3.3": {
    "code": "3.3",
    "title": "Meaningful choices",
    "text": "Students make meaningful choices about how they work or how they show what they know.",
    "levels": {
      "emerging": {
        "looksLike": "Students mostly do the same task the same way.",
        "nextStep": "Offer one choice in how students show what they know."
      },
      "developing": {
        "looksLike": "Students get choices sometimes, mostly small ones like which problem to start with.",
        "nextStep": "Offer a bigger choice, like the format for showing learning."
      },
      "sustaining": {
        "looksLike": "Students regularly choose how they work or show what they know, and every choice reaches the same learning goal.",
        "nextStep": "Ask students why they chose what they did."
      },
      "transforming": {
        "looksLike": "Students help design the choices and set their own goals for showing what they've learned.",
        "nextStep": "Let students propose a way to show learning that isn't on the list."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "Everyone draws and labels the plant the same way.",
          "nextStep": "Let students choose to draw, build, or explain the plant parts."
        },
        "middle": {
          "looksLike": "Everyone writes a five-paragraph essay.",
          "nextStep": "Offer a choice of an essay, a podcast, or an infographic."
        },
        "high": {
          "looksLike": "Every student answers the same test questions.",
          "nextStep": "Let students choose one constructed response out of three."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "Students choose where to sit for independent work.",
          "nextStep": "Let them choose how to practice, too."
        },
        "middle": {
          "looksLike": "Students choose the order of the problems.",
          "nextStep": "Let them choose which strategy or tool to use."
        },
        "high": {
          "looksLike": "Students pick their essay topic from a list.",
          "nextStep": "Add a \"propose your own\" option."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students regularly choose to draw, write, or tell what they learned, and all three hit the same goal.",
          "nextStep": "Have students explain their choice."
        },
        "middle": {
          "looksLike": "Students choose whether to work alone, in pairs, or in groups, and how to show learning, with clear criteria.",
          "nextStep": "Check that every option is equally challenging."
        },
        "high": {
          "looksLike": "Students choose project formats and texts within clear criteria.",
          "nextStep": "Have students reflect on how their choice helped them learn."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students suggest new ways to show learning, and the class adds them to the menu.",
          "nextStep": "Keep a class menu students can add to."
        },
        "middle": {
          "looksLike": "Students set their own goals and plan how to show they met them.",
          "nextStep": "Have students share their plan before they start."
        },
        "high": {
          "looksLike": "Students design independent projects with their own learning goals and assessment plan.",
          "nextStep": "Conference with students to sharpen their plans."
        }
      }
    },
    "reflect": "Who got to make real choices, and who followed someone else's?"
  },
  "3.4": {
    "code": "3.4",
    "title": "Students teach and lead",
    "text": "Students teach each other or lead part of the lesson.",
    "levels": {
      "emerging": {
        "looksLike": "I lead almost all of the lesson.",
        "nextStep": "Have one student share a strategy and explain it to the class."
      },
      "developing": {
        "looksLike": "Students sometimes share or explain, usually the same few students.",
        "nextStep": "Plan who will share so different students get to be the expert."
      },
      "sustaining": {
        "looksLike": "Students regularly teach each other or lead part of the lesson, and many different students get to be the expert.",
        "nextStep": "Rotate expert roles on purpose across the week."
      },
      "transforming": {
        "looksLike": "Students plan and lead lessons, and the class treats them as real experts.",
        "nextStep": "Co-plan a lesson with a few students."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "I model every strategy at the board.",
          "nextStep": "Invite a student to show their strategy on the board."
        },
        "middle": {
          "looksLike": "I explain each step of the lab.",
          "nextStep": "Have a student walk the class through one step."
        },
        "high": {
          "looksLike": "I lecture most of the period.",
          "nextStep": "Let a student explain one concept to the class."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "The same few kids come up to share.",
          "nextStep": "Choose sharers on purpose, including quieter students."
        },
        "middle": {
          "looksLike": "Students who finish first help others.",
          "nextStep": "Rotate who helps so it's not always the same students."
        },
        "high": {
          "looksLike": "Students present projects, but I lead everything else.",
          "nextStep": "Have a student lead the warm-up or review."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Different students lead the morning routine or teach a strategy each week.",
          "nextStep": "Keep a chart of student experts on different skills."
        },
        "middle": {
          "looksLike": "Students teach mini-lessons in groups, and every student gets a turn.",
          "nextStep": "Have students give each other feedback on their teaching."
        },
        "high": {
          "looksLike": "Students lead parts of class, like the review or a text analysis, and many different students get the role.",
          "nextStep": "Have student leaders debrief what worked."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students plan and teach a short lesson to a younger class.",
          "nextStep": "Have students reflect on what they learned by teaching."
        },
        "middle": {
          "looksLike": "Student teams design and lead a lesson for the class.",
          "nextStep": "Give teams time to plan with you."
        },
        "high": {
          "looksLike": "Students design and lead class sessions on topics they know well.",
          "nextStep": "Invite students to lead a session for families or another class."
        }
      }
    },
    "reflect": "Who was treated as the expert in the room today?"
  },
  "3.5": {
    "code": "3.5",
    "title": "Student input changes how class runs",
    "text": "Students give input on how the class runs, and the teacher acts on it.",
    "levels": {
      "emerging": {
        "looksLike": "I set the routines and rules, and students rarely give input.",
        "nextStep": "Ask students one question about how class is going."
      },
      "developing": {
        "looksLike": "I ask for student input sometimes, but students don't often see what changed.",
        "nextStep": "Tell students what you changed because of their feedback."
      },
      "sustaining": {
        "looksLike": "Students regularly give input on how class runs, and I act on it and tell them.",
        "nextStep": "Set a regular time, like every few weeks, for student feedback."
      },
      "transforming": {
        "looksLike": "Students make decisions about routines, norms, and how the class works, alongside me.",
        "nextStep": "Meet regularly with a small, rotating group of students to plan class improvements together."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "I made the class rules before the year started.",
          "nextStep": "Ask students what helps them learn best and add one of their ideas."
        },
        "middle": {
          "looksLike": "I set the seating chart and routines.",
          "nextStep": "Survey students about one routine."
        },
        "high": {
          "looksLike": "Course policies are on the syllabus and don't change.",
          "nextStep": "Ask students for feedback at the end of the first unit."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "We voted on a class reward once.",
          "nextStep": "Ask for input on something that affects learning, like how centers run."
        },
        "middle": {
          "looksLike": "I gave a survey but didn't share the results.",
          "nextStep": "Share what students said and one thing you'll change."
        },
        "high": {
          "looksLike": "Students give feedback, but changes are rare.",
          "nextStep": "Pick one piece of feedback and act on it."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students help set class norms and revisit them in class meetings.",
          "nextStep": "Hold a short class meeting to check how the norms are working."
        },
        "middle": {
          "looksLike": "Students give feedback every few weeks, and I share what changed.",
          "nextStep": "Have students check whether the change helped."
        },
        "high": {
          "looksLike": "Student feedback shapes routines, and I name the changes.",
          "nextStep": "Ask students to help figure out whether the changes worked."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "A rotating group of students meets with me to plan changes to centers or routines.",
          "nextStep": "Have that group share their ideas with the class."
        },
        "middle": {
          "looksLike": "Students co-lead class meetings and make decisions with me about routines.",
          "nextStep": "Give students a real decision to make."
        },
        "high": {
          "looksLike": "Student teams meet with me regularly to plan improvements and share them with the class.",
          "nextStep": "Invite students to share their process with other teachers."
        }
      }
    },
    "reflect": "Where could students see that their input changed something?"
  },
  "4.1": {
    "code": "4.1",
    "title": "A question that matters beyond class",
    "text": "Students work on a question that matters beyond the classroom.",
    "levels": {
      "emerging": {
        "looksLike": "Most tasks are practice problems or questions that matter mainly for the test.",
        "nextStep": "Add one \"where would this matter?\" connection to an upcoming lesson."
      },
      "developing": {
        "looksLike": "Some units open with a real-world hook, but the work itself stays on textbook problems.",
        "nextStep": "Carry the real-world question through the whole task, not just the opener."
      },
      "sustaining": {
        "looksLike": "Most units center a question that matters beyond school, and the daily work builds toward answering it.",
        "nextStep": "Ask students which questions matter most to them for the next unit."
      },
      "transforming": {
        "looksLike": "Students identify questions that matter in their own lives and community, and the class takes them on.",
        "nextStep": "Let students propose the driving question for a unit."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "We practice telling time with worksheet clocks.",
          "nextStep": "Ask \"How could we plan our class schedule so we get more time for recess?\""
        },
        "middle": {
          "looksLike": "Students solve rate problems about trains.",
          "nextStep": "Use a real question, like how long it takes to walk to school from different neighborhoods."
        },
        "high": {
          "looksLike": "Students memorize the steps of how a bill becomes a law.",
          "nextStep": "Start with a real bill that affects teenagers."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "We open the plant unit by talking about gardens, then do the textbook pages.",
          "nextStep": "Keep the school garden question going all unit."
        },
        "middle": {
          "looksLike": "The lesson starts with a video about water quality, then switches to worksheets.",
          "nextStep": "Have students test water from places they know."
        },
        "high": {
          "looksLike": "The unit opens with a news story, then goes back to the textbook.",
          "nextStep": "Have students come back to the story at the end with what they learned."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "The plant unit is built around \"What should we plant in our school garden?\"",
          "nextStep": "Ask students what else they want to figure out."
        },
        "middle": {
          "looksLike": "The data unit centers on a question about the school, like lunch line wait times.",
          "nextStep": "Share findings with someone who can act on them."
        },
        "high": {
          "looksLike": "A unit is built around a real local issue, and the readings and writing work toward it.",
          "nextStep": "Let students choose which part of the question to dig into."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students notice a problem at school, like trash on the playground, and the class investigates it.",
          "nextStep": "Let students decide how to share what they found."
        },
        "middle": {
          "looksLike": "Students choose a community question and design the investigation.",
          "nextStep": "Connect students with someone in the community who works on it."
        },
        "high": {
          "looksLike": "Students pick an issue that matters to them and research it in depth.",
          "nextStep": "Help students find a real audience for their work."
        }
      }
    },
    "reflect": "Would this question matter to someone outside school?"
  },
  "4.2": {
    "code": "4.2",
    "title": "Evidence, reasoning, and more than one answer",
    "text": "Students back up claims with evidence, more than one reasoned conclusion is welcome, and the teacher responds to students' reasoning, not only whether the answer is right.",
    "levels": {
      "emerging": {
        "looksLike": "I mostly look for the right answer, and students try to figure out what I want.",
        "nextStep": "Ask \"How do you know?\" even when the answer is right."
      },
      "developing": {
        "looksLike": "I ask students for evidence, but I usually steer toward one conclusion.",
        "nextStep": "Leave room for a second reasoned answer on an open question."
      },
      "sustaining": {
        "looksLike": "Students back up claims with evidence, more than one reasoned answer is welcome on open questions, and I respond to their reasoning.",
        "nextStep": "When answers differ, have students compare their reasoning."
      },
      "transforming": {
        "looksLike": "Students weigh each other's evidence, change their minds when the evidence calls for it, and it feels safe to think out loud.",
        "nextStep": "Have students write about a time they changed their mind and why."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "A student gives the right answer, and I say \"Good\" and move on.",
          "nextStep": "Ask \"How did you figure that out?\""
        },
        "middle": {
          "looksLike": "Students guess until someone says the answer I'm looking for.",
          "nextStep": "Ask for two different answers and the evidence for each."
        },
        "high": {
          "looksLike": "Essays mostly repeat the interpretation I gave in class.",
          "nextStep": "Ask for an interpretation you didn't present."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I ask \"Why?\" but accept \"Because I know.\"",
          "nextStep": "Push for \"What in the book shows that?\""
        },
        "middle": {
          "looksLike": "Students cite evidence, but I tell them which conclusion is right.",
          "nextStep": "Let the class weigh the evidence before you share your view."
        },
        "high": {
          "looksLike": "Discussion welcomes evidence, but I wrap it up with my own conclusion.",
          "nextStep": "End with students summarizing where they landed and why."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students say \"I think ___ because ___,\" and different reasons are welcome.",
          "nextStep": "Post sentence frames for agreeing and disagreeing."
        },
        "middle": {
          "looksLike": "Students defend different conclusions from the same data, and I respond to their reasoning.",
          "nextStep": "Have students judge which reasoning is strongest."
        },
        "high": {
          "looksLike": "Students build arguments with evidence, and I push on the reasoning whether or not I agree.",
          "nextStep": "Have students take on the strongest counterargument."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students ask each other \"How do you know?\" and change their answers when a classmate shows better evidence.",
          "nextStep": "Celebrate a student who changed their mind."
        },
        "middle": {
          "looksLike": "Students question each other's evidence respectfully, and revising is normal.",
          "nextStep": "Have students track how their thinking changed over a unit."
        },
        "high": {
          "looksLike": "Students debate open questions, weigh sources, and revise their positions.",
          "nextStep": "Have students reflect in writing on how their position changed."
        }
      }
    },
    "reflect": "Were students reaching their own conclusions, or looking for mine?"
  },
  "4.3": {
    "code": "4.3",
    "title": "Whose perspective is in the source",
    "text": "Students look at whose perspective a text, data set, or source represents, and whose is missing.",
    "levels": {
      "emerging": {
        "looksLike": "We use sources as they are, without asking whose perspective they show.",
        "nextStep": "Ask \"Who wrote this, and who might tell it differently?\" about one source."
      },
      "developing": {
        "looksLike": "I sometimes point out whose perspective a source shows, but students don't analyze it themselves.",
        "nextStep": "Give students a second source from a different perspective to compare."
      },
      "sustaining": {
        "looksLike": "Students regularly ask whose perspective a source represents and whose is missing, and they compare sources.",
        "nextStep": "Have students find a missing perspective and bring it in."
      },
      "transforming": {
        "looksLike": "Students question sources on their own across subjects and go looking for missing perspectives.",
        "nextStep": "Have students build a source set that includes perspectives the textbook leaves out."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "We read the book about the first Thanksgiving as it is.",
          "nextStep": "Ask \"Whose story is this? Who else was there?\""
        },
        "middle": {
          "looksLike": "Students use one textbook account of an event.",
          "nextStep": "Add a firsthand account from someone who was there."
        },
        "high": {
          "looksLike": "Students take the data in a news chart at face value.",
          "nextStep": "Ask who made the chart and what it leaves out."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I mention that a story is told from one character's view.",
          "nextStep": "Have students retell it from another character's view."
        },
        "middle": {
          "looksLike": "I say the textbook has a point of view, but we don't discuss it.",
          "nextStep": "Have students compare two accounts of the same event."
        },
        "high": {
          "looksLike": "I name a source's bias, but students don't weigh it themselves.",
          "nextStep": "Have students analyze the author's purpose and audience."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students ask \"Who is telling this story?\" and compare books on the same topic.",
          "nextStep": "Read two books on one topic and compare them."
        },
        "middle": {
          "looksLike": "Students compare a textbook account with firsthand accounts.",
          "nextStep": "Have students name which perspective is still missing."
        },
        "high": {
          "looksLike": "Students weigh whose perspective a data set or source represents and what's left out.",
          "nextStep": "Have students find a source that fills a gap."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students notice when a book leaves people out and suggest books that include them.",
          "nextStep": "Have students write the missing part of the story."
        },
        "middle": {
          "looksLike": "Students research perspectives missing from a unit and teach them to the class.",
          "nextStep": "Have students add sources to the unit for next year."
        },
        "high": {
          "looksLike": "Students question how knowledge gets made in a field and look for missing voices.",
          "nextStep": "Have students propose changes to a unit's sources."
        }
      }
    },
    "reflect": "Did students get to question the sources, or only take them in?"
  },
  "4.4": {
    "code": "4.4",
    "title": "An audience beyond the teacher",
    "text": "Students use what they learned to make, propose, or share something for an audience beyond the teacher.",
    "levels": {
      "emerging": {
        "looksLike": "Student work mostly gets turned in to me and comes back with a grade.",
        "nextStep": "Have students share one piece of work with a classmate or another class."
      },
      "developing": {
        "looksLike": "Students sometimes present to the class or put work on the wall.",
        "nextStep": "Find one audience outside the class, like another grade or families."
      },
      "sustaining": {
        "looksLike": "Students regularly make or share work for an audience beyond me, and the audience shapes the work.",
        "nextStep": "Have the audience respond to students' work."
      },
      "transforming": {
        "looksLike": "Students' work reaches real audiences and does something in the world, and students choose the audience.",
        "nextStep": "Let students pick the audience and the format."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "Students write stories that go home in their folders.",
          "nextStep": "Have students read their stories to a younger class."
        },
        "middle": {
          "looksLike": "Lab reports get turned in to me.",
          "nextStep": "Have groups present findings to another class."
        },
        "high": {
          "looksLike": "Essays are written for my grade.",
          "nextStep": "Have students write for a real publication or reader."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "Student work goes up on the hallway bulletin board.",
          "nextStep": "Invite families to a short share."
        },
        "middle": {
          "looksLike": "Students present projects to the class.",
          "nextStep": "Invite another teacher or a community member to listen."
        },
        "high": {
          "looksLike": "Students present to classmates at the end of a unit.",
          "nextStep": "Invite an outside guest to give feedback."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students write letters to the principal about a school issue and get a reply.",
          "nextStep": "Have students plan what to do with the reply."
        },
        "middle": {
          "looksLike": "Students share data findings with the school and get a response.",
          "nextStep": "Have students revise based on what the audience said."
        },
        "high": {
          "looksLike": "Students publish work for real readers, like op-eds or proposals.",
          "nextStep": "Track the responses and talk about them in class."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students choose who should hear their idea and how to reach them.",
          "nextStep": "Help students follow up."
        },
        "middle": {
          "looksLike": "Students create work for a community partner who actually uses it.",
          "nextStep": "Have the partner come back and share how they used it."
        },
        "high": {
          "looksLike": "Students' work reaches decision makers or community members, and students choose the format.",
          "nextStep": "Help students reflect on what their work changed."
        }
      }
    },
    "reflect": "Who is this work for, and does it reach them?"
  },
  "4.5": {
    "code": "4.5",
    "title": "Students decide what the learning is for",
    "text": "Students connect the content to their community, and they decide for themselves what, if anything, to do with what they learned.",
    "levels": {
      "emerging": {
        "looksLike": "The purpose of the learning is mostly set by the curriculum or the test.",
        "nextStep": "Ask students \"Where could this matter in your life or community?\""
      },
      "developing": {
        "looksLike": "I connect lessons to students' communities, but I decide what the connection is.",
        "nextStep": "Ask students to make their own connections."
      },
      "sustaining": {
        "looksLike": "Students regularly connect the content to their community, and they decide for themselves what, if anything, to do with it.",
        "nextStep": "Offer a few ways to use the learning, including doing nothing more with it."
      },
      "transforming": {
        "looksLike": "Students take the learning into their community in ways they choose, and the class supports their decisions.",
        "nextStep": "Help students plan and reflect on what they choose to do."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "We learn about recycling because it's in the science standards.",
          "nextStep": "Ask students where they see recycling, or don't, at home and in the neighborhood."
        },
        "middle": {
          "looksLike": "We study ecosystems from the textbook.",
          "nextStep": "Ask students which ecosystems they know near home."
        },
        "high": {
          "looksLike": "We learn about voting because it's on the test.",
          "nextStep": "Ask students what voting means in their family or community."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I tell students the lesson will help them at the grocery store.",
          "nextStep": "Ask where they'd use it."
        },
        "middle": {
          "looksLike": "I tell students how the unit connects to our town.",
          "nextStep": "Have students find their own connection."
        },
        "high": {
          "looksLike": "I assign a community connection project with a set topic.",
          "nextStep": "Let students choose the topic."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students share where they see the learning in their lives and choose whether to do more with it.",
          "nextStep": "Keep a class chart of students' connections."
        },
        "middle": {
          "looksLike": "Students connect a unit to their community and decide whether and how to share what they learned.",
          "nextStep": "Offer choices, including just reflecting."
        },
        "high": {
          "looksLike": "Students connect the learning to their communities and decide what to do with it, with no required action.",
          "nextStep": "Have students explain why they chose what they did."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students decide to share what they learned with their families, and the class helps them plan.",
          "nextStep": "Help students reflect on how it went."
        },
        "middle": {
          "looksLike": "Students choose a way to use what they learned in their community and carry it out.",
          "nextStep": "Have students share what happened."
        },
        "high": {
          "looksLike": "Students design their own way to take the learning into their community, and the class supports it.",
          "nextStep": "Help students reflect on what they learned from doing it."
        }
      }
    },
    "reflect": "Who decided what the learning was for?"
  },
  "5.1": {
    "code": "5.1",
    "title": "Joy in the learning itself",
    "text": "Students show signs of enjoying the learning itself, like laughter, energy, or wanting to keep going.",
    "levels": {
      "emerging": {
        "looksLike": "Fun mostly comes from rewards or breaks, like extra recess or a game at the end.",
        "nextStep": "Plan one moment where the learning itself is the fun part, like a puzzle or a surprising question."
      },
      "developing": {
        "looksLike": "Some lessons spark real excitement, usually when the topic is new or hands-on.",
        "nextStep": "Notice what sparked it and build more of that into regular lessons."
      },
      "sustaining": {
        "looksLike": "Students regularly show joy in the learning itself, like laughing at a hard problem, groaning when it's time to stop, or wanting to keep going.",
        "nextStep": "Ask students what made a lesson feel good and use their answers."
      },
      "transforming": {
        "looksLike": "Students help create joyful learning and celebrate each other's thinking, and joy is part of how the class defines success.",
        "nextStep": "Have students plan a celebration of learning."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "Students get a sticker or Fun Friday for finishing work.",
          "nextStep": "Start a lesson with a mystery object students get to investigate."
        },
        "middle": {
          "looksLike": "The fun part is the review game before the test.",
          "nextStep": "Turn the lesson's main question into a puzzle students want to solve."
        },
        "high": {
          "looksLike": "Class feels like getting through the content, with fun saved for after the test.",
          "nextStep": "Open a unit with a surprising fact or question."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "Students light up during science experiments but not during math.",
          "nextStep": "Bring a hands-on challenge into math."
        },
        "middle": {
          "looksLike": "Students get excited during projects but not regular lessons.",
          "nextStep": "Add a small challenge or choice to everyday work."
        },
        "high": {
          "looksLike": "Debates spark energy, but they only happen once a unit.",
          "nextStep": "Build quick debates into regular lessons."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students cheer when they solve a hard problem and ask for \"one more.\"",
          "nextStep": "Ask students what made it fun."
        },
        "middle": {
          "looksLike": "Students keep talking about the lesson as they leave.",
          "nextStep": "Pick up their conversation at the start of the next class."
        },
        "high": {
          "looksLike": "Students lean into hard questions and laugh together while they work.",
          "nextStep": "Ask students which lessons they've enjoyed most and why."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students plan a class celebration of what they learned.",
          "nextStep": "Invite families to it."
        },
        "middle": {
          "looksLike": "Students design challenges for each other and celebrate creative solutions.",
          "nextStep": "Display the student-designed challenges."
        },
        "high": {
          "looksLike": "Students build traditions that celebrate thinking, like a class \"best idea\" wall.",
          "nextStep": "Let students decide what gets celebrated."
        }
      }
    },
    "reflect": "Where did joy come from the learning itself, and not from a reward?"
  },
  "5.2": {
    "code": "5.2",
    "title": "Warmth that reaches every student",
    "text": "Adults show they know students as people, and that warmth reaches every student.",
    "levels": {
      "emerging": {
        "looksLike": "I'm warm with students I know well, and other students mostly get directions from me.",
        "nextStep": "Pick three students you know least and learn one thing about each."
      },
      "developing": {
        "looksLike": "I make a point to connect with students, but some still get mostly directions or corrections.",
        "nextStep": "Keep track of who you greet or check in with over a week."
      },
      "sustaining": {
        "looksLike": "Every student gets warmth from me, and I know something about each of them as a person.",
        "nextStep": "Use what you know about students in lessons and conversations."
      },
      "transforming": {
        "looksLike": "Students show the same warmth to each other, and the class feels like a community where everyone is known.",
        "nextStep": "Build routines where students learn about each other."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "I chat with a few kids at arrival, and others go straight to their seats.",
          "nextStep": "Greet every student by name at the door."
        },
        "middle": {
          "looksLike": "I know my talkative students well and my quiet ones barely.",
          "nextStep": "Have a two-minute conversation with one quiet student each day."
        },
        "high": {
          "looksLike": "I connect with students in my clubs, but not many others.",
          "nextStep": "Write a short note to students you haven't connected with."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I do morning check-ins, but some kids mostly hear from me when they're off task.",
          "nextStep": "Give those students a positive check-in early in the day."
        },
        "middle": {
          "looksLike": "I greet students at the door, but some only get corrections during class.",
          "nextStep": "Find one positive thing to say to those students each class."
        },
        "high": {
          "looksLike": "Some students only hear from me about missing work.",
          "nextStep": "Talk to those students about something other than grades."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "I know something about every student's life and interests and use it to connect.",
          "nextStep": "Keep a quick note on each student's interests."
        },
        "middle": {
          "looksLike": "Every student gets a greeting and a personal check-in during the week.",
          "nextStep": "Use students' interests in examples."
        },
        "high": {
          "looksLike": "I know each student as a person, and students say they feel known in my class.",
          "nextStep": "Ask students how they like to be checked in with."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students greet each other and know each other's interests.",
          "nextStep": "Have students lead the morning greeting."
        },
        "middle": {
          "looksLike": "Students check in on each other, and the class notices when someone's missing.",
          "nextStep": "Build in partner check-ins."
        },
        "high": {
          "looksLike": "Students build community themselves, like welcoming new students.",
          "nextStep": "Have students plan a welcome for new classmates."
        }
      }
    },
    "reflect": "Who got warmth from me today, and who got mostly directions?"
  },
  "5.3": {
    "code": "5.3",
    "title": "Students make, imagine, or create",
    "text": "Students make, imagine, or create something as part of the learning.",
    "levels": {
      "emerging": {
        "looksLike": "Students mostly complete worksheets or answer questions.",
        "nextStep": "Add one chance to make or imagine something in an upcoming lesson."
      },
      "developing": {
        "looksLike": "Students create something sometimes, usually at the end of a unit.",
        "nextStep": "Have students create during the unit as a way to learn, too."
      },
      "sustaining": {
        "looksLike": "Students regularly make, imagine, or create as part of learning, and what they make shows what they understand.",
        "nextStep": "Have students explain the thinking behind what they made."
      },
      "transforming": {
        "looksLike": "Students imagine things that don't exist yet, like designs, solutions, or stories, and their creations shape the class.",
        "nextStep": "Let students propose what to create."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "Students color in a worksheet about habitats.",
          "nextStep": "Have students design a habitat for a made-up animal."
        },
        "middle": {
          "looksLike": "Students answer questions about a story.",
          "nextStep": "Have students write a different ending."
        },
        "high": {
          "looksLike": "Students take notes on the history of an invention.",
          "nextStep": "Have students design an improvement to a tool they use."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "Students make a poster at the end of the unit.",
          "nextStep": "Have them build a model while they're learning."
        },
        "middle": {
          "looksLike": "The final project is a diorama.",
          "nextStep": "Have students sketch and revise designs during the unit."
        },
        "high": {
          "looksLike": "Students do one creative project a semester.",
          "nextStep": "Add short creative tasks to regular lessons."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students build models, draw, or act out what they're learning, and explain their thinking.",
          "nextStep": "Have students compare models and revise."
        },
        "middle": {
          "looksLike": "Students design solutions to problems and test them.",
          "nextStep": "Have students explain what changed after testing."
        },
        "high": {
          "looksLike": "Students create original work that shows understanding, like a podcast, a design, or a story.",
          "nextStep": "Have students critique and revise each other's work."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students invent something for the classroom, and the class uses it.",
          "nextStep": "Let students decide what to invent next."
        },
        "middle": {
          "looksLike": "Students imagine a better version of something at school and design it.",
          "nextStep": "Share the designs with people who could use them."
        },
        "high": {
          "looksLike": "Students imagine and design solutions to real problems and share them.",
          "nextStep": "Connect students with people working on those problems."
        }
      }
    },
    "reflect": "Where did students get to imagine something that doesn't exist yet?"
  },
  "5.4": {
    "code": "5.4",
    "title": "Care about who students are",
    "text": "Care shows up as attention to who students are, not only to whether the work gets done.",
    "levels": {
      "emerging": {
        "looksLike": "My care mostly shows up as reminders about work and behavior.",
        "nextStep": "Ask one student how they're doing, not how their work is going."
      },
      "developing": {
        "looksLike": "I care about students as people, but it mostly shows up when something is wrong.",
        "nextStep": "Check in with students when things are going fine, too."
      },
      "sustaining": {
        "looksLike": "Care shows up as attention to who students are (their interests, worries, and joys), not only whether the work gets done.",
        "nextStep": "Plan a regular time to check in with each student."
      },
      "transforming": {
        "looksLike": "Students and I care for each other, and care is part of how the class makes decisions.",
        "nextStep": "Ask students how the class can take care of each other."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "Most of what I say to some students is \"Sit down\" or \"Get to work.\"",
          "nextStep": "Ask \"How's your day going?\" before giving directions."
        },
        "middle": {
          "looksLike": "What I mostly care about is that students finish their work.",
          "nextStep": "Ask a student who's off task what's going on before redirecting."
        },
        "high": {
          "looksLike": "My conversations with some students are only about grades.",
          "nextStep": "Ask about something they care about outside school."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I check in when a student is upset.",
          "nextStep": "Check in when they're having a good day, too."
        },
        "middle": {
          "looksLike": "I notice when students seem off, but I'm not sure what to do.",
          "nextStep": "Ask a simple question, like \"Want to talk later?\""
        },
        "high": {
          "looksLike": "I care, but I mostly show it by being flexible on deadlines.",
          "nextStep": "Pair the flexibility with a real conversation."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "I notice when students are tired, excited, or worried and respond to them as people.",
          "nextStep": "Build a quick feelings check-in into the morning."
        },
        "middle": {
          "looksLike": "Students know I care about their lives, not just their grades.",
          "nextStep": "Ask students what helps them feel cared for."
        },
        "high": {
          "looksLike": "Students come to me about things beyond class because they know I care.",
          "nextStep": "Connect students with other support when they need it."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students check on each other and help when a classmate is having a hard day.",
          "nextStep": "Teach students simple ways to support each other."
        },
        "middle": {
          "looksLike": "The class makes decisions with each other's wellbeing in mind.",
          "nextStep": "Have students help set norms for caring for each other."
        },
        "high": {
          "looksLike": "Students and I build a class culture of care together.",
          "nextStep": "Ask students what care looks like to them."
        }
      }
    },
    "reflect": "Was the care in this room about students, or mostly about their compliance?"
  },
  "5.5": {
    "code": "5.5",
    "title": "Arts and movement used to think",
    "text": "Art, movement, music, or storytelling are used to think, not just to decorate or reward.",
    "levels": {
      "emerging": {
        "looksLike": "Art, music, or movement mostly show up as decoration or rewards.",
        "nextStep": "Use one drawing or movement activity to help students think through an idea."
      },
      "developing": {
        "looksLike": "I use creative activities sometimes, usually as a fun break after the thinking.",
        "nextStep": "Put the creative work at the center of the thinking."
      },
      "sustaining": {
        "looksLike": "Art, movement, music, or storytelling are regular ways students think through ideas, not extras.",
        "nextStep": "Ask students which creative ways help them learn best."
      },
      "transforming": {
        "looksLike": "Students choose creative ways to think and show learning, and those ways shape the class.",
        "nextStep": "Let students teach the class a creative way they think."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "Students color a picture after finishing their math.",
          "nextStep": "Have students draw how they solved the problem."
        },
        "middle": {
          "looksLike": "Students decorate their notebook covers.",
          "nextStep": "Have students sketch a diagram to explain a concept."
        },
        "high": {
          "looksLike": "Music plays during independent work.",
          "nextStep": "Have students analyze a song connected to the unit."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "We do a movement break between lessons.",
          "nextStep": "Use movement to act out a math or science idea."
        },
        "middle": {
          "looksLike": "Students make a poster after the unit is done.",
          "nextStep": "Use drawing to plan before writing."
        },
        "high": {
          "looksLike": "Students can do a creative project instead of an essay at the end.",
          "nextStep": "Use storytelling to explore an idea during the unit."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students act out story events to figure out what characters feel.",
          "nextStep": "Have students explain what acting it out taught them."
        },
        "middle": {
          "looksLike": "Students use sketches and models to reason through science problems.",
          "nextStep": "Have students compare their sketches."
        },
        "high": {
          "looksLike": "Students use storytelling, art, or music to analyze and argue about ideas.",
          "nextStep": "Have students explain how the form shaped their thinking."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students choose to draw, act, or sing to explain an idea and teach it to the class.",
          "nextStep": "Let students lead a creative learning activity."
        },
        "middle": {
          "looksLike": "Students create art that makes an argument about what they're learning.",
          "nextStep": "Display the work with students' explanations."
        },
        "high": {
          "looksLike": "Students use creative forms to make original arguments for real audiences.",
          "nextStep": "Share the work outside class."
        }
      }
    },
    "reflect": "Did the creative work carry real thinking, or was it the fun part after the thinking?"
  },
  "6.1": {
    "code": "6.1",
    "title": "Calm, private, brief redirection",
    "text": "When a student is redirected, it's calm, private, and brief, and the student is back in the learning within a few minutes.",
    "levels": {
      "emerging": {
        "looksLike": "When students are off task, I often correct them out loud in front of the class, and it can take a while for them to get back in.",
        "nextStep": "Next time, try a quiet word or a gesture at the student's desk."
      },
      "developing": {
        "looksLike": "I usually redirect privately, but with some students it turns into a back-and-forth or a longer consequence.",
        "nextStep": "Notice which students you redirect publicly or for longer, and plan a quick private move."
      },
      "sustaining": {
        "looksLike": "Redirection is calm, private, and brief, and students are back in the learning within a few minutes.",
        "nextStep": "Follow up later with a positive check-in."
      },
      "transforming": {
        "looksLike": "Students help each other get back on track, and the class has shared ways to reset that keep everyone in the learning.",
        "nextStep": "Create reset routines together with students."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "I call a student's name across the room when they're talking.",
          "nextStep": "Walk over and quietly point to the task."
        },
        "middle": {
          "looksLike": "I stop the lesson to deal with a student on their phone.",
          "nextStep": "Use a quiet signal and keep teaching."
        },
        "high": {
          "looksLike": "I call students out for being off task in front of the class.",
          "nextStep": "Give a quiet reminder and check back later."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I usually redirect quietly, but some kids lose recess for small things.",
          "nextStep": "Try a quick reset instead of taking recess."
        },
        "middle": {
          "looksLike": "Quiet redirects work for most students, but a few end up in the hall.",
          "nextStep": "Set up a reset spot inside the room."
        },
        "high": {
          "looksLike": "I redirect privately, but some students get written up for things others don't.",
          "nextStep": "Check whether your consequences are consistent."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "I use a quiet signal and a calm word, and students get right back to work.",
          "nextStep": "Notice it and name it when they do."
        },
        "middle": {
          "looksLike": "Redirects are quick and private, and students are back in within minutes.",
          "nextStep": "Follow up with a positive word later."
        },
        "high": {
          "looksLike": "I address behavior privately and keep the student in the learning.",
          "nextStep": "Check in after class to reconnect."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students remind each other kindly and use a reset spot on their own.",
          "nextStep": "Have students help design the reset spot."
        },
        "middle": {
          "looksLike": "Students use class reset routines without me stepping in.",
          "nextStep": "Have students reflect on what helps them reset."
        },
        "high": {
          "looksLike": "Students and I agreed on how we handle disruptions, and students hold each other to it.",
          "nextStep": "Revisit the agreements with students."
        }
      }
    },
    "reflect": "How long did it take a redirected student to get back into the learning?"
  },
  "6.2": {
    "code": "6.2",
    "title": "Every student inside the learning",
    "text": "Every student is physically and socially inside the learning, not seated apart, in the hall, or left out of a group.",
    "levels": {
      "emerging": {
        "looksLike": "Some students often work apart from the class, sit in the hall, or get left out of groups.",
        "nextStep": "Notice who's outside the learning this week, and why."
      },
      "developing": {
        "looksLike": "Most students are inside the learning, but a few still end up apart at times.",
        "nextStep": "Plan how to bring those students back into the group work."
      },
      "sustaining": {
        "looksLike": "Every student is physically and socially inside the learning, and grouping makes sure no one is left out.",
        "nextStep": "Check groupings for anyone who's often left out."
      },
      "transforming": {
        "looksLike": "Students make sure everyone is included, and the class notices when someone is left out.",
        "nextStep": "Teach students to invite classmates into groups."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "One student often sits at a desk apart from the rug.",
          "nextStep": "Find them a spot on the rug with the support they need."
        },
        "middle": {
          "looksLike": "A student works alone in the hall during group work.",
          "nextStep": "Bring them into a group with a clear role."
        },
        "high": {
          "looksLike": "Some students sit in the back and aren't part of group discussions.",
          "nextStep": "Rearrange seating so everyone is in a group."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "Most students are on the rug, but one is often sent back to their seat.",
          "nextStep": "Try a quick reset on the rug first."
        },
        "middle": {
          "looksLike": "Students mostly work in groups, but one or two often end up alone.",
          "nextStep": "Assign group roles so everyone has a part."
        },
        "high": {
          "looksLike": "Students form their own groups, and a few are often left out.",
          "nextStep": "Plan groups on purpose."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Every student is on the rug or in a group, with supports right where they are.",
          "nextStep": "Keep noticing who might drift out."
        },
        "middle": {
          "looksLike": "Groupings include everyone, and roles help every student take part.",
          "nextStep": "Rotate the roles."
        },
        "high": {
          "looksLike": "Every student is in a group, and groups change with the task.",
          "nextStep": "Ask students how their groups are working."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students invite classmates who are alone to join them.",
          "nextStep": "Celebrate students who include others."
        },
        "middle": {
          "looksLike": "Students notice and fix it when someone is left out.",
          "nextStep": "Have students help plan groups."
        },
        "high": {
          "looksLike": "Students build inclusive groups on their own and check in with each other.",
          "nextStep": "Have students reflect on how they include others."
        }
      }
    },
    "reflect": "Was anyone outside the learning during the visit, and how did that come to be?"
  },
  "6.3": {
    "code": "6.3",
    "title": "Similar behavior, similar response",
    "text": "Similar behavior gets similar responses across students.",
    "levels": {
      "emerging": {
        "looksLike": "I respond differently to similar behavior depending on the student, sometimes without noticing.",
        "nextStep": "Jot down your responses to behavior for one day and look for patterns."
      },
      "developing": {
        "looksLike": "I try to be consistent, but some students get more warnings and others get consequences faster.",
        "nextStep": "Pick one behavior and plan the same response for everyone."
      },
      "sustaining": {
        "looksLike": "Similar behavior gets similar responses across students, and I check myself for patterns.",
        "nextStep": "Ask a colleague to observe and note your responses."
      },
      "transforming": {
        "looksLike": "Students and I agreed on responses together, and students see the class as fair.",
        "nextStep": "Ask students whether responses feel fair."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "One student's calling out gets a laugh, and another's gets a warning.",
          "nextStep": "Notice it and plan one response for both."
        },
        "middle": {
          "looksLike": "Some students can be on their phones, and others get them taken.",
          "nextStep": "Set one phone response for everyone."
        },
        "high": {
          "looksLike": "Some students' side talk gets ignored, and others get called out.",
          "nextStep": "Keep track of who you correct for a week."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I'm quicker to move some kids' clips down on the behavior chart.",
          "nextStep": "Look at the chart for patterns."
        },
        "middle": {
          "looksLike": "I give some students more warnings than others.",
          "nextStep": "Use the same number of reminders for everyone."
        },
        "high": {
          "looksLike": "Lateness gets different responses depending on the student.",
          "nextStep": "Set one clear response for everyone."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "The same behavior gets the same calm response from me, whoever it is.",
          "nextStep": "Keep checking for patterns."
        },
        "middle": {
          "looksLike": "My responses are consistent, and I keep track of my own office referrals.",
          "nextStep": "Share patterns with a colleague."
        },
        "high": {
          "looksLike": "Students say consequences are fair in my class.",
          "nextStep": "Ask students for feedback."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "The class made its agreements together, and everyone follows them.",
          "nextStep": "Revisit the agreements as a class."
        },
        "middle": {
          "looksLike": "Students help decide how the class responds to behavior.",
          "nextStep": "Have students reflect on fairness."
        },
        "high": {
          "looksLike": "Students and I look at how fair our responses are and change things together.",
          "nextStep": "Share what you learned with colleagues."
        }
      }
    },
    "reflect": "Did similar behavior from different students get the same response?"
  },
  "6.4": {
    "code": "6.4",
    "title": "Repair that protects dignity",
    "text": "When something goes wrong, the response repairs the relationship and protects the student's dignity.",
    "levels": {
      "emerging": {
        "looksLike": "After a conflict, the consequence is usually the end of it, and the relationship doesn't get repaired.",
        "nextStep": "After the next hard moment, have a short private conversation with the student."
      },
      "developing": {
        "looksLike": "I try to repair after conflicts, but sometimes it happens in front of others or not at all.",
        "nextStep": "Make repair private and soon after."
      },
      "sustaining": {
        "looksLike": "When something goes wrong, the response repairs the relationship and protects the student's dignity.",
        "nextStep": "Name what you'll do differently, too."
      },
      "transforming": {
        "looksLike": "Students repair with each other, and the class has shared ways to work things out.",
        "nextStep": "Teach students a simple restorative conversation."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "A student loses recess, and we never talk about what happened.",
          "nextStep": "Have a short talk about what happened and how to make it right."
        },
        "middle": {
          "looksLike": "A student gets sent out and comes back without any conversation.",
          "nextStep": "Greet them warmly when they come back."
        },
        "high": {
          "looksLike": "After a blowup, I avoid the student for a while.",
          "nextStep": "Reach out and talk privately."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I talk with students after a conflict, but sometimes in front of others.",
          "nextStep": "Find a private moment."
        },
        "middle": {
          "looksLike": "I repair with some students, but not all.",
          "nextStep": "Make repair a routine for everyone."
        },
        "high": {
          "looksLike": "I try to repair, but it can feel forced.",
          "nextStep": "Ask the student what would help."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "After a hard moment, we talk privately and the student rejoins with dignity.",
          "nextStep": "Help students repair with classmates, too."
        },
        "middle": {
          "looksLike": "Conflicts end with a conversation and a fresh start.",
          "nextStep": "Check in the next day."
        },
        "high": {
          "looksLike": "I repair privately and take responsibility for my part.",
          "nextStep": "Ask students how the repair felt."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students use a peace corner to work out conflicts with each other.",
          "nextStep": "Teach students how to use it."
        },
        "middle": {
          "looksLike": "Students lead restorative circles with support.",
          "nextStep": "Train student circle leaders."
        },
        "high": {
          "looksLike": "Students and I use restorative practices to work through conflict.",
          "nextStep": "Share what's working with colleagues."
        }
      }
    },
    "reflect": "After a hard moment, what helped the student come back in?"
  },
  "6.5": {
    "code": "6.5",
    "title": "Labels don't decide where students sit",
    "text": "Supports and labels don't decide where students sit or what they get to do, and students with IEPs, multilingual learners, and students with behavior plans are full members of the class, with the same chances to show what they know.",
    "levels": {
      "emerging": {
        "looksLike": "Labels often decide where students sit, who they work with, or what they do.",
        "nextStep": "Look at where students with labels sit and work, and ask whether it's by need or by habit."
      },
      "developing": {
        "looksLike": "Most students with labels are in the learning, but some still end up in set places or doing different work.",
        "nextStep": "Plan how supports can happen inside the main activity."
      },
      "sustaining": {
        "looksLike": "Supports and labels don't decide where students sit or what they get to do, and every student has the same chances to show what they know.",
        "nextStep": "Ask students who get supports whether they feel included."
      },
      "transforming": {
        "looksLike": "Students with labels lead and shine, and the class sees everyone as a full member.",
        "nextStep": "Give students with labels leadership roles."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "Students who get pulled out for services always sit near the door.",
          "nextStep": "Seat them with classmates."
        },
        "middle": {
          "looksLike": "Multilingual learners always sit together at one table.",
          "nextStep": "Mix the groups and add language supports."
        },
        "high": {
          "looksLike": "Students on behavior plans sit apart from groups.",
          "nextStep": "Bring them into groups with a clear role."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "Students with IEPs are in the class but always work with the assistant.",
          "nextStep": "Have the assistant support a mixed group."
        },
        "middle": {
          "looksLike": "Multilingual learners are in groups but get a simpler task.",
          "nextStep": "Give them the same task with language supports."
        },
        "high": {
          "looksLike": "Students with plans are included but rarely asked to present.",
          "nextStep": "Invite them to present."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Students with supports sit and work with classmates and get their supports right there.",
          "nextStep": "Ask students what helps."
        },
        "middle": {
          "looksLike": "Every student does the same work, with supports built in.",
          "nextStep": "Check that supports are open to anyone."
        },
        "high": {
          "looksLike": "Students with labels show what they know in the same ways as classmates, with supports.",
          "nextStep": "Ask students for feedback."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students with IEPs lead class jobs and share their strengths.",
          "nextStep": "Name students' strengths publicly."
        },
        "middle": {
          "looksLike": "Multilingual learners lead groups and teach classmates words in their languages.",
          "nextStep": "Make it a regular role."
        },
        "high": {
          "looksLike": "Students with labels are seen as leaders and experts.",
          "nextStep": "Have them help plan supports for others."
        }
      }
    },
    "reflect": "Did any label decide where a student sat or what they could do?"
  }
};

export const RUBRIC_EXPLICIT_OVERRIDES: Record<string, RubricExplicitOverride> = {
  "1.1": {
    "text": "Students use their home languages, including Black Language, Spanish, and other languages and dialects, to make sense of the work, and adults respond to the idea before correcting the form.",
    "levels": {
      "emerging": {
        "looksLike": "Students mostly use school English, and Black Language or Spanish usually gets corrected before anyone responds to the idea.",
        "nextStep": "When a Black student answers in Black Language, respond to the idea first and leave the form alone."
      },
      "developing": {
        "looksLike": "I respond to the idea first most of the time, but I still correct Black Language faster than other casual speech.",
        "nextStep": "Notice whose speech you correct first, and make it the same for everyone."
      },
      "sustaining": {
        "looksLike": "Students move between Black Language, Spanish, English, and other languages to figure things out, and ideas get answered first, whoever is talking.",
        "nextStep": "Add students' own words, in the languages and dialects they speak, to the word wall."
      },
      "transforming": {
        "looksLike": "Students study and celebrate the languages in the room, including Black Language, as real systems the class learns from.",
        "nextStep": "Have students teach the class how a key idea is said in their language or dialect."
      }
    }
  },
  "1.2": {
    "text": "The task gives students a chance to draw on what they know from family, community, or their own interests, including the knowledge of Black, Latine, Indigenous, Asian, and immigrant communities, and students choose what they share.",
    "levels": {
      "emerging": {
        "looksLike": "Examples mostly come from the textbook's white, middle-class settings.",
        "nextStep": "Add an option drawn from your students' communities, always as a choice."
      },
      "developing": {
        "looksLike": "Some tasks invite community knowledge, but the options I offer still center some communities more than others.",
        "nextStep": "Ask students what knowledge from their families and communities they'd want to bring."
      },
      "sustaining": {
        "looksLike": "Students regularly choose to bring knowledge from their communities, and it's treated as real knowledge. No one has to share.",
        "nextStep": "Use what students tell you to plan examples for the next unit."
      },
      "transforming": {
        "looksLike": "Students design tasks rooted in their communities' knowledge, and the work goes back to those communities.",
        "nextStep": "Co-plan a task with students, starting from what their community knows."
      }
    }
  },
  "1.3": {
    "text": "Names, texts, images, and examples show students of color as full people, in stories of joy, science, and everyday life, not only in stories of struggle.",
    "levels": {
      "emerging": {
        "looksLike": "Materials mostly show white people as experts, and people of color show up mostly in stories of struggle.",
        "nextStep": "Count whose faces and stories appear this week, and in what kinds of stories."
      },
      "developing": {
        "looksLike": "I add authors and scientists of color, mostly during heritage months.",
        "nextStep": "Keep them in the core curriculum all year."
      },
      "sustaining": {
        "looksLike": "Students of color see themselves as full people across units, in stories of joy, science, and everyday life.",
        "nextStep": "Ask students whose stories they want to see next."
      },
      "transforming": {
        "looksLike": "Students look at whose stories the curriculum tells and help change it.",
        "nextStep": "Have students review a unit and propose changes."
      }
    }
  },
  "1.4": {
    "text": "Knowledge that students of color bring from outside school is treated as real knowledge the class learns from, not only as a bridge to the lesson.",
    "levels": {
      "emerging": {
        "looksLike": "Knowledge from Black and brown students' communities gets appreciated and then set aside.",
        "nextStep": "Ask one follow-up question and connect it to the lesson."
      },
      "developing": {
        "looksLike": "I use students' community knowledge as a hook, but the \"real\" content still comes from the textbook.",
        "nextStep": "Come back to the student's knowledge later in the lesson as content."
      },
      "sustaining": {
        "looksLike": "Knowledge students of color bring from outside school is treated as real knowledge the class tests and learns from.",
        "nextStep": "Name methods after the students who brought them."
      },
      "transforming": {
        "looksLike": "Families and community members of color are recognized as experts and shape what the class studies.",
        "nextStep": "Invite one family or community expert per unit."
      }
    }
  },
  "1.5": {
    "text": "Students study how language works and who decides what counts as \"proper,\" including how that judgment has fallen hardest on Black Language and other racialized ways of speaking.",
    "levels": {
      "emerging": {
        "looksLike": "Black Language and other racialized ways of speaking get treated as errors.",
        "nextStep": "Notice when you call a consistent Black Language pattern wrong."
      },
      "developing": {
        "looksLike": "I mention that Black Language has rules, but we don't study it.",
        "nextStep": "Plan a lesson where students analyze Black Language grammar in a text."
      },
      "sustaining": {
        "looksLike": "Students study how Black Language and other languages work, and talk about how judgments about \"proper\" English have fallen hardest on Black and brown speakers.",
        "nextStep": "Read and discuss writers who write in Black Language."
      },
      "transforming": {
        "looksLike": "Students use their full language range on purpose and push back on anti-Black language judgments in school and community.",
        "nextStep": "Have students write a public piece about a language rule they find unfair."
      }
    }
  },
  "2.1": {
    "text": "Every student, including Black, Latine, and Indigenous students, is working on the grade-level task, and supports help them reach that same task instead of replacing it with an easier one.",
    "levels": {
      "emerging": {
        "looksLike": "The students working on an easier task are mostly Black, Latine, or Indigenous.",
        "nextStep": "Look at who's on the easier task by race, and plan supports that bring them to the main task."
      },
      "developing": {
        "looksLike": "Most students do the main task, but the small group on a simplified version is still mostly students of color.",
        "nextStep": "Move that group's supports into the main task."
      },
      "sustaining": {
        "looksLike": "Every student works on the grade-level task with supports, and groupings don't sort by race.",
        "nextStep": "Check your groupings by race each week."
      },
      "transforming": {
        "looksLike": "Students of color choose their supports and lead in grade-level work, and groups change with the task, never by race or label.",
        "nextStep": "Ask students which supports helped them and why."
      }
    }
  },
  "2.2": {
    "text": "The task asks students to explain, justify, compare, or create, and the most demanding thinking goes to students across racial groups.",
    "levels": {
      "emerging": {
        "looksLike": "The hardest thinking goes mostly to white students or my \"advanced\" group.",
        "nextStep": "Notice who gets the \"why\" questions, by race."
      },
      "developing": {
        "looksLike": "I ask analysis questions, but students of color more often get recall questions.",
        "nextStep": "Plan who gets the hardest questions before the lesson."
      },
      "sustaining": {
        "looksLike": "The most demanding thinking goes to students across racial groups.",
        "nextStep": "Keep track of who gets the hard questions over a week."
      },
      "transforming": {
        "looksLike": "Students of color pose and lead the hardest questions in the class.",
        "nextStep": "Let students write the hardest question for the next task."
      }
    }
  },
  "2.3": {
    "text": "When a student is stuck, the adult asks a question or offers a tool before giving the answer, and shows the same confidence in students of color that they show in white students.",
    "levels": {
      "emerging": {
        "looksLike": "I rescue some students of color quickly and give white students more time to work through it.",
        "nextStep": "Give every student the same question and the same wait time."
      },
      "developing": {
        "looksLike": "I usually ask first, but my confidence shows more with some students than others, and it can follow race.",
        "nextStep": "Notice whose struggle you trust."
      },
      "sustaining": {
        "looksLike": "I show the same confidence in students of color as in white students, with questions and tools first for everyone.",
        "nextStep": "Tell students out loud that you know they can get there."
      },
      "transforming": {
        "looksLike": "Students of color are positioned as capable problem-solvers who help others through struggle.",
        "nextStep": "Celebrate students who helped others get unstuck."
      }
    }
  },
  "2.5": {
    "text": "Feedback is specific and reaches every student, and Black and brown students are held to the same high bar without it being softened.",
    "levels": {
      "emerging": {
        "looksLike": "I accept less from some Black and brown students so they won't get discouraged.",
        "nextStep": "Hold the same bar, with the support to reach it."
      },
      "developing": {
        "looksLike": "My feedback is specific, but the bar softens for some students of color.",
        "nextStep": "Look at your feedback by race for one assignment."
      },
      "sustaining": {
        "looksLike": "Black and brown students are held to the same high bar, with specific feedback and support.",
        "nextStep": "Keep track of whose work you push the hardest."
      },
      "transforming": {
        "looksLike": "Students of color give and use high-bar feedback and set their own goals.",
        "nextStep": "Teach a peer feedback routine."
      }
    }
  },
  "3.1": {
    "text": "Students talk with each other about the content, with talk moving from student to student while the teacher listens in and adjusts, and students of color get real airtime, not only the same few voices.",
    "levels": {
      "emerging": {
        "looksLike": "The same few voices, often white students, carry the discussion.",
        "nextStep": "Use partner talk first so every student has something to say."
      },
      "developing": {
        "looksLike": "More students talk in pairs, but whole-class airtime still goes mostly to the same students.",
        "nextStep": "Keep track of airtime by race for a week."
      },
      "sustaining": {
        "looksLike": "Students of color get real airtime, and talk moves from student to student.",
        "nextStep": "Have students notice whose voices are missing."
      },
      "transforming": {
        "looksLike": "Students of color lead discussions and bring others in.",
        "nextStep": "Have a student facilitate part of a discussion."
      }
    }
  },
  "3.2": {
    "text": "Students ask real questions, and questions from students of color shape the lesson as often as anyone's.",
    "levels": {
      "emerging": {
        "looksLike": "Questions from students of color get answered quickly or set aside.",
        "nextStep": "Use one student's question to start the next lesson."
      },
      "developing": {
        "looksLike": "I invite questions, but the ones that shape the lesson often come from the same students.",
        "nextStep": "Notice whose questions end up shaping lessons."
      },
      "sustaining": {
        "looksLike": "Questions from students of color shape the lesson as often as anyone's.",
        "nextStep": "Credit the student whose question started it."
      },
      "transforming": {
        "looksLike": "Students of color drive inquiry with their own questions.",
        "nextStep": "Let students choose the questions for a unit."
      }
    }
  },
  "3.4": {
    "text": "Students teach each other or lead part of the lesson, and students of color are positioned as intellectual leaders and experts, not only as students who receive support.",
    "levels": {
      "emerging": {
        "looksLike": "The students I treat as experts are mostly white or in my top group.",
        "nextStep": "Plan who shares, on purpose."
      },
      "developing": {
        "looksLike": "Students of color share sometimes, usually as helpers rather than experts.",
        "nextStep": "Make a Black or Latine student's solution the one the class analyzes."
      },
      "sustaining": {
        "looksLike": "Students of color are regularly positioned as intellectual leaders and experts.",
        "nextStep": "Rotate expert roles and check who gets them."
      },
      "transforming": {
        "looksLike": "Students of color lead the class's thinking and teach others.",
        "nextStep": "Co-plan a lesson with student leaders."
      }
    }
  },
  "4.1": {
    "text": "Students work on a question that matters beyond the classroom, including questions about race and fairness in their own school and community when students raise them.",
    "levels": {
      "emerging": {
        "looksLike": "Questions stay safe and textbook-based, and race doesn't come up even when students raise it.",
        "nextStep": "When students raise fairness or race, write it down as a possible question for later."
      },
      "developing": {
        "looksLike": "I connect lessons to real issues, but I steer away from race.",
        "nextStep": "Let one student-raised question about fairness shape a task."
      },
      "sustaining": {
        "looksLike": "Students work on real questions, including questions about race and fairness in their school and community when they raise them.",
        "nextStep": "Ask students which questions matter most to them."
      },
      "transforming": {
        "looksLike": "Students lead investigations into race and fairness in their community, using evidence.",
        "nextStep": "Help students find a real audience for what they learn."
      }
    }
  },
  "4.3": {
    "text": "Students look at whose perspective a source represents, including how race shapes whose stories get told and whose are missing.",
    "levels": {
      "emerging": {
        "looksLike": "Sources mostly come from white perspectives, and we don't ask whose story is told.",
        "nextStep": "Add one firsthand account from a Black, Latine, or Indigenous person."
      },
      "developing": {
        "looksLike": "I mention that a source leaves out people of color, but students don't analyze it.",
        "nextStep": "Have students compare a textbook account with firsthand accounts."
      },
      "sustaining": {
        "looksLike": "Students examine how race shapes whose stories get told and whose are missing.",
        "nextStep": "Have students find and bring in a missing perspective."
      },
      "transforming": {
        "looksLike": "Students question how race shapes what counts as knowledge in a field and bring missing voices in.",
        "nextStep": "Have students propose changes to a unit's sources."
      }
    }
  },
  "5.1": {
    "text": "Students show signs of enjoying the learning itself, and the joy of Black and brown students is welcomed, not policed as too loud.",
    "levels": {
      "emerging": {
        "looksLike": "Joy from Black and brown students often gets called too loud and shut down.",
        "nextStep": "Notice whose energy you treat as disruption."
      },
      "developing": {
        "looksLike": "I welcome joy, but I'm quicker to quiet some students of color.",
        "nextStep": "Notice whose joy you quiet, and check it against everyone else's."
      },
      "sustaining": {
        "looksLike": "Joy from Black and brown students is welcomed as engagement.",
        "nextStep": "Ask students what joyful learning feels like to them."
      },
      "transforming": {
        "looksLike": "Students of color help shape what joy looks like in the class.",
        "nextStep": "Let students plan a celebration of learning."
      }
    }
  },
  "5.2": {
    "text": "Adults show they know students as people, and that warmth reaches every student, including the students of color adults may know least.",
    "levels": {
      "emerging": {
        "looksLike": "Warmth goes mostly to students I connect with easily, and the students of color I know least mostly get directions.",
        "nextStep": "Learn one thing about three students of color you know least."
      },
      "developing": {
        "looksLike": "I try to connect with everyone, but who gets warmth still follows race.",
        "nextStep": "Keep track of who you greet and check in with, by race."
      },
      "sustaining": {
        "looksLike": "Warmth reaches every student, including students of color I may know least.",
        "nextStep": "Use what you know about students in lessons and conversations."
      },
      "transforming": {
        "looksLike": "Students build warmth with each other across racial groups.",
        "nextStep": "Build routines where students learn about each other."
      }
    }
  },
  "5.4": {
    "text": "Care shows up as attention to who students are, including how racism shows up in their lives, not only to whether the work gets done.",
    "levels": {
      "emerging": {
        "looksLike": "My care mostly shows up as reminders, and I don't think much about how racism shows up in students' lives.",
        "nextStep": "Notice what students carry in from outside school, including racism."
      },
      "developing": {
        "looksLike": "I care about students, but I avoid talking about how racism affects them.",
        "nextStep": "Check in when a student goes through something hard."
      },
      "sustaining": {
        "looksLike": "My care includes attention to how racism shows up in students' lives.",
        "nextStep": "Ask students what helps them feel cared for."
      },
      "transforming": {
        "looksLike": "Students and I build a class that names racism and responds to it with care.",
        "nextStep": "Ask students how the class can support each other."
      }
    }
  },
  "6.1": {
    "text": "When a student is redirected, it's calm, private, and brief, the student is back in the learning within a few minutes, and who gets redirected doesn't follow race.",
    "levels": {
      "emerging": {
        "looksLike": "Black students, especially Black boys, get corrected publicly and take longer to get back into the learning.",
        "nextStep": "Notice who you redirect publicly, by race."
      },
      "developing": {
        "looksLike": "I redirect privately, but redirections still fall more on students of color.",
        "nextStep": "Keep track of who you redirect, by race, for a week."
      },
      "sustaining": {
        "looksLike": "Redirects are calm and private for everyone, and who gets redirected doesn't follow race.",
        "nextStep": "Use the walkthrough's pattern tally, or your own, to check."
      },
      "transforming": {
        "looksLike": "Students and I look at our patterns together and keep everyone in the learning.",
        "nextStep": "Share your patterns with a trusted colleague."
      }
    }
  },
  "6.2": {
    "text": "Every student is physically and socially inside the learning, and the students seated apart, in the hall, or left out of a group aren't mostly students of color.",
    "levels": {
      "emerging": {
        "looksLike": "The students seated apart or sent to the hall are mostly students of color.",
        "nextStep": "Notice who's outside the learning, by race."
      },
      "developing": {
        "looksLike": "Most students are inside the learning, but the ones left out are still mostly students of color.",
        "nextStep": "Plan how to bring those students into the group work."
      },
      "sustaining": {
        "looksLike": "No group of students, by race, is regularly outside the learning.",
        "nextStep": "Check who's outside the learning each week."
      },
      "transforming": {
        "looksLike": "Students make sure everyone is included across racial groups.",
        "nextStep": "Teach students to invite classmates in."
      }
    }
  },
  "6.3": {
    "text": "The same behavior gets the same response, whatever the student's race.",
    "levels": {
      "emerging": {
        "looksLike": "The same behavior gets a harsher response from Black students than from white students.",
        "nextStep": "Write down your responses for a day and look at them by race."
      },
      "developing": {
        "looksLike": "I try to be consistent, but a Black girl's direct question can get read as attitude.",
        "nextStep": "Ask yourself whether you'd respond the same way to a white student."
      },
      "sustaining": {
        "looksLike": "The same behavior gets the same response whatever the student's race, and I check myself for patterns.",
        "nextStep": "Ask a colleague to observe and note your responses."
      },
      "transforming": {
        "looksLike": "Students and I look at fairness together, including race, and change what isn't fair.",
        "nextStep": "Ask students whether responses feel fair."
      }
    }
  },
  "6.5": {
    "text": "Supports and labels don't decide where students sit or what they get to do, labels don't stack up by race in who is referred for special education, put on a behavior plan, or placed in the advanced group, and every student gets the same chances to show what they know.",
    "levels": {
      "emerging": {
        "looksLike": "Labels stack up by race, and the students in support groups or on behavior plans are mostly students of color.",
        "nextStep": "Look at your groupings and plans by race."
      },
      "developing": {
        "looksLike": "I notice that labels follow race, but I'm not sure what to do about it.",
        "nextStep": "Bring it to your team or PLC."
      },
      "sustaining": {
        "looksLike": "Labels don't decide where students sit, and they don't stack up by race in referrals, plans, or advanced groups.",
        "nextStep": "Check your referral and grouping patterns by race each quarter."
      },
      "transforming": {
        "looksLike": "Students of color with labels lead and are seen as full members and experts.",
        "nextStep": "Give them leadership roles."
      }
    }
  }
};

export const RUBRIC_EXPLICIT_NEW: Record<string, RubricLookFor> = {
  "4.6": {
    "code": "4.6",
    "title": "Naming race and racism in the content",
    "text": "Race and racism can be named in the content when they're relevant, and adults handle it accurately and with care.",
    "levels": {
      "emerging": {
        "looksLike": "When race comes up, I change the subject or say we don't need to talk about that.",
        "nextStep": "Next time race comes up, acknowledge it, say you'll come back to it, and then do."
      },
      "developing": {
        "looksLike": "I name race when the curriculum does, but I keep it brief and avoid it when students raise it.",
        "nextStep": "Prepare for one place in an upcoming unit where race is relevant."
      },
      "sustaining": {
        "looksLike": "Race and racism are named accurately when relevant, with evidence, and I take up students' questions about race with care.",
        "nextStep": "Use accurate terms (\"enslaved people\") and name the people who resisted."
      },
      "transforming": {
        "looksLike": "Students study race and racism with evidence across subjects and lead conversations about it with care.",
        "nextStep": "Have students help plan how the class talks about race."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "A student asks why a character was treated badly because of skin color, and I move on.",
          "nextStep": "Say \"That's an important question\" and talk about it."
        },
        "middle": {
          "looksLike": "We read about the Civil Rights Movement as if racism ended there.",
          "nextStep": "Connect it to today, with evidence."
        },
        "high": {
          "looksLike": "A student raises race in discussion, and I say \"Let's stay on topic.\"",
          "nextStep": "Acknowledge it and connect it back to the text."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "I read books about Black history in February.",
          "nextStep": "Read them all year, including stories of joy, not only struggle."
        },
        "middle": {
          "looksLike": "I teach slavery but say \"slaves\" and skip resistance.",
          "nextStep": "Say \"enslaved people\" and teach the resistance."
        },
        "high": {
          "looksLike": "I name racism in history but not in present-day data.",
          "nextStep": "Bring in current data and let students analyze it."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "We talk about fairness and skin color using picture books, and students share honestly.",
          "nextStep": "Set norms for these talks with students."
        },
        "middle": {
          "looksLike": "Students study racism with primary sources and talk about it with care.",
          "nextStep": "Have students compare sources."
        },
        "high": {
          "looksLike": "Students analyze race in history and in present-day data with evidence, and I take up their questions.",
          "nextStep": "Have students write about what they learned."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students notice unfairness in books and suggest changes.",
          "nextStep": "Have students write to an author or publisher."
        },
        "middle": {
          "looksLike": "Students research how race shaped their own community's history.",
          "nextStep": "Share what they find with families."
        },
        "high": {
          "looksLike": "Students lead seminars on race and racism using evidence.",
          "nextStep": "Invite community voices into the conversation."
        }
      }
    },
    "reflect": "When race came up, did I lean in or move on?"
  },
  "5.6": {
    "code": "5.6",
    "title": "Many cultural ways of participating",
    "text": "Classroom norms make room for many cultural ways of participating, instead of treating one way (quiet, still, individual, fast) as the only right way to be a student.",
    "levels": {
      "emerging": {
        "looksLike": "Quiet, still, and working alone is the only way to be a \"good student\" in my room.",
        "nextStep": "Notice which students get corrected for how they participate."
      },
      "developing": {
        "looksLike": "I allow talk and movement sometimes, but overlapping talk and call-and-response still get shushed.",
        "nextStep": "Let one discussion run with overlapping talk."
      },
      "sustaining": {
        "looksLike": "Many ways of participating are welcome, like call-and-response, overlapping talk, movement, and working together.",
        "nextStep": "Ask students how they learn best."
      },
      "transforming": {
        "looksLike": "Students help set participation norms that honor many cultural ways of learning.",
        "nextStep": "Create participation norms together with students."
      }
    },
    "gradeBands": {
      "emerging": {
        "elementary": {
          "looksLike": "Students who call out answers excitedly get a warning.",
          "nextStep": "Try a call-and-response routine."
        },
        "middle": {
          "looksLike": "Students who talk over each other in excitement get shushed.",
          "nextStep": "Let the excited talk happen, then pull it together."
        },
        "high": {
          "looksLike": "Participation grades reward quiet hand-raising.",
          "nextStep": "Count many kinds of participation."
        }
      },
      "developing": {
        "elementary": {
          "looksLike": "We sing sometimes, but students mostly sit still.",
          "nextStep": "Add movement to learning."
        },
        "middle": {
          "looksLike": "Group work is allowed, but only quiet individual work gets graded.",
          "nextStep": "Grade group work, too."
        },
        "high": {
          "looksLike": "Discussions allow talk, but only one person at a time.",
          "nextStep": "Try a discussion format with more back-and-forth."
        }
      },
      "sustaining": {
        "elementary": {
          "looksLike": "Call-and-response, movement, and group work are regular parts of learning.",
          "nextStep": "Ask students which ways help them learn."
        },
        "middle": {
          "looksLike": "Students can talk, move, and work together, and it counts as participation.",
          "nextStep": "Check that the norms feel fair to students."
        },
        "high": {
          "looksLike": "Many ways of participating are welcome and count.",
          "nextStep": "Ask students for feedback on the norms."
        }
      },
      "transforming": {
        "elementary": {
          "looksLike": "Students teach the class participation routines from their families and communities.",
          "nextStep": "Invite families to share."
        },
        "middle": {
          "looksLike": "Students create participation norms with me.",
          "nextStep": "Revisit them each quarter."
        },
        "high": {
          "looksLike": "Students design discussion formats that honor different ways of talking.",
          "nextStep": "Share them with other classes."
        }
      }
    },
    "reflect": "Whose way of being a student was treated as the norm?"
  }
};

export const RUBRIC_EXPLICIT_REFLECTION = "What role did race play today in who got access, voice, and the benefit of the doubt, and what part of that is mine to notice or change?";
