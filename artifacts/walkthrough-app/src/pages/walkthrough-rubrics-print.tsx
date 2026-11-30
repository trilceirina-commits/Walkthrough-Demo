import { useEffect } from "react";
import { Link } from "wouter";
import { ArrowLeft, ShieldCheck, Printer, MessageSquare } from "lucide-react";

const BLUE_NAV = "#1a3869";
const BLUE_HERO = "#1d5296";
const BORDER = "#e2e8f0";
const TEXT_DARK = "#1e293b";
const TEXT_MID = "#475569";
const GREEN = "#2e7d32";
const GREEN_BG = "#f0f7f0";
const GREEN_BORDER = "#a5d6a7";
const AMBER = "#b45309";
const AMBER_BG = "#fffbeb";
const AMBER_BORDER = "#f0d080";
const PURPLE = "#5c35a0";
const PURPLE_BG = "#f5f1fc";
const PURPLE_BORDER = "#c4b3e8";

const levels = [
  {
    title: "Emerging",
    text:
      "Practice is inconsistent, implicit, or dependent on individual habit. Evidence may show good intentions, but the learning condition is not yet reliably designed for all students.",
  },
  {
    title: "Developing",
    text:
      "Practice is becoming more intentional. Adults are beginning to name the move that expands access and opportunity, design for access, and notice patterns, but the practice may not yet be consistent, shared, or deeply connected to student experience.",
  },
  {
    title: "Sustaining",
    text:
      "Practice is intentional, observable, and connected to shared commitments. Students experience more consistent access to belonging, rigor, voice, support, and identity affirmation.",
  },
  {
    title: "Transforming",
    text:
      "Practice is embedded in classroom, team, or school systems. Students and adults share ownership of the learning condition, and evidence is used to interrupt unequal access and opportunity over time.",
  },
];

