import { Link } from "wouter";
import {
  BookOpen,
  Eye,
  MessageSquare,
  ShieldCheck,
  ClipboardList,
  Users,
  FileText,
  School,
  Search,
} from "lucide-react";
import { GuidanceCardRow } from "@/components/visual-supports";

const BLUE_NAV = "#1a3869";
const BLUE_HERO = "#1d5296";
const BORDER = "#e2e8f0";
const TEXT_DARK = "#1e293b";
const TEXT_MID = "#475569";
const TEXT_LIGHT = "#64748b";
const GREEN = "#2e7d32";
const GREEN_BG = "#f0f7f0";
const AMBER = "#b45309";
const AMBER_BG = "#fffbeb";
const PURPLE = "#5c35a0";
const PURPLE_BG = "#f5f1fc";

const frameworkAreas = [
  {
    title: "Planning",
    description:
      "Evidence connected to how learning is designed before students enter the room: goals, tasks, materials, scaffolds, assessment plans, and opportunities for identity, language, and critical thinking to matter.",
    examples: [
      "Learning tasks are aligned to grade-level standards and invite students to explain, justify, create, or critique.",
      "Materials include meaningful representation and avoid treating culture as an add-on.",
      "Scaffolds support access to rigor rather than replacing rigor.",
      "Plans anticipate language demands, student discourse, and multiple ways for students to show understanding.",
    ],
  },
  {
    title: "Instruction",
    description:
      "Evidence connected to what adults and students do during learning: questioning, modeling, discussion, feedback, productive struggle, and who is positioned to do the intellectual work.",
    examples: [
      "Students are asked to reason, analyze, defend, revise, or apply ideas rather than only recall information.",
      "Teacher moves press student thinking while maintaining dignity and belonging.",
      "Students have opportunities to use academic language, home language, and peer talk as learning resources.",
      "Feedback helps students understand what to improve and how to move forward.",
    ],
  },
  {
    title: "Environment",
    description:
      "Evidence connected to the conditions that make learning possible: belonging, trust, cultural affirmation, routines, relationships, and how students experience shared space.",
    examples: [
      "Students are welcomed by name, known as people, and treated as capable contributors.",
      "Classroom materials and displays affirm varied identities, languages, histories, and forms of brilliance.",
      "Redirection protects dignity and returns students to community rather than isolating or shaming them.",
      "Routines support student independence, collaboration, and psychological safety.",
    ],
  },
  {
    title: "Assessment",
    description:
      "Evidence connected to how adults and students understand learning: checks for understanding, student work, success criteria, feedback loops, and how evidence informs next steps.",
    examples: [
      "Success criteria are visible, understandable, and used by students during learning.",
      "Assessment evidence is used to adjust instruction, not simply sort students.",
      "Students can explain what they are learning, how they are doing, and what quality looks like.",
      "Patterns in evidence are examined across student groups to address unequal access and opportunity.",
    ],
  },
];

