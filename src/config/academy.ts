/**
 * ============================================================================
 * YOUVO AI ACADEMY — CENTRAL CONTENT & CONFIGURATION FILE
 * ============================================================================
 * Edit this file to update ALL copy, prices, durations, syllabus modules,
 * instructor details, portrait image paths, stats, testimonials, FAQs,
 * social links, and payment gateway settings across the entire site.
 *
 * Tips for editing:
 * - Search for "[Placeholder]" or "PLACEHOLDER" to find every slot waiting
 *   for your real numbers, bio, testimonials, and pricing.
 * - Put your real instructor portrait or student project screenshots inside
 *   `public/images/` and update the image paths below (e.g. "/images/me.jpg").
 * ============================================================================
 */

export type CourseId = "essentials" | "mastery";

export interface HeroFloatingCard {
  id: string;
  index: string;
  label: string;
  sublabel: string;
  iconName: "terminal" | "layers" | "workflow" | "bot" | "database";
  /** Desktop positioning offset in percentage around the 3D centerpiece */
  positionClass: string;
  /** Depth parallax multiplier (higher = moves more with pointer) */
  depth: number;
  /** Drift animation phase offset in seconds */
  floatDelay: number;
}

export interface StatCounterItem {
  id: string;
  /** Numeric target used for the animated counter */
  numericTarget: number;
  /** Prefix or suffix shown with the counter */
  prefix?: string;
  suffix: string;
  /** Optional raw placeholder display if you prefer "[X]+" over a number */
  placeholderDisplay?: string;
  label: string;
  note: string;
  isPlaceholder: boolean;
}

export interface CourseConfig {
  id: CourseId;
  number: string;
  badge: string;
  title: string;
  subtitle: string;
  audience: string;
  prerequisite: string | null;
  duration: string;
  format: string;
  scheduleNote: string;
  priceDisplay: string;
  /** Numeric price in smallest currency unit or standard unit for payment gateway integration */
  priceInr: number;
  priceUsd: number;
  isPricePlaceholder: boolean;
  outcomes: string[];
  ctaLabel: string;
  accentNote: string;
}

export interface CurriculumModule {
  id: string;
  week: string;
  title: string;
  summary: string;
  deliverable: string;
  topics: string[];
}

export interface MethodStep {
  number: string;
  tag: string;
  title: string;
  description: string;
  artifactLabel: string;
  artifactDetail: string;
  iconName: "video" | "code" | "users" | "award";
}

