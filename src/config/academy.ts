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
  | "brand-perplexity"
  | "brand-notebooklm"
  | "brand-elevenlabs"
  | "brand-n8n"
  | "brand-python"
  | "terminal"
  | "clapperboard"
  | "message-square-text"
  | "workflow"
  | "bot"
  | "plug-zap"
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

const UNSET_WHATSAPP_URL = "https://wa.me/910000000000";

export function resolveWhatsappUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return null;
  if (trimmed.replace(/\/+$/, "").toLowerCase() === UNSET_WHATSAPP_URL) {
    return null;
  }
  return trimmed;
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
  durationWeeks?: string;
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
  toolLibraryLabel?: string;
}

export interface CurriculumModule {
  id: string;
  week: string;
  title: string;
  hours?: number;
  isCapstone?: boolean;
  isOptional?: boolean;
  description: string;
  youllMake: string;
  topics: string[];
}

export interface CurriculumPartARow {
  label: string;
  title: string;
  switchLabel: string;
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

const HERO_SUBHEADLINE =
  "Two live courses, starting from zero. In AI Essentials you learn to use AI properly, no code needed. In AI Mastery you add code and ship.";

const ESSENTIALS_MODULES: CurriculumModule[] = [
  {
    id: "ess-m1",
    week: "Module 01",
    title: "Start here: what AI actually is",
    hours: 3,
    description:
      "What AI is, how tools like ChatGPT work, and why they sometimes make things up. No maths.",
    youllMake:
      "You'll make: A one-page guide to which tool to use for which job",
    topics: [
      "What AI, machine learning and generative AI mean, in one simple picture",
      "How ChatGPT-style tools work: tokens, context, and why they make things up",
      "Set up ChatGPT, Claude and Gemini on free plans and compare them on one task",
      "Safety rule #1: what you never paste into an AI tool",
    ],
  },
  {
    id: "ess-m2",
    week: "Module 02",
    title: "Prompts that work",
    hours: 5,
    description:
      "How to ask so AI gives you what you want, and how to fix it when it doesn't.",
    youllMake: "You'll make: A library of 10 prompts you will reuse",
    topics: [
      "The parts of a good prompt: goal, context, format, tone and limits",
      "Examples, roles and step-by-step instructions",
      "Getting the layout you want: tables, lists, emails and scripts",
      "Improving a weak answer by iterating and asking the AI to critique itself",
      "Spotting hallucinations and checking facts",
    ],
  },
  {
    id: "ess-m3",
    week: "Module 03",
    title: "AI for everyday work and study",
    hours: 5,
    description:
      "Use AI for the writing, research and spreadsheet work you already do.",
    youllMake:
      "You'll make: 5 real tasks done before and after AI, with the time saved",
    topics: [
      "Writing and editing: emails, reports and posts, with changes of tone and language",
      "Summarising long documents, PDFs and videos",
      "Research with sources (Perplexity, NotebookLM)",
      "Spreadsheets: clean data, find trends and make charts without formulas",
      "Slides and documents from a rough idea",
    ],
  },
  {
    id: "ess-m4",
    week: "Module 04",
    title: "AI content creation: images, video and voice",
    hours: 6,
    description:
      "Make visuals, short videos and voiceovers with AI, and learn what is honest to publish.",
    youllMake:
      "You'll make: A 30 to 45 second video with visuals and voiceover",
    topics: [
      "Image prompts and styles, marketing visuals and social graphics",
      "Editing and extending images",
      "Short clips from text or from an image",
      "AI voiceovers, avatar presenters and dubbing into other languages",
      "Copyright, credit and deepfakes: what is allowed and what is honest",
    ],
  },
  {
    id: "ess-m5",
    week: "Module 05",
    title: "Chatbots and custom assistants, no code",
    hours: 5,
    description:
      "Build an assistant that answers from your own documents, without writing code.",
    youllMake:
      "You'll make: A knowledge assistant: a study buddy, an HR FAQ or a shop FAQ",
    topics: [
      "An assistant vs a plain chat window",
      "Build a custom assistant with instructions and your own documents",
      "Give it rules and a personality, and decide what it does when it doesn't know",
      "Test it with 20 real questions and fix the weak answers",
    ],
  },
  {
    id: "ess-m6",
    week: "Module 06",
    title: "Automation without code",
    hours: 6,
    description:
      "Connect email, sheets and documents so routine work runs by itself.",
    youllMake:
      "You'll make: One working automation that saves hours every week",
    topics: [
      "Trigger, AI step, action: explained with one example",
      "n8n basics: connecting email, Google Sheets and documents",
      "Build: email sorting with draft replies, meeting notes to action list, form processing",
      "Why automations break, and how to find the cause",
    ],
  },
  {
    id: "ess-m7",
    week: "Module 07",
    title: "AI agents without code",
    hours: 4,
    description:
      "Go from a chat to an agent that plans and acts, with a human in control.",
    youllMake:
      "You'll make: A research or support agent with a human approval step",
    topics: [
      "Chat vs workflow vs agent, in plain words",
      "Build a first agent: goal, tools and memory",
      "Where a human must approve: sending, paying and deleting",
      "Testing and fixing an agent",
    ],
  },
  {
    id: "ess-m8",
    week: "Module 08",
    title: "Using AI safely and honestly",
    hours: 3,
    description:
      "Protect private data, spot bias, and check AI output before you trust it.",
    youllMake: "You'll make: Your one-page personal AI-use policy",
    topics: [
      "Privacy: customer, company and personal data",
      "Bias: spotting it with a hands-on exercise",
      "A checklist for verifying AI output before you trust it",
      "Disclosure and rules at school, work and online",
    ],
  },
  {
    id: "ess-capstone",
    week: "Capstone",
    title: "Capstone: choose your path",
    hours: 6,
    isCapstone: true,
    description:
      "Pick the path that fits you, build one complete project and present it to your cohort.",
    youllMake:
      "You'll make: One finished project for your work, career or business",
    topics: [
      "Work path: a plan to bring AI into your team, with one assistant, one automation and the time saved",
      "Career path: a CV, LinkedIn, a portfolio page and a job-search automation",
      "Business path: a customer chatbot, a month of content and one automation",
      "Present your project to the cohort",
    ],
  },
];

const MASTERY_MODULES: CurriculumModule[] = [
  {
    id: "mas-b1",
    week: "Module B1",
    title: "Python from zero, only what AI needs",
    hours: 8,
    description:
      "Learn just enough Python to build AI tools, starting with no coding background.",
    youllMake: "You'll make: A script that cleans a messy customer list",
    topics: [
      "Set up in a browser notebook, so there is nothing to install",
      "Variables, text, numbers, lists and dictionaries",
      "If/else, loops and functions",
      "Reading and writing files, and installing packages",
      "Reading error messages, and using AI to explain and fix them",
    ],
  },
  {
    id: "mas-b2",
    week: "Module B2",
    title: "Working with AI models from code",
    hours: 6,
    description:
      "Connect your own code to an AI model and get reliable, structured answers back.",
    youllMake:
      "You'll make: A script that sorts 100 customer reviews by sentiment and topic",
    topics: [
      "What an API and an API key are, and keeping keys safe",
      "Your first call to an AI model",
      "System instructions, temperature, tokens and cost",
      "Getting answers as structured data (JSON) that other code can use",
      "Tool calling: letting the model use your function",
      "Errors, retries and rate limits",
    ],
  },
  {
    id: "mas-b3",
    week: "Module B3",
    title: "Turn it into a small app",
    hours: 5,
    description:
      "Wrap your AI code in a simple web app that other people can open.",
    youllMake: "You'll make: A working AI web app someone else can open",
    topics: [
      "What a web API is, and your first endpoint with FastAPI",
      "Checking the data that comes in",
      "A simple screen for users",
      "Saving data in a simple database",
    ],
  },
  {
    id: "mas-b4",
    week: "Module B4",
    title: "RAG: chatbots that answer from your documents",
    hours: 7,
    description:
      "RAG (a chatbot that answers from your own documents). Build one with sources, then measure how accurate it is.",
    youllMake:
      "You'll make: A document Q&A app with sources and an accuracy score",
    topics: [
      "Why models need your data, in plain language",
      "Loading documents and splitting them into chunks",
      "Embeddings and vector search, explained with pictures",
      "Retrieving the right passages and answering with sources",
      "30 test questions to measure accuracy and fix poor retrieval",
      "Comparing it with your no-code assistant from Module 5",
    ],
  },
  {
    id: "mas-b5",
    week: "Module B5",
    title: "AI agents in code, with guardrails",
    hours: 7,
    description:
      "Write an agent that plans, uses tools and asks for approval before risky steps.",
    youllMake:
      "You'll make: An agent that finishes a real multi-step task with an approval step",
    topics: [
      "The agent loop (think, act, observe), written by hand first",
      "Custom tools, memory and structured output",
      "A LangChain agent, then LangGraph for multi-step flows with loops and review steps",
      "Guardrails: limits, human approval and fallbacks",
    ],
  },
  {
    id: "mas-b6",
    week: "Module B6",
    title: "Evaluation: knowing if it's actually better",
    hours: 3,
    description:
      "Test your AI app so you know whether a change helped or hurt.",
    youllMake: "You'll make: An evaluation report for your RAG app or agent",
    topics: [
      "A test set of questions with expected answers",
      "Scoring outputs and comparing two prompts or two models",
      "Logging what the agent did and catching regressions",
    ],
  },
  {
    id: "mas-b7",
    week: "Module B7",
    title: "Deploy it and control the cost",
    hours: 4,
    description:
      "Put your app online and keep speed, cost and security under control.",
    youllMake: "You'll make: Your app live at a link",
    topics: [
      "Putting the app online",
      "Secrets, environment variables and access control",
      "Cost per request, caching and speed",
      "Monitoring, and what to do when it fails",
    ],
  },
  {
    id: "mas-bonus",
    week: "Optional",
    title: "Bonus: run an open model on your own laptop",
    hours: 2,
    isOptional: true,
    description:
      "Run a model locally with Ollama when privacy or cost matters.",
    youllMake: "You'll make: A private assistant running on your own machine",
    topics: [
      "Why local models matter",
      "Running a model on your laptop",
      "Limits compared with cloud models",
    ],
  },
  {
    id: "mas-capstone",
    week: "Capstone",
    title: "Capstone: ship a real AI product",
    hours: 8,
    isCapstone: true,
    description:
      "Build and launch one real AI product, with a demo, a README and an evaluation report.",
    youllMake: "You'll make: A live AI product you can show",
    topics: [
      "Choose one: a document assistant for a business, an agent for a workflow, or an AI content and automation service",
      "A working demo and a README",
      "An evaluation report",
      "A 5-minute presentation",
    ],
  },
];

const sumModuleHours = (modules: readonly CurriculumModule[]) =>
  modules.reduce((sum, mod) => sum + (mod.hours ?? 0), 0);

const essentialsModulesHours = sumModuleHours(
  ESSENTIALS_MODULES.filter((m) => !m.isCapstone && !m.isOptional)
);
const essentialsCapstoneHours = sumModuleHours(
  ESSENTIALS_MODULES.filter((m) => m.isCapstone)
);
const masteryPartBHours = sumModuleHours(
  MASTERY_MODULES.filter((m) => !m.isCapstone && !m.isOptional)
);
const masteryCapstoneHours = sumModuleHours(
  MASTERY_MODULES.filter((m) => m.isCapstone)
);
const masteryBonusHours = sumModuleHours(
  MASTERY_MODULES.filter((m) => m.isOptional)
);

export type ToolsLogoStyle = "mono" | "brand";

export type ToolCategory =
  | "Chat"
  | "Writing and research"
  | "Images"
  | "Video"
  | "Voice"
  | "Chatbots and agents"
  | "Automation"
  | "App builders"
  | "Coding"
  | "Build with code";

export type ToolLibraryFilter = "All" | ToolCategory;

export type ToolCourseScope = "both" | "mastery";

export type ToolDepth = "hands-on" | "tour";

export type ToolModuleId =
  | "M1"
  | "M2"
  | "M3"
  | "M4"
  | "M5"
  | "M6"
  | "M7"
  | "M8"
  | "B1"
  | "B2"
  | "B3"
  | "B4"
  | "B5"
  | "B6"
  | "B7"
  | "BONUS";

export interface ToolLibraryLogoRef {
  package: "simple-icons" | "lobe";
  key: string;
}

export interface ToolLibraryItem {
  id: string;
  name: string;
  category: ToolCategory;
  course: ToolCourseScope;
  module: ToolModuleId;
  depth: ToolDepth;
  logo: ToolLibraryLogoRef | null;
  logoSrc?: string;
  enabled: boolean;
  disabledReason?: string;
}

export const TOOL_LIBRARY_TOOLS: ToolLibraryItem[] = [
  // CHAT AND ASSISTANTS (both)
  {
    id: "chatgpt",
    name: "ChatGPT",
    category: "Chat",
    course: "both",
    module: "M1",
    depth: "hands-on",
    logo: { package: "lobe", key: "OpenAI" },
    enabled: true,
  },
  {
    id: "claude",
    name: "Claude",
    category: "Chat",
    course: "both",
    module: "M1",
    depth: "hands-on",
    logo: { package: "simple-icons", key: "siClaude" },
    enabled: true,
  },
  {
    id: "gemini",
    name: "Gemini",
    category: "Chat",
    course: "both",
    module: "M1",
    depth: "hands-on",
    logo: { package: "simple-icons", key: "siGooglegemini" },
    enabled: true,
  },
  {
    id: "perplexity",
    name: "Perplexity",
    category: "Chat",
    course: "both",
    module: "M3",
    depth: "hands-on",
    logo: { package: "simple-icons", key: "siPerplexity" },
    enabled: true,
  },
  {
    id: "grok",
    name: "Grok",
    category: "Chat",
    course: "both",
    module: "M1",
    depth: "tour",
    logo: { package: "lobe", key: "Grok" },
    enabled: true,
  },
  {
    id: "microsoft-copilot",
    name: "Microsoft Copilot",
    category: "Chat",
    course: "both",
    module: "M1",
    depth: "tour",
    logo: { package: "lobe", key: "Copilot" },
    enabled: true,
  },
  {
    id: "mistral-le-chat",
    name: "Mistral Le Chat",
    category: "Chat",
    course: "both",
    module: "M1",
    depth: "tour",
    logo: null,
    enabled: false,
    disabledReason: "Rebranded to Mistral Vibe",
  },

  // WRITING AND RESEARCH (both, M3)
  {
    id: "notebooklm",
    name: "NotebookLM",
    category: "Writing and research",
    course: "both",
    module: "M3",
    depth: "hands-on",
    logo: { package: "simple-icons", key: "siNotebooklm" },
    enabled: true,
  },
  {
    id: "gamma",
    name: "Gamma",
    category: "Writing and research",
    course: "both",
    module: "M3",
    depth: "hands-on",
    logo: null,
    enabled: true,
  },
  {
    id: "notion",
    name: "Notion",
    category: "Writing and research",
    course: "both",
    module: "M3",
    depth: "tour",
    logo: { package: "simple-icons", key: "siNotion" },
    enabled: true,
  },
  {
    id: "grammarly",
    name: "Grammarly",
    category: "Writing and research",
    course: "both",
    module: "M3",
    depth: "tour",
    logo: { package: "simple-icons", key: "siGrammarly" },
    enabled: true,
  },
  {
    id: "canva",
    name: "Canva",
    category: "Writing and research",
    course: "both",
    module: "M3",
    depth: "tour",
    logo: null,
    enabled: true,
  },
  {
    id: "wispr-flow",
    name: "Wispr Flow",
    category: "Writing and research",
    course: "both",
    module: "M3",
    depth: "tour",
    logo: null,
    enabled: true,
  },
  {
    id: "otter-ai",
    name: "Otter.ai",
    category: "Writing and research",
    course: "both",
    module: "M3",
    depth: "tour",
    logo: null,
    enabled: true,
  },

  // IMAGES (both, M4)
  {
    id: "midjourney",
    name: "Midjourney",
    category: "Images",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: { package: "lobe", key: "Midjourney" },
    enabled: true,
  },
  {
    id: "adobe-firefly",
    name: "Adobe Firefly",
    category: "Images",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: { package: "lobe", key: "AdobeFirefly" },
    enabled: true,
  },
  {
    id: "ideogram",
    name: "Ideogram",
    category: "Images",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: { package: "lobe", key: "Ideogram" },
    enabled: true,
  },
  {
    id: "leonardo-ai",
    name: "Leonardo AI",
    category: "Images",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: null,
    enabled: true,
  },

  // VIDEO AND AVATARS (both, M4)
  {
    id: "veo-3",
    name: "Veo 3",
    category: "Video",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: null,
    enabled: false,
    disabledReason: "Retired and replaced by Veo 3.1 Lite and Gemini Omni Flash",
  },
  {
    id: "sora",
    name: "Sora",
    category: "Video",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: null,
    enabled: false,
    disabledReason: "Discontinued and shut down in 2026",
  },
  {
    id: "runway",
    name: "Runway",
    category: "Video",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: { package: "lobe", key: "Runway" },
    enabled: true,
  },
  {
    id: "kling",
    name: "Kling",
    category: "Video",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: { package: "lobe", key: "Kling" },
    enabled: true,
  },
  {
    id: "higgsfield",
    name: "Higgsfield",
    category: "Video",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: null,
    enabled: true,
  },
  {
    id: "heygen",
    name: "HeyGen",
    category: "Video",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: null,
    enabled: true,
  },
  {
    id: "synthesia",
    name: "Synthesia",
    category: "Video",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: null,
    enabled: true,
  },
  {
    id: "invideo-ai",
    name: "InVideo AI",
    category: "Video",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: null,
    enabled: true,
  },
  {
    id: "capcut",
    name: "CapCut",
    category: "Video",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: { package: "lobe", key: "CapCut" },
    enabled: true,
  },

  // VOICE AND MUSIC (both, M4)
  {
    id: "elevenlabs",
    name: "ElevenLabs",
    category: "Voice",
    course: "both",
    module: "M4",
    depth: "hands-on",
    logo: { package: "simple-icons", key: "siElevenlabs" },
    enabled: true,
  },
  {
    id: "suno",
    name: "Suno",
    category: "Voice",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: { package: "simple-icons", key: "siSuno" },
    enabled: true,
  },
  {
    id: "descript",
    name: "Descript",
    category: "Voice",
    course: "both",
    module: "M4",
    depth: "tour",
    logo: null,
    enabled: true,
  },

  // CHATBOTS AND VOICE AGENTS (both)
  {
    id: "botpress",
    name: "Botpress",
    category: "Chatbots and agents",
    course: "both",
    module: "M5",
    depth: "tour",
    logo: null,
    enabled: true,
  },
  {
    id: "voiceflow",
    name: "Voiceflow",
    category: "Chatbots and agents",
    course: "both",
    module: "M5",
    depth: "tour",
    logo: null,
    enabled: true,
  },
  {
    id: "manychat",
    name: "ManyChat",
    category: "Chatbots and agents",
    course: "both",
    module: "M5",
    depth: "tour",
    logo: null,
    enabled: true,
  },
  {
    id: "vapi",
    name: "Vapi",
    category: "Chatbots and agents",
    course: "both",
    module: "M7",
    depth: "tour",
    logo: null,
    enabled: true,
  },
  {
    id: "twilio",
    name: "Twilio",
    category: "Chatbots and agents",
    course: "both",
    module: "M7",
    depth: "tour",
    logo: null,
    enabled: true,
  },

  // AUTOMATION (both, M6)
  {
    id: "n8n",
    name: "n8n",
    category: "Automation",
    course: "both",
    module: "M6",
    depth: "hands-on",
    logo: { package: "lobe", key: "N8n" },
    enabled: true,
  },
  {
    id: "zapier",
    name: "Zapier",
    category: "Automation",
    course: "both",
    module: "M6",
    depth: "tour",
    logo: { package: "simple-icons", key: "siZapier" },
    enabled: true,
  },
  {
    id: "make",
    name: "Make",
    category: "Automation",
    course: "both",
    module: "M6",
    depth: "tour",
    logo: { package: "simple-icons", key: "siMake" },
    enabled: true,
  },
  {
    id: "airtable",
    name: "Airtable",
    category: "Automation",
    course: "both",
    module: "M6",
    depth: "tour",
    logo: { package: "simple-icons", key: "siAirtable" },
    enabled: true,
  },

  // APP BUILDERS (mastery, B3)
  {
    id: "lovable",
    name: "Lovable",
    category: "App builders",
    course: "mastery",
    module: "B3",
    depth: "tour",
    logo: { package: "lobe", key: "Lovable" },
    enabled: true,
  },
  {
    id: "bolt",
    name: "Bolt",
    category: "App builders",
    course: "mastery",
    module: "B3",
    depth: "tour",
    logo: null,
    enabled: true,
  },
  {
    id: "v0",
    name: "v0",
    category: "App builders",
    course: "mastery",
    module: "B3",
    depth: "tour",
    logo: { package: "simple-icons", key: "siV0" },
    enabled: true,
  },
  {
    id: "replit",
    name: "Replit",
    category: "App builders",
    course: "mastery",
    module: "B3",
    depth: "tour",
    logo: { package: "simple-icons", key: "siReplit" },
    enabled: true,
  },

  // CODING ASSISTANTS (mastery, B1)
  {
    id: "cursor",
    name: "Cursor",
    category: "Coding",
    course: "mastery",
    module: "B1",
    depth: "tour",
    logo: null,
    enabled: false,
    disabledReason: "Rebranded to Grok Build",
  },
  {
    id: "github-copilot",
    name: "GitHub Copilot",
    category: "Coding",
    course: "mastery",
    module: "B1",
    depth: "tour",
    logo: { package: "simple-icons", key: "siGithubcopilot" },
    enabled: true,
  },
  {
    id: "blackbox-ai",
    name: "Blackbox AI",
    category: "Coding",
    course: "mastery",
    module: "B1",
    depth: "tour",
    logo: null,
    enabled: true,
  },

  // BUILD WITH CODE (mastery)
  {
    id: "python",
    name: "Python",
    category: "Build with code",
    course: "mastery",
    module: "B1",
    depth: "hands-on",
    logo: { package: "simple-icons", key: "siPython" },
    enabled: true,
  },
  {
    id: "google-colab",
    name: "Google Colab",
    category: "Build with code",
    course: "mastery",
    module: "B1",
    depth: "hands-on",
    logo: { package: "simple-icons", key: "siGooglecolab" },
    enabled: true,
  },
  {
    id: "google-ai-studio",
    name: "Google AI Studio",
    category: "Build with code",
    course: "mastery",
    module: "B2",
    depth: "tour",
    logo: { package: "lobe", key: "AiStudio" },
    enabled: true,
  },
  {
    id: "openai-api",
    name: "OpenAI API",
    category: "Build with code",
    course: "mastery",
    module: "B2",
    depth: "tour",
    logo: { package: "lobe", key: "OpenAI" },
    enabled: true,
  },
  {
    id: "claude-api",
    name: "Claude API",
    category: "Build with code",
    course: "mastery",
    module: "B2",
    depth: "tour",
    logo: { package: "simple-icons", key: "siClaude" },
    enabled: true,
  },
  {
    id: "fastapi",
    name: "FastAPI",
    category: "Build with code",
    course: "mastery",
    module: "B3",
    depth: "hands-on",
    logo: { package: "simple-icons", key: "siFastapi" },
    enabled: true,
  },
  {
    id: "chroma",
    name: "Chroma",
    category: "Build with code",
    course: "mastery",
    module: "B4",
    depth: "hands-on",
    logo: null,
    enabled: true,
  },
  {
    id: "langchain",
    name: "LangChain",
    category: "Build with code",
    course: "mastery",
    module: "B5",
    depth: "hands-on",
    logo: { package: "simple-icons", key: "siLangchain" },
    enabled: true,
  },
  {
    id: "langgraph",
    name: "LangGraph",
    category: "Build with code",
    course: "mastery",
    module: "B5",
    depth: "hands-on",
    logo: { package: "lobe", key: "LangGraph" },
    enabled: true,
  },
  {
    id: "ollama",
    name: "Ollama",
    category: "Build with code",
    course: "mastery",
    module: "BONUS",
    depth: "tour",
    logo: { package: "simple-icons", key: "siOllama" },
    enabled: true,
  },
];

export function formatToolCount(n: number): string {
  if (n < 20) return String(n);
  return `${Math.floor(n / 10) * 10}+`;
}

export function getToolLibraryCounts(
  tools: readonly ToolLibraryItem[] = TOOL_LIBRARY_TOOLS
) {
  const enabledTools = tools.filter((tool) => tool.enabled);
  const bothTools = enabledTools.filter((tool) => tool.course === "both");
  const masteryTools = enabledTools.filter((tool) => tool.course === "mastery");
  const handsOnTools = enabledTools.filter((tool) => tool.depth === "hands-on");

  return {
    enabledTools,
    totalCount: enabledTools.length,
    totalLabel: formatToolCount(enabledTools.length),
    bothTools,
    bothCount: bothTools.length,
    bothLabel: formatToolCount(bothTools.length),
    masteryTools,
    masteryCount: masteryTools.length,
    masteryLabel: formatToolCount(masteryTools.length),
    handsOnCount: handsOnTools.length,
  };
}

const MODULE_ID_TO_TOOL_MODULE: Record<string, ToolModuleId> = {
  "ess-m1": "M1",
  "ess-m2": "M2",
  "ess-m3": "M3",
  "ess-m4": "M4",
  "ess-m5": "M5",
  "ess-m6": "M6",
  "ess-m7": "M7",
  "ess-m8": "M8",
  "mas-b1": "B1",
  "mas-b2": "B2",
  "mas-b3": "B3",
  "mas-b4": "B4",
  "mas-b5": "B5",
  "mas-b6": "B6",
  "mas-b7": "B7",
  "mas-bonus": "BONUS",
};

export function getModuleToolTourText(
  moduleId: string,
  tools: readonly ToolLibraryItem[] = TOOL_LIBRARY_TOOLS
): string | null {
  const targetModule =
    MODULE_ID_TO_TOOL_MODULE[moduleId] ?? (moduleId as ToolModuleId);
  const tourTools = tools.filter(
    (tool) => tool.enabled && tool.depth === "tour" && tool.module === targetModule
  );
  if (tourTools.length === 0) return null;

  const shownNames = tourTools
    .slice(0, 5)
    .map((tool) => tool.name)
    .join(", ");
  const remainingCount = tourTools.length - 5;
  const namesSummary =
    remainingCount > 0 ? `${shownNames} and ${remainingCount} more` : shownNames;

  return `Tool tour: ${namesSummary}, and how to choose`;
}

const INITIAL_TOOL_COUNTS = getToolLibraryCounts(TOOL_LIBRARY_TOOLS);

export const COURSE_HOURS = {
  essentials: {
    modules: essentialsModulesHours,
    capstone: essentialsCapstoneHours,
    total: essentialsModulesHours + essentialsCapstoneHours,
  },
  mastery: {
    partA: essentialsModulesHours,
    partB: masteryPartBHours,
    capstone: masteryCapstoneHours,
    bonus: masteryBonusHours,
    total: essentialsModulesHours + masteryPartBHours + masteryCapstoneHours,
  },
} as const;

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