const equityDomains = [
  {
    title: "Domain 1: Classroom Culture and Belonging",
    description:
      "This domain attends to the relational and cultural conditions that make rigorous learning possible. Observers look for trust, identity affirmation, linguistic respect, humanizing routines, and whether students experience the space as one where they are known and valued.",
    evidence: [
      "Students are greeted, named, and responded to as full people.",
      "Classroom routines create safety, predictability, and shared responsibility.",
      "Student identities, cultures, languages, and communities are visible and treated as assets.",
      "Adults repair harm and redirect students in ways that preserve dignity.",
    ],
    watchFors: [
      "Belonging appears conditional on compliance with dominant cultural norms.",
      "Some students are corrected, ignored, or watched more closely than others.",
      "Classroom culture is warm but not connected to rigorous learning.",
    ],
  },
  {
    title: "Domain 2: Rigorous and Responsive Instruction",
    description:
      "This domain focuses on the intellectual core of the lesson or learning process. Observers look for cognitive demand, productive struggle, clarity, meaningful tasks, and whether rigorous thinking is available to every student.",
    evidence: [
      "Students analyze, justify, explain, create, evaluate, or revise.",
      "Questions require thinking beyond recall or task completion.",
      "The teacher uses student thinking as a resource for the whole group.",
      "Scaffolds help students access complexity instead of lowering expectations.",
    ],
    watchFors: [
      "The adult does most of the thinking while students copy, wait, or comply.",
      "Rigor is offered to some students while others receive mostly remediation or management.",
      "The task looks busy but does not require meaningful intellectual work.",
    ],
  },
  {
    title: "Domain 3: Student Cognitive Ownership and Voice",
    description:
      "This domain asks whose voices, ideas, languages, and questions shape the learning. Observers look for student agency, discourse, collaboration, inquiry, and opportunities for students to be knowledge producers.",
    evidence: [
      "Students ask questions, build on one another's ideas, and explain their reasoning.",
      "Discussion structures support broad participation rather than relying on a few students.",
      "Students use multiple forms of language and expression to make meaning.",
      "Students have meaningful roles in making sense of content, problems, or evidence.",
    ],
    watchFors: [
      "Only a small group of students carries the discussion.",
      "Student talk is limited to short answers rather than reasoning or dialogue.",
      "Language difference is treated as a deficit instead of a resource.",
    ],
  },
  {
    title: "Domain 4: Differentiation, Access, and Responsive Supports",
    description:
      "This domain focuses on who gets access to grade-level rigor and how support is designed. Observers look for scaffolds, flexible grouping, multilingual supports, disability access, and whether intervention systems widen opportunity rather than reproduce sorting.",
    evidence: [
      "Supports are connected to the learning goal and preserve access to rigorous content.",
      "Students have multiple pathways to enter the task and demonstrate understanding.",
      "Grouping is flexible, purposeful, and not predictably stratified by race, language, disability, or perceived ability.",
      "Adults use evidence to adjust support without lowering expectations.",
    ],
    watchFors: [
      "Support becomes a substitute for rigor.",
      "The same students are consistently separated, remediated, or given less complex work.",
      "Adult explanations locate the problem in students or families rather than in access, instruction, or systems.",
    ],
  },
  {
    title: "Domain 5: Equity-Explicit Look-Fors",
    description:
      "This domain names access and opportunity directly. Observers look for representation, criticality, linguistic justice, identity affirmation, restorative responses, and whether adults examine patterns across student groups rather than treating unequal access or opportunity as invisible or accidental.",
    evidence: [
      "Curriculum and discussion invite students to examine identity, power, fairness, and lived experience.",
      "Students' languages and cultural knowledge are used as intellectual resources.",
      "Adults notice and respond to patterns in participation, feedback, discipline, and access.",
      "Restorative and relational responses are used instead of exclusion, shame, or removal as the default.",
    ],
    watchFors: [
      "Access and opportunity are implied but never named.",
      "Representation is present but shallow, stereotypical, or disconnected from the core learning.",
      "Patterns across race, language, disability, gender, or program status are avoided or explained away.",
    ],
  },
];

