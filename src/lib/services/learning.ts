import { isSupabaseConfigured, getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import type { AuthContext } from "@/lib/types/domain";

interface CourseSummary {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  priceCents: number;
  isEnrolled: boolean;
}

interface LessonSummary {
  id: string;
  moduleId: string;
  title: string;
  type: string;
  orderIndex: number;
  durationMinutes: number | null;
  content: Record<string, unknown>;
  progressPercent: number;
  noteText: string | null;
  assignmentSubmission?: {
    id: string;
    status: "draft" | "submitted" | "needs_changes" | "reviewed";
    submissionText: string;
    submissionLink: string | null;
    commentText: string | null;
    feedbackText: string | null;
    submittedAt: string | null;
    reviewedAt: string | null;
    updatedAt: string;
  } | null;
}

interface ModuleSummary {
  id: string;
  title: string;
  orderIndex: number;
  lessons: LessonSummary[];
}

interface DiscussionSummary {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  postsCount: number;
}

export interface DashboardCoursesData {
  enrolled: CourseSummary[];
  catalog: CourseSummary[];
}

export interface CourseWorkspaceData {
  course: {
    id: string;
    title: string;
    description: string | null;
    priceCents: number;
    isEnrolled: boolean;
  };
  modules: ModuleSummary[];
  discussions: DiscussionSummary[];
  overallProgress: number;
  completedLessons: number;
  totalLessons: number;
}

const DEMO_COURSE_ID = "demo-course-iso-9001";
const DEMO_COURSE_DESCRIPTION =
  "Praktische implementatietraining ISO 9001 voor MKB-organisaties: van nulmeting tot certificering in 6-9 maanden.";

const demoModules: ModuleSummary[] = [
  {
    id: "demo-module-1",
    title: "Strategische basis en roadmap",
    orderIndex: 1,
    lessons: [
      {
        id: "demo-lesson-1",
        moduleId: "demo-module-1",
        title: "Waarom ISO 9001 strategisch inzetten",
        type: "text",
        orderIndex: 1,
        durationMinutes: 25,
        content: {
          body:
            "ISO 9001 levert pas echt waarde op als het systeem wordt ingezet voor strategische sturing, risicobeheersing en klantwaarde.",
          slideDeck: {
            title: "ISO 9001 als strategisch stuurinstrument",
            objective: "Begrijpen waarom ISO 9001 meer is dan compliance.",
            slides: [
              {
                heading: "Van certificaat naar prestatie",
                bullets: [
                  "ISO 9001 ondersteunt kwaliteit, voorspelbaarheid en klantvertrouwen.",
                  "Het systeem moet besluitvorming ondersteunen, niet vertragen.",
                  "Directiebetrokkenheid bepaalt het succes van implementatie.",
                ],
              },
              {
                heading: "Waarde voor MKB",
                bullets: [
                  "Minder herstelwerk door duidelijke processen.",
                  "Snellere onboarding en overdraagbaarheid.",
                  "Strakkere opvolging van verbeteracties.",
                ],
              },
              {
                heading: "Valkuilen",
                bullets: [
                  "Alleen documenteren voor auditmomenten.",
                  "Geen koppeling met KPI's en bedrijfsdoelen.",
                  "Kopie-plak systeem zonder eigenaarschap.",
                ],
              },
            ],
          },
        },
        progressPercent: 100,
        noteText: "Start met duidelijke managementdoelen en koppel ISO direct aan bedrijfsdoelen.",
      },
      {
        id: "demo-lesson-2",
        moduleId: "demo-module-1",
        title: "Roadmap van 6 tot 9 maanden",
        type: "text",
        orderIndex: 2,
        durationMinutes: 30,
        content: {
          body:
            "Werk gefaseerd met duidelijke mijlpalen: diagnose, fundament, procesontwerp, implementatie, verificatie en certificering.",
          slideDeck: {
            title: "Roadmap 6-9 maanden",
            objective: "Een realistische projectplanning opzetten met duidelijke deliverables.",
            slides: [
              {
                heading: "Fase 1-2",
                bullets: [
                  "Diagnose en nulmeting op clausules 4-10.",
                  "Stakeholderanalyse en contextbepaling.",
                  "Directie akkoord op scope en prioriteiten.",
                ],
              },
              {
                heading: "Fase 3-4",
                bullets: [
                  "Procesmapping met SIPOC/Turtle.",
                  "Implementatie van werkwijze en training.",
                  "ADKAR-communicatie om gedrag te borgen.",
                ],
              },
              {
                heading: "Fase 5-6",
                bullets: [
                  "Interne audit en management review.",
                  "Corrigerende acties met root cause.",
                  "Voorbereiding en begeleiding externe audit.",
                ],
              },
            ],
          },
        },
        progressPercent: 40,
        noteText: null,
      },
      {
        id: "demo-lesson-18",
        moduleId: "demo-module-1",
        title: "Projectcharter en governance",
        type: "text",
        orderIndex: 3,
        durationMinutes: 30,
        content: {
          body:
            "Leg in het projectcharter doel, scope, planning en succescriteria vast. Werk met heldere RACI-rollen voor directie, proceseigenaren en implementatieteam. Plan wekelijkse voortgangsoverleggen en maandelijkse stuurgroepen om beslissingen tijdig te nemen.",
        },
        progressPercent: 0,
        noteText: null,
      },
    ],
  },
  {
    id: "demo-module-2",
    title: "Diagnose en gap analysis",
    orderIndex: 2,
    lessons: [
      {
        id: "demo-lesson-3",
        moduleId: "demo-module-2",
        title: "Nulmeting op clausules 4 t/m 10",
        type: "text",
        orderIndex: 1,
        durationMinutes: 35,
        content: {
          body:
            "Voer per normclausule een gap analysis uit en leg per onderwerp vast wat al goed staat en waar actie nodig is.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-4",
        moduleId: "demo-module-2",
        title: "Kwantitatieve scorekaart 0-100%",
        type: "text",
        orderIndex: 2,
        durationMinutes: 30,
        content: {
          body:
            "Maak voortgang bestuurbaar met een scoremodel en dashboard voor directie en proceseigenaren.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-19",
        moduleId: "demo-module-2",
        title: "Prioriteren van bevindingen en verbeterbacklog",
        type: "text",
        orderIndex: 3,
        durationMinutes: 30,
        content: {
          body:
            "Niet elke bevinding is even urgent. Prioriteer met een matrix op basis van risico-impact, auditdruk en implementatie-inspanning. Zet de uitkomst om naar een verbeterbacklog met eigenaar, deadline en maandelijkse statusreview.",
        },
        progressPercent: 0,
        noteText: null,
      },
    ],
  },
  {
    id: "demo-module-3",
    title: "Fundament: context, stakeholders en beleid",
    orderIndex: 3,
    lessons: [
      {
        id: "demo-lesson-5",
        moduleId: "demo-module-3",
        title: "Stakeholderanalyse en organisatiecontext",
        type: "text",
        orderIndex: 1,
        durationMinutes: 25,
        content: {
          body:
            "Breng interne en externe stakeholders in kaart en vertaal hun eisen naar de scope van het kwaliteitssysteem.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-6",
        moduleId: "demo-module-3",
        title: "Kwaliteitsbeleid en KPI's",
        type: "text",
        orderIndex: 2,
        durationMinutes: 25,
        content: {
          body:
            "Formuleer kwaliteitsdoelen die direct bijdragen aan bedrijfsstrategie, klanttevredenheid en operationele prestaties.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-20",
        moduleId: "demo-module-3",
        title: "Kwaliteitsdoelen, KPI's en monitoringritme",
        type: "text",
        orderIndex: 3,
        durationMinutes: 30,
        content: {
          body:
            "Vertaal beleid naar SMART-doelen op klant, proces en compliance. Bepaal per KPI een eigenaar, meetfrequentie en escalatiedrempel. Gebruik wekelijkse teamreviews en maandelijkse managementreviews om afwijkingen direct om te zetten in acties.",
        },
        progressPercent: 0,
        noteText: null,
      },
    ],
  },
  {
    id: "demo-module-4",
    title: "Risico's, kansen en probleemoplossing",
    orderIndex: 4,
    lessons: [
      {
        id: "demo-lesson-7",
        moduleId: "demo-module-4",
        title: "Risicomatrix en kansenanalyse (clausule 6.1)",
        type: "text",
        orderIndex: 1,
        durationMinutes: 30,
        content: {
          body:
            "Werk met een impact-kansmatrix en koppel beheersmaatregelen aan eigenaarschap en deadlines.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-8",
        moduleId: "demo-module-4",
        title: "Root Cause Analysis met 5x Waarom",
        type: "text",
        orderIndex: 2,
        durationMinutes: 20,
        content: {
          body:
            "Los afwijkingen structureel op door door te vragen naar de echte oorzaak en niet alleen het symptoom.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-21",
        moduleId: "demo-module-4",
        title: "Kansenportefeuille en besluitvorming",
        type: "text",
        orderIndex: 3,
        durationMinutes: 25,
        content: {
          body:
            "ISO 9001 gaat niet alleen over risico's verlagen, maar ook over kansen benutten. Maak per kans een business case met verwachte kwaliteitswinst, investering en doorlooptijd. Prioriteer kansen in dezelfde governance als afwijkingen en verbeteracties.",
        },
        progressPercent: 0,
        noteText: null,
      },
    ],
  },
  {
    id: "demo-module-5",
    title: "Procesontwerp en documentatie",
    orderIndex: 5,
    lessons: [
      {
        id: "demo-lesson-9",
        moduleId: "demo-module-5",
        title: "Procesmapping met SIPOC en Turtle",
        type: "text",
        orderIndex: 1,
        durationMinutes: 40,
        content: {
          body:
            "Maak processen visueel met input, output, middelen, competenties, methoden en meetwaarden.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-10",
        moduleId: "demo-module-5",
        title: "Documentatie-light en gedocumenteerde informatie",
        type: "text",
        orderIndex: 2,
        durationMinutes: 30,
        content: {
          body:
            "Vervang zware handboeken door praktische werkafspraken, checklists en heldere flowcharts.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-22",
        moduleId: "demo-module-5",
        title: "Turtle-diagram en proceseigenaarschap",
        type: "text",
        orderIndex: 3,
        durationMinutes: 35,
        content: {
          body:
            "Gebruik Turtle-diagrammen om per proces input, output, middelen, competenties, methoden en meetwaarden vast te leggen. Dit maakt audits scherper en helpt proceseigenaren gericht te sturen op prestatie. Koppel elk Turtle-diagram aan KPI's en verbeteracties.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-11",
        moduleId: "demo-module-5",
        title: "Normenkader ISO 9001 (download)",
        type: "download",
        orderIndex: 4,
        durationMinutes: 15,
        content: {
          file: "/assets/courses/iso9001/9001-Norm_ISO-9001_2015_NL-Kwaliteitsmanagementsystemen.pdf",
        },
        progressPercent: 0,
        noteText: null,
      },
    ],
  },
  {
    id: "demo-module-6",
    title: "Implementatie en cultuur",
    orderIndex: 6,
    lessons: [
      {
        id: "demo-lesson-12",
        moduleId: "demo-module-6",
        title: "Verandermanagement met ADKAR",
        type: "text",
        orderIndex: 1,
        durationMinutes: 35,
        content: {
          body:
            "Gebruik ADKAR om medewerkers mee te nemen: awareness, desire, knowledge, ability en reinforcement.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-13",
        moduleId: "demo-module-6",
        title: "Training, eigenaarschap en werkafspraken",
        type: "text",
        orderIndex: 2,
        durationMinutes: 25,
        content: {
          body:
            "Laat proceseigenaren zelf processen vastleggen zodat het systeem blijft werken zonder externe afhankelijkheid.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-23",
        moduleId: "demo-module-6",
        title: "Teamtraining en competentiematrix",
        type: "text",
        orderIndex: 3,
        durationMinutes: 30,
        content: {
          body:
            "Bepaal per rol welke competenties nodig zijn om processen aantoonbaar goed uit te voeren. Plan korte, rolgerichte workshops met praktijkcases in plaats van lange theoretische sessies. Meet daarna of kennis echt wordt toegepast in de dagelijkse operatie.",
        },
        progressPercent: 0,
        noteText: null,
      },
    ],
  },
  {
    id: "demo-module-7",
    title: "Verificatie en management review",
    orderIndex: 7,
    lessons: [
      {
        id: "demo-lesson-14",
        moduleId: "demo-module-7",
        title: "Interne audit als kritische vriend",
        type: "text",
        orderIndex: 1,
        durationMinutes: 30,
        content: {
          body:
            "Audit op effectiviteit en PDCA. Kijk of acties echt worden uitgevoerd en leiden tot verbetering.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-15",
        moduleId: "demo-module-7",
        title: "Management review als strategisch overleg",
        type: "text",
        orderIndex: 2,
        durationMinutes: 25,
        content: {
          body:
            "Gebruik management review voor besluiten over risico's, kansen, prestaties en prioriteiten.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-24",
        moduleId: "demo-module-7",
        title: "Correctieve acties, opvolging en audittrail",
        type: "text",
        orderIndex: 3,
        durationMinutes: 30,
        content: {
          body:
            "Elke afwijking krijgt een eigenaar, deadline en verwachte effectmeting. Leg besluitvorming en statuswijzigingen vast zodat de audittrail compleet blijft. Escaleer acties die buiten doorlooptijd vallen in de managementreview.",
        },
        progressPercent: 0,
        noteText: null,
      },
    ],
  },
  {
    id: "demo-module-8",
    title: "Certificering en continue verbetering",
    orderIndex: 8,
    lessons: [
      {
        id: "demo-lesson-16",
        moduleId: "demo-module-8",
        title: "Voorbereiding externe audit",
        type: "text",
        orderIndex: 1,
        durationMinutes: 25,
        content: {
          body:
            "Bereid teams voor om processen met vertrouwen toe te lichten richting certificerende instelling.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-17",
        moduleId: "demo-module-8",
        title: "Valkuilen en digitale QMS-aanpak",
        type: "text",
        orderIndex: 2,
        durationMinutes: 25,
        content: {
          body:
            "Voorkom over-documentatie en stimuleer managementbetrokkenheid. Digitaliseer direct om versiebeheer te borgen.",
        },
        progressPercent: 0,
        noteText: null,
      },
      {
        id: "demo-lesson-25",
        moduleId: "demo-module-8",
        title: "12-maanden verbeterkalender en hercertificering",
        type: "text",
        orderIndex: 3,
        durationMinutes: 30,
        content: {
          body:
            "Na certificering plan je een vaste verbeterkalender met interne audits, managementreviews en kwartaaldoelen. Gebruik herinneringen op 60, 30 en 7 dagen voor certificaatverval en hercertificering. Zo blijft het systeem levend en voorkom je piekdruk vlak voor audits.",
        },
        progressPercent: 0,
        noteText: null,
      },
    ],
  },
];

const demoDiscussions: DiscussionSummary[] = [
  {
    id: "demo-thread-1",
    title: "Hoe bepalen jullie risicocriteria in de praktijk?",
    status: "open",
    createdAt: new Date().toISOString(),
    postsCount: 2,
  },
  {
    id: "demo-thread-2",
    title: "Welke KPI's werken goed voor een MKB-implementatie?",
    status: "resolved",
    createdAt: new Date().toISOString(),
    postsCount: 4,
  },
  {
    id: "demo-thread-3",
    title: "Hoe voorkom je over-documentatie in fase 3?",
    status: "open",
    createdAt: new Date().toISOString(),
    postsCount: 1,
  },
];

interface SlideDeckItem {
  heading: string;
  bullets: string[];
  note?: string;
}

interface SlideDeckData {
  title: string;
  objective: string;
  slides: SlideDeckItem[];
}

interface LessonSectionData {
  title: string;
  paragraphs: string[];
  bullets: string[];
}

interface LessonAssignmentData {
  title: string;
  durationMinutes: number;
  steps: string[];
  deliverable: string;
  evidence: string[];
}

interface LessonQuizQuestionData {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface ModuleBlueprint {
  phase: string;
  focus: string[];
  deliverables: string[];
  pitfalls: string[];
}

const moduleBlueprints: Array<{ key: string; blueprint: ModuleBlueprint }> = [
  {
    key: "strategische basis",
    blueprint: {
      phase: "Fase 1: Voorbereiding en intake",
      focus: [
        "Intake met topmanagement en verwachtingen expliciet maken.",
        "Scope van het QMS afbakenen op locaties, processen en diensten.",
        "Leiderschapscommitment aantoonbaar organiseren volgens clausule 5.",
      ],
      deliverables: [
        "Intakeverslag met doelen, randvoorwaarden en planning.",
        "QMS-scopebeschrijving en governance-overzicht.",
        "Kick-off presentatie en communicatieplan.",
      ],
      pitfalls: [
        "Te snel starten zonder scope en prioriteiten te valideren.",
        "Kwaliteit positioneren als taak van een persoon in plaats van het management.",
        "Onrealistische planning zonder capaciteit bij proceseigenaren.",
      ],
    },
  },
  {
    key: "gap analysis",
    blueprint: {
      phase: "Fase 2: Gap-analyse",
      focus: [
        "Huidige situatie vergelijken met clausules 4 t/m 10 van ISO 9001.",
        "Interviews, observaties en documentreview combineren.",
        "Verschillen vertalen naar prioriteiten en implementatiebacklog.",
      ],
      deliverables: [
        "Gap Analysis Report per clausule met score en risico.",
        "Verbeterbacklog met eigenaarschap en deadlines.",
        "Directiedashboard met voortgangsindicatoren.",
      ],
      pitfalls: [
        "Checklist invullen zonder procesobservatie op de werkvloer.",
        "Geen onderscheid maken tussen major risico's en optimalisaties.",
        "Rapport opleveren zonder beslisvoorstel aan directie.",
      ],
    },
  },
  {
    key: "context",
    blueprint: {
      phase: "Fase 3: Context, beleid en doelstellingen",
      focus: [
        "Interne en externe issues vertalen naar QMS-eisen.",
        "Stakeholders, scope en beleid op elkaar afstemmen.",
        "SMART-doelen en KPI's inrichten op strategisch en operationeel niveau.",
      ],
      deliverables: [
        "Contextanalyse en stakeholderregister.",
        "Kwaliteitsbeleid met managementcommitment.",
        "KPI-framework met meetfrequentie en escalatiecriteria.",
      ],
      pitfalls: [
        "Doelen formuleren die niet meetbaar of niet eigenaarschap-gedreven zijn.",
        "Beleid publiceren zonder vertaling naar teamgedrag.",
        "Scope te breed maken waardoor implementatie vertraagt.",
      ],
    },
  },
  {
    key: "risico",
    blueprint: {
      phase: "Fase 4: Risico's, kansen en verbetermaatregelen",
      focus: [
        "Risicogebaseerd denken verankeren in procesbesluiten.",
        "Kansen en risico's beoordelen op impact en waarschijnlijkheid.",
        "RCA en corrigerende acties koppelen aan aantoonbare effectiviteit.",
      ],
      deliverables: [
        "Risico- en kansenregister met beheersmaatregelen.",
        "CAPA-overzicht met eigenaar, deadline en verificatie.",
        "Besluitnotities voor prioritering van verbeterinitiatieven.",
      ],
      pitfalls: [
        "Risicobeheer als papieren exercitie uitvoeren.",
        "Acties vastleggen zonder effectmeting achteraf.",
        "Kansen niet meenemen omdat alle aandacht naar afwijkingen gaat.",
      ],
    },
  },
  {
    key: "procesontwerp",
    blueprint: {
      phase: "Fase 5: Procesontwerp en documentatie",
      focus: [
        "Proceslandschap opbouwen met SIPOC en Turtle-diagrammen.",
        "Gedocumenteerde informatie compact en werkbaar houden.",
        "Versiebeheer en documentgovernance vanaf dag 1 borgen.",
      ],
      deliverables: [
        "Proceskaarten met input, output, KPI en proceseigenaar.",
        "Documentatiestructuur met templates en beheerregels.",
        "Overzicht verplichte registraties en bewijsvoering.",
      ],
      pitfalls: [
        "Over-documentatie die niet wordt gebruikt in de operatie.",
        "Kopie-plak procedures zonder aansluiting op de praktijk.",
        "Geen duidelijke verantwoordelijke voor documentbeheer.",
      ],
    },
  },
  {
    key: "implementatie en cultuur",
    blueprint: {
      phase: "Fase 6: Implementatie en training",
      focus: [
        "ADKAR toepassen voor adoptie en gedragsverandering.",
        "Medewerkers trainen op rol, proces en bewijsvoering.",
        "Eigenaarschap in teams verankeren voor duurzame borging.",
      ],
      deliverables: [
        "Trainingsplan per rol met competentiematrix.",
        "Werkafspraken en communicatieformats per team.",
        "Adoptiemetingen met verbeteracties per afdeling.",
      ],
      pitfalls: [
        "Alleen theorie trainen zonder praktijktoepassing.",
        "Consultant schrijft alles en organisatie neemt niet over.",
        "Weerstand onderschatten en te weinig communiceren.",
      ],
    },
  },
  {
    key: "management review",
    blueprint: {
      phase: "Fase 7: Monitoring, interne audit en management review",
      focus: [
        "KPI's en klantfeedback periodiek monitoren en analyseren.",
        "Interne audits inzetten als verbeterinstrument.",
        "Management review gebruiken voor strategische besluiten.",
      ],
      deliverables: [
        "Jaarlijks intern auditprogramma met checklistset.",
        "Auditrapporten inclusief opvolging van bevindingen.",
        "Management review verslag met besluiten en acties.",
      ],
      pitfalls: [
        "Audit uitvoeren als compliance-check zonder verbeterfocus.",
        "Open acties niet escaleren naar management.",
        "Reviewsessies laten vervallen tot informatie-overdracht zonder besluit.",
      ],
    },
  },
  {
    key: "certificering",
    blueprint: {
      phase: "Fase 8-9: Certificering en continue verbetering",
      focus: [
        "Stage 1 en stage 2 auditgericht voorbereiden.",
        "Teaminterviews en bewijsvoering oefenen op procesniveau.",
        "Continue verbetercyclus inrichten voor surveillance en hercertificering.",
      ],
      deliverables: [
        "Audit-readiness checklist en pre-audit bevindingen.",
        "Plan voor afhandeling van non-conformities.",
        "12-maanden verbeterkalender met reminder-momenten.",
      ],
      pitfalls: [
        "Te laat starten met auditvoorbereiding.",
        "Focussen op certificaat in plaats van systeemeffectiviteit.",
        "Na certificering geen structurele verbeterdiscipline aanhouden.",
      ],
    },
  },
];

const defaultBlueprint: ModuleBlueprint = {
  phase: "ISO 9001 implementatiefase",
  focus: [
    "Eisen vertalen naar praktische procesafspraken.",
    "Eigenaarschap en meetbaarheid expliciet maken.",
    "Resultaten aantoonbaar borgen met periodieke reviews.",
  ],
  deliverables: [
    "Procesdocumentatie en bewijsregistraties.",
    "Actieplan met verantwoordelijkheden en deadlines.",
    "Reviewoverzicht met besluiten en opvolging.",
  ],
  pitfalls: [
    "Te veel theorie en te weinig toepassing op de werkvloer.",
    "Onvoldoende managementbetrokkenheid bij keuzes en prioriteiten.",
    "Verbeteracties zonder duidelijke eigenaar of evaluatie.",
  ],
};

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function resolveModuleBlueprint(module: ModuleSummary): ModuleBlueprint {
  const normalized = normalizeText(module.title);
  const selected = moduleBlueprints.find((item) => normalized.includes(item.key));
  return selected ? selected.blueprint : defaultBlueprint;
}

function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function parseSections(value: unknown): LessonSectionData[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((section) => {
      if (!section || typeof section !== "object") {
        return null;
      }

      const title = (section as { title?: unknown }).title;
      const paragraphs = parseStringArray((section as { paragraphs?: unknown }).paragraphs);
      const bullets = parseStringArray((section as { bullets?: unknown }).bullets);

      if (typeof title !== "string" || (paragraphs.length === 0 && bullets.length === 0)) {
        return null;
      }

      return {
        title,
        paragraphs,
        bullets,
      };
    })
    .filter((section): section is LessonSectionData => Boolean(section));
}

function parseAssignment(value: unknown): LessonAssignmentData | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const title = (value as { title?: unknown }).title;
  const durationMinutes = (value as { durationMinutes?: unknown }).durationMinutes;
  const steps = parseStringArray((value as { steps?: unknown }).steps);
  const deliverable = (value as { deliverable?: unknown }).deliverable;
  const evidence = parseStringArray((value as { evidence?: unknown }).evidence);

  if (
    typeof title !== "string" ||
    typeof durationMinutes !== "number" ||
    !Number.isFinite(durationMinutes) ||
    steps.length === 0 ||
    typeof deliverable !== "string"
  ) {
    return null;
  }

  return {
    title,
    durationMinutes,
    steps,
    deliverable,
    evidence: evidence.length > 0 ? evidence : ["Besluitnotitie en bewijsset opgeslagen in QMS-map."],
  };
}

function parseQuestionBank(value: unknown): LessonQuizQuestionData[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((question) => {
      if (!question || typeof question !== "object") {
        return null;
      }

      const id = (question as { id?: unknown }).id;
      const prompt = (question as { prompt?: unknown }).prompt;
      const options = parseStringArray((question as { options?: unknown }).options);
      const correctIndex = (question as { correctIndex?: unknown }).correctIndex;
      const explanation = (question as { explanation?: unknown }).explanation;

      if (
        typeof id !== "string" ||
        typeof prompt !== "string" ||
        options.length < 2 ||
        typeof correctIndex !== "number" ||
        !Number.isInteger(correctIndex) ||
        correctIndex < 0 ||
        correctIndex >= options.length ||
        typeof explanation !== "string"
      ) {
        return null;
      }

      return {
        id,
        prompt,
        options,
        correctIndex,
        explanation,
      };
    })
    .filter((question): question is LessonQuizQuestionData => Boolean(question));
}

function splitSentences(value: string): string[] {
  return value
    .split(/[.!?;]/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

function cleanSentence(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function truncateForOption(value: string, maxLength = 128): string {
  const normalized = cleanSentence(value);
  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength - 3).trim()}...`;
}

function dedupeTexts(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  values.forEach((value) => {
    const normalized = truncateForOption(value);
    if (!normalized) {
      return;
    }

    const key = normalized.toLowerCase();
    if (seen.has(key)) {
      return;
    }

    seen.add(key);
    result.push(normalized);
  });

  return result;
}

function makeQuizQuestion(args: {
  id: string;
  prompt: string;
  correctOption: string;
  distractors: string[];
  explanation: string;
}): LessonQuizQuestionData {
  const fallbackDistractors = [
    "Alleen documenteren zonder opvolging in de praktijk.",
    "Procesafspraken niet koppelen aan eigenaarschap en deadlines.",
    "Alle beslissingen mondeling laten zonder bewijsregistratie.",
    "Verbeteringen uitvoeren zonder managementreview of evaluatie.",
  ];

  const uniqueOptions = dedupeTexts([
    args.correctOption,
    ...args.distractors,
    ...fallbackDistractors,
  ]).slice(0, 4);

  const offset = args.prompt.length % uniqueOptions.length;
  const rotatedOptions = [...uniqueOptions.slice(offset), ...uniqueOptions.slice(0, offset)];
  const normalizedCorrect = truncateForOption(args.correctOption);
  const correctIndex = rotatedOptions.findIndex(
    (option) => option.toLowerCase() === normalizedCorrect.toLowerCase(),
  );

  return {
    id: args.id,
    prompt: cleanSentence(args.prompt),
    options: rotatedOptions,
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
    explanation: cleanSentence(args.explanation),
  };
}

function pickValue(values: string[], index: number, fallback: string): string {
  return values[index] ? values[index] : fallback;
}

function buildLessonQuestionBank(args: {
  module: ModuleSummary;
  lesson: LessonSummary;
  blueprint: ModuleBlueprint;
  body: string;
  sections: LessonSectionData[];
  assignment: LessonAssignmentData;
  checklist: string[];
  keyTakeaways: string[];
}): LessonQuizQuestionData[] {
  const sectionBullets = args.sections.flatMap((section) => section.bullets);
  const sectionTitles = args.sections.map((section) => section.title);
  const phaseOptions = [
    "Fase 1: Voorbereiding en intake",
    "Fase 2: Gap-analyse",
    "Fase 3: Context, beleid en doelstellingen",
    "Fase 4: Risico's, kansen en verbetermaatregelen",
    "Fase 5: Procesontwerp en documentatie",
    "Fase 6: Implementatie en training",
    "Fase 7: Monitoring, interne audit en management review",
    "Fase 8-9: Certificering en continue verbetering",
  ].filter((phase) => phase !== args.blueprint.phase);

  const firstTakeaway = pickValue(
    args.keyTakeaways,
    0,
    pickValue(sectionBullets, 0, args.blueprint.focus[0] ?? "Vertaal normeisen naar praktische uitvoering."),
  );
  const secondTakeaway = pickValue(
    args.keyTakeaways,
    1,
    pickValue(sectionBullets, 1, args.blueprint.focus[1] ?? "Borg duidelijke werkafspraken en opvolging."),
  );
  const thirdTakeaway = pickValue(
    args.keyTakeaways,
    2,
    pickValue(sectionBullets, 2, args.blueprint.focus[2] ?? "Toets effectiviteit met data en reviewmomenten."),
  );

  const defaultChecklist = pickValue(
    args.checklist,
    0,
    "Scope, eigenaar en deadline van dit onderdeel bevestigd.",
  );
  const defaultEvidence = pickValue(
    args.assignment.evidence,
    0,
    "Reviewnotitie met bewijsset en goedkeuring opgeslagen in het QMS.",
  );
  const leadSentence = splitSentences(args.body)[0] ?? args.body;

  return [
    makeQuizQuestion({
      id: "q-1",
      prompt: `Wat is het primaire doel van de les "${args.lesson.title}"?`,
      correctOption: firstTakeaway,
      distractors: [
        secondTakeaway,
        thirdTakeaway,
        pickValue(args.blueprint.pitfalls, 0, "Implementeren zonder duidelijke scope."),
      ],
      explanation:
        "Het lesdoel moet direct bijdragen aan implementatie, eigenaarschap en aantoonbare kwaliteitsverbetering.",
    }),
    makeQuizQuestion({
      id: "q-2",
      prompt: `In welke implementatiefase valt dit onderwerp binnen module "${args.module.title}"?`,
      correctOption: args.blueprint.phase,
      distractors: [phaseOptions[0], phaseOptions[1], phaseOptions[2]],
      explanation:
        "Elke les hoort in een specifieke implementatiefase zodat planning, audits en besluitvorming logisch blijven.",
    }),
    makeQuizQuestion({
      id: "q-3",
      prompt: `Welke activiteit hoort het best bij "${pickValue(sectionTitles, 1, "2. Consultant-aanpak stap voor stap")}"?`,
      correctOption: pickValue(
        args.sections[1]?.bullets ?? [],
        0,
        pickValue(args.blueprint.focus, 1, "Breng huidige situatie en normeis systematisch in kaart."),
      ),
      distractors: [
        pickValue(args.sections[0]?.bullets ?? [], 0, firstTakeaway),
        pickValue(args.sections[3]?.bullets ?? [], 0, pickValue(args.blueprint.pitfalls, 0, "")),
        pickValue(args.sections[2]?.bullets ?? [], 1, pickValue(args.blueprint.deliverables, 1, "")),
      ],
      explanation:
        "De consultant-aanpak beschrijft vooral de praktische uitvoeringsstappen die nodig zijn om van analyse naar resultaat te komen.",
    }),
    makeQuizQuestion({
      id: "q-4",
      prompt: `Welke output is een kern-deliverable van "${args.lesson.title}"?`,
      correctOption: args.assignment.deliverable,
      distractors: [
        pickValue(args.blueprint.deliverables, 0, "Een algemeen verslag zonder acties."),
        pickValue(args.blueprint.deliverables, 1, "Een onvolledige checklist zonder eigenaarschap."),
        pickValue(args.blueprint.deliverables, 2, "Een los document zonder review of goedkeuring."),
      ],
      explanation:
        "Deliverables moeten direct bruikbaar zijn in het QMS en aantonen dat besluiten en acties daadwerkelijk zijn vastgelegd.",
    }),
    makeQuizQuestion({
      id: "q-5",
      prompt: "Welke stap hoort expliciet in de praktijkopdracht van deze les?",
      correctOption: pickValue(
        args.assignment.steps,
        0,
        "Breng de huidige werkwijze in kaart met proceseigenaren.",
      ),
      distractors: [
        "Sla interviews over en gebruik alleen bestaande templates.",
        "Wacht met acties tot na de certificeringsaudit.",
        "Laat eigenaarschap onbenoemd om tijd te besparen.",
      ],
      explanation:
        "De praktijkopdracht stuurt op analyse met betrokken proceseigenaren en directe vertaling naar concrete verbeteracties.",
    }),
    makeQuizQuestion({
      id: "q-6",
      prompt: "Welke controle hoort bij de afrondingschecklist van deze les?",
      correctOption: defaultChecklist,
      distractors: [
        "Alleen de consultant mag besluiten vastleggen in het systeem.",
        "Eerst certificeren, daarna pas eigenaarschap bepalen.",
        "Resultaten hoeven niet besproken te worden in reviewmomenten.",
      ],
      explanation:
        "De checklist borgt dat scope, verantwoordelijkheden en evidence aantoonbaar op orde zijn voor audit en interne sturing.",
    }),
    makeQuizQuestion({
      id: "q-7",
      prompt: "Wat is een veelvoorkomende valkuil in dit lesonderdeel?",
      correctOption: pickValue(
        args.blueprint.pitfalls,
        0,
        "Te veel documenteren zonder procesimpact.",
      ),
      distractors: [
        pickValue(args.blueprint.focus, 0, ""),
        pickValue(args.blueprint.focus, 1, ""),
        pickValue(args.blueprint.deliverables, 0, ""),
      ],
      explanation:
        "Het herkennen van valkuilen helpt om de implementatie praktisch, effectief en beheersbaar te houden.",
    }),
    makeQuizQuestion({
      id: "q-8",
      prompt: "Welke evidence toont aan dat de lesuitkomst echt is geborgd?",
      correctOption: defaultEvidence,
      distractors: [
        pickValue(args.checklist, 1, "Checklist zonder onderbouwing."),
        pickValue(args.checklist, 2, "Mondelinge update zonder documentatie."),
        "Geen evidence nodig zolang het team aangeeft dat het goed gaat.",
      ],
      explanation:
        "Evidence moet herleidbaar zijn naar besluit, uitvoering en verificatie zodat auditors en management de effectiviteit kunnen vaststellen.",
    }),
    makeQuizQuestion({
      id: "q-9",
      prompt: `Je start morgen opnieuw met "${args.lesson.title}". Welke aanpak past het best bij ISO 9001?`,
      correctOption:
        "Werk met een vaste cyclus van analyse, implementatie, review en aantoonbare opvolging.",
      distractors: [
        truncateForOption(leadSentence),
        "Focus alleen op certificaatmomenten en niet op dagelijkse procesverbetering.",
        "Laat verbeteracties open zonder eigenaar zolang de planning nog loopt.",
      ],
      explanation:
        "ISO 9001 vraagt om een consistente PDCA-aanpak met eigenaarschap, meetbaarheid en continue verbetering.",
    }),
  ];
}

function buildLessonSections(
  module: ModuleSummary,
  lesson: LessonSummary,
  body: string,
  blueprint: ModuleBlueprint,
): LessonSectionData[] {
  const sentences = splitSentences(body);
  const leadSentence = sentences[0] ?? body;
  const supportSentence = sentences[1] ?? `${lesson.title} vraagt aantoonbare keuzes en borging.`;

  return [
    {
      title: "1. Doel en context",
      paragraphs: [
        `${leadSentence}.`,
        `Dit onderdeel valt binnen ${blueprint.phase.toLowerCase()} en sluit aan op module "${module.title}".`,
      ],
      bullets: [
        blueprint.focus[0] ?? "Bepaal waarom dit onderdeel cruciaal is voor ISO 9001.",
        supportSentence,
        "Koppel dit onderwerp aan strategische doelstellingen en klantwaarde.",
      ],
    },
    {
      title: "2. Consultant-aanpak stap voor stap",
      paragraphs: [
        "Werk met een vaste ritmiek: analyse, besluit, implementatie en borging.",
        "Leg gedurende het traject expliciet vast wie verantwoordelijk is en welke deadlines gelden.",
      ],
      bullets: [
        blueprint.focus[1] ?? "Breng huidige werkwijze en normeis naast elkaar in kaart.",
        blueprint.focus[2] ?? "Vertaal analyse naar concrete verbeteracties.",
        "Plan terugkoppeling met management en proceseigenaren op vaste momenten.",
      ],
    },
    {
      title: "3. Deliverables en bewijsvoering",
      paragraphs: [
        "Elke les moet resulteren in bruikbare output die direct in het QMS kan worden opgenomen.",
        "Gebruik versiebeheer en duidelijk eigenaarschap voor alle op te leveren stukken.",
      ],
      bullets: [
        blueprint.deliverables[0] ?? "Documenteer besluit en onderbouwing.",
        blueprint.deliverables[1] ?? "Koppel acties aan eigenaar en planning.",
        blueprint.deliverables[2] ?? "Borg review en goedkeuring in audittrail.",
      ],
    },
    {
      title: "4. Valkuilen en kwaliteitschecks",
      paragraphs: [
        "Voorkom dat het traject verandert in een papieren exercitie zonder procesimpact.",
        "Toets periodiek of de afgesproken werkwijze daadwerkelijk wordt toegepast op de werkvloer.",
      ],
      bullets: [
        blueprint.pitfalls[0] ?? "Voorkom over-documentatie zonder toepassing.",
        blueprint.pitfalls[1] ?? "Borg managementcommitment gedurende het hele traject.",
        blueprint.pitfalls[2] ?? "Laat de organisatie zelf eigenaar blijven van uitvoering en verbeteringen.",
      ],
    },
  ];
}

function buildLessonAssignment(
  lesson: LessonSummary,
  blueprint: ModuleBlueprint,
): LessonAssignmentData {
  const baseDuration = lesson.durationMinutes ?? 30;

  return {
    title: `Praktijkopdracht: ${lesson.title}`,
    durationMinutes: Math.max(45, baseDuration + 20),
    steps: [
      "Breng de huidige werkwijze van de organisatie in kaart met betrokken proceseigenaren.",
      "Werk de gewenste situatie uit en benoem minimaal drie concrete verbeteracties.",
      "Leg beslissingen en risico's vast en plan een reviewmoment met management.",
      "Werk het resultaat bij in het QMS met eigenaar, deadline en bewijsvereisten.",
    ],
    deliverable: `Oplevering: werkdocument + besluitnotitie voor "${lesson.title}" met aantoonbare opvolging.`,
    evidence: [
      blueprint.deliverables[0] ?? "Eerste conceptdocument opgeslagen in QMS.",
      blueprint.deliverables[1] ?? "Actielijst met eigenaar en deadline.",
      "Reviewnotitie met goedkeuring of bijsturing door management.",
    ],
  };
}

function buildStructuredTextContent(
  module: ModuleSummary,
  lesson: LessonSummary,
  blueprint: ModuleBlueprint,
): Record<string, unknown> {
  const existingBody = typeof lesson.content.body === "string" ? lesson.content.body.trim() : "";
  const body =
    existingBody.length > 0
      ? `${existingBody} Deze les behandelt dit onderwerp als consultant-werkpakket met concrete output en toetsbare bewijsvoering.`
      : `Deze les behandelt ${lesson.title.toLowerCase()} binnen ${module.title.toLowerCase()} met focus op praktische implementatie.`;

  const sections = parseSections(lesson.content.sections);
  const assignment = parseAssignment(lesson.content.assignment);
  const checklist = parseStringArray(lesson.content.checklist);
  const keyTakeaways = parseStringArray(lesson.content.keyTakeaways);
  const normalizedSections = sections.length > 0 ? sections : buildLessonSections(module, lesson, body, blueprint);
  const normalizedAssignment = assignment ?? buildLessonAssignment(lesson, blueprint);
  const normalizedChecklist =
    checklist.length > 0
      ? checklist
      : [
          "Scope, eigenaar en deadline van dit onderdeel bevestigd.",
          "Benodigde documentatie of registraties zijn opgesteld en versiebeheerd.",
          "Resultaat is besproken in teamoverleg of managementreview.",
        ];
  const normalizedTakeaways =
    keyTakeaways.length > 0
      ? keyTakeaways
      : [
          blueprint.focus[0] ?? "Vertaal normeisen naar concrete uitvoering.",
          blueprint.focus[1] ?? "Maak eigenaarschap en opvolging expliciet.",
          blueprint.focus[2] ?? "Borg resultaat met periodieke evaluatie.",
        ];
  const existingQuestionBank = parseQuestionBank(lesson.content.questionBank);
  const normalizedQuestionBank =
    existingQuestionBank.length === 9
      ? existingQuestionBank
      : buildLessonQuestionBank({
          module,
          lesson,
          blueprint,
          body,
          sections: normalizedSections,
          assignment: normalizedAssignment,
          checklist: normalizedChecklist,
          keyTakeaways: normalizedTakeaways,
        });

  return {
    ...lesson.content,
    body,
    phase: blueprint.phase,
    sections: normalizedSections,
    assignment: normalizedAssignment,
    checklist: normalizedChecklist,
    keyTakeaways: normalizedTakeaways,
    questionBank: normalizedQuestionBank,
    quizConfig: {
      questionsPerAttempt: 3,
      passScorePercent: 67,
      totalQuestionPool: 9,
    },
  };
}

function createFallbackSlideDeck(
  title: string,
  body: string,
  sections: LessonSectionData[],
): SlideDeckData {
  const headings = ["Context", "Aanpak", "Toepassing", "Actiepunten"];
  const slides: SlideDeckItem[] = [];

  if (sections.length > 0) {
    sections.slice(0, 4).forEach((section) => {
      const sectionBullets = section.bullets.slice(0, 3);
      const fallbackBullets = section.paragraphs.slice(0, 3);
      const bullets = sectionBullets.length > 0 ? sectionBullets : fallbackBullets;

      if (bullets.length > 0) {
        slides.push({
          heading: section.title,
          bullets,
        });
      }
    });
  }

  if (slides.length === 0) {
    const rawSentences = splitSentences(body);
    for (let index = 0; index < rawSentences.length; index += 3) {
      const chunk = rawSentences.slice(index, index + 3);
      if (chunk.length === 0) {
        continue;
      }

      slides.push({
        heading: headings[Math.min(slides.length, headings.length - 1)] ?? `Kernpunt ${slides.length + 1}`,
        bullets: chunk,
      });
    }
  }

  if (slides.length === 0) {
    slides.push({
      heading: "Kernpunten",
      bullets: [body],
    });
  }

  while (slides.length < 4) {
    slides.push({
      heading: headings[Math.min(slides.length, headings.length - 1)] ?? `Kernpunt ${slides.length + 1}`,
      bullets: [
        `Vertaal "${title}" naar je eigen organisatiecontext.`,
        "Bepaal eigenaarschap, planning en meetmethode voor uitvoering.",
        "Leg bewijs vast zodat voortgang toetsbaar blijft in audits en reviews.",
      ],
    });
  }

  slides.push({
    heading: "Actie voor de cursist",
    bullets: [
      `Werk "${title}" uit naar drie concrete acties voor je eigen organisatie.`,
      "Koppel elke actie aan een eigenaar en realistische deadline.",
      "Bespreek de acties in het eerstvolgende teamoverleg of reviewmoment.",
    ],
    note: "Gebruik deze slide voor praktijktransfer in de training.",
  });

  return {
    title,
    objective: `Na deze les kun je de kern van "${title}" direct toepassen in een ISO 9001 implementatie.`,
    slides,
  };
}

function enrichModulesWithLearningContent(modules: ModuleSummary[]): ModuleSummary[] {
  return modules.map((module) => {
    const blueprint = resolveModuleBlueprint(module);

    return {
      ...module,
      lessons: module.lessons.map((lesson) => {
        if (lesson.type !== "text") {
          const existingQuestionBank = parseQuestionBank(lesson.content.questionBank);
          const fallbackBody =
            typeof lesson.content.body === "string" && lesson.content.body.trim().length > 0
              ? lesson.content.body
              : `Deze les "${lesson.title}" ondersteunt de implementatie van ISO 9001 binnen module "${module.title}".`;
          const fallbackSections = buildLessonSections(module, lesson, fallbackBody, blueprint);
          const fallbackAssignment = buildLessonAssignment(lesson, blueprint);
          const fallbackChecklist = [
            "Belangrijkste inzichten uit dit lesonderdeel zijn besproken met het team.",
            "Documentatie of downloads uit dit onderdeel zijn opgeslagen op de juiste plek.",
            "Afspraken over vervolgacties zijn gekoppeld aan eigenaar en deadline.",
          ];
          const fallbackTakeaways = [
            blueprint.focus[0] ?? "Vertaal dit lesonderdeel naar een concrete procesactie.",
            blueprint.focus[1] ?? "Bepaal eigenaarschap voor uitvoering.",
            blueprint.focus[2] ?? "Borg opvolging in reviewmomenten.",
          ];

          return {
            ...lesson,
            content: {
              ...lesson.content,
              questionBank:
                existingQuestionBank.length === 9
                  ? existingQuestionBank
                  : buildLessonQuestionBank({
                      module,
                      lesson,
                      blueprint,
                      body: fallbackBody,
                      sections: fallbackSections,
                      assignment: fallbackAssignment,
                      checklist: fallbackChecklist,
                      keyTakeaways: fallbackTakeaways,
                    }),
              quizConfig: {
                questionsPerAttempt: 3,
                passScorePercent: 67,
                totalQuestionPool: 9,
              },
            },
          };
        }

        const structuredContent = buildStructuredTextContent(module, lesson, blueprint);
        const body = typeof structuredContent.body === "string" ? structuredContent.body : "";
        const hasSlideDeck = structuredContent.slideDeck && typeof structuredContent.slideDeck === "object";
        const sections = parseSections(structuredContent.sections);

        return {
          ...lesson,
          content: hasSlideDeck
            ? structuredContent
            : {
                ...structuredContent,
                slideDeck: createFallbackSlideDeck(lesson.title, body, sections),
              },
        };
      }),
    };
  });
}

const demoModulesWithSlides = enrichModulesWithLearningContent(demoModules);

function calculateProgress(modules: ModuleSummary[]) {
  const lessons = modules.flatMap((module) => module.lessons);
  const totalLessons = lessons.length;
  const completedLessons = lessons.filter((lesson) => lesson.progressPercent >= 100).length;
  const overallProgress =
    totalLessons === 0
      ? 0
      : Math.round(
          lessons.reduce((accumulator, lesson) => accumulator + lesson.progressPercent, 0) /
            totalLessons,
        );

  return { overallProgress, completedLessons, totalLessons };
}

function normalizeAssignmentStatus(value: unknown): "draft" | "submitted" | "needs_changes" | "reviewed" {
  if (value === "submitted" || value === "needs_changes" || value === "reviewed") {
    return value;
  }

  return "draft";
}

export async function getDashboardCoursesData(
  auth: AuthContext | null,
): Promise<DashboardCoursesData> {
  if (!isSupabaseConfigured()) {
    return {
      enrolled: [
        {
          id: DEMO_COURSE_ID,
          slug: "implementatietraining-iso-9001",
          title: "Implementatietraining ISO 9001",
          description: DEMO_COURSE_DESCRIPTION,
          priceCents: 24900,
          isEnrolled: true,
        },
      ],
      catalog: [
        {
          id: DEMO_COURSE_ID,
          slug: "implementatietraining-iso-9001",
          title: "Implementatietraining ISO 9001",
          description: DEMO_COURSE_DESCRIPTION,
          priceCents: 24900,
          isEnrolled: true,
        },
      ],
    };
  }

  const admin = getSupabaseAdminClient();

  const { data: coursesRaw } = await admin
    .from("courses")
    .select("id,slug,title,description,price_cents")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  const enrolledSet = new Set<string>();
  if (auth) {
    const { data: enrollmentsRaw } = await admin
      .from("enrollments")
      .select("course_id")
      .eq("user_id", auth.userId)
      .eq("status", "active");

    (enrollmentsRaw ?? []).forEach((item) => {
      enrolledSet.add(String(item.course_id));
    });
  }

  const mapped = (coursesRaw ?? []).map((course) => ({
    id: String(course.id),
    slug: String(course.slug),
    title: String(course.title),
    description: course.description ? String(course.description) : null,
    priceCents: Number(course.price_cents),
    isEnrolled: enrolledSet.has(String(course.id)),
  }));

  return {
    enrolled: mapped.filter((course) => course.isEnrolled),
    catalog: mapped,
  };
}

export async function getCourseWorkspaceData(
  courseId: string,
  auth: AuthContext | null,
): Promise<CourseWorkspaceData | null> {
  if (!isSupabaseConfigured()) {
    if (courseId !== DEMO_COURSE_ID) {
      return null;
    }

    const progress = calculateProgress(demoModulesWithSlides);

    return {
      course: {
        id: DEMO_COURSE_ID,
        title: "Implementatietraining ISO 9001",
        description: DEMO_COURSE_DESCRIPTION,
        priceCents: 24900,
        isEnrolled: true,
      },
      modules: demoModulesWithSlides,
      discussions: demoDiscussions,
      overallProgress: progress.overallProgress,
      completedLessons: progress.completedLessons,
      totalLessons: progress.totalLessons,
    };
  }

  const admin = getSupabaseAdminClient();

  const { data: courseRaw, error: courseError } = await admin
    .from("courses")
    .select("id,title,description,price_cents")
    .eq("id", courseId)
    .eq("status", "published")
    .maybeSingle();

  if (courseError || !courseRaw) {
    return null;
  }

  const { data: modulesRaw } = await admin
    .from("modules")
    .select("id,title,order_index")
    .eq("course_id", courseId)
    .order("order_index", { ascending: true });

  const moduleIds = (modulesRaw ?? []).map((module) => String(module.id));

  const { data: lessonsRaw } = await admin
    .from("lessons")
    .select("id,module_id,title,type,order_index,duration_minutes,content")
    .in("module_id", moduleIds.length > 0 ? moduleIds : ["00000000-0000-0000-0000-000000000000"])
    .order("order_index", { ascending: true });

  const progressByLesson = new Map<string, number>();
  const noteByLesson = new Map<string, string>();
  const assignmentByLesson = new Map<
    string,
    {
      id: string;
      status: "draft" | "submitted" | "needs_changes" | "reviewed";
      submissionText: string;
      submissionLink: string | null;
      commentText: string | null;
      feedbackText: string | null;
      submittedAt: string | null;
      reviewedAt: string | null;
      updatedAt: string;
    }
  >();
  let isEnrolled = false;

  if (auth) {
    const { data: enrollmentRaw } = await admin
      .from("enrollments")
      .select("id")
      .eq("course_id", courseId)
      .eq("user_id", auth.userId)
      .eq("status", "active")
      .maybeSingle();

    isEnrolled = Boolean(enrollmentRaw);

    const lessonIds = (lessonsRaw ?? []).map((lesson) => String(lesson.id));

    const { data: progressRaw } = await admin
      .from("lesson_progress")
      .select("lesson_id,progress_percent")
      .eq("user_id", auth.userId)
      .in("lesson_id", lessonIds.length > 0 ? lessonIds : ["00000000-0000-0000-0000-000000000000"]);

    (progressRaw ?? []).forEach((item) => {
      progressByLesson.set(String(item.lesson_id), Number(item.progress_percent));
    });

    const { data: notesRaw } = await admin
      .from("notes")
      .select("lesson_id,note_text")
      .eq("user_id", auth.userId)
      .in("lesson_id", lessonIds.length > 0 ? lessonIds : ["00000000-0000-0000-0000-000000000000"]);

    (notesRaw ?? []).forEach((item) => {
      noteByLesson.set(String(item.lesson_id), String(item.note_text));
    });

    const { data: assignmentsRaw, error: assignmentsError } = await admin
      .from("lesson_assignments")
      .select(
        "id,lesson_id,status,submission_text,submission_link,comment_text,feedback_text,submitted_at,reviewed_at,updated_at",
      )
      .eq("user_id", auth.userId)
      .in("lesson_id", lessonIds.length > 0 ? lessonIds : ["00000000-0000-0000-0000-000000000000"]);

    if (!assignmentsError) {
      (assignmentsRaw ?? []).forEach((item) => {
        assignmentByLesson.set(String(item.lesson_id), {
          id: String(item.id),
          status: normalizeAssignmentStatus(item.status),
          submissionText: String(item.submission_text),
          submissionLink: item.submission_link ? String(item.submission_link) : null,
          commentText: item.comment_text ? String(item.comment_text) : null,
          feedbackText: item.feedback_text ? String(item.feedback_text) : null,
          submittedAt: item.submitted_at ? String(item.submitted_at) : null,
          reviewedAt: item.reviewed_at ? String(item.reviewed_at) : null,
          updatedAt: String(item.updated_at),
        });
      });
    }
  }

  const lessonsByModule = new Map<string, LessonSummary[]>();
  (lessonsRaw ?? []).forEach((lesson) => {
    const moduleId = String(lesson.module_id);
    const current = lessonsByModule.get(moduleId) ?? [];

    current.push({
      id: String(lesson.id),
      moduleId,
      title: String(lesson.title),
      type: String(lesson.type),
      orderIndex: Number(lesson.order_index),
      durationMinutes: lesson.duration_minutes ? Number(lesson.duration_minutes) : null,
      content:
        lesson.content && typeof lesson.content === "object"
          ? (lesson.content as Record<string, unknown>)
          : {},
      progressPercent: progressByLesson.get(String(lesson.id)) ?? 0,
      noteText: noteByLesson.get(String(lesson.id)) ?? null,
      assignmentSubmission: assignmentByLesson.get(String(lesson.id)) ?? null,
    });

    lessonsByModule.set(moduleId, current);
  });

  const modules: ModuleSummary[] = (modulesRaw ?? []).map((module) => ({
    id: String(module.id),
    title: String(module.title),
    orderIndex: Number(module.order_index),
    lessons:
      (lessonsByModule.get(String(module.id)) ?? []).sort(
        (a, b) => a.orderIndex - b.orderIndex,
      ),
  }));
  const enrichedModules = enrichModulesWithLearningContent(modules);

  const { data: discussionsRaw } = await admin
    .from("discussion_threads")
    .select("id,title,status,created_at")
    .eq("course_id", courseId)
    .order("created_at", { ascending: false })
    .limit(10);

  const threadIds = (discussionsRaw ?? []).map((thread) => String(thread.id));

  const postsCountByThread = new Map<string, number>();
  if (threadIds.length > 0) {
    const { data: postsRaw } = await admin
      .from("discussion_posts")
      .select("thread_id")
      .in("thread_id", threadIds);

    (postsRaw ?? []).forEach((post) => {
      const threadId = String(post.thread_id);
      postsCountByThread.set(threadId, (postsCountByThread.get(threadId) ?? 0) + 1);
    });
  }

  const progress = calculateProgress(enrichedModules);

  return {
    course: {
      id: String(courseRaw.id),
      title: String(courseRaw.title),
      description: courseRaw.description ? String(courseRaw.description) : null,
      priceCents: Number(courseRaw.price_cents),
      isEnrolled,
    },
    modules: enrichedModules,
    discussions: (discussionsRaw ?? []).map((thread) => ({
      id: String(thread.id),
      title: String(thread.title),
      status: String(thread.status),
      createdAt: String(thread.created_at),
      postsCount: postsCountByThread.get(String(thread.id)) ?? 0,
    })),
    overallProgress: progress.overallProgress,
    completedLessons: progress.completedLessons,
    totalLessons: progress.totalLessons,
  };
}