export interface StudentShowcasePlaceholder {
  id: string;
  tag: string;
  courseLabel: string;
  title: string;
  description: string;
  quote: string;
  authorLabel: string;
  isPlaceholder: boolean;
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
    tagline: "Where power meets intelligence",
    domain: "https://youvo.ai", // [Placeholder] Replace with your production domain
    contactEmail: "hello@youvo.ai", // [Placeholder] Replace with your support email
    copyrightYear: "2026",
  },

  seo: {
    title: "YouVo AI Academy — Where Power Meets Intelligence",
    description:
      "Learn AI the way it is actually used, from your first prompt to products you ship. Two focused courses for complete beginners and technical builders.",
    keywords: [
      "YouVo AI Academy",
      "AI Essentials",
      "AI Mastery",
      "Learn AI",
      "Prompt Engineering",
      "Build AI Agents",
      "RAG Systems",
      "LLM Engineering",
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
    ctaLabel: "Enroll now",
  },

  hero: {
    eyebrow: "COHORT ENROLLMENT OPEN • TWO TRACKS",
    headlineLine1: "Where power",
    headlineLine2Prefix: "meets ",
    headlineLine2Italic: "intelligence.",
    subheadline:
      "Learn AI the way it's actually used, from your first prompt to products you ship. Two courses. One clear path.",
    primaryCta: "Explore courses",
    secondaryCta: "Watch intro",
    trustLine: "Join [X]+ learners", // [Placeholder] Replace [X] with verified learner count
    trustSubnote: "Live cohorts • Direct builder feedback",
    rotatingBadgeText: "LEARN AI • BUILD AI • LEAD WITH AI • ",
    introModal: {
      eyebrow: "00 — ACADEMY OVERVIEW",
      title: "Inside YouVo AI Academy",
      /** Optional YouTube/Vimeo/Loom embed URL (e.g., "https://www.youtube.com/embed/VIDEO_ID") */
      videoEmbedUrl: null as string | null,
      description:
        "[Placeholder: Set hero.introModal.videoEmbedUrl inside src/config/academy.ts to embed your welcome video automatically.]",
      highlights: [
        "Why we split the curriculum into Essentials (no code) and Mastery (production builds)",
        "How live teardowns replace passive pre-recorded slides",
        "What you will actually walk away with after your capstone demo",
      ],
    },
    floatingCards: [
      {
        id: "prompt-engineering",
        index: "01",
        label: "Prompt Engineering",
        sublabel: "Structured mental models",
        iconName: "terminal",
        positionClass: "top-[10%] left-[4%] xl:left-[2%]",
        depth: 22,
        floatDelay: 0,
      },
      {
        id: "build-ai-apps",
        index: "02",
        label: "Build AI Apps",
        sublabel: "APIs, RAG & real UI",
        iconName: "layers",
        positionClass: "top-[14%] right-[3%] xl:right-[2%]",
        depth: 30,
        floatDelay: 1.2,
      },
      {
        id: "automation",
        index: "03",
        label: "Automation",
        sublabel: "n8n & no-code pipelines",
        iconName: "workflow",
        positionClass: "bottom-[22%] left-[2%] xl:left-[0%]",
        depth: 18,
        floatDelay: 2.4,
      },
      {
        id: "ai-agents",
        index: "04",
        label: "AI Agents",
        sublabel: "Tool use & guardrails",
        iconName: "bot",
        positionClass: "bottom-[14%] right-[4%] xl:right-[3%]",
        depth: 26,
        floatDelay: 0.7,
      },
    ] satisfies HeroFloatingCard[],
  },

  toolsMarquee: {
    label: "TOOLS & SYSTEMS TAUGHT ACROSS BOTH TRACKS",
    items: [
      "ChatGPT",
      "Claude",
      "Gemini",
      "Python",
      "REST APIs",
      "LangChain",
      "LangGraph",
      "n8n",
      "RAG Pipelines",
      "Vector Databases",
      "Structured Outputs",
      "AI Agents",
      "Prompt Systems",
      "Evaluation & Guardrails",
      "Production Deployment",
    ],
  },

  whyYouVo: {
    sectionLabel: "01 — PHILOSOPHY",
    statementWords: [
      { text: "Most", italic: false },
      { text: "AI", italic: false },
      { text: "courses", italic: false },
      { text: "hand", italic: false },
      { text: "you", italic: false },
      { text: "fragile", italic: true },
      { text: "prompt", italic: false },
      { text: "cheatsheets", italic: false },
      { text: "that", italic: false },
      { text: "age", italic: false },
      { text: "out", italic: false },
      { text: "in", italic: false },
      { text: "three", italic: false },
      { text: "weeks.", italic: false },
      { text: "We", italic: false },
      { text: "teach", italic: false },
      { text: "first-principles", italic: true },
      { text: "clarity:", italic: true },
      { text: "how", italic: false },
      { text: "models", italic: false },
      { text: "reason,", italic: false },
      { text: "where", italic: false },
      { text: "they", italic: false },
      { text: "fail,", italic: false },
      { text: "and", italic: false },
      { text: "how", italic: false },
      { text: "to", italic: false },
      { text: "ship", italic: true },
      { text: "systems", italic: false },
      { text: "you", italic: false },
      { text: "control.", italic: false },
    ],
    approachHeading: "An honest approach to learning AI",
    approachBody:
      "You do not need hype, a 200-tool directory, or vague promises. Every session is built around real tasks: writing clearly with models, wiring automations that save hours each week, and engineering reliable AI software with strict boundaries and evaluations.",
    stats: [
      {
        id: "stat-learners",
        numericTarget: 0,
        suffix: "+",
        placeholderDisplay: "[X]+",
        label: "Learners trained",
        note: "[Placeholder — update numericTarget in academy.ts]",
        isPlaceholder: true,
      },
      {
        id: "stat-projects",
        numericTarget: 0,
        suffix: "+",
        placeholderDisplay: "[Y]+",
        label: "Capstone projects shipped",
        note: "[Placeholder — update numericTarget in academy.ts]",
        isPlaceholder: true,
      },
      {
        id: "stat-completion",
        numericTarget: 0,
        suffix: "%",
        placeholderDisplay: "[Z]%",
        label: "Cohort completion rate",
        note: "[Placeholder — update numericTarget in academy.ts]",
        isPlaceholder: true,
      },
    ] satisfies StatCounterItem[],
  },

  courses: {
    sectionLabel: "02 — COURSES",
    headingLine1: "Two courses.",
    headingLine2Italic: "One clear trajectory.",
    subheading:
      "Start with plain-language mastery and no-code automation, or step straight into API engineering and production AI agents.",
    items: [
      {
        id: "essentials",
        number: "01",
        badge: "[ BASIC ]",
        title: "AI Essentials",
        subtitle: "Think clearly, prompt reliably, and automate daily work with zero coding.",
        audience: "For complete beginners, creators, founders, and non-technical professionals.",
        prerequisite: null,
        duration: "[X weeks — Placeholder]",
        format: "Live sessions + guided labs + recordings",
        scheduleNote: "[Next cohort date — Placeholder]",
        priceDisplay: "[₹XX,XXX / $XXX — Placeholder]",
        priceInr: 9999, // [Placeholder] Used by Razorpay checkout config
        priceUsd: 149, // [Placeholder] Used by Stripe checkout config
        isPricePlaceholder: true,
        outcomes: [
          "Understand how ChatGPT, Claude, and Gemini actually process context and instructions",
          "Build repeatable prompt systems for writing, research, synthesis, and visuals",
          "Automate multi-step tasks across your inbox, docs, and spreadsheets without writing code",
          "Spot hallucinations, protect sensitive data, and verify AI outputs reliably",
          "Ship a personal custom AI assistant tailored to your exact workflow",
        ],
        ctaLabel: "Enroll in Essentials",
        accentNote: "No coding background needed",
      },
      {
        id: "mastery",
        number: "02",
        badge: "[ ADVANCED ]",
        title: "AI Mastery",
        subtitle: "Engineer production AI applications, RAG pipelines, and autonomous agent workflows.",
        audience: "For developers, technical builders, and ambitious operators ready to ship real products.",
        prerequisite: "Prerequisite: AI Essentials or equivalent familiarity with prompts and basic code.",
        duration: "[X weeks — Placeholder]",
        format: "Live architecture labs + code reviews + recordings",
        scheduleNote: "[Next cohort date — Placeholder]",
        priceDisplay: "[₹XX,XXX / $XXX — Placeholder]",
        priceInr: 24999, // [Placeholder] Used by Razorpay checkout config
        priceUsd: 349, // [Placeholder] Used by Stripe checkout config
        isPricePlaceholder: true,
        outcomes: [
          "Write clean Python for LLM orchestration, streaming, and strict JSON tool calling",
          "Design RAG systems and private-data chatbots with strong retrieval accuracy",
          "Build multi-step AI agents using LangGraph, n8n code nodes, and safety guardrails",
          "Measure output quality with automated evaluations and know when fine-tuning makes sense",
          "Deploy a full-stack AI product with latency, caching, and API cost controls",
        ],
        ctaLabel: "Enroll in Mastery",
        accentNote: "Includes production repo templates",
      },
    ] satisfies CourseConfig[],
    bridge: {
      label: "THE PROGRESSION PATH",
      title: "Foundation first, or straight to engineering",
      description:
        "Essentials builds deep intuition without syntax overhead. Mastery translates that intuition into APIs, retrieval architectures, and deployed products.",
    },
    selector: {
      title: "Which course is right for me?",
      subtitle: "Answer three quick questions for an immediate track recommendation.",
    },
  },

  curriculum: {
    sectionLabel: "03 — CURRICULUM",
    heading: "Every module maps to something you build.",
    subheading:
      "Suggested syllabus shown below. Edit every module title, deliverable, and topic inside src/config/academy.ts.",
    tracks: {
      essentials: [
        {
          id: "ess-m1",
          week: "MODULE 01",
          title: "How AI & LLMs Actually Work (In Plain Language)",
          summary:
            "Demystify tokens, context windows, model weights, and temperature so you stop treating AI like magic and start directing it deliberately.",
          deliverable: "Deliverable: Model selection & failure-mode cheat sheet for your domain",
          topics: [
            "Why models hallucinate and how to constrain them",
            "Choosing between ChatGPT, Claude, and Gemini for specific tasks",
            "Context window discipline for long documents",
          ],
        },
        {
          id: "ess-m2",
          week: "MODULE 02",
          title: "Prompting That Consistently Works",
          summary:
            "Replace one-off trial and error with structured instruction patterns, few-shot examples, and self-critique loops.",
          deliverable: "Deliverable: Reusable 5-part prompt library for your weekly tasks",
          topics: [
            "Role, constraints, context separation, and output schemas",
            "Iterative refinement and chain-of-verification",
            "System instructions and custom GPT / Project setup",
          ],
        },
        {
          id: "ess-m3",
          week: "MODULE 03",
          title: "AI for Writing, Research, Images & Productivity",
          summary:
            "Use multimodal tools to analyze dense PDFs, synthesize meetings, generate clean visual concepts, and draft in your own voice.",
          deliverable: "Deliverable: Personal voice style guide + research synthesis workflow",
          topics: [
            "Capturing your writing tone without sounding generic",
            "Source-grounded research and citation checking",
            "Visual iteration and creative direction workflows",
          ],
        },
        {
          id: "ess-m4",
          week: "MODULE 04",
          title: "No-Code Automation",
          summary:
            "Connect forms, calendars, Notion, email, and LLMs using visual automation tools like n8n so routine workflows run automatically.",
          deliverable: "Deliverable: Live end-to-end no-code AI workflow",
          topics: [
            "Triggers, webhooks, and routing logic without code",
            "Summarizing inbound messages and drafting replies safely",
            "Human-in-the-loop approval checkpoints",
          ],
        },
        {
          id: "ess-m5",
          week: "MODULE 05",
          title: "Safe, Verifiable & Responsible AI Use",
          summary:
            "Keep client and company data protected while establishing fast verification habits for high-stakes decisions.",
          deliverable: "Deliverable: Personal/team AI safety & privacy checklist",
          topics: [
            "Data privacy settings and enterprise vs consumer boundaries",
            "Fact-checking pipelines for numbers, legal, and code outputs",
            "Copyright, disclosure, and ethical judgment",
          ],
        },
        {
          id: "ess-m6",
          week: "CAPSTONE",
          title: "Capstone: Build Your Own AI Assistant",
          summary:
            "Combine custom knowledge files, structured prompts, and an automated trigger into a dedicated assistant you demonstrate live.",
          deliverable: "Capstone: Working personal AI assistant + live walkthrough",
          topics: [
            "Scoping a real daily bottleneck",
            "Testing edge cases and tightening instructions",
            "Peer and instructor feedback session",
          ],
        },
      ] satisfies CurriculumModule[],
      mastery: [
        {
          id: "mas-m1",
          week: "MODULE 01",
          title: "Python for AI Engineering",
          summary:
            "Practical Python patterns specifically for AI systems: async requests, Pydantic schemas, environment management, and clean API clients.",
          deliverable: "Deliverable: Typed CLI & async batch-processing starter toolkit",
          topics: [
            "Asyncio concurrency for high-throughput model calls",
            "Pydantic validation and deterministic data parsing",
            "Token budgeting and retry/backoff patterns",
          ],
        },
        {
          id: "mas-m2",
          week: "MODULE 02",
          title: "Working with LLM APIs",
          summary:
            "Go beyond chat boxes: streaming responses, structured JSON outputs, multi-provider routing, and reliable function/tool calling.",
          deliverable: "Deliverable: Multi-provider AI service with structured output guarantees",
          topics: [
            "OpenAI, Anthropic, and Gemini SDK architectures",
            "Streaming server-sent events to a frontend UI",
            "Deterministic tool-calling contracts and error recovery",
          ],
        },
        {
          id: "mas-m3",
          week: "MODULE 03",
          title: "RAG & Chatbots on Your Own Data",
          summary:
            "Build grounded retrieval systems over private docs using thoughtful chunking, hybrid search, embeddings, and reranking.",
          deliverable: "Deliverable: Citation-backed private knowledge assistant",
          topics: [
            "Semantic chunking vs naive fixed-window splitting",
            "Vector stores, metadata filtering, and hybrid BM25 + dense search",
            "Strict grounding prompts that refuse unsupported answers",
          ],
        },
        {
          id: "mas-m4",
          week: "MODULE 04",
          title: "AI Agents & Automation",
          summary:
            "Design controllable agent loops with state graphs, memory, tool sandboxing, and human-approval breakpoints.",
          deliverable: "Deliverable: Stateful multi-tool agent with n8n / LangGraph orchestration",
          topics: [
            "Workflows vs autonomous loops: when to use each",
            "LangGraph state machines and loop-prevention caps",
            "Connecting agents to external APIs and webhooks safely",
          ],
        },
        {
          id: "mas-m5",
          week: "MODULE 05",
          title: "Evaluation & Fine-Tuning Basics",
          summary:
            "Stop eyeballing outputs. Build repeatable eval harnesses, LLM-as-judge checks, and understand when fine-tuning beats prompting.",
          deliverable: "Deliverable: Automated eval suite scoring accuracy, latency, and cost",
          topics: [
            "Golden datasets and regression testing before deploys",
            "Retrieval precision/recall metrics for RAG",
            "LoRA & fine-tuning decision framework vs context engineering",
          ],
        },
        {
          id: "mas-m6",
          week: "MODULE 06",
          title: "Deploying AI Apps to Production",
          summary:
            "Ship an accessible web interface with rate limiting, prompt-injection defense, caching, logging, and predictable unit economics.",
          deliverable: "Deliverable: Deployed Next.js + API AI web application",
          topics: [
            "Observability, trace logging, and cost alerts",
            "Prompt injection and output sanitization",
            "Vercel / cloud deployment and environment hardening",
          ],
        },
        {
          id: "mas-m7",
          week: "CAPSTONE",
          title: "Capstone: Ship a Real AI Product",
          summary:
            "Scope, architect, evaluate, and launch a public-facing AI product or internal company tool reviewed directly by the instructor.",
          deliverable: "Capstone: Live deployed URL, architecture breakdown, and demo day",
          topics: [
            "Architecture review before building",
            "Live user testing and eval report",
            "Public demo and launch checklist",
          ],
        },
      ] satisfies CurriculumModule[],
    },
  },

  method: {
    sectionLabel: "04 — METHOD",
    headingLine1: "How the",
    headingLine2Italic: "learning sticks.",
    subheading: "Scroll to trace the four-stage loop behind every cohort.",
    steps: [
      {
        number: "01",
        tag: "INTERACTIVE COHORTS",
        title: "Live sessions",
        description:
          "No pre-recorded walls of slides. Every concept is built live on screen with real prompts, real API traces, and direct Q&A as edge cases happen.",
        artifactLabel: "WEEKLY CADENCE",
        artifactDetail: "Interactive workshops + full HD recordings within hours",
        iconName: "video",
      },
      {
        number: "02",
        tag: "BUILD TO LEARN",
        title: "Hands-on projects",
        description:
          "Every module concludes with a working artifact: an automation pipeline, a custom assistant, an eval suite, or a deployed AI app in your portfolio.",
        artifactLabel: "REAL OUTPUTS",
        artifactDetail: "Line-by-line reviews on your prompts, workflows, and code",
        iconName: "code",
      },
      {
        number: "03",
        tag: "PEER & MENTOR ACCESS",
        title: "Community",
        description:
          "Work alongside serious builders and curious operators. Share demos, troubleshoot blockers quickly, and trade tested playbooks between sessions.",
        artifactLabel: "SHARED MOMENTUM",
        artifactDetail: "Async feedback threads + live weekly office hours",
        iconName: "users",
      },
      {
        number: "04",
        tag: "VERIFIED COMPLETION",
        title: "Certificate",
        description:
          "Graduate with a verifiable YouVo AI Academy completion credential tied directly to the live capstone system you built and demonstrated.",
        artifactLabel: "PROOF OF WORK",
        artifactDetail: "Shareable credential + public capstone showcase entry",
        iconName: "award",
      },
    ] satisfies MethodStep[],
  },

  instructor: {
    sectionLabel: "05 — INSTRUCTOR",
    eyebrow: "MEET YOUR INSTRUCTOR",
    name: "[Your Name — Placeholder]",
    role: "Founder & Lead Instructor, YouVo AI Academy",
    /** Replace with "/images/instructor.jpg" once you place your photo in public/images/ */
    portraitImage: null as string | null,
    portraitAlt: "Instructor portrait placeholder for YouVo AI Academy",
    bio: "[Placeholder bio: Write 3–4 candid sentences about your background building with AI, what you noticed people struggling with, and why you started YouVo AI Academy. Keep it concrete and grounded.]",
    credentials: [
      "[Placeholder Credential 01: e.g., Former AI Engineer / Product Builder at ___]",
      "[Placeholder Credential 02: e.g., Built and shipped ___ production AI workflows/products]",
      "[Placeholder Credential 03: e.g., Taught ___+ practitioners across live workshops]",
    ],
    quote:
      "Power without understanding is brittle. When you grasp how these systems actually work, AI stops feeling like a slot machine and starts behaving like leverage.",
  },

  showcase: {
    sectionLabel: "06 — STUDENT WORK & FEEDBACK",
    headingLine1: "Proof over",
    headingLine2Italic: "promises.",
    subheading:
      "The slots below are clearly marked placeholders ready for real student projects and verified learner notes from your cohorts.",
    items: [
      {
        id: "work-1",
        tag: "PROJECT PLACEHOLDER 01",
        courseLabel: "AI ESSENTIALS",
        title: "[Student Automation / Assistant Title — Placeholder]",
        description:
          "[Replace with a real student capstone screenshot, brief problem statement, and measurable time saved or workflow outcome.]",
        quote:
          "[Placeholder quote: Replace with a real, attributed feedback line from a verified graduate of AI Essentials.]",
        authorLabel: "[Student Name, Role — Placeholder]",
        isPlaceholder: true,
      },
      {
        id: "work-2",
        tag: "PROJECT PLACEHOLDER 02",
        courseLabel: "AI MASTERY",
        title: "[Deployed RAG / Agent App Title — Placeholder]",
        description:
          "[Replace with a real graduate build: architecture stack, link to live demo or GitHub repo, and evaluation results.]",
        quote:
          "[Placeholder quote: Replace with a real, attributed feedback line from a verified graduate of AI Mastery.]",
        authorLabel: "[Student Name, Role — Placeholder]",
        isPlaceholder: true,
      },
      {
        id: "work-3",
        tag: "PROJECT PLACEHOLDER 03",
        courseLabel: "AI MASTERY",
        title: "[Internal AI Tool / Workflow Title — Placeholder]",
        description:
          "[Replace with a real case study showing how a learner applied n8n, APIs, or custom agents in their team or company.]",
        quote:
          "[Placeholder quote: Replace with a real, attributed feedback line from a verified participant.]",
        authorLabel: "[Student Name, Role — Placeholder]",
        isPlaceholder: true,
      },
    ] satisfies StudentShowcasePlaceholder[],
  },

  faq: {
    sectionLabel: "07 — FAQ",
    heading: "Straight answers before you join.",
    subheading: "Everything learners usually ask before picking a track.",
    items: [
      {
        id: "faq-prereq",
        question: "Do I need coding experience to join?",
        answer:
          "Not for Course 01 (AI Essentials). It is built specifically for beginners and non-technical professionals, covering core LLM thinking, prompting, and no-code automation. For Course 02 (AI Mastery), you should have completed AI Essentials or be comfortable reading basic Python/JavaScript and API concepts.",
      },
      {
        id: "faq-schedule",
        question: "How is the schedule structured if I work full-time?",
        answer:
          "Both tracks are designed for working schedules. Live sessions run [Placeholder: e.g., twice weekly on evenings/weekends], and every session is recorded in full and uploaded the same day alongside all prompts, workflows, and code notebooks.",
      },
      {
        id: "faq-certificate",
        question: "Do I receive a certificate?",
        answer:
          "Yes. Completing the weekly labs and presenting your final capstone project earns a verifiable YouVo AI Academy completion certificate you can link on LinkedIn or attach to your portfolio.",
      },
      {
        id: "faq-refund",
        question: "What is your refund policy?",
        answer:
          "[Placeholder: Define your exact refund window here — for example: 'If you attend the first week of live sessions and feel the course is not the right fit, write to us within 7 days of cohort start for a full refund, no awkward questions asked.']",
      },
      {
        id: "faq-language",
        question: "What language are the classes taught in?",
        answer:
          "All live sessions, materials, and community Q&A are conducted in clear, plain-spoken English with zero unnecessary jargon.",
      },
      {
        id: "faq-support",
        question: "What support do I get if I get stuck between live sessions?",
        answer:
          "You get direct access to our cohort community channels plus weekly office hours where you can share your screen, debug an n8n node or Python script, and get concrete feedback on your capstone.",
      },
      {
        id: "faq-upgrade",
        question: "Can I start with AI Essentials and upgrade to AI Mastery later?",
        answer:
          "[Placeholder: Specify your upgrade credit policy — for example: 'Yes. Essentials alumni can upgrade to the next AI Mastery cohort and apply their Essentials tuition toward Mastery.']",
      },
    ] satisfies FaqItem[],
  },

  finalCta: {
    eyebrow: "08 — ENROLLMENT",
    headlineStart: "Your ",
    headlineItalic: "move.",
    subline:
      "Choose your track, reserve a seat in the upcoming cohort, and start building systems that hold up in the real world.",
  },

  footer: {
    socials: [
      { label: "X (Twitter)", href: "https://x.com", iconName: "twitter" as const },
      { label: "LinkedIn", href: "https://linkedin.com", iconName: "linkedin" as const },
      { label: "YouTube", href: "https://youtube.com", iconName: "youtube" as const },
      { label: "GitHub", href: "https://github.com", iconName: "github" as const },
    ],
  },

  payment: {
    /** Switch default currency display in enrollment flow */
    defaultGateway: "razorpay" as "razorpay" | "stripe",
    razorpayLabel: "Razorpay (INR • UPI / Cards / NetBanking)",
    stripeLabel: "Stripe (USD • Global Cards / Apple Pay)",
  },
} as const;