const observationTypes = [
  {
    title: "Classroom Walkthrough",
    icon: Eye,
    description:
      "Look for patterns in learning conditions, student voice, access to rigor, identity affirmation, and adult moves that shape participation.",
    evidence:
      "Short evidence notes should name what students and adults said or did, who had access to the thinking, and what learning conditions were visible.",
  },
  {
    title: "PLC / Team Meeting",
    icon: Users,
    description:
      "Look for how adults examine student learning, use evidence, interrupt deficit explanations, and connect planning decisions to shared commitments.",
    evidence:
      "Evidence notes should capture the questions adults asked, what data or student work they used, how they explained patterns, and what instructional decisions followed.",
  },
  {
    title: "MTSS / Problem-Solving Meeting",
    icon: ShieldCheck,
    description:
      "Look for whether support decisions protect access to Tier 1 rigor, examine patterns across identity groups, and avoid locating the problem inside students or families.",
    evidence:
      "Evidence notes should capture how needs were framed, what patterns were examined, what interventions were chosen, and whether race, language, disability, and belonging were considered.",
  },
  {
    title: "Schoolwide Environment Walk",
    icon: School,
    description:
      "Look for how the physical and relational environment communicates belonging, safety, cultural affirmation, linguistic inclusion, and access to learning.",
    evidence:
      "Evidence notes should describe what is visible, whose identities and languages are centered, how students experience shared spaces, and what patterns appear across locations.",
  },
  {
    title: "Artifact Review",
    icon: FileText,
    description:
      "Look for how plans, assessments, student work, protocols, intervention records, or resources reflect rigor, representation, access, and access-and-opportunity-conscious decision-making.",
    evidence:
      "Evidence notes should describe what the artifact asks students or adults to do, what assumptions it carries, and whether it expands or narrows access to rigorous learning.",
  },
];

const guidePrinciples = [
  {
    title: "Evidence before interpretation",
    text:
      "Observers should capture what was seen, heard, read, or documented before naming conclusions. This protects the process from bias and keeps feedback grounded.",
  },
  {
    title: "Adult practice and system conditions",
    text:
      "The guide is not designed to rate students, families, or individual teachers. It asks what adult-designed conditions are making learning, belonging, and access more or less possible.",
  },
  {
    title: "Developmental, not evaluative",
    text:
      "The purpose is shared learning, coaching, reflection, and improvement. These guides should not be used as a scoring tool or formal evaluation instrument.",
  },
  {
    title: "Access and opportunity must be named",
    text:
      "Patterns connected to race, language, disability, gender, class, and other identities should be examined directly and carefully rather than treated as neutral variation.",
  },
];

const reflectionQuestions = [
  "Who had access to the most rigorous thinking, talk, feedback, and support?",
  "Whose identities, languages, experiences, and intellectual traditions were affirmed?",
  "Where did adult moves expand student agency, and where might they have narrowed it?",
  "What patterns should we examine across race, language, disability, gender, and program status?",
  "What is one adult practice or system condition we could adjust next?",
];

function ObservationTypeCard({
  item,
}: {
  item: {
    title: string;
    description: string;
    evidence: string;
    icon: typeof Eye;
  };
}) {
  const Icon = item.icon;

  return (
    <div style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "12px", padding: "20px", display: "flex", gap: "14px", alignItems: "flex-start" }}>
      <div style={{ width: "42px", height: "42px", borderRadius: "10px", backgroundColor: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={19} style={{ color: BLUE_HERO }} />
      </div>
      <div>
        <h3 style={{ margin: "0 0 6px", color: BLUE_NAV, fontSize: "0.98rem", fontWeight: 800 }}>
          {item.title}
        </h3>
        <p style={{ margin: "0 0 10px", color: TEXT_MID, fontSize: "0.86rem", lineHeight: 1.62 }}>
          {item.description}
        </p>
        <p style={{ margin: 0, color: TEXT_LIGHT, fontSize: "0.8rem", lineHeight: 1.55 }}>
          Evidence notes: {item.evidence}
        </p>
      </div>
    </div>
  );
}

function FrameworkCard({
  area,
}: {
  area: {
    title: string;
    description: string;
    examples: string[];
  };
}) {
  return (
    <div style={{ backgroundColor: "#f8fafc", border: `1px solid ${BORDER}`, borderRadius: "12px", padding: "18px" }}>
      <h3 style={{ margin: "0 0 8px", color: BLUE_NAV, fontSize: "0.98rem", fontWeight: 800 }}>
        {area.title}
      </h3>
      <p style={{ margin: "0 0 12px", color: TEXT_MID, fontSize: "0.83rem", lineHeight: 1.6 }}>
        {area.description}
      </p>
      <ul style={{ margin: 0, paddingLeft: "18px", color: TEXT_MID, fontSize: "0.8rem", lineHeight: 1.55 }}>
        {area.examples.map((example) => (
          <li key={example}>{example}</li>
        ))}
      </ul>
    </div>
  );
}

function DomainGuideCard({
  domain,
}: {
  domain: {
    title: string;
    description: string;
    evidence: string[];
    watchFors: string[];
  };
}) {
  return (
    <section style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "14px", padding: "24px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "18px", flexWrap: "wrap", marginBottom: "18px" }}>
        <div>
          <p style={{ margin: "0 0 6px", color: GREEN, fontSize: "0.76rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Access and Opportunity Focus Domain
          </p>
          <h2 style={{ margin: 0, color: BLUE_NAV, fontSize: "1.15rem", fontWeight: 800, lineHeight: 1.3 }}>
            {domain.title}
          </h2>
        </div>
        <div style={{ backgroundColor: GREEN_BG, color: GREEN, border: "1px solid #a5d6a7", borderRadius: "999px", padding: "7px 12px", fontSize: "0.76rem", fontWeight: 800, whiteSpace: "nowrap" }}>
          Non-evaluative guide
        </div>
      </div>

      <p style={{ margin: "0 0 18px", color: TEXT_MID, fontSize: "0.88rem", lineHeight: 1.7 }}>
        {domain.description}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "18px" }}>
        <div style={{ backgroundColor: "#f8fafc", border: `1px solid ${BORDER}`, borderRadius: "12px", padding: "18px" }}>
          <h3 style={{ margin: "0 0 12px", color: TEXT_DARK, fontSize: "0.92rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
            <Search size={16} />
            Observable evidence might include
          </h3>
          <ul style={{ margin: 0, paddingLeft: "18px", color: TEXT_MID, fontSize: "0.83rem", lineHeight: 1.65 }}>
            {domain.evidence.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div style={{ backgroundColor: AMBER_BG, border: "1px solid #fde68a", borderRadius: "12px", padding: "18px" }}>
          <h3 style={{ margin: "0 0 12px", color: AMBER, fontSize: "0.92rem", fontWeight: 800 }}>
            Watch-fors / inquiry flags
          </h3>
          <ul style={{ margin: 0, paddingLeft: "18px", color: TEXT_MID, fontSize: "0.83rem", lineHeight: 1.65 }}>
            {domain.watchFors.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div style={{ marginTop: "18px", backgroundColor: PURPLE_BG, border: "1px solid #ddd6fe", borderRadius: "12px", padding: "18px" }}>
        <h3 style={{ margin: "0 0 10px", color: PURPLE, fontSize: "0.92rem", fontWeight: 800 }}>
          Reflection stance
        </h3>
        <p style={{ margin: 0, color: TEXT_MID, fontSize: "0.84rem", lineHeight: 1.65 }}>
          Use this domain to ask what learning conditions adults and systems are creating, whose brilliance is being recognized, and what next move would make instruction more humanizing, rigorous, and responsive.
        </p>
      </div>
    </section>
  );
}

export default function WalkthroughEvidenceGuides() {
  return (
    <div style={{ background: "#f5f7fa", minHeight: "100%", fontFamily: "'Open Sans', Arial, sans-serif", overflowX: "hidden" }}>
      <div style={{ backgroundColor: "#fff", borderBottom: `3px solid ${BLUE_HERO}`, padding: "24px clamp(16px, 5vw, 48px)" }}>
        <div style={{ maxWidth: "1040px", margin: "0 auto" }}>
          <p style={{ fontSize: "0.78rem", color: "#6b7c99", fontWeight: 600, marginBottom: "6px" }}>
            ←{" "}
            <Link href="/walkthrough-tool" style={{ color: "#6b7c99", textDecoration: "none" }}>
              Walkthrough Tool
            </Link>
          </p>
          <h1 style={{ fontFamily: "'DM Serif Display', serif", color: BLUE_NAV, fontSize: "clamp(1.5rem, 3vw, 2.15rem)", fontWeight: 400, margin: 0, lineHeight: 1.2 }}>
            Walkthrough Evidence Guides
          </h1>
          <p style={{ color: TEXT_MID, margin: "12px 0 0", maxWidth: "760px", lineHeight: 1.7, fontSize: "0.94rem" }}>
            These guides make the walkthrough process transparent. They name the kinds of evidence observers may look for across instructional framework areas, access and opportunity focus domains, and observation settings. They are designed for coaching, reflection, shared language, and system learning — not teacher rating.
          </p>
        </div>
      </div>

      <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "32px clamp(16px, 4vw, 32px) 56px" }}>
        <section style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "16px", padding: "24px", marginBottom: "24px" }}>
          <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
            <div style={{ width: "46px", height: "46px", borderRadius: "12px", backgroundColor: GREEN_BG, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <BookOpen size={21} style={{ color: GREEN }} />
            </div>
            <div>
              <h2 style={{ margin: "0 0 8px", color: BLUE_NAV, fontSize: "1.05rem", fontWeight: 800 }}>
                How to use these guides
              </h2>
              <p style={{ margin: 0, color: TEXT_MID, fontSize: "0.9rem", lineHeight: 1.7 }}>
                Use these guides before, during, or after walkthroughs to clarify what observers are attending to. The goal is to make the process transparent enough that staff can reflect on practice, ask better questions, and connect observation evidence to shared access and opportunity commitments.
              </p>
            </div>
          </div>
        </section>

        <section style={{ marginBottom: "28px" }}>
          <GuidanceCardRow
            cards={guidePrinciples.map((principle, index) => ({
              cue: ["Evidence", "Conditions", "Stance", "Access and Opportunity"][index] ?? "Guide",
              title: principle.title,
              body: principle.text,
            }))}
          />
        </section>

        <section style={{ marginBottom: "32px" }}>
          <div style={{ marginBottom: "16px" }}>
            <p style={{ margin: "0 0 6px", color: GREEN, fontSize: "0.76rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Observation settings
            </p>
            <h2 style={{ margin: 0, color: BLUE_NAV, fontSize: "1.25rem", fontWeight: 800 }}>
              What evidence looks like depends on where we are observing
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "16px" }}>
            {observationTypes.map((item) => (
              <ObservationTypeCard key={item.title} item={item} />
            ))}
          </div>
        </section>

        <section style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "16px", padding: "24px", marginBottom: "32px" }}>
          <p style={{ margin: "0 0 6px", color: GREEN, fontSize: "0.76rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Instructional Framework
          </p>
          <h2 style={{ margin: "0 0 14px", color: BLUE_NAV, fontSize: "1.2rem", fontWeight: 800 }}>
            Framework areas connected to walkthrough evidence
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
            {frameworkAreas.map((area) => (
              <FrameworkCard key={area.title} area={area} />
            ))}
          </div>
        </section>

        <section style={{ display: "grid", gap: "20px", marginBottom: "32px" }}>
          {equityDomains.map((domain) => (
            <DomainGuideCard key={domain.title} domain={domain} />
          ))}
        </section>

        <section style={{ backgroundColor: BLUE_NAV, color: "#fff", borderRadius: "16px", padding: "26px" }}>
          <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
            <MessageSquare size={24} style={{ color: "#dbeafe", flexShrink: 0 }} />
            <div>
              <h2 style={{ margin: "0 0 12px", fontSize: "1.08rem", fontWeight: 800 }}>
                Developmental reflection questions
              </h2>
              <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "0.88rem", lineHeight: 1.7, color: "#e2e8f0" }}>
                {reflectionQuestions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