const domains = [
  {
    id: "domain-1",
    title: "Domain 1: Classroom Culture and Belonging",
    shortTitle: "Domain 1",
    accent: GREEN,
    bg: GREEN_BG,
    border: GREEN_BORDER,
    dimensions: [
      {
        name: "Relational trust and psychological safety",
        emerging:
          "Relationships may be warm or well-intentioned, but trust is inconsistent or dependent on individual student behavior. Some students may experience the space as welcoming, while others may feel watched, corrected, ignored, or uncertain about whether they belong.",
        developing:
          "The adult is beginning to intentionally build trust through greetings, routines, encouragement, and relationship-building practices. Students experience some relational safety, but practices may not yet be consistent across student groups, moments of conflict, or challenging learning tasks.",
        sustaining:
          "Relational trust is intentionally cultivated through predictable routines, respectful interactions, student knowledge, repair, and shared responsibility. Students are more consistently treated as capable contributors and are supported to take academic and social risks.",
        transforming:
          "Belonging is co-created by adults and students. Students help shape norms, repair harm, support one another, and sustain a community where intellectual risk, identity safety, and mutual accountability are part of daily learning.",
        evidence: [
          "Students are welcomed by name.",
          "Students ask for help without shame.",
          "Redirection preserves dignity.",
          "Classroom routines communicate safety and shared responsibility.",
        ],
        questions: [
          "Who appeared safe taking academic or social risks?",
          "Who was redirected, ignored, or monitored more closely?",
          "How did adults repair or reconnect after moments of tension?",
        ],
      },
      {
        name: "Identity affirmation and cultural integrity",
        emerging:
          "Student identity may be acknowledged in general ways, but classroom culture largely reflects dominant norms, materials, or expectations. Representation may be limited, occasional, or disconnected from the core learning.",
        developing:
          "The adult is beginning to include students’ identities, languages, cultures, and experiences in classroom materials or relationships. These efforts may still be occasional or surface-level, but identity is becoming more visible.",
        sustaining:
          "Student identities, languages, histories, and community knowledge are intentionally connected to relationships, routines, curriculum, and learning tasks. Students experience their lives and communities as legitimate sources of knowledge.",
        transforming:
          "Students and adults actively sustain a learning community where multiple identities, languages, and cultural ways of knowing shape how learning happens. Students critique, contribute, and expand the knowledge base of the classroom.",
        evidence: [
          "Materials reflect diverse identities without stereotyping.",
          "Students’ home languages and cultural knowledge are treated as assets.",
          "Identity is connected to rigorous learning, not only celebration.",
        ],
        questions: [
          "Whose identities and communities were visible?",
          "Was representation connected to the learning or added on?",
          "Who might still feel unseen or misrepresented?",
        ],
      },
    ],
  },
  {
    id: "domain-2",
    title: "Domain 2: Rigorous and Responsive Instruction",
    shortTitle: "Domain 2",
    accent: BLUE_HERO,
    bg: "#f0f5ff",
    border: "#c7d7f5",
    dimensions: [
      {
        name: "Access to grade-level thinking",
        emerging:
          "Tasks are mostly procedural, recall-based, or adult-directed. Some students may complete work successfully, but the task does not consistently require analysis, reasoning, explanation, creation, or critique.",
        developing:
          "The task includes some opportunities for rigorous thinking, but access may be uneven. Some students engage in reasoning or explanation, while others are routed toward copying, waiting, simplified work, or task completion without deep thinking.",
        sustaining:
          "Most students are supported into grade-level thinking through clear purpose, strong modeling, discourse, scaffolds, and feedback. The adult monitors who is accessing the intellectual work and adjusts support without lowering expectations.",
        transforming:
          "Students consistently see themselves and one another as capable thinkers. They use evidence, language, collaboration, and feedback to own rigorous work. Adults and teams examine patterns in access to rigor across race, language, disability, and other identities.",
        evidence: [
          "Students explain reasoning, not just answers.",
          "Scaffolds support entry into complex work.",
          "The adult uses student thinking as a resource.",
          "Students who need support still engage with the core intellectual demand.",
        ],
        questions: [
          "Who had access to the most rigorous thinking?",
          "Who was asked to explain, justify, revise, or critique?",
          "Were supports preserving rigor or replacing it?",
        ],
      },
      {
        name: "Productive struggle and responsive scaffolding",
        emerging:
          "Students may either be left to struggle without enough support or quickly rescued by adult explanation. Scaffolds may simplify the task rather than help students access the full intellectual demand.",
        developing:
          "The adult is beginning to anticipate where students may need support. Scaffolds are present, but they may not yet be responsive to student thinking or may be used inconsistently across the room.",
        sustaining:
          "Students are supported through productive struggle with prompts, models, tools, peer talk, feedback, and checks for understanding. Adults adjust support while keeping students connected to the core learning.",
        transforming:
          "Students understand struggle as part of learning and use strategies, peers, tools, and feedback to move forward. Adults and students can name which supports help them access rigor and when those supports should be faded.",
        evidence: [
          "Students use tools or strategies before asking for answers.",
          "The adult asks questions that move thinking forward.",
          "Supports are connected to the learning goal.",
          "Students revise or improve work based on feedback.",
        ],
        questions: [
          "When students got stuck, what happened next?",
          "Did scaffolds increase access to rigor?",
          "Who received thinking prompts versus answers?",
        ],
      },
    ],
  },
  {
    id: "domain-3",
    title: "Domain 3: Student Cognitive Ownership and Voice",
    shortTitle: "Domain 3",
    accent: PURPLE,
    bg: PURPLE_BG,
    border: PURPLE_BORDER,
    dimensions: [
      {
        name: "Student talk and sense-making",
        emerging:
          "Student talk is limited, brief, or focused on giving correct answers. The adult carries most of the thinking, explaining, questioning, and meaning-making.",
        developing:
          "Students have some opportunities to talk, but participation may be uneven or structured mainly around turn-taking rather than deep reasoning, questioning, or building on ideas.",
        sustaining:
          "Students regularly explain, question, build on, challenge, and revise ideas. Talk structures support broad participation and help students make meaning together.",
        transforming:
          "Student discourse is a central driver of learning. Students use talk to co-construct knowledge, examine perspectives, critique ideas, and deepen collective understanding. Adults monitor whose voices shape the learning and adjust structures accordingly.",
        evidence: [
          "Students explain their reasoning.",
          "Students build on one another’s ideas.",
          "Multiple students participate in meaningful ways.",
          "The adult uses student ideas to move the lesson forward.",
        ],
        questions: [
          "Who did most of the talking and thinking?",
          "Whose ideas shaped the direction of learning?",
          "Who may have been silent or unheard?",
        ],
      },
      {
        name: "Student agency and ownership of learning",
        emerging:
          "Students primarily follow directions, complete tasks, or wait for adult approval. They may have limited opportunity to make choices, set goals, monitor progress, or influence how learning unfolds.",
        developing:
          "Students have some opportunities for choice or reflection, but ownership may be limited to task completion rather than meaningful decision-making about learning, strategy, or quality.",
        sustaining:
          "Students use goals, criteria, feedback, strategies, and reflection to take more ownership of learning. Adults create structures that support independence and decision-making.",
        transforming:
          "Students are active agents in shaping learning. They ask questions, set goals, use feedback, support peers, make strategic choices, and connect learning to identity, community, and future possibilities.",
        evidence: [
          "Students can explain their next step.",
          "Students use feedback to revise.",
          "Students choose strategies or tools.",
          "Students monitor their own progress.",
        ],
        questions: [
          "Where did students make meaningful decisions?",
          "How did students know what to do next?",
          "Who had agency, and who was mostly compliant?",
        ],
      },
    ],
  },
  {
    id: "domain-4",
    title: "Domain 4: Differentiation, Access, and Responsive Supports",
    shortTitle: "Domain 4",
    accent: AMBER,
    bg: AMBER_BG,
    border: AMBER_BORDER,
    dimensions: [
      {
        name: "Access to Tier 1 rigor",
        emerging:
          "Students who need support may be separated from grade-level tasks or given simplified work that limits access to the core learning. Intervention may function as a replacement for rigorous instruction.",
        developing:
          "Adults are beginning to connect support to grade-level expectations. Some scaffolds preserve access to rigor, but patterns of lowered demand or uneven access may still appear.",
        sustaining:
          "Support is designed to help students access Tier 1 rigor. Adults use evidence to adjust instruction, scaffold language and concepts, and maintain high expectations.",
        transforming:
          "Teams examine patterns in who receives rigorous instruction, who is removed from core learning, and how support systems reproduce or interrupt unequal access and opportunity. Students experience support as access, not exclusion.",
        evidence: [
          "Students receiving support still work with grade-level ideas.",
          "Scaffolds connect directly to the learning goal.",
          "Adults monitor access across student groups.",
          "Students are not tracked away from challenging work.",
        ],
        questions: [
          "Who had access to Tier 1 rigor?",
          "Did support preserve or replace the core task?",
          "Which students were removed, separated, or given different work?",
        ],
      },
      {
        name: "Strength-based problem solving",
        emerging:
          "Student needs may be framed through deficit language focused on motivation, behavior, family, language, disability, or perceived ability. Adult/system conditions may not be examined.",
        developing:
          "Adults are beginning to use more strength-based language and evidence. However, problem-solving may still focus primarily on what students lack rather than what conditions need to change.",
        sustaining:
          "Problem-solving begins with evidence, student strengths, and adult/system actions. Teams examine instruction, access, relationships, language, and belonging before assigning the problem to the student.",
        transforming:
          "Strength-based, access-and-opportunity-conscious problem solving is embedded in team practice. Teams regularly examine patterns across student groups and adjust adult practices, systems, and supports to interrupt unequal access and opportunity.",
        evidence: [
          "Adults name student strengths.",
          "Teams ask what adults can adjust.",
          "Data is examined without deficit explanations.",
          "Race, language, disability, and belonging are considered.",
        ],
        questions: [
          "How was the student need framed?",
          "Were strengths named?",
          "Did adults examine their own practices or system conditions?",
        ],
      },
    ],
  },
  {
    id: "domain-5",
    title: "Domain 5: Equity-Explicit Look-Fors",
    shortTitle: "Domain 5",
    accent: "#00695c",
    bg: "#e0f2f1",
    border: "#80cbc4",
    dimensions: [
      {
        name: "Naming identity, power, and patterns",
        emerging:
          "Access and opportunity may be implied but not named. Adults may avoid conversations about race, language, disability, gender, class, or power, even when those identities are relevant to student experience or outcomes.",
        developing:
          "Adults are beginning to name identity and access-and-opportunity patterns, but conversations may be tentative, inconsistent, or disconnected from instructional decisions.",
        sustaining:
          "Adults name access and opportunity patterns carefully and connect them to evidence, adult practice, and system conditions. Identity is discussed with care, specificity, and a commitment to action.",
        transforming:
          "Students and adults regularly examine identity, power, history, and patterns as part of learning and school improvement. Access and opportunity analysis informs instruction, relationships, policy, and resource decisions.",
        evidence: [
          "Adults name race, language, disability, or other identities when relevant.",
          "Patterns are connected to evidence.",
          "Access and opportunity analysis leads to adult action.",
          "Students have opportunities to examine fairness, power, and identity.",
        ],
        questions: [
          "What access and opportunity patterns were named or avoided?",
          "Was identity discussed carefully and specifically?",
          "Did the conversation lead to adult or system action?",
        ],
      },
      {
        name: "Representation, criticality, and curriculum",
        emerging:
          "Representation may be absent, limited, stereotypical, or disconnected from the core learning. Curriculum may avoid questions of power, fairness, identity, or lived experience.",
        developing:
          "Adults include more diverse representation and begin to invite student connection or critique. Criticality may appear occasionally but may not yet shape the central learning task.",
        sustaining:
          "Curriculum and tasks meaningfully include diverse identities, histories, perspectives, and questions of power. Students engage in rigorous thinking about identity, fairness, community, and social conditions.",
        transforming:
          "Students use curriculum to analyze, critique, create, and act. Representation and criticality are embedded in rigorous learning, and students are positioned as knowledge producers whose identities and communities matter.",
        evidence: [
          "Materials include diverse perspectives.",
          "Students analyze whose voices are included or missing.",
          "Critical questions deepen the academic task.",
          "Students create or critique knowledge.",
        ],
        questions: [
          "Whose knowledge was centered?",
          "Was representation meaningful or surface-level?",
          "Did students examine power, fairness, or identity?",
        ],
      },
    ],
  },
];