  courseHours: COURSE_HOURS,

  seo: {
    title: "YouVo AI Academy — Where Power Meets Intelligence",
    description: HERO_SUBHEADLINE,
    keywords: [
      "YouVo AI Academy",
      "AI Essentials",
      "AI Mastery",
      "Live AI courses",
      "Prompt engineering",
      "RAG chatbot",
      "AI agents",
      "AI course for beginners",
      "No-code automation",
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
    subheadline: HERO_SUBHEADLINE,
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
        "Why Essentials needs no code, and how Mastery adds code on top of it",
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
        sublabel: "APIs and deployment",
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
      { name: "Perplexity", icon: "brand-perplexity" },
      { name: "NotebookLM", icon: "brand-notebooklm" },
      { name: "ElevenLabs", icon: "brand-elevenlabs" },
      { name: "n8n", icon: "brand-n8n" },
      { name: "Python", icon: "brand-python" },
      { name: "Prompting", icon: "terminal" },
      { name: "Images and video", icon: "clapperboard" },
      { name: "Chatbots", icon: "message-square-text" },
      { name: "Automation", icon: "workflow" },
      { name: "AI agents", icon: "bot" },
      { name: "AI APIs", icon: "plug-zap" },
      { name: "Evaluation", icon: "gauge" },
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
      "New to AI? Start with Essentials. Want to build and ship, even from zero? Choose Mastery, which includes Essentials.",
    bridge: {
      title: "The path",
      description:
        "Essentials gives you the mental model and the no-code skills. Mastery includes all of that, then adds code, APIs and apps other people can use.",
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
          "Complete beginners: students, job seekers, freelancers, founders and working professionals. You don't need any AI or coding experience.",
        notForYouNote:
          "Already code and want to build AI apps? Choose Mastery.",
        prerequisite: null,
        duration: `About ${COURSE_HOURS.essentials.total} hours`,
        durationWeeks: "[N] weeks",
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
          "Understand how ChatGPT, Claude and Gemini work, and spot when they get things wrong",
          "Write prompts that work, and keep a library of 10 you reuse",
          "Use AI for writing, research, spreadsheets and slides, and save real time",
          "Create images, short videos and voiceovers with AI",
          "Build a no-code assistant, automation and agent, and use AI safely with private data",
        ],
        ctaLabel: "Enroll",
        toolLibraryLabel: `Tool library: ${INITIAL_TOOL_COUNTS.bothLabel} AI tools`,
      },
      {
        id: "mastery",
        number: "02",
        badge: "[ Advanced ]",
        title: "AI Mastery",
        tagline:
          "Build AI products that work in the real world, not just in a demo. Includes all of AI Essentials.",
        audience:
          "Anyone who wants to build and ship AI products, including complete beginners. I teach Python from zero.",
        notForYouNote: `Part A: all of AI Essentials, about ${COURSE_HOURS.mastery.partA} hours. Part B: build with code, about ${COURSE_HOURS.mastery.partB} hours. Capstone: ship a product, about ${COURSE_HOURS.mastery.capstone} hours.`,
        prerequisite:
          "No prerequisite. Finished Essentials? Skip Part A and start at Part B.",
        duration: `About ${COURSE_HOURS.mastery.total} hours`,
        durationWeeks: "[N] weeks",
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
          "Do everything in AI Essentials: prompts, content, assistants, automation and agents with no code",
          "Write Python that calls AI models reliably: structured answers, tool use and retries",
          "Build a chatbot that answers from your own documents, and measure how accurate it is",
          "Build agents in code with guardrails and human approval for risky steps",
          "Test whether a change made things better, then deploy a live AI app and keep its cost under control",
        ],
        ctaLabel: "Enroll",
        toolLibraryLabel: `Tool library: ${INITIAL_TOOL_COUNTS.totalLabel} AI tools`,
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
    masteryPartA: {
      label: "Part A",
      title: `Part A: all of AI Essentials, Modules 1 to 8 (about ${COURSE_HOURS.mastery.partA} hours)`,
      switchLabel: "See Essentials modules",
    } satisfies CurriculumPartARow,
    tracks: {
      essentials: ESSENTIALS_MODULES,
      mastery: MASTERY_MODULES,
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
   * - While `studentWork` is empty, it displays "What you'll build." with the 6 example projects below.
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
        problem: "You answer the same questions every week.",
        tools: "ChatGPT or Claude, your own documents.",
        whatYouLearn:
          "How to give an assistant rules, knowledge and limits.",
        mediaSlotNote: "Screenshot or short Loom clip slot",
        imagePath: null,
      },
      {
        id: "ex-2",
        courseLabel: "AI Essentials · Example project by [Your name]",
        title: "An inbox that sorts itself",
        problem: "Email takes your morning.",
        tools: "n8n, an AI model, your email.",
        whatYouLearn:
          "Trigger, AI step, action, and how to fix a broken flow.",
        mediaSlotNote: "Workflow diagram or Loom clip slot",
        imagePath: null,
      },
      {
        id: "ex-3",
        courseLabel: "AI Essentials · Example project by [Your name]",
        title: "A 30-second video ad with voiceover",
        problem: "You need content but have no designer or editor.",
        tools: "An image tool, a video tool and a voice tool.",
        whatYouLearn: "Prompting for visuals, and publishing honestly.",
        mediaSlotNote: "Video preview slot",
        imagePath: null,
      },
      {
        id: "ex-4",
        courseLabel: "AI Mastery · Example project by [Your name]",
        title: "A chatbot that answers from your documents",
        problem: "Your team keeps searching long PDFs.",
        tools: "Python, an AI model API, a vector store.",
        whatYouLearn:
          "Retrieval, sources, and measuring accuracy with 30 test questions.",
        mediaSlotNote: "Architecture diagram or live demo slot",
        imagePath: null,
      },
      {
        id: "ex-5",
        courseLabel: "AI Mastery · Example project by [Your name]",
        title: "An agent that handles a workflow, with human approval",
        problem: "A multi-step task you can't fully hand to AI.",
        tools: "Python, LangChain, LangGraph.",
        whatYouLearn: "Tools, memory, guardrails and approval steps.",
        mediaSlotNote: "Trace log or demo recording slot",
        imagePath: null,
      },
      {
        id: "ex-6",
        courseLabel: "AI Mastery · Example project by [Your name]",
        title: "A live AI web app with a shareable link",
        problem: "A demo on your laptop helps nobody.",
        tools: "Python, FastAPI, a hosting service.",
        whatYouLearn: "Deploying, securing and tracking the cost.",
        mediaSlotNote: "Live app screenshot or link slot",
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
        id: "faq-which-course",
        question: "Which course should a complete beginner pick?",
        answer:
          "Pick Essentials if you want to use AI well at work or in your studies. Pick Mastery if you want to build and ship AI products. Mastery includes all of Essentials, so you don't need both. Not sure? Take the three-question quiz above.",
      },
      {
        id: "faq-what-needed",
        question: "What do I need to take part?",
        answer:
          "A laptop or desktop with a browser and a stable internet connection. Most Essentials exercises work on free plans of the AI tools. If a tool needs a paid plan, I say so before the session. Mastery's Python runs in a browser notebook, so there is nothing to install.",
      },
      {
        id: "faq-tools-cost",
        question: "Do I have to pay for all these tools?",
        answer: `No. I teach with free plans wherever I can, and I tell you before a session if a tool needs a paid plan. You use about ${INITIAL_TOOL_COUNTS.handsOnCount} tools hands-on. For the rest of the library you only read my short notes, so you don't need an account for each one.`,
      },
      {
        id: "faq-prereq",
        question: "Do I need coding experience to join?",
        answer:
          "No. AI Essentials uses no code at all. In AI Mastery I teach Python from zero, starting in Part B, and you use AI to explain and fix your code. If you can use a browser and a spreadsheet, you can start.",
      },
      {
        id: "faq-upgrade",
        question: "Can I start with AI Essentials and upgrade to AI Mastery later?",
        answer:
          "Yes. Essentials covers Part A of Mastery, so when you join Mastery later you start at Part B and skip what you've already done. Your Essentials project and certificate stay yours.",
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
          "For AI Essentials, free tiers of ChatGPT, Claude, or Gemini cover almost everything, though a $20/month plan on one tool is helpful. Mastery labs call AI models through an API, which has usage fees. I show you how to set hard spend caps.",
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

  toolsLogoStyle: "mono" as ToolsLogoStyle,

  toolsLibrary: {
    enabled: true,
    label: "Tool library",
    legendLabel: "Hands-on in class",
    groupLabels: {
      both: "In AI Essentials and Mastery",
      mastery: "Added in AI Mastery",
    },
    disclaimer:
      "Product names and logos belong to their respective owners. YouVo AI Academy is not affiliated with them.",
    filters: [
      "All",
      "Chat",
      "Writing and research",
      "Images",
      "Video",
      "Voice",
      "Chatbots and agents",
      "Automation",
      "App builders",
      "Coding",
      "Build with code",
    ] as const satisfies readonly ToolLibraryFilter[],
    tools: TOOL_LIBRARY_TOOLS,
  },
} as const;
