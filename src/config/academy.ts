/**
 * ============================================================================
 * YOUVO AI ACADEMY — CENTRAL CONTENT & CONFIGURATION FILE
 * ============================================================================
 * Edit all text, cohort status, dates, seat limits, pricing, syllabus modules,
 * instructor details, example/student projects, FAQs, and legal details here.
 *
 * Set NEXT_PUBLIC_DRAFT_MODE=true in `.env.local` while filling out drafts.
 * Leave it unset or false in production so dev hints never appear to visitors.
 * ============================================================================
 */

export const IS_DRAFT_MODE = process.env.NEXT_PUBLIC_DRAFT_MODE === "true";

export type CourseId = "essentials" | "mastery";
export type HeroModelVariant = "neuralCore" | "legacy";
export type PathModelVariant = "stairs" | "neuralCore";
export type FinalModelVariant = "field" | "dome" | "doorway" | "neuralCore" | "none";
export type PathStepStyle = "marble" | "lattice";
export interface PathStepConfig {
  label: string;
  style: PathStepStyle;
}
export type ConnectorStyle = "docks" | "legacy";
export type MarqueeStyleVariant = "ivoryRail" | "graphite";
export type ApproachStyleVariant = "pathRows" | "legacy";
export type ApproachIntroStyleVariant = "versus" | "timeline" | "legacy";

export type ToolIconKey =
  | "brand-openai"
  | "brand-claude"
  | "brand-gemini"
  | "brand-n8n"
  | "brand-python"
  | "terminal"
  | "plug-zap"
  | "database"
  | "scan-search"
  | "bot"
  | "gauge"
  | "rocket";

export interface ToolMarqueeItem {
  name: string;
  icon: ToolIconKey;
}

export interface HeroFloatingCard {
  id: string;
  label: string;
  sublabel: string;
  iconName:
    | "terminal"
    | "layers"
    | "workflow"
    | "bot"
    | "clapperboard"
    | "message-square-text";
  /** Screen-space dock angle from model center (135=up-left, 90=top, 45=up-right, 225=down-left, 270=bottom, 315=down-right) */
  dockAngle: number;
  /** Which card edge faces the model and anchors the 6px Volt port */
  portSide: "top" | "bottom" | "left" | "right";
  /** Positioned strictly in outer corners >=24px clear of The Orbit sphere */
  positionClass: string;
  /** Pointer parallax depth in px (max 12px) */
  depth: number;
  floatDelay: number;
  /** Slow idle float period in seconds (6-9s) */
  floatPeriod: number;
  /** Whether this card is active in the hero Docks system */
  enabled: boolean;
}

export interface FactCounterItem {
  id: string;
  valueDisplay: string;
  label: string;
}

export interface ApproachVersusCard {
  label: string;
  title: string;
  summary: string;
  rows: string[];
}

export function resolveConfigCopy(
  value: string | null | undefined,
  fallback?: string | null
): string | null {
  if (IS_DRAFT_MODE) {
    return value && value.trim().length > 0 ? value : fallback ?? null;
  }
  if (!value || value.trim().length === 0) {
    return fallback && fallback.trim().length > 0 && !/\[[^\]]+\]/.test(fallback)
      ? fallback
      : null;
  }
  if (/\[[^\]]+\]/.test(value)) {
    return fallback && fallback.trim().length > 0 && !/\[[^\]]+\]/.test(fallback)
      ? fallback
      : null;
  }
  return value;
}

export interface CourseConfig {
  id: CourseId;
  number: string;
  badge: string;
  title: string;
  tagline: string;
  audience: string;
  notForYouNote?: string;
  prerequisite: string | null;
  duration: string;
  format: string;
  nextStartDate: string;
  /** Optional ISO-8601 cohort start date/time. Countdown stays hidden when null or empty. */
  cohortStartIso: string | null;
  /** Optional total seat count. Seats-left bar stays hidden unless both totalSeats and seatsLeft are set. */
  totalSeats: number | null;
  /** Optional remaining seats count. Never faked; bar stays hidden when null. */
  seatsLeft: number | null;
  inclusionsLine: string;
  refundLine: string;
  paymentOptionsLine: string;
  priceDisplay: string;
  priceInr: number;
  priceUsd: number;
  outcomes: string[];
  ctaLabel: string;
}