const crossDomainQuestions = [
  "What did we actually see, hear, read, or notice?",
  "What are we interpreting, and what evidence supports that interpretation?",
  "Who had access to belonging, rigor, voice, and support?",
  "Whose identity, language, culture, or brilliance was affirmed?",
  "Who may have been unseen, unheard, over-managed, or under-supported?",
  "What adult move supported access?",
  "What adult move may have narrowed access?",
  "What system condition might be shaping this pattern?",
  "What evidence do we need before drawing a stronger conclusion?",
  "What is one next move that is specific, observable, and connected to practice?",
];

function LevelCard({ title, text }: { title: string; text: string }) {
  return (
    <div
      className="rubrics-print-card"
      style={{
        backgroundColor: "#fff",
        border: `1px solid ${BORDER}`,
        borderRadius: "12px",
        padding: "18px",
      }}
    >
      <h3 style={{ margin: "0 0 8px", color: BLUE_NAV, fontSize: "0.98rem", fontWeight: 800 }}>{title}</h3>
      <p style={{ margin: 0, color: TEXT_MID, fontSize: "0.83rem", lineHeight: 1.65 }}>{text}</p>
    </div>
  );
}

function DimensionCard({
  dimension,
}: {
  dimension: {
    name: string;
    emerging: string;
    developing: string;
    sustaining: string;
    transforming: string;
    evidence: string[];
    questions: string[];
  };
}) {
  return (
    <section
      className="rubrics-print-dimension"
      style={{
        backgroundColor: "#fff",
        border: `1px solid ${BORDER}`,
        borderRadius: "14px",
        padding: "22px",
        marginTop: "16px",
      }}
    >
      <h3 style={{ margin: "0 0 14px", color: BLUE_NAV, fontSize: "1rem", fontWeight: 800 }}>
        {dimension.name}
      </h3>

      <div className="rubrics-print-level-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
        {[
          ["Emerging", dimension.emerging],
          ["Developing", dimension.developing],
          ["Sustaining", dimension.sustaining],
          ["Transforming", dimension.transforming],
        ].map(([label, text]) => (
          <div
            className="rubrics-print-level-box"
            key={label}
            style={{
              backgroundColor: "#f8fafc",
              border: `1px solid ${BORDER}`,
              borderRadius: "10px",
              padding: "14px",
            }}
          >
            <p style={{ margin: "0 0 6px", color: PURPLE, fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.07em" }}>
              {label}
            </p>
            <p style={{ margin: 0, color: TEXT_DARK, fontSize: "0.8rem", lineHeight: 1.6 }}>{text}</p>
          </div>
        ))}
      </div>

      <div className="rubrics-print-reflection-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "14px", marginTop: "16px" }}>
        <div
          className="rubrics-print-card"
          style={{
            backgroundColor: GREEN_BG,
            border: `1px solid ${GREEN_BORDER}`,
            borderRadius: "10px",
            padding: "14px 16px",
          }}
        >
          <h4 style={{ margin: "0 0 8px", color: GREEN, fontSize: "0.84rem", fontWeight: 800 }}>Observable evidence examples</h4>
          <ul style={{ margin: 0, paddingLeft: "18px", color: TEXT_DARK, fontSize: "0.8rem", lineHeight: 1.6 }}>
            {dimension.evidence.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div
          className="rubrics-print-card"
          style={{
            backgroundColor: AMBER_BG,
            border: `1px solid ${AMBER_BORDER}`,
            borderRadius: "10px",
            padding: "14px 16px",
          }}
        >
          <h4 style={{ margin: "0 0 8px", color: AMBER, fontSize: "0.84rem", fontWeight: 800 }}>Reflection questions</h4>
          <ul style={{ margin: 0, paddingLeft: "18px", color: TEXT_DARK, fontSize: "0.8rem", lineHeight: 1.6 }}>
            {dimension.questions.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default function WalkthroughRubricsPrint() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shouldAutoPrint = params.get("autoprint") === "true";

    if (!shouldAutoPrint) return;

    const printTimer = window.setTimeout(() => {
      window.print();
    }, 350);

    return () => {
      window.clearTimeout(printTimer);
    };
  }, []);

  return (
    <div
      className="rubrics-print-root"
      style={{
        background: "#f5f7fa",
        minHeight: "100%",
        fontFamily: "'Open Sans', Arial, sans-serif",
        overflowX: "hidden",
      }}
    >
      <style>{`
        @media print {
          @page {
            margin: 0.7in 0.6in 0.95in 0.6in;
          }

          html,
          body,
          #root,
          .rubrics-print-root {
            background: #ffffff !important;
            overflow: visible !important;
            height: auto !important;
            min-height: auto !important;
          }

          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          .rubrics-print-controls,
          .rubrics-print-back-link,
          .rubrics-print-jump-links {
            display: none !important;
          }

          .rubrics-print-header {
            border-bottom: 2px solid ${BLUE_HERO} !important;
            padding: 0 0 18px 0 !important;
            margin: 0 0 18px 0 !important;
          }

          .rubrics-print-page {
            max-width: none !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 0 0.35in 0 !important;
            overflow: visible !important;
          }

          .rubrics-print-intro,
          .rubrics-print-usage,
          .rubrics-print-cross-domain,
          .rubrics-print-card,
          .rubrics-print-level-box,
          .rubrics-print-dimension {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          .rubrics-print-domain {
            break-before: page;
            page-break-before: always;
            break-inside: auto;
            page-break-inside: auto;
            margin-bottom: 0.28in !important;
          }

          .rubrics-print-domain:first-of-type {
            break-before: auto;
            page-break-before: auto;
          }

          .rubrics-print-domain-heading {
            break-after: avoid;
            page-break-after: avoid;
            margin-bottom: 10px !important;
          }

          .rubrics-print-level-grid,
          .rubrics-print-reflection-grid {
            display: block !important;
          }

          .rubrics-print-level-box,
          .rubrics-print-card {
            margin-bottom: 10px !important;
          }

          .rubrics-print-dimension {
            padding: 16px !important;
            margin-top: 12px !important;
          }

          h1,
          h2,
          h3,
          h4 {
            break-after: avoid;
            page-break-after: avoid;
          }

          p,
          li {
            orphans: 3;
            widows: 3;
          }

          ul {
            break-before: avoid;
            page-break-before: avoid;
          }

          a {
            color: inherit !important;
            text-decoration: none !important;
          }
        }
      `}</style>

      <div
        className="rubrics-print-controls"
        style={{
          backgroundColor: "#fff",
          borderBottom: `1px solid ${BORDER}`,
          padding: "12px clamp(16px, 5vw, 48px)",
        }}
      >
        <div
          style={{
            maxWidth: "1040px",
            margin: "0 auto",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <button
            type="button"
            onClick={() => window.print()}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              backgroundColor: BLUE_HERO,
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              padding: "10px 16px",
              fontSize: "0.84rem",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            <Printer size={15} />
            Print Rubrics
          </button>
        </div>
      </div>

      <div
        className="rubrics-print-header"
        style={{
          backgroundColor: "#fff",
          borderBottom: `3px solid ${BLUE_HERO}`,
          padding: "24px clamp(16px, 5vw, 48px)",
        }}
      >
        <div style={{ maxWidth: "1040px", margin: "0 auto" }}>
          <p className="rubrics-print-back-link" style={{ fontSize: "0.78rem", color: "#6b7c99", fontWeight: 600, marginBottom: "6px" }}>
            <Link href="/walkthrough-rubrics" style={{ color: "#6b7c99", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <ArrowLeft size={14} />
              Walkthrough Rubrics
            </Link>
          </p>
          <h1 style={{ fontFamily: "'DM Serif Display', serif", color: BLUE_NAV, fontSize: "clamp(1.5rem, 3vw, 2.15rem)", fontWeight: 400, margin: 0, lineHeight: 1.2 }}>
            Walkthrough Developmental Rubrics Print Packet
          </h1>
          <p style={{ color: TEXT_MID, margin: "12px 0 0", maxWidth: "790px", lineHeight: 1.7, fontSize: "0.94rem" }}>
            Print-friendly packet for staff reflection, coaching conversations, calibration, and professional learning. These rubrics are not teacher evaluation tools and should not be used to score, rank, or compare educators, classrooms, or schools.
          </p>
        </div>
      </div>

      <main className="rubrics-print-page" style={{ maxWidth: "1040px", margin: "0 auto", padding: "32px clamp(16px, 4vw, 32px) 56px" }}>
        <section
          className="rubrics-print-intro"
          style={{
            backgroundColor: GREEN_BG,
            border: `1px solid ${GREEN_BORDER}`,
            borderLeft: `4px solid ${GREEN}`,
            borderRadius: "12px",
            padding: "18px 22px",
            marginBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
            <ShieldCheck size={22} style={{ color: GREEN, flexShrink: 0, marginTop: "2px" }} />
            <div>
              <h2 style={{ margin: "0 0 8px", color: GREEN, fontSize: "1rem", fontWeight: 800 }}>
                Developmental, not evaluative
              </h2>
              <p style={{ margin: 0, color: TEXT_DARK, fontSize: "0.86rem", lineHeight: 1.7 }}>
                Use these rubrics with actual evidence to support reflection and coaching. Do not use the levels as formal ratings, attach a level to an individual teacher after one visit, rank classrooms, or make claims unsupported by evidence.
              </p>
            </div>
          </div>
        </section>

        <section className="rubrics-print-level-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px", marginBottom: "28px" }}>
          {levels.map((level) => <LevelCard key={level.title} title={level.title} text={level.text} />)}
        </section>

        <section
          className="rubrics-print-usage"
          style={{
            backgroundColor: "#fff",
            border: `1px solid ${BORDER}`,
            borderRadius: "14px",
            padding: "22px",
            marginBottom: "20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
            <MessageSquare size={20} style={{ color: BLUE_HERO, flexShrink: 0, marginTop: "2px" }} />
            <div>
              <h2 style={{ margin: "0 0 8px", color: BLUE_NAV, fontSize: "1.05rem", fontWeight: 800 }}>How to use these rubrics</h2>
              <p style={{ margin: 0, color: TEXT_MID, fontSize: "0.86rem", lineHeight: 1.7 }}>
                Before a walkthrough, use the rubrics to make look-fors transparent. After a walkthrough, use them to connect evidence to adult practice, student experience, and possible next moves. The rubrics should sit alongside the Evidence Guides, printable packets, observer reflections, and coaching guides.
              </p>
            </div>
          </div>
        </section>

        <section
          className="rubrics-print-jump-links"
          style={{
            backgroundColor: "#fff",
            border: `1px solid ${BORDER}`,
            borderRadius: "14px",
            padding: "22px 24px",
            marginBottom: "28px",
          }}
        >
          <p
            style={{
              margin: "0 0 14px",
              color: BLUE_HERO,
              fontSize: "0.72rem",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              textAlign: "center",
            }}
          >
            Jump to a domain
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
              justifyContent: "center",
              alignItems: "center",
              maxWidth: "980px",
              margin: "0 auto",
            }}
          >
            {domains.map((domain) => (
              <a
                key={domain.id}
                href={`#${domain.id}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: domain.bg,
                  color: domain.accent,
                  border: `1px solid ${domain.border}`,
                  borderRadius: "999px",
                  padding: "9px 16px",
                  minWidth: "260px",
                  fontSize: "0.8rem",
                  fontWeight: 800,
                  lineHeight: 1.25,
                  textAlign: "center",
                  textDecoration: "none",
                }}
              >
                {domain.shortTitle}: {domain.title.replace(/^Domain \d+: /, "")}
              </a>
            ))}
          </div>
        </section>

        {domains.map((domain) => (
          <section id={domain.id} className="rubrics-print-domain" key={domain.title} style={{ marginBottom: "30px", scrollMarginTop: "24px" }}>
            <div className="rubrics-print-domain-heading" style={{ marginBottom: "4px" }}>
              <p style={{ margin: "0 0 5px", color: BLUE_HERO, fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Access and Opportunity Focus Domain
              </p>
              <h2 style={{ margin: 0, color: BLUE_NAV, fontSize: "1.25rem", fontWeight: 800 }}>
                {domain.title}
              </h2>
            </div>
            {domain.dimensions.map((dimension) => (
              <DimensionCard key={dimension.name} dimension={dimension} />
            ))}
          </section>
        ))}

        <section
          className="rubrics-print-cross-domain"
          style={{
            backgroundColor: PURPLE_BG,
            border: `1px solid ${PURPLE_BORDER}`,
            borderRadius: "14px",
            padding: "22px",
            marginBottom: "26px",
          }}
        >
          <h2 style={{ margin: "0 0 12px", color: PURPLE, fontSize: "1rem", fontWeight: 800 }}>
            Cross-domain reflection questions
          </h2>
          <ul style={{ margin: 0, paddingLeft: "18px", color: TEXT_DARK, fontSize: "0.86rem", lineHeight: 1.7 }}>
            {crossDomainQuestions.map((question) => <li key={question}>{question}</li>)}
          </ul>
        </section>
      </main>
    </div>
  );
}