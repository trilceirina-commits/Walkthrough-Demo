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
import { FRAMEWORK_AREAS, SIX_AREAS, lookForsForCategory, type FrameworkCategory } from "@workspace/walkthrough-lenses";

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

const frameworkAreas = FRAMEWORK_AREAS.map((area) => ({
  title: area.label,
  description: area.description,
  examples: lookForsForCategory(area.key as FrameworkCategory).map((lf) => `${lf.code} ${lf.text}`),
}));

const sixAreaGuides = SIX_AREAS.map((area) => ({
  title: `Area ${area.number}: ${area.title}`,
  description: area.description,
  evidence: [...area.quickWalk, ...area.fullObservation].map((lf) => `${lf.code} ${lf.text}`),
  watchFors: area.watchFors.map((wf) => wf.text),
  reflection: area.reflection,
}));

const observationTypes = [
  {
    title: "Classroom Walkthrough",
    icon: Eye,
    description:
      "Look for who has access to the grade-level thinking, whose voices and questions shape the learning, and the adult moves that open or narrow participation.",
    evidence:
      "Short evidence notes should name what students and adults said or did, who had access to the thinking, and what learning conditions were visible.",
  },
  {
    title: "PLC / Team Meeting",
    icon: Users,
    description:
      "Look for how adults examine student learning, use evidence, look at their own practice before explaining results by pointing to students, and connect planning decisions to shared commitments.",
    evidence:
      "Evidence notes should capture the questions adults asked, what data or student work they used, how they explained patterns, and what instructional decisions followed.",
  },
  {
    title: "MTSS / Problem-Solving Meeting",
    icon: ShieldCheck,
    description:
      "Look for whether support decisions protect access to strong core instruction, examine patterns across groups of students, and avoid locating the problem inside students or families.",
    evidence:
      "Evidence notes should capture how needs were framed, what patterns were examined, what supports were chosen, and whether language, disability, and belonging were considered.",
  },
  {
    title: "Schoolwide Environment Walk",
    icon: School,
    description:
      "Look for how shared spaces tell students they belong, whose languages and communities are visible, and how students experience hallways, cafeterias, and common areas.",
    evidence:
      "Evidence notes should describe what is visible, whose identities and languages show up, how students experience shared spaces, and what patterns appear across locations.",
  },
  {
    title: "Artifact Review",
    icon: FileText,
    description:
      "Look at how plans, assessments, student work, protocols, or resources give every student the grade-level task, real choices, and work connected to their lives.",
    evidence:
      "Evidence notes should describe what the artifact asks students or adults to do, what assumptions it carries, and whether it opens or narrows access to challenging learning.",
  },
];

const guidePrinciples = [
  {
    title: "Evidence before interpretation",
    text:
      "Observers capture what was seen, heard, read, or documented before naming conclusions. This keeps feedback grounded and checks the observer's own assumptions.",
  },
  {
    title: "Adult practice and learning conditions",
    text:
      "The guide is not designed to rate students, families, or individual teachers. It asks what adult-designed conditions are making learning, belonging, and access more or less possible.",
  },
  {
    title: "Developmental, not evaluative",
    text:
      "The purpose is shared learning, coaching, reflection, and improvement. These guides are not a scoring tool or a formal evaluation instrument.",
  },
  {
    title: "Patterns across students",
    text:
      "Observers look at who had access, who was heard, and who was noticed across the room, including multilingual learners and students with disabilities, before drawing conclusions about any one student.",
  },
];

const reflectionQuestions = [
  "Who had access to the most challenging thinking, talk, feedback, and support?",
  "Whose languages, experiences, and knowledge were treated as assets?",
  "Where did adult moves open up student agency, and where might they have narrowed it?",
  "What patterns across students should we look at more closely before deciding anything?",
  "What is one adult practice or learning condition we could adjust next?",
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
    reflection: string;
  };
}) {
  return (
    <section style={{ backgroundColor: "#fff", border: `1px solid ${BORDER}`, borderRadius: "14px", padding: "24px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "18px", flexWrap: "wrap", marginBottom: "18px" }}>
        <div>
          <p style={{ margin: "0 0 6px", color: GREEN, fontSize: "0.76rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Focus Area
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
          {domain.reflection}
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
            These guides make the walkthrough process transparent. They name the evidence observers look for in each of the six focus areas, in the familiar categories of Planning, Instruction, Assessment, and Environment, and across observation settings. They're built for coaching, reflection, and shared language, not for rating teachers.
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
                Use these guides before, during, or after walkthroughs so everyone knows what observers are paying attention to. The goal is a process open enough that staff can reflect on their own practice, ask better questions, and connect what observers saw to shared commitments.
              </p>
            </div>
          </div>
        </section>

        <section style={{ marginBottom: "28px" }}>
          <GuidanceCardRow
            cards={guidePrinciples.map((principle, index) => ({
              cue: ["Evidence", "Conditions", "Stance", "Patterns"][index] ?? "Guide",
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
            Familiar categories, with the look-fors tagged to each
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
            {frameworkAreas.map((area) => (
              <FrameworkCard key={area.title} area={area} />
            ))}
          </div>
        </section>

        <section style={{ display: "grid", gap: "20px", marginBottom: "32px" }}>
          {sixAreaGuides.map((domain) => (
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