export interface CurriculumModule {
  id: string;
  week: string;
  title: string;
  description: string;
  youllMake: string;
  topics: string[];
}

export interface MethodStep {
  number: string;
  label: string;
  title: string;
  description: string;
  descriptionFallback?: string;
  detail: string;
  detailFallback?: string;
  iconName: "video" | "code" | "users" | "award";
}

export interface ExampleProjectItem {
  id: string;
  courseLabel: string;
  title: string;
  problem: string;
  tools: string;
  whatYouLearn: string;
  mediaSlotNote: string;
  imagePath: string | null;
}

export interface StudentWorkItem {
  id: string;
  courseLabel: string;
  title: string;
  summary: string;
  quote: string;
  studentName: string;
  studentRole: string;
  projectUrl?: string;
  imagePath?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const ACADEMY_CONFIG = {
  brand: {
    name: "YouVo",
    subname: "AI ACADEMY",
    fullName: "YouVo AI Academy",
    tagline: "Live AI courses, from your first prompt to a shipped product.",
    domain: "https://youvo.ai",
    contactEmail: "hello@youvo.ai",
    whatsappUrl: "https://wa.me/910000000000" as string, // Replace with your WhatsApp number link
    copyrightYear: "2026",
  },

  /** Toggle hero 3D centerpiece between "neuralCore" and archived "legacy" model */
  heroModel: "neuralCore" as HeroModelVariant,

  /** Toggle "The path" card 3D model between "stairs" and "neuralCore" */
  pathModel: "stairs" as PathModelVariant,

  /** Toggle Final CTA 3D model between "field", "dome", "doorway", "neuralCore", and "none" */
  finalModel: "field" as FinalModelVariant,

  /** Step definitions for "The path" card staircase & stepper (order matches stepper) */
  pathSteps: [
    { label: "Mental models", style: "marble" },
    { label: "No-code workflows", style: "marble" },
    { label: "APIs and RAG", style: "lattice" },
    { label: "Shipped apps", style: "lattice" },
  ] satisfies PathStepConfig[],

  /** Toggle hero card connectors between "docks" and archived "legacy" ring+satellites+lines */
  connectorStyle: "docks" as ConnectorStyle,

  /** Toggle hero tools marquee between "ivoryRail" and full-width "graphite" band */
  marqueeStyle: "ivoryRail" as MarqueeStyleVariant,

  /** Toggle the "What you can check before you pay" trust block in Approach */
  showTrustStrip: false as boolean,

  /** Toggle the first half of Approach between "versus", archived "timeline", and archived "legacy" sticky card */
  approachIntroStyle: "versus" as ApproachIntroStyleVariant,

  /** Toggle the subtle decision link line under the Approach versus cards */
  approachCtaLine: true as boolean,

  /** Toggle the second half of Approach between calm "pathRows" and archived "legacy" cards+panel */
  approachStyle: "legacy" as ApproachStyleVariant,

  /** Toggle cohortOpen to false to switch all CTAs & enrollment form to "Join waitlist" mode */
  cohort: {
    isOpen: true,
    freeIntroSession: {
      enabled: true,
      label: "Not ready? Join the free intro session",
      href: "#courses",
    },
  },

  seo: {
    title: "YouVo AI Academy — Where Power Meets Intelligence",
    description:
      "Two live courses. In AI Essentials you learn to use AI properly, no code needed. In AI Mastery you learn to build with it and ship.",
    keywords: [
      "YouVo AI Academy",
      "AI Essentials",
      "AI Mastery",
      "Live AI courses",
      "Prompt engineering",
      "RAG chatbot",
      "AI agents",
    ],
  },

  nav: {
    links: [
      { label: "Courses", href: "#courses" },
      { label: "Curriculum", href: "#curriculum" },
      { label: "Method", href: "#method" },
      { label: "Instructor", href: "#instructor" },
      { label: "FAQ", href: "#faq" },
    ],
    ctaLabel: "Enroll",
    waitlistLabel: "Join waitlist",
  },

  hero: {
    eyebrow: "[Founding cohort · starts DD Mon · N seats]",
    headlineLine1: "Where power",
    headlineLine2Prefix: "meets ",
    headlineLine2Italic: "intelligence.",
    subheadline:
      "Two live courses. In AI Essentials you learn to use AI properly, no code needed. In AI Mastery you learn to build with it and ship.",
    primaryCta: "See the courses",
    secondaryCta: "Watch intro",
    trustRow: "Small live cohorts · Max [N] seats · Taught by [Your name]",
    introModal: {
      eyebrow: "00 — Intro",
      title: "Inside YouVo AI Academy",
      /** Optional YouTube/Vimeo/Loom embed URL (e.g. "https://www.youtube.com/embed/VIDEO_ID") */
      videoEmbedUrl: null as string | null,
      draftHint:
        "Draft note: Set hero.introModal.videoEmbedUrl in src/config/academy.ts to embed a 60–90 second welcome video.",
      highlights: [
        "Why I split the academy into Essentials (no code) and Mastery (shipping products)",
        "How every live session ends with a working project instead of passive slides",
        "How your assignments and capstone get direct feedback",
      ],
    },
    floatingCards: [
      {
        id: "prompt-engineering",
        label: "Prompt engineering",
        sublabel: "Reusable patterns",
        iconName: "terminal",
        dockAngle: 135,
        portSide: "bottom",
        positionClass: "top-0 left-0",
        depth: 5,
        floatDelay: 0,
        floatPeriod: 6.6,
        enabled: true,
      },
      {
        id: "build-ai-apps",
        label: "Build AI apps",
        sublabel: "APIs, RAG and apps",
        iconName: "layers",
        dockAngle: 45,
        portSide: "bottom",
        positionClass: "top-0 right-0",
        depth: 12,
        floatDelay: 1.4,
        floatPeriod: 7.4,
        enabled: true,
      },
      {
        id: "automation",
        label: "Automation",
        sublabel: "No-code workflows",
        iconName: "workflow",
        dockAngle: 225,
        portSide: "top",
        positionClass: "bottom-0 left-0",
        depth: 8,
        floatDelay: 2.6,
        floatPeriod: 8.6,
        enabled: true,
      },
      {
        id: "ai-agents",
        label: "AI agents",
        sublabel: "Tools and guardrails",
        iconName: "bot",
        dockAngle: 315,
        portSide: "top",
        positionClass: "bottom-0 right-0",
        depth: 10,
        floatDelay: 0.9,
        floatPeriod: 7.9,
        enabled: true,
      },
      {
        id: "ai-content-creation",
        label: "AI content creation",
        sublabel: "Images, videos and more",
        iconName: "clapperboard",
        dockAngle: 90,
        portSide: "bottom",
        positionClass: "top-0 left-1/2 -translate-x-1/2",
        depth: 7,
        floatDelay: 0.7,
        floatPeriod: 7.1,
        enabled: true,
      },
      {
        id: "ai-chatbots",
        label: "AI chatbots",
        sublabel: "Answers from your docs",
        iconName: "message-square-text",
        dockAngle: 270,
        portSide: "top",
        positionClass: "bottom-0 left-1/2 -translate-x-1/2",
        depth: 6,
        floatDelay: 1.8,
        floatPeriod: 8.1,
        enabled: true,
      },
    ] satisfies HeroFloatingCard[],
  },

  toolsMarquee: {
    label: "What you'll work with",
    items: [
      { name: "ChatGPT", icon: "brand-openai" },
      { name: "Claude", icon: "brand-claude" },
      { name: "Gemini", icon: "brand-gemini" },
      { name: "n8n", icon: "brand-n8n" },
      { name: "Python", icon: "brand-python" },
      { name: "Prompt systems", icon: "terminal" },
      { name: "LLM APIs", icon: "plug-zap" },
      { name: "RAG pipelines", icon: "database" },
      { name: "Vector search", icon: "scan-search" },
      { name: "AI agents", icon: "bot" },
      { name: "Evaluations", icon: "gauge" },
      { name: "Deployment", icon: "rocket" },
    ] satisfies ToolMarqueeItem[],
  },

  approach: {
    sectionLabel: "01 — Approach",
    versus: {
      headlinePrefix: "Two ways to learn AI. I teach the ",
      headlineItalic: "second.",
      lead: "Tutorials show you what a tool can do. A live class shows you how to think with it, and you build something before you leave.",
      leftCard: {
        label: "THE USUAL WAY",
        title: "Tutorials and tool-hopping",
        summary: "Watch a video · Try it once · Forget it",
        rows: [
          "Prompt tricks that stop working when a model updates",
          "Videos you watch but never build from",
          "Nobody checks your work or answers your questions",
          "Half-finished projects and nothing to show for them",
        ],
      } satisfies ApproachVersusCard,
      rightCard: {
        label: "THE YOUVO WAY",
        title: "Live, hands-on, reviewed",
        summary: "Learn live · Build it · Get feedback",
        rows: [
          "Understand how the models work, so you can tell when they will fail",
          "Build something real in every module, live with me",
          "Get written feedback on what you make",
          "Finish with a capstone and a certificate anyone can verify",
        ],
      } satisfies ApproachVersusCard,
      vsLabel: "VS",
      ctaLine: {
        prompt: "Start with AI Essentials, or go straight to AI Mastery.",
        coursesLinkLabel: "See the courses",
        quizLinkLabel: "Take the 3-question quiz",
      },
    },
    facts: [
      {
        id: "fact-courses",
        valueDisplay: "2",
        label: "courses, one path",
      },
      {
        id: "fact-seats",
        valueDisplay: "[N]",
        label: "seats per cohort",
      },
      {
        id: "fact-sessions",
        valueDisplay: "[N]",
        label: "live sessions per course",
      },
    ] satisfies FactCounterItem[],
  },

  courses: {
    sectionLabel: "02 — Courses",
    headingLine1: "Two courses. Start",
    headingLine2Italic: "where you are.",
    subheading:
      "Never gone past ChatGPT? Start with Essentials. Comfortable with basic Python? Go straight to Mastery.",
    bridge: {
      title: "The path",
      description:
        "Essentials gives you the mental model and the no-code skills. Mastery turns them into code, APIs and apps other people can use.",
    },
    items: [
      {
        id: "essentials",
        number: "01",
        badge: "[ Basic ]",
        title: "AI Essentials",
        tagline:
          "Use AI properly and automate the boring parts of your work. No coding.",
        audience:
          "Students, freelancers, founders, marketers and working professionals who've tried ChatGPT and want better, more reliable results.",
        notForYouNote:
          "Not for you if you already call APIs from code. Start with Mastery.",
        prerequisite: null,
        duration: "[N] weeks",
        format: "Live sessions · recordings · feedback",
        nextStartDate: "Starts [DD Mon]",
        cohortStartIso: null,
        totalSeats: null,
        seatsLeft: null,
        inclusionsLine:
          "[N] live sessions · recordings · templates · community · certificate",
        refundLine: "[N]-day refund window",
        paymentOptionsLine: "UPI, cards, netbanking via Razorpay or Stripe",
        priceDisplay: "₹[XX,XXX] / $[XXX]",
        priceInr: 9999,
        priceUsd: 149,
        outcomes: [
          "Understand how ChatGPT, Claude and Gemini work well enough to predict when they'll get things wrong",
          "Write prompts you can reuse, and build your own prompt library",
          "Automate repetitive tasks across email, docs and spreadsheets without code",
          "Check AI output before you trust it, and keep private data out of the wrong places",
          "Finish with a working AI assistant built around your own job",
        ],
        ctaLabel: "Enroll",
      },
      {
        id: "mastery",
        number: "02",
        badge: "[ Advanced ]",
        title: "AI Mastery",
        tagline:
          "Build AI products that work in the real world, not just in a demo.",
        audience:
          "Developers and technical builders who can read basic Python or JavaScript and want to ship AI features.",
        prerequisite:
          "AI Essentials, or comfort reading basic Python and calling an API.",
        duration: "[N] weeks",
        format: "Live build labs · code reviews · recordings",
        nextStartDate: "Starts [DD Mon]",
        cohortStartIso: null,
        totalSeats: null,
        seatsLeft: null,
        inclusionsLine:
          "[N] live sessions · recordings · templates · community · certificate",
        refundLine: "[N]-day refund window",
        paymentOptionsLine: "UPI, cards, netbanking via Razorpay or Stripe",
        priceDisplay: "₹[XX,XXX] / $[XXX]",
        priceInr: 24999,
        priceUsd: 349,
        outcomes: [
          "Write Python that calls LLM APIs reliably: streaming, structured output, tool use",
          "Build a RAG (retrieval-augmented generation) chatbot over your own documents and measure how accurate it is",
          "Build agents that take multi-step actions, with guardrails and human approval where needed",
          "Set up evaluations so you know whether a change made things better or worse",
          "Deploy an AI app and keep latency and API cost under control",
        ],
        ctaLabel: "Enroll",
      },
    ] satisfies CourseConfig[],
    selector: {
      title: "Not sure which one?",
      subtitle: "Three questions. I'll tell you where to start.",
    },
  },

  curriculum: {
    sectionLabel: "03 — Curriculum",
    heading: "What you'll learn, module by module.",
    subheading: "Pick a course to see every module and what you'll make in it.",
    tracks: {
      essentials: [
        {
          id: "ess-m1",
          week: "Module 01",
          title: "How AI actually works, in plain language",
          description:
            "Tokens, context windows and temperature, explained without math. You'll see why models make things up and how to stop them.",
          youllMake:
            "You'll make: a one-page guide to which model to use for which job.",
          topics: [
            "How ChatGPT, Claude and Gemini differ in practice",
            "Why models invent facts and how constraints reduce mistakes",
            "Managing context windows on long documents",
          ],
        },
        {
          id: "ess-m2",
          week: "Module 02",
          title: "Prompts that work every time",
          description:
            "Stop rewriting prompts from scratch. Learn clear patterns for role, format, examples and self-checking so outputs stay consistent.",
          youllMake:
            "You'll make: a personal prompt library for your weekly work.",
          topics: [
            "Separating instructions, context and output rules",
            "Giving examples so the model matches your exact format",
            "Setting up custom system instructions and projects",
          ],
        },
        {
          id: "ess-m3",
          week: "Module 03",
          title: "Writing, research and visual workflows",
          description:
            "Summarize dense reports with citations, draft in your own tone without cliché phrasing, and iterate on visuals cleanly.",
          youllMake:
            "You'll make: a tone guide and research synthesis workflow.",
          topics: [
            "Capturing your real writing voice",
            "Checking numbers, quotes and sources fast",
            "Structuring repeatable visual concept prompts",
          ],
        },
        {
          id: "ess-m4",
          week: "Module 04",
          title: "Automation without code",
          description:
            "Connect your inbox, forms, spreadsheets and calendar to AI models using visual tools like n8n so routine tasks run automatically.",
          youllMake:
            "You'll make: a live no-code automation triggered by new messages or forms.",
          topics: [
            "Triggers, webhooks and conditional routing without writing code",
            "Summarizing incoming emails and drafting replies for review",
            "Adding human approval steps before anything sends",
          ],
        },
        {
          id: "ess-m5",
          week: "Module 05",
          title: "Using AI safely",
          description:
            "Learn what data should never go into consumer chat tools, how privacy settings work, and how to verify outputs before sending them.",
          youllMake:
            "You'll make: a safety and verification checklist for yourself or your team.",
          topics: [
            "Privacy controls across major AI tools",
            "Spotting subtle errors in spreadsheets, drafts and summaries",
            "Practical rules for client and company data",
          ],
        },
        {
          id: "ess-m6",
          week: "Capstone",
          title: "Capstone: build your own AI assistant",
          description:
            "Combine your files, instructions and an automation trigger into one assistant tailored to your daily work and present it live.",
          youllMake:
            "You'll make: a working AI assistant built around your own job.",
          topics: [
            "Picking one real bottleneck to solve end-to-end",
            "Testing edge cases and tightening instructions",
            "Live walkthrough with feedback from me and your cohort",
          ],
        },
      ] satisfies CurriculumModule[],
      mastery: [
        {
          id: "mas-m1",
          week: "Module 01",
          title: "Python for AI work",
          description:
            "Just the Python patterns you actually need for AI apps: async calls, Pydantic schemas for strict data shapes, and clean retries.",
          youllMake:
            "You'll make: a typed Python starter client that handles parallel API calls.",
          topics: [
            "Async requests for running batch prompts fast",
            "Pydantic models so model outputs match your schema",
            "Timeouts, rate limits and safe retry logic",
          ],
        },
        {
          id: "mas-m2",
          week: "Module 02",
          title: "Working with LLM APIs",
          description:
            "Move past chat interfaces. Stream tokens to a UI, force valid JSON outputs, and wire tool calling across OpenAI, Claude and Gemini.",
          youllMake:
            "You'll make: an API service with streaming responses and tool use.",
          topics: [
            "Streaming responses to the browser cleanly",
            "Structured JSON outputs without brittle regex parsing",
            "Reliable function calling and fallback routing",
          ],
        },
        {
          id: "mas-m3",
          week: "Module 03",
          title: "RAG: chatbots that answer from your documents",
          description:
            "Build RAG (a chatbot that answers from your own documents) using clean chunking, embeddings, hybrid search and source citations.",
          youllMake:
            "You'll make: a document chatbot with source links and an accuracy report.",
          topics: [
            "Chunking documents without cutting answers in half",
            "Combining keyword and vector search for better recall",
            "Making the model say 'I don't know' when sources lack the answer",
          ],
        },
        {
          id: "mas-m4",
          week: "Module 04",
          title: "Agents with guardrails",
          description:
            "Build multi-step agents that plan, call APIs and recover from errors, with strict step limits and human approval before risky actions.",
          youllMake:
            "You'll make: a stateful multi-step agent with a human approval checkpoint.",
          topics: [
            "When a fixed workflow beats an autonomous loop",
            "Step caps, loop detection and scoped tool permissions",
            "Wiring human sign-off into n8n or LangGraph steps",
          ],
        },
        {
          id: "mas-m5",
          week: "Module 05",
          title: "Evaluation: knowing if it's actually better",
          description:
            "Replace gut-feel prompt edits with a test dataset, retrieval metrics and automated checks, plus when fine-tuning makes sense.",
          youllMake:
            "You'll make: an automated evaluation script that scores accuracy and cost.",
          topics: [
            "Building a golden test set from real edge cases",
            "Measuring RAG retrieval quality separately from phrasing",
            "Prompting vs RAG vs fine-tuning: a practical decision checklist",
          ],
        },
        {
          id: "mas-m6",
          week: "Module 06",
          title: "Deploying and costing an AI app",
          description:
            "Ship an AI web app to real users with caching, prompt-injection defenses, request logging and per-user token budgets.",
          youllMake:
            "You'll make: a live deployed AI web app with trace logging and cost limits.",
          topics: [
            "Caching repeated queries and picking cheaper models where safe",
            "Defending against prompt injection and runaway token spend",
            "Deploying with Next.js and monitoring live failures",
          ],
        },
        {
          id: "mas-m7",
          week: "Capstone",
          title: "Capstone: ship a real AI product",
          description:
            "Design, build, evaluate and deploy a working AI product or internal tool, then present it on demo day with live code review.",
          youllMake:
            "You'll make: a shipped AI product with a live URL and eval report.",
          topics: [
            "Architecture sign-off before you start coding",
            "Live evaluation run against real user queries",
            "Final demo and deployment review",
          ],
        },
      ] satisfies CurriculumModule[],
    },
  },

  method: {
    sectionLabel: "04 — Method",
    headingLine1: "How a",
    headingLine2Italic: "cohort runs.",
    subheading: "Scroll to see how every week is structured.",
    steps: [
      {
        number: "01",
        label: "01 — Live sessions",
        title: "Live sessions",
        description:
          "Every concept is built live on screen with real prompts, real API calls and real failures. Ask questions as they happen. Recordings are up within [N] hours if you miss one.",
        descriptionFallback:
          "Every concept is built live on screen with real prompts, real API calls and real failures. Ask questions as they happen. Recordings are up shortly after each session.",
        detail: "Live screen-shared builds + recordings within [N] hours",
        detailFallback:
          "Live screen-shared builds + recordings up shortly after each session",
        iconName: "video",
      },
      {
        number: "02",
        label: "02 — Projects, not homework",
        title: "Projects, not homework",
        description:
          "Every module ends with something you've built: an automation, an assistant, an eval suite, a deployed app. I review it and send written feedback.",
        detail: "Written feedback from me on every build you submit",
        iconName: "code",
      },
      {
        number: "03",
        label: "03 — Community",
        title: "Community",
        description:
          "A private group for your cohort to share what you're building, get unstuck and trade what works. Weekly office hours with me.",
        detail: "Private cohort channel + weekly live office hours",
        iconName: "users",
      },
      {
        number: "04",
        label: "04 — Certificate",
        title: "Certificate",
        description:
          "Finish the capstone and get a certificate with a link anyone can verify, plus your project for your portfolio.",
        detail: "Verifiable completion link tied to your capstone project",
        iconName: "award",
      },
    ] satisfies MethodStep[],
  },

  instructor: {
    sectionLabel: "05 — Instructor",
    name: "[Your name]",
    role: "Founder & Instructor, YouVo AI Academy",
    /** Place your photo inside `public/images/` and set `portraitImage: "/images/me.jpg"` */
    portraitImage: null as string | null,
    portraitAlt: "Portrait of the YouVo AI Academy instructor",
    /** Optional 60-90s instructor intro video embed URL */
    introVideoUrl: null as string | null,
    bioParagraphs: [
      "[Paragraph 1 — One concrete thing I've built: describe a real AI system, workflow, or product you built and what it actually did in practice.]",
      "[Paragraph 2 — What I kept seeing people get wrong: explain why copy-pasted prompts and hype demos keep failing people at work.]",
      "[Paragraph 3 — Why I started YouVo and who I teach: explain in plain words who both courses are designed for and what happens in your classes.]",
    ],
    credentials: [
      "[Credential 01 — Verifiable role, company, or product built]",
      "[Credential 02 — Verifiable technical or teaching background]",
      "[Credential 03 — Verifiable public work, talks, or open-source work]",
    ],
    quote:
      "Power without understanding is brittle. Once you see how these systems work, AI stops being a gamble and becomes something you can rely on.",
  },

  /**
   * Section 06 automatically switches:
   * - When `studentWork.length > 0`, it displays real student projects + testimonials.
   * - While `studentWork` is empty, it displays "What you'll build." with the 3 example projects below.
   */
  showcase: {
    sectionLabel: "06 — What you'll build",
    exampleHeading: "What you'll build.",
    exampleSubheading:
      "Real projects, built live in class. Here's the kind of work you'll finish with.",
    exampleProjects: [
      {
        id: "ex-1",
        courseLabel: "AI Essentials · Example project by [Your name]",
        title: "A personal AI assistant for your own job",
        problem:
          "Starting from a blank chat every day means re-explaining your context, tone and format over and over.",
        tools: "ChatGPT / Claude Projects, custom system instructions, n8n",
        whatYouLearn:
          "How to structure reference docs, lock in your voice, and connect a form or inbox trigger without writing code.",
        mediaSlotNote: "Screenshot or short Loom clip slot",
        imagePath: null,
      },
      {
        id: "ex-2",
        courseLabel: "AI Mastery · Example project by [Your name]",
        title:
          "A chatbot that answers from your documents, with sources and an accuracy report",
        problem:
          "Out-of-the-box document bots often miss the right paragraph or invent answers that sound confident.",
        tools: "Python, LLM APIs, hybrid vector search, eval harness",
        whatYouLearn:
          "Chunking, retrieval tuning, strict source citations, and how to score accuracy on a test set before shipping.",
        mediaSlotNote: "Architecture diagram or live demo slot",
        imagePath: null,
      },
      {
        id: "ex-3",
        courseLabel: "AI Mastery · Example project by [Your name]",
        title: "An agent that handles a real workflow with human approval",
        problem:
          "Fully autonomous agents break quietly or take risky actions without warning.",
        tools: "Python / LangGraph, tool calling, n8n webhook checkpoints",
        whatYouLearn:
          "Bounding agent steps, sandboxing tool calls, and pausing cleanly for human approval before anything goes live.",
        mediaSlotNote: "Trace log or demo recording slot",
        imagePath: null,
      },
    ] satisfies ExampleProjectItem[],

    studentHeading: "Student work.",
    studentSubheading:
      "Projects built and shipped by graduates across both cohorts.",
    studentWork: [] as StudentWorkItem[],
  },

  faq: {
    sectionLabel: "07 — FAQ",
    heading: "Straight answers before you join.",
    subheading:
      "Everything learners usually ask before picking a course.",
    items: [
      {
        id: "faq-prereq",
        question: "Do I need coding experience to join?",
        answer:
          "Not for AI Essentials. I designed Essentials for beginners and working professionals, so every workflow uses plain language and visual no-code tools. For AI Mastery, you should be comfortable reading basic Python or JavaScript and calling a web API, or have finished AI Essentials first.",
      },
      {
        id: "faq-schedule",
        question: "What are the session timings and time zone?",
        answer:
          "I run live sessions on [Days & Time, e.g. Saturdays and Sundays at 7:00 PM IST / 9:30 AM EST] so you can attend alongside a full-time job or classes. Check your course start card above for the upcoming cohort's exact schedule before enrolling.",
      },
      {
        id: "faq-miss-session",
        question: "What if I miss a live session?",
        answer:
          "You won't fall behind. I upload the full recording, slides, prompt templates, and code notebooks within [N] hours of every class. You can watch on your own schedule and bring any questions to weekly office hours or the cohort channel.",
      },
      {
        id: "faq-extra-costs",
        question: "What does it cost beyond tuition? (AI subscriptions, API credits)",
        answer:
          "For AI Essentials, free tiers of ChatGPT, Claude, or Gemini cover almost everything, though a $20/month plan on one tool is helpful. For AI Mastery, expect roughly $[5–15] in pay-as-you-go API credits during the cohort. I show you how to set hard spend caps.",
      },
      {
        id: "faq-instalments",
        question: "Can I pay in instalments, and which payment methods work?",
        answer:
          "Yes, you can pay by UPI, debit/credit card, or netbanking through Razorpay in INR, or international cards and Apple Pay through Stripe in USD. [Add your exact instalment note here, e.g. '2-part split payments are available at checkout or via WhatsApp before cohort start.']",
      },
      {
        id: "faq-certificate",
        question: "Do I receive a certificate?",
        answer:
          "Yes. Once you complete your weekly project submissions and present your final capstone project, I issue a verifiable YouVo AI Academy certificate with a shareable link you can add to your portfolio or LinkedIn profile.",
      },
      {
        id: "faq-refund",
        question: "What is your refund policy?",
        answer:
          "I offer a [N]-day refund window starting from day one of the cohort. Attend the first sessions, try the first build, and if you feel the course is not right for you, email me within [N] days for a full refund.",
      },
      {
        id: "faq-language",
        question: "What language are the classes taught in?",
        answer:
          "I teach every live session, review, and office hour in clear, plain English. Whenever technical terms like tokens, embeddings, or RAG come up, I explain what they mean in plain words before using them.",
      },
      {
        id: "faq-support",
        question: "What support do I get between live sessions?",
        answer:
          "You get access to a private cohort channel where I answer questions directly, plus weekly live office hours for screen-sharing and debugging. Whenever you submit a project, I review what you built and send written feedback.",
      },
    ] satisfies FaqItem[],
  },

  finalCta: {
    eyebrow: "08 — Enrollment",
    headlineStart: "Your ",
    headlineItalic: "move.",
    subline:
      "Essentials starts [date]. Mastery starts [date]. [N] seats each.",
    reassurance: "[N]-day refund · Live + recordings · Certificate",
  },

  footer: {
    socials: [
      { label: "X (Twitter)", href: "https://x.com", iconName: "twitter" as const },
      { label: "LinkedIn", href: "https://linkedin.com", iconName: "linkedin" as const },
      { label: "YouTube", href: "https://youtube.com", iconName: "youtube" as const },
      { label: "GitHub", href: "https://github.com", iconName: "github" as const },
    ],
  },

  legal: {
    lastUpdated: "[DD Mon YYYY]",
    entityName: "YouVo AI Academy",
    refundWindowDays: "[N]",
  },

  payment: {
    defaultGateway: "razorpay" as "razorpay" | "stripe",
    razorpayLabel: "Razorpay (INR · UPI / Cards / Netbanking)",
    stripeLabel: "Stripe (USD · Global Cards / Apple Pay)",
  },
} as const;
