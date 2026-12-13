# YouVo AI Academy — Read-Only Content Audit

---

### 1. Page metadata & root layout  (1)
- File: `src/app/layout.tsx`, `src/app/opengraph-image.tsx`, `src/app/icon.svg`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/config/typography.ts`
- Config key: `ACADEMY_CONFIG.brand`, `ACADEMY_CONFIG.seo`, `ACADEMY_CONFIG.hero.subheadline`, `TYPOGRAPHY_CONFIG` (plus hard-coded values in `layout.tsx` and `opengraph-image.tsx`)
- Status: ACTIVE (`icon.svg` alt text: NOT PRESENT)
  META (html lang): en
  META (html data-display-font): serif
  META (metadataBase): https://youvo.ai
  META (title): YouVo AI Academy — Where Power Meets Intelligence
  META (description): Two live courses. In AI Essentials you learn to use AI properly, no code needed. In AI Mastery you learn to build with it and ship.
  META (keywords): YouVo AI Academy | AI Essentials | AI Mastery | Live AI courses | Prompt engineering | RAG chatbot | AI agents
  META (og:type): website
  META (og:title): YouVo AI Academy — Where Power Meets Intelligence
  META (og:description): Two live courses. In AI Essentials you learn to use AI properly, no code needed. In AI Mastery you learn to build with it and ship.
  META (og:siteName): YouVo AI Academy
  META (og:locale): en_US
  META (og:image alt): YouVo AI Academy — Live AI courses, from your first prompt to a shipped product.
  META (og:image content): YouVo | AI ACADEMY | 01 ESSENTIALS • 02 MASTERY | Where power | meets intelligence. (italic) | Two live courses. In AI Essentials you learn to use AI properly, no code needed. In AI Mastery you learn to build with it and ship. | LEARN AI • BUILD AI • LEAD WITH AI | https://youvo.ai
  META (twitter:card): summary_large_image
  META (twitter:title): YouVo AI Academy — Where Power Meets Intelligence
  META (twitter:description): Two live courses. In AI Essentials you learn to use AI properly, no code needed. In AI Mastery you learn to build with it and ship.
  META (favicon alt text — src/app/icon.svg): NOT PRESENT
  LINK (sr-only skip link, visible on focus — src/app/layout.tsx): Skip to main content → #main-content

---

### 2. Intro screen, top scroll-progress, and banner text  (2)
- File: `src/components/ui/IntroCurtain.tsx`, `src/components/providers/ThemeScrollController.tsx`
- Config key: `ACADEMY_CONFIG.brand.name`, `ACADEMY_CONFIG.brand.subname`
- Status: ACTIVE on initial session load when `prefers-reduced-motion` is not `reduce` (hidden after <= 1.45s or on repeat session visits via `sessionStorage` key `youvo_intro_seen`; `aria-hidden="true"`). Top scroll-progress bar has no text; top banner is NOT PRESENT.
  LABEL (IntroCurtain brand name): YouVo
  LABEL (IntroCurtain brand subname): AI ACADEMY
  META (top scroll-progress bar text — ThemeScrollController.tsx): NOT PRESENT
  META (top banner text): NOT PRESENT

---

### 3. Nav & sticky bars  (3)
- File: `src/components/sections/Navbar.tsx`, `src/components/sections/StickyCourseBar.tsx`, `src/components/sections/MobileEnrollBar.tsx`
- Config key: `ACADEMY_CONFIG.brand.name`, `ACADEMY_CONFIG.brand.subname`, `ACADEMY_CONFIG.nav`, `ACADEMY_CONFIG.cohort.isOpen`, `ACADEMY_CONFIG.courses.items[*].title`, `ACADEMY_CONFIG.courses.items[*].nextStartDate`, `ACADEMY_CONFIG.courses.items[*].cohortStartIso`
- Status:
  - `Navbar`: ACTIVE
  - `Navbar` waitlist CTA (`Join waitlist`): HIDDEN (`ACADEMY_CONFIG.cohort.isOpen === true`)
  - `StickyCourseBar` (`hidden lg:block`): ACTIVE when scrolled past `#courses` until `#final-cta`
  - `StickyCourseBar` start phrase (`formatStartPhrase`): HIDDEN (`nextStartDate` contains `[DD Mon]` and `IS_DRAFT_MODE === false`, while `cohortStartIso === null`)
  - `MobileEnrollBar` (`md:hidden`): ACTIVE on `< 768px` viewports; waitlist copy HIDDEN (`cohort.isOpen === true`)
  META (nav aria-label — Navbar.tsx): Primary navigation
  LINK (brand lockup — Navbar.tsx): YouVo AI ACADEMY → #hero-section
  LINK (desktop & mobile drawer — Navbar.tsx): Courses → #courses
  LINK (desktop & mobile drawer — Navbar.tsx): Curriculum → #curriculum
  LINK (desktop & mobile drawer — Navbar.tsx): Method → #method
  LINK (desktop & mobile drawer — Navbar.tsx): Instructor → #instructor
  LINK (desktop & mobile drawer — Navbar.tsx): FAQ → #faq
  BUTTON (Navbar active, cohort.isOpen === true): Enroll
  BUTTON (Navbar waitlist, HIDDEN while cohort.isOpen === true): Join waitlist
  META (mobile menu button aria-label when closed): Open menu
  META (mobile menu button aria-label when open): Close menu
  CARD TEXT (StickyCourseBar — default/Essentials): AI Essentials
  CARD TEXT (StickyCourseBar — when quiz recommends Mastery): AI Mastery
  CARD TEXT (StickyCourseBar start phrase when IS_DRAFT_MODE === true or brackets replaced — HIDDEN currently): · starts [DD Mon]
  CARD TEXT (StickyCourseBar start phrase if cohortStartIso <= Date.now() — HIDDEN currently): · cohort started (if cohort.isOpen) / · waitlist open (if !cohort.isOpen)
  BUTTON (StickyCourseBar active): Enroll
  BUTTON (StickyCourseBar waitlist — HIDDEN): Join waitlist
  CARD TEXT (MobileEnrollBar line 1, cohort.isOpen === true): Two live courses · Cohort open
  CARD TEXT (MobileEnrollBar line 1, cohort.isOpen === false — HIDDEN): Cohort closed · Next dates soon
  CARD TEXT (MobileEnrollBar line 2): Essentials & Mastery
  BUTTON (MobileEnrollBar active): Enroll
  BUTTON (MobileEnrollBar waitlist — HIDDEN): Join waitlist

---

### 4. Hero  (4)
- File: `src/components/sections/HeroSection.tsx`, `src/components/three/HeroCenterpiece.tsx`, `src/components/modals/IntroVideoModal.tsx`
- Config key: `ACADEMY_CONFIG.hero` (`eyebrow`, `headlineLine1`, `headlineLine2Prefix`, `headlineLine2Italic`, `subheadline`, `primaryCta`, `secondaryCta`, `trustRow`, `introModal`, `floatingCards`), `ACADEMY_CONFIG.connectorStyle`
- Status:
  - `hero.eyebrow`: HIDDEN (contains `[...]` and `IS_DRAFT_MODE === false`)
  - `hero.trustRow`: HIDDEN (contains `[N]` and `[Your name]` and `IS_DRAFT_MODE === false`)
  - Rotating badge text: NOT PRESENT
  - `"Drag to rotate"` hint: ACTIVE on capable desktop with live 3D when crown layout active (fades to `opacity-0` & `aria-hidden="true"` after drag interaction)
  - All 6 skill cards (`floatingCards`): ACTIVE (`enabled: true` on all 6)
  - `IntroVideoModal`: HIDDEN until `"Watch intro"` is clicked (`hero.introModal.draftHint` is HIDDEN while `IS_DRAFT_MODE === false`)
  LABEL (eyebrow pill — HIDDEN in non-draft): [Founding cohort · starts DD Mon · N seats]
  H1 (line 1, non-italic): Where power
  H1 (line 2 prefix, non-italic): meets 
  H1 (line 2 italic): intelligence.
  LEAD (subheadline): Two live courses. In AI Essentials you learn to use AI properly, no code needed. In AI Mastery you learn to build with it and ship.
  BUTTON (primary CTA → #courses): See the courses
  BUTTON (secondary CTA → opens IntroVideoModal): Watch intro
  META (trust row — HIDDEN in non-draft): Small live cohorts · Max [N] seats · Taught by [Your name]
  META (rotating badge text): NOT PRESENT
  LABEL ("Drag to rotate" hint pill): Drag to rotate
  META (3D Orbit sr-only aria-label — active 6-card docks mode): Interactive 3D Neural Core marble sphere wrapped in a glowing node network docked to six hero capability cards.
  META (3D Orbit sr-only aria-label — 4-card docks mode, HIDDEN): Interactive 3D Neural Core marble sphere wrapped in a glowing node network docked to four hero capability cards.
  META (3D Orbit sr-only aria-label — legacy connectorStyle, HIDDEN): Interactive 3D Neural Core marble sphere wrapped in a luminous node network with an orbiting ring and four satellites.
  META (skill cards list aria-label): Topics you will learn
  CARD TITLE (card 1, id: "prompt-engineering", enabled: true): Prompt engineering
  CARD TEXT (card 1 sublabel): Reusable patterns
  CARD TITLE (card 2, id: "build-ai-apps", enabled: true): Build AI apps
  CARD TEXT (card 2 sublabel): APIs, RAG and apps
  CARD TITLE (card 3, id: "automation", enabled: true): Automation
  CARD TEXT (card 3 sublabel): No-code workflows
  CARD TITLE (card 4, id: "ai-agents", enabled: true): AI agents
  CARD TEXT (card 4 sublabel): Tools and guardrails
  CARD TITLE (card 5, id: "ai-content-creation", enabled: true): AI content creation
  CARD TEXT (card 5 sublabel): Images, videos and more
  CARD TITLE (card 6, id: "ai-chatbots", enabled: true): AI chatbots
  CARD TEXT (card 6 sublabel): Answers from your docs
  LABEL (IntroVideoModal eyebrow — shown on click): 00 — Intro
  H2 (IntroVideoModal title — shown on click): Inside YouVo AI Academy
  META (IntroVideoModal close button aria-label): Close intro modal
  CARD TITLE (IntroVideoModal video placeholder heading — shown when videoEmbedUrl === null): Course walkthrough coming soon
  BODY (IntroVideoModal video placeholder subtext — ACTIVE when IS_DRAFT_MODE === false): Here is what I cover in both live cohorts before you pick a track.
  BODY (IntroVideoModal video placeholder subtext — HIDDEN draftHint when IS_DRAFT_MODE === true): Draft note: Set hero.introModal.videoEmbedUrl in src/config/academy.ts to embed a 60–90 second welcome video.
  LIST (IntroVideoModal highlights 1): Why I split the academy into Essentials (no code) and Mastery (shipping products)
  LIST (IntroVideoModal highlights 2): How every live session ends with a working project instead of passive slides
  LIST (IntroVideoModal highlights 3): How your assignments and capstone get direct feedback
  BUTTON (IntroVideoModal CTA → #courses): See the courses

---

### 5. "What you'll work with" marquee  (5)
- File: `src/components/sections/ToolsMarquee.tsx`, `src/components/icons/ToolLogos.tsx`
- Config key: `ACADEMY_CONFIG.toolsMarquee.label`, `ACADEMY_CONFIG.toolsMarquee.items`, `ACADEMY_CONFIG.marqueeStyle` (`"ivoryRail"`)
- Status: ACTIVE (items are also duplicated inside a `<ul className="sr-only">` for screen readers and rendered twice in the animated marquee track)
  META (section aria-label): Tools and skills taught
  META (marquee rail aria-label): What you'll work with
  LABEL (visible eyebrow): What you'll work with
  LIST (item 1 — brand logo: brand-openai): ChatGPT
  LIST (item 2 — brand logo: brand-claude): Claude
  LIST (item 3 — brand logo: brand-gemini): Gemini
  LIST (item 4 — brand logo: brand-n8n): n8n
  LIST (item 5 — brand logo: brand-python): Python
  LIST (item 6 — line icon: terminal): Prompt systems
  LIST (item 7 — line icon: plug-zap): LLM APIs
  LIST (item 8 — line icon: database): RAG pipelines
  LIST (item 9 — line icon: scan-search): Vector search
  LIST (item 10 — line icon: bot): AI agents
  LIST (item 11 — line icon: gauge): Evaluations
  LIST (item 12 — line icon: rocket): Deployment

---

### 6. "01 — Approach"  (6)
- File: `src/components/sections/WhyYouVoSection.tsx`, `src/components/sections/ApproachVersus.tsx`, `src/components/sections/ApproachPersonas.tsx`, `src/components/sections/ApproachClosingPanel.tsx`, `src/components/sections/TrustStrip.tsx`, `src/components/sections/ApproachIntroTimeline.tsx`, `src/components/sections/ApproachIntroLegacy.tsx`, `src/components/sections/ApproachPathRows.tsx`
- Config key: `ACADEMY_CONFIG.approachIntroStyle` (`"versus"`), `ACADEMY_CONFIG.approachStyle` (`"legacy"`), `ACADEMY_CONFIG.approachCtaLine` (`true`), `ACADEMY_CONFIG.showTrustStrip` (`false`), `ACADEMY_CONFIG.approach`, plus component-level configs `APPROACH_PERSONAS_CONFIG`, `APPROACH_CLOSING_PANEL_CONFIG`, `TRUST_STRIP_CONFIG`, `TIMELINE_INTRO_CONFIG`, `LEGACY_APPROACH_INTRO_CONFIG`, `APPROACH_PATH_ROWS_CONFIG`
- Status:
  - Active switches: `approachIntroStyle = "versus"`, `approachStyle = "legacy"`, `approachCtaLine = true`, `showTrustStrip = false`
  - Active components: `WhyYouVoSection` header + `ApproachVersus` + `ApproachPersonas` + `ApproachClosingPanel`
  - `approach.facts` tiles: HIDDEN (`fact-seats` and `fact-sessions` contain `[N]`, so `resolveConfigCopy` returns only 1 visible fact `fact-courses`, and `WhyYouVoSection.tsx` requires `visibleFacts.length >= 2`)
  - `ApproachClosingPanel` right instructor mini-card: HIDDEN (`instructor.portraitImage === null`)
  - `TrustStrip`: HIDDEN (`ACADEMY_CONFIG.showTrustStrip === false`)
  - `ApproachIntroTimeline` (`approachIntroStyle: "timeline"`), `ApproachIntroLegacy` (`approachIntroStyle: "legacy"`), and `ApproachPathRows` (`approachStyle: "pathRows"`): HIDDEN (alternate switch-gated components)

#### Active in "01 — Approach":
  LABEL (sectionLabel): 01 — Approach
  H2 (ApproachVersus headlinePrefix + headlineItalic): Two ways to learn AI. I teach the second. (italic: second.)
  LEAD (ApproachVersus lead): Tutorials show you what a tool can do. A live class shows you how to think with it, and you build something before you leave.
  LABEL (leftCard.label): THE USUAL WAY
  CARD TITLE (leftCard.title): Tutorials and tool-hopping
  META (leftCard.summary): Watch a video · Try it once · Forget it
  LIST (leftCard.rows[0]): Prompt tricks that stop working when a model updates
  LIST (leftCard.rows[1]): Videos you watch but never build from
  LIST (leftCard.rows[2]): Nobody checks your work or answers your questions
  LIST (leftCard.rows[3]): Half-finished projects and nothing to show for them
  LABEL (vsLabel — aria-hidden="true"): VS
  LABEL (rightCard.label): THE YOUVO WAY
  CARD TITLE (rightCard.title): Live, hands-on, reviewed
  META (rightCard.summary): Learn live · Build it · Get feedback
  LIST (rightCard.rows[0]): Understand how the models work, so you can tell when they will fail
  LIST (rightCard.rows[1]): Build something real in every module, live with me
  LIST (rightCard.rows[2]): Get written feedback on what you make
  LIST (rightCard.rows[3]): Finish with a capstone and a certificate anyone can verify
  BODY (ctaLine.prompt): Start with AI Essentials, or go straight to AI Mastery.
  LINK (ctaLine courses link): See the courses → → #courses
  LINK (ctaLine quiz link): Take the 3-question quiz → → #course-selector-quiz
  H3 (ApproachPersonas headingStart + headingItalic): Built for where you start. (italic: start.)
  LEAD (ApproachPersonas subheading): Same live classes. Three starting points. Find yours.
  META (persona 1 number): 01
  LABEL (persona 1 courseName): AI Essentials
  CARD TITLE (persona 1 title): Students and freshers
  BODY (persona 1 promise): Finish with projects you can show in an interview.
  LIST (persona 1 outcomes[0]): Build a personal AI assistant as your capstone
  LIST (persona 1 outcomes[1]): Use AI for study and research without copying blindly
  LIST (persona 1 outcomes[2]): Check AI answers before you trust them
  LIST (persona 1 outcomes[3]): Get a certificate anyone can verify, plus your project for your portfolio
  BUTTON (persona 1 ctaLabel → scrolls to #course-card-essentials): Start with AI Essentials
  META (persona 1 subnote): NOT PRESENT
  META (persona 2 number): 02
  LABEL (persona 2 courseName): AI Essentials
  CARD TITLE (persona 2 title): Professionals and founders
  BODY (persona 2 promise): Take the repetitive work off your plate.
  LIST (persona 2 outcomes[0]): Automate email, documents and spreadsheets without code
  LIST (persona 2 outcomes[1]): Write prompts your whole team can reuse
  LIST (persona 2 outcomes[2]): Keep private data out of the wrong tools
  LIST (persona 2 outcomes[3]): Pick the right model for each job
  BUTTON (persona 2 ctaLabel → scrolls to #course-card-essentials): Start with AI Essentials
  META (persona 2 subnote): NOT PRESENT
  META (persona 3 number): 03
  LABEL (persona 3 courseName): AI Mastery
  CARD TITLE (persona 3 title): Developers and freelancers
  BODY (persona 3 promise): Ship AI features people can actually use.
  LIST (persona 3 outcomes[0]): Build a chatbot that answers from your own documents
  LIST (persona 3 outcomes[1]): Add agents with human approval for risky steps
  LIST (persona 3 outcomes[2]): Measure quality with evaluations, not guesswork
  LIST (persona 3 outcomes[3]): Deploy it and keep API costs under control
  BUTTON (persona 3 ctaLabel → scrolls to #course-card-mastery): Start with AI Mastery
  META (persona 3 subnote): Needs basic Python or JavaScript.
  H3 (ApproachClosingPanel title): Not sure where to start?
  LEAD (ApproachClosingPanel lead): Answer three questions and I'll tell you which course fits.
  BUTTON (ApproachClosingPanel quiz CTA → #course-selector-quiz): Take the 3-question quiz
  LINK (ApproachClosingPanel WhatsApp CTA): Ask me on WhatsApp → https://wa.me/910000000000

#### Hidden / non-active code in "01 — Approach":
  CARD TITLE (approach.facts[0] — HIDDEN in non-draft because visibleFacts.length < 2): 2
  LABEL (approach.facts[0].label — HIDDEN): courses, one path
  CARD TITLE (approach.facts[1] — HIDDEN in non-draft due to [N]): [N]
  LABEL (approach.facts[1].label — HIDDEN): seats per cohort
  CARD TITLE (approach.facts[2] — HIDDEN in non-draft due to [N]): [N]
  LABEL (approach.facts[2].label — HIDDEN): live sessions per course
  META (ApproachClosingPanel instructor photo alt — HIDDEN while portraitImage === null): Portrait of the YouVo AI Academy instructor
  CARD TITLE (ApproachClosingPanel instructor name — HIDDEN while portraitImage === null): [Your name]
  LINK (ApproachClosingPanel instructor link — HIDDEN while portraitImage === null): Meet your instructor → #instructor
  H3 (TrustStrip heading — HIDDEN, showTrustStrip === false): What you can check before you pay
  CARD TITLE (TrustStrip item 1 — HIDDEN, contains [N] with no fallback): [N] seats per cohort
  BODY (TrustStrip item 1 description — HIDDEN): Small enough that I read and review your work.
  CARD TITLE (TrustStrip item 2 — HIDDEN): Live, with recordings
  BODY (TrustStrip item 2 description — HIDDEN, contains [N]): Miss a session? The recording is up within [N] hours.
  BODY (TrustStrip item 2 descriptionFallback — HIDDEN): Miss a session? Recordings are up shortly after each session.
  CARD TITLE (TrustStrip item 3 — HIDDEN, contains [N] with no fallback): [N]-day refund window
  LINK (TrustStrip item 3 description — HIDDEN): Read the full policy before you pay. → /refund
  CARD TITLE (TrustStrip item 4 — HIDDEN): A certificate you can verify
  BODY (TrustStrip item 4 description — HIDDEN): A public link anyone can check.
  CARD TITLE (TrustStrip item 5 — HIDDEN): See how I teach first
  LINK (TrustStrip item 5 description — HIDDEN): Join the free intro session. → #courses
  CARD TITLE (TrustStrip item 6 — HIDDEN): The full syllabus is public
  LINK (TrustStrip item 6 description — HIDDEN): Every module is listed below. → #curriculum
  META (TrustStrip foundingCohortNote — HIDDEN): You'd be in the founding cohort. I'm keeping it small, and your feedback shapes the next one.
  H2 (ApproachIntroTimeline — HIDDEN, approachIntroStyle: "timeline"): AI tools change every month. The thinking behind them doesn't. (italic: thinking)
  LEAD (ApproachIntroTimeline statementLead — HIDDEN): I teach how these models work, where they break, and how to build things you can trust.
  LABEL (ApproachIntroTimeline cardTitle — HIDDEN): How the classes run
  META (ApproachIntroTimeline step 01 number — HIDDEN): 01
  CARD TITLE (ApproachIntroTimeline step 01 title — HIDDEN): A real task
  CARD TEXT (ApproachIntroTimeline step 01 description — HIDDEN): Every session starts with something you'd do at work or study.
  META (ApproachIntroTimeline step 02 number — HIDDEN): 02
  CARD TITLE (ApproachIntroTimeline step 02 title — HIDDEN): I build it live
  CARD TEXT (ApproachIntroTimeline step 02 description — HIDDEN): On screen, mistakes included, so you see how I think.
  META (ApproachIntroTimeline step 03 number — HIDDEN): 03
  CARD TITLE (ApproachIntroTimeline step 03 title — HIDDEN): You build yours
  CARD TEXT (ApproachIntroTimeline step 03 description — HIDDEN): Then I review it and send written feedback.
  H2 (ApproachIntroLegacy — HIDDEN, approachIntroStyle: "legacy"): AI tools change every month. The thinking behind them doesn't. I teach how these models work, where they break, and how to build things you can trust. (italic: you can trust.)
  H3 (ApproachIntroLegacy cardTitle — HIDDEN): How the classes run
  META (ApproachIntroLegacy step 01 number — HIDDEN): 01
  CARD TITLE (ApproachIntroLegacy step 01 title — HIDDEN): A real task
  CARD TEXT (ApproachIntroLegacy step 01 description — HIDDEN): Every session starts with something you'd actually do at work or study.
  META (ApproachIntroLegacy step 02 number — HIDDEN): 02
  CARD TITLE (ApproachIntroLegacy step 02 title — HIDDEN): I build it live
  CARD TEXT (ApproachIntroLegacy step 02 description — HIDDEN): On screen, mistakes included, so you see how I think.
  META (ApproachIntroLegacy step 03 number — HIDDEN): 03
  CARD TITLE (ApproachIntroLegacy step 03 title — HIDDEN): You build yours
  CARD TEXT (ApproachIntroLegacy step 03 description — HIDDEN): Then I review it and send written feedback.
  LABEL (ApproachPathRows label — HIDDEN, approachStyle: "pathRows"): Where to start
  META (ApproachPathRows row 1 number — HIDDEN): 01
  CARD TITLE (ApproachPathRows row 1 title — HIDDEN): I use AI, but I've never coded
  CARD TEXT (ApproachPathRows row 1 description — HIDDEN): For students, freelancers, founders and working professionals. Learn to use AI properly and automate your work with no code.
  LABEL (ApproachPathRows row 1 courseBadge — HIDDEN): AI ESSENTIALS
  LINK (ApproachPathRows row 1 CTA — HIDDEN): See the course → #course-card-essentials
  META (ApproachPathRows row 2 number — HIDDEN): 02
  CARD TITLE (ApproachPathRows row 2 title — HIDDEN): I can read Python or JavaScript
  CARD TEXT (ApproachPathRows row 2 description — HIDDEN): For developers and technical builders. Build chatbots, agents and apps, and ship them.
  META (ApproachPathRows row 2 note — HIDDEN): Not sure you're ready? Start with AI Essentials.
  LABEL (ApproachPathRows row 2 courseBadge — HIDDEN): AI MASTERY
  LINK (ApproachPathRows row 2 CTA — HIDDEN): See the course → #course-card-mastery
  BODY (ApproachPathRows quizPrompt — HIDDEN): Not sure which one?
  LINK (ApproachPathRows quizLinkLabel — HIDDEN): Take the 3-question quiz → → #course-selector-quiz
  LINK (ApproachPathRows whatsappLinkLabel — HIDDEN): Ask me on WhatsApp → → https://wa.me/910000000000

---

### 7. "02 — Courses"  (7)
- File: `src/components/sections/CoursesSection.tsx`, `src/config/academy.ts`
- Config key: `ACADEMY_CONFIG.courses`, `ACADEMY_CONFIG.pathSteps`, `ACADEMY_CONFIG.pathModel`, `ACADEMY_CONFIG.cohort.isOpen`
- Status: ACTIVE (`CohortCountdown` and `SeatsLeftBar` are HIDDEN because `cohortStartIso`, `totalSeats`, and `seatsLeft` are `null`; `Recommended` badge on each card is HIDDEN until the quiz recommends that course; fact tiles live in Section `01 — Approach` (`WhyYouVoSection.tsx`) and are currently HIDDEN)
  LABEL (sectionLabel): 02 — Courses
  H2 (headingLine1 + headingLine2Italic): Two courses. Start where you are. (italic: where you are.)
  LEAD (subheading): Never gone past ChatGPT? Start with Essentials. Comfortable with basic Python? Go straight to Mastery.

#### "The path" card:
  H3 (bridge.title): The path
  BODY (bridge.description): Essentials gives you the mental model and the no-code skills. Mastery turns them into code, APIs and apps other people can use.
  META (3D aria-label, pathModel === "stairs" ACTIVE): Staircase progression model from AI Essentials marble steps to AI Mastery wireframe steps.
  META (3D aria-label, pathModel === "neuralCore" HIDDEN): Path progression Orbit transitioning from the marble Neural Core at AI Essentials to a luminous node network at AI Mastery.
  LABEL (stepper start label, desktop & mobile): 01 AI Essentials
  LABEL (stepper end label, desktop & mobile): 02 AI Mastery
  LIST (pathSteps[0], style: "marble"): Mental models
  LIST (pathSteps[1], style: "marble"): No-code workflows
  LIST (pathSteps[2], style: "lattice"): APIs and RAG
  LIST (pathSteps[3], style: "lattice"): Shipped apps

#### Course Card 1 — AI Essentials:
  LABEL (number + badge): 01 [ Basic ]
  LABEL (quiz recommendation pill — HIDDEN until quiz recommends "essentials"): Recommended
  META (duration · format): [N] weeks · Live sessions · recordings · feedback
  H3 (title): AI Essentials
  LEAD (tagline): Use AI properly and automate the boring parts of your work. No coding.
  BODY (audience / "for" line): Students, freelancers, founders, marketers and working professionals who've tried ChatGPT and want better, more reliable results.
  META (notForYouNote): Not for you if you already call APIs from code. Start with Mastery.
  META (prerequisite): NOT PRESENT
  LIST (outcomes[0]): Understand how ChatGPT, Claude and Gemini work well enough to predict when they'll get things wrong
  LIST (outcomes[1]): Write prompts you can reuse, and build your own prompt library
  LIST (outcomes[2]): Automate repetitive tasks across email, docs and spreadsheets without code
  LIST (outcomes[3]): Check AI output before you trust it, and keep private data out of the wrong places
  LIST (outcomes[4]): Finish with a working AI assistant built around your own job
  META (priceDisplay): ₹[XX,XXX] / $[XXX]
  META (nextStartDate): Starts [DD Mon]
  META (CohortCountdown — HIDDEN while cohortStartIso === null; dynamic formats if set): <d>d <hh>h <mm>m | < 1m | Cohort started | Join the waitlist
  META (SeatsLeftBar — HIDDEN while totalSeats/seatsLeft === null; dynamic format if set): {safeLeft} of {totalSeats} seats left
  BUTTON (ctaLabel when cohort.isOpen === true): Enroll
  BUTTON (waitlistLabel — HIDDEN while cohort.isOpen === true): Join waitlist
  META (inclusionsLine): [N] live sessions · recordings · templates · community · certificate
  META (refundLine · paymentOptionsLine): [N]-day refund window · UPI, cards, netbanking via Razorpay or Stripe

#### Course Card 2 — AI Mastery:
  LABEL (number + badge): 02 [ Advanced ]
  LABEL (quiz recommendation pill — HIDDEN until quiz recommends "mastery"): Recommended
  META (duration · format): [N] weeks · Live build labs · code reviews · recordings
  H3 (title): AI Mastery
  LEAD (tagline): Build AI products that work in the real world, not just in a demo.
  BODY (audience / "for" line): Developers and technical builders who can read basic Python or JavaScript and want to ship AI features.
  META (notForYouNote): NOT PRESENT
  META (prerequisite — prefixed with "Prerequisite: " in CoursesSection.tsx): Prerequisite: AI Essentials, or comfort reading basic Python and calling an API.
  LIST (outcomes[0]): Write Python that calls LLM APIs reliably: streaming, structured output, tool use
  LIST (outcomes[1]): Build a RAG (retrieval-augmented generation) chatbot over your own documents and measure how accurate it is
  LIST (outcomes[2]): Build agents that take multi-step actions, with guardrails and human approval where needed
  LIST (outcomes[3]): Set up evaluations so you know whether a change made things better or worse
  LIST (outcomes[4]): Deploy an AI app and keep latency and API cost under control
  META (priceDisplay): ₹[XX,XXX] / $[XXX]
  META (nextStartDate): Starts [DD Mon]
  META (CohortCountdown — HIDDEN while cohortStartIso === null; dynamic formats if set): <d>d <hh>h <mm>m | < 1m | Cohort started | Join the waitlist
  META (SeatsLeftBar — HIDDEN while totalSeats/seatsLeft === null; dynamic format if set): {safeLeft} of {totalSeats} seats left
  BUTTON (ctaLabel when cohort.isOpen === true): Enroll
  BUTTON (waitlistLabel — HIDDEN while cohort.isOpen === true): Join waitlist
  META (inclusionsLine): [N] live sessions · recordings · templates · community · certificate
  META (refundLine · paymentOptionsLine): [N]-day refund window · UPI, cards, netbanking via Razorpay or Stripe

#### Fact tiles & countdown / seats note:
  META (fact tiles): NOT PRESENT in CoursesSection.tsx (defined in `ACADEMY_CONFIG.approach.facts` and rendered in Section `01 — Approach`, where they are currently HIDDEN because `visibleFacts.length < 2`).
  META (countdown / seats text): HIDDEN (`cohortStartIso: null`, `totalSeats: null`, `seatsLeft: null` on both courses).

---

### 8. The quiz  (8)
- File: `src/components/sections/CoursesSection.tsx` (`CourseSelectorWidget`)
- Config key: `ACADEMY_CONFIG.courses.selector.title`, `ACADEMY_CONFIG.courses.selector.subtitle`, `ACADEMY_CONFIG.cohort.isOpen`, `ACADEMY_CONFIG.nav.waitlistLabel`, `ACADEMY_CONFIG.brand.whatsappUrl` (questions, options, decision rules, and result cards are hard-coded in `CoursesSection.tsx`)
- Status: ACTIVE (`Reset` button and result card are HIDDEN until user interaction)
  H3 (selector.title): Not sure which one?
  BODY (selector.subtitle): Three questions. I'll tell you where to start.
  BUTTON (shown once any option is picked): Reset
  LABEL (Question 1 legend): 1. Comfort with code
  BUTTON (Q1 option "none"): No coding experience
  BUTTON (Q1 option "basic"): Read basic Python / JS
  BUTTON (Q1 option "pro"): Write software regularly
  LABEL (Question 2 legend): 2. What you want to build
  BUTTON (Q2 option "productivity"): Prompt systems & no-code automation
  BUTTON (Q2 option "products"): APIs, RAG chatbots & AI products
  BUTTON (Q2 option "both"): Both workflow and product builds
  LABEL (Question 3 legend): 3. Weekly study time
  BUTTON (Q3 option "light"): 3–4 hours / week
  BUTTON (Q3 option "deep"): 6+ hours / week
  META (incomplete helper text — shown until all 3 answered): Pick all three options to see your recommended starting course.
  LINK (incomplete helper link → WhatsApp): Ask me directly on WhatsApp → https://wa.me/910000000000

#### Quiz decision rules (CoursesSection.tsx lines 682–718):
  META (Rule 0): If any of `coding`, `goal`, or `hours` is null → no result card shown.
  META (Rule 1): If `coding === "none"` AND `goal !== "products"` (i.e. `"productivity"` or `"both"`, any `hours`) → `courseId: "essentials"` (Result Card 1).
  META (Rule 2): If `coding === "none"` AND `goal === "products"` (any `hours`) → `courseId: "essentials"` (Result Card 2).
  META (Rule 3): If `coding === "basic"` AND `goal === "productivity"` AND `hours === "light"` → `courseId: "essentials"` (Result Card 3).
  META (Rule 4 — fallback): All other combinations (`coding === "pro"`, or `coding === "basic"` with `goal !== "productivity"` or `hours !== "light"`) → `courseId: "mastery"` (Result Card 4).

#### All 4 possible quiz result cards (HIDDEN until all 3 questions are answered):
  LABEL (Result Card 1 eyebrow): Recommended track
  CARD TITLE (Result Card 1 title): AI Essentials
  CARD TEXT (Result Card 1 reason): You want better, faster results and no-code automation without learning programming syntax first.
  LABEL (Result Card 2 eyebrow): Recommended track
  CARD TITLE (Result Card 2 title): Start with AI Essentials, then move into AI Mastery
  CARD TEXT (Result Card 2 reason): Essentials builds the mental model and prompt structure first so Python and APIs click faster later.
  LABEL (Result Card 3 eyebrow): Recommended track
  CARD TITLE (Result Card 3 title): AI Essentials
  CARD TEXT (Result Card 3 reason): With 3–4 hours a week focused on personal work and automation, Essentials pays off immediately.
  LABEL (Result Card 4 eyebrow): Recommended track
  CARD TITLE (Result Card 4 title): AI Mastery
  CARD TEXT (Result Card 4 reason): You already read code and want to build RAG chatbots, guarded agents, evaluations, and shipped AI products.
  BUTTON (result card primary button — cohort.isOpen === true): Enroll
  BUTTON (result card primary button — cohort.isOpen === false, HIDDEN): Join waitlist
  BUTTON (result card secondary button — scrolls to #course-card-{courseId}): View highlighted card
  LINK (result card WhatsApp link): Ask me directly → https://wa.me/910000000000

---

### 9. "03 — Curriculum"  (9)
- File: `src/components/sections/CurriculumSection.tsx`, `src/config/academy.ts`
- Config key: `ACADEMY_CONFIG.curriculum` (`sectionLabel`, `heading`, `subheading`, `tracks.essentials`, `tracks.mastery`)
- Status: ACTIVE (`01 AI Essentials` tab is active by default with `ess-m1` open and `ess-m2`–`ess-m6` collapsed; `02 AI Mastery` tab and `mas-m1`–`mas-m7` are HIDDEN behind tab click; per-module hour/week numbers: NOT PRESENT)
  LABEL (sectionLabel): 03 — Curriculum
  LABEL (top-right counter label): MODULE
  META (top-right counter value — dynamic): 01 (or 02..06 / 07, or -- when all collapsed)
  H2 (heading — italicizes "module by module." when exact string matches): What you'll learn, module by module. (italic: module by module.)
  LEAD (subheading): Pick a course to see every module and what you'll make in it.
  META (tablist aria-label): Course curriculum tracks
  BUTTON (tab 1): 01 AI Essentials
  BUTTON (tab 2): 02 AI Mastery
  BUTTON (sticky left CTA when cohort.isOpen === true): Enroll
  BUTTON (sticky left CTA when cohort.isOpen === false — HIDDEN): Join waitlist

#### Track 1: 01 AI Essentials (6 modules — `ess-m1` open by default; `ess-m2`–`ess-m6` closed accordions)
  META (ess-m1 week/number): Module 01
  CARD TITLE (ess-m1 title): How AI actually works, in plain language
  CARD TEXT (ess-m1 description): Tokens, context windows and temperature, explained without math. You'll see why models make things up and how to stop them.
  LIST (ess-m1 topics[0]): How ChatGPT, Claude and Gemini differ in practice
  LIST (ess-m1 topics[1]): Why models invent facts and how constraints reduce mistakes
  LIST (ess-m1 topics[2]): Managing context windows on long documents
  LABEL (ess-m1 youllMake): You'll make: a one-page guide to which model to use for which job.

  META (ess-m2 week/number): Module 02
  CARD TITLE (ess-m2 title): Prompts that work every time
  CARD TEXT (ess-m2 description): Stop rewriting prompts from scratch. Learn clear patterns for role, format, examples and self-checking so outputs stay consistent.
  LIST (ess-m2 topics[0]): Separating instructions, context and output rules
  LIST (ess-m2 topics[1]): Giving examples so the model matches your exact format
  LIST (ess-m2 topics[2]): Setting up custom system instructions and projects
  LABEL (ess-m2 youllMake): You'll make: a personal prompt library for your weekly work.

  META (ess-m3 week/number): Module 03
  CARD TITLE (ess-m3 title): Writing, research and visual workflows
  CARD TEXT (ess-m3 description): Summarize dense reports with citations, draft in your own tone without cliché phrasing, and iterate on visuals cleanly.
  LIST (ess-m3 topics[0]): Capturing your real writing voice
  LIST (ess-m3 topics[1]): Checking numbers, quotes and sources fast
  LIST (ess-m3 topics[2]): Structuring repeatable visual concept prompts
  LABEL (ess-m3 youllMake): You'll make: a tone guide and research synthesis workflow.

  META (ess-m4 week/number): Module 04
  CARD TITLE (ess-m4 title): Automation without code
  CARD TEXT (ess-m4 description): Connect your inbox, forms, spreadsheets and calendar to AI models using visual tools like n8n so routine tasks run automatically.
  LIST (ess-m4 topics[0]): Triggers, webhooks and conditional routing without writing code
  LIST (ess-m4 topics[1]): Summarizing incoming emails and drafting replies for review
  LIST (ess-m4 topics[2]): Adding human approval steps before anything sends
  LABEL (ess-m4 youllMake): You'll make: a live no-code automation triggered by new messages or forms.

  META (ess-m5 week/number): Module 05
  CARD TITLE (ess-m5 title): Using AI safely
  CARD TEXT (ess-m5 description): Learn what data should never go into consumer chat tools, how privacy settings work, and how to verify outputs before sending them.
  LIST (ess-m5 topics[0]): Privacy controls across major AI tools
  LIST (ess-m5 topics[1]): Spotting subtle errors in spreadsheets, drafts and summaries
  LIST (ess-m5 topics[2]): Practical rules for client and company data
  LABEL (ess-m5 youllMake): You'll make: a safety and verification checklist for yourself or your team.

  META (ess-m6 week/number): Capstone
  CARD TITLE (ess-m6 title): Capstone: build your own AI assistant
  CARD TEXT (ess-m6 description): Combine your files, instructions and an automation trigger into one assistant tailored to your daily work and present it live.
  LIST (ess-m6 topics[0]): Picking one real bottleneck to solve end-to-end
  LIST (ess-m6 topics[1]): Testing edge cases and tightening instructions
  LIST (ess-m6 topics[2]): Live walkthrough with feedback from me and your cohort
  LABEL (ess-m6 youllMake): You'll make: a working AI assistant built around your own job.

#### Track 2: 02 AI Mastery (7 modules — HIDDEN behind "02 AI Mastery" tab until clicked)
  META (mas-m1 week/number): Module 01
  CARD TITLE (mas-m1 title): Python for AI work
  CARD TEXT (mas-m1 description): Just the Python patterns you actually need for AI apps: async calls, Pydantic schemas for strict data shapes, and clean retries.
  LIST (mas-m1 topics[0]): Async requests for running batch prompts fast
  LIST (mas-m1 topics[1]): Pydantic models so model outputs match your schema
  LIST (mas-m1 topics[2]): Timeouts, rate limits and safe retry logic
  LABEL (mas-m1 youllMake): You'll make: a typed Python starter client that handles parallel API calls.

  META (mas-m2 week/number): Module 02
  CARD TITLE (mas-m2 title): Working with LLM APIs
  CARD TEXT (mas-m2 description): Move past chat interfaces. Stream tokens to a UI, force valid JSON outputs, and wire tool calling across OpenAI, Claude and Gemini.
  LIST (mas-m2 topics[0]): Streaming responses to the browser cleanly
  LIST (mas-m2 topics[1]): Structured JSON outputs without brittle regex parsing
  LIST (mas-m2 topics[2]): Reliable function calling and fallback routing
  LABEL (mas-m2 youllMake): You'll make: an API service with streaming responses and tool use.

  META (mas-m3 week/number): Module 03
  CARD TITLE (mas-m3 title): RAG: chatbots that answer from your documents
  CARD TEXT (mas-m3 description): Build RAG (a chatbot that answers from your own documents) using clean chunking, embeddings, hybrid search and source citations.
  LIST (mas-m3 topics[0]): Chunking documents without cutting answers in half
  LIST (mas-m3 topics[1]): Combining keyword and vector search for better recall
  LIST (mas-m3 topics[2]): Making the model say 'I don't know' when sources lack the answer
  LABEL (mas-m3 youllMake): You'll make: a document chatbot with source links and an accuracy report.

  META (mas-m4 week/number): Module 04
  CARD TITLE (mas-m4 title): Agents with guardrails
  CARD TEXT (mas-m4 description): Build multi-step agents that plan, call APIs and recover from errors, with strict step limits and human approval before risky actions.
  LIST (mas-m4 topics[0]): When a fixed workflow beats an autonomous loop
  LIST (mas-m4 topics[1]): Step caps, loop detection and scoped tool permissions
  LIST (mas-m4 topics[2]): Wiring human sign-off into n8n or LangGraph steps
  LABEL (mas-m4 youllMake): You'll make: a stateful multi-step agent with a human approval checkpoint.

  META (mas-m5 week/number): Module 05
  CARD TITLE (mas-m5 title): Evaluation: knowing if it's actually better
  CARD TEXT (mas-m5 description): Replace gut-feel prompt edits with a test dataset, retrieval metrics and automated checks, plus when fine-tuning makes sense.
  LIST (mas-m5 topics[0]): Building a golden test set from real edge cases
  LIST (mas-m5 topics[1]): Measuring RAG retrieval quality separately from phrasing
  LIST (mas-m5 topics[2]): Prompting vs RAG vs fine-tuning: a practical decision checklist
  LABEL (mas-m5 youllMake): You'll make: an automated evaluation script that scores accuracy and cost.

  META (mas-m6 week/number): Module 06
  CARD TITLE (mas-m6 title): Deploying and costing an AI app
  CARD TEXT (mas-m6 description): Ship an AI web app to real users with caching, prompt-injection defenses, request logging and per-user token budgets.
  LIST (mas-m6 topics[0]): Caching repeated queries and picking cheaper models where safe
  LIST (mas-m6 topics[1]): Defending against prompt injection and runaway token spend
  LIST (mas-m6 topics[2]): Deploying with Next.js and monitoring live failures
  LABEL (mas-m6 youllMake): You'll make: a live deployed AI web app with trace logging and cost limits.

  META (mas-m7 week/number): Capstone
  CARD TITLE (mas-m7 title): Capstone: ship a real AI product
  CARD TEXT (mas-m7 description): Design, build, evaluate and deploy a working AI product or internal tool, then present it on demo day with live code review.
  LIST (mas-m7 topics[0]): Architecture sign-off before you start coding
  LIST (mas-m7 topics[1]): Live evaluation run against real user queries
  LIST (mas-m7 topics[2]): Final demo and deployment review
  LABEL (mas-m7 youllMake): You'll make: a shipped AI product with a live URL and eval report.

---

### 10. "04 — Method"  (10)
- File: `src/components/sections/MethodSection.tsx`, `src/config/academy.ts`
- Config key: `ACADEMY_CONFIG.method` (`sectionLabel`, `headingLine1`, `headingLine2Italic`, `subheading`, `steps[0..3]`)
- Status: ACTIVE (Step 01 `description` and `detail` contain `[N]`, so when `IS_DRAFT_MODE === false` `resolveConfigCopy` renders `descriptionFallback` and `detailFallback` instead)
  LABEL (sectionLabel): 04 — Method
  H2 (headingLine1 + headingLine2Italic): How a cohort runs. (italic: cohort runs.)
  LEAD (subheading): Scroll to see how every week is structured.
  META (counter text, desktop motion-safe:lg:flex — dynamic on scroll): 01 / 04 (cycles 01 / 04 → 02 / 04 → 03 / 04 → 04 / 04)

  LABEL (card 1 label): 01 — Live sessions
  CARD TITLE (card 1 title): Live sessions
  CARD TEXT (card 1 descriptionFallback — ACTIVE when IS_DRAFT_MODE === false): Every concept is built live on screen with real prompts, real API calls and real failures. Ask questions as they happen. Recordings are up shortly after each session.
  CARD TEXT (card 1 description — HIDDEN when IS_DRAFT_MODE === false): Every concept is built live on screen with real prompts, real API calls and real failures. Ask questions as they happen. Recordings are up within [N] hours if you miss one.
  META (card 1 detailFallback — ACTIVE when IS_DRAFT_MODE === false): Live screen-shared builds + recordings up shortly after each session
  META (card 1 detail — HIDDEN when IS_DRAFT_MODE === false): Live screen-shared builds + recordings within [N] hours

  LABEL (card 2 label): 02 — Projects, not homework
  CARD TITLE (card 2 title): Projects, not homework
  CARD TEXT (card 2 description): Every module ends with something you've built: an automation, an assistant, an eval suite, a deployed app. I review it and send written feedback.
  META (card 2 detail): Written feedback from me on every build you submit

  LABEL (card 3 label): 03 — Community
  CARD TITLE (card 3 title): Community
  CARD TEXT (card 3 description): A private group for your cohort to share what you're building, get unstuck and trade what works. Weekly office hours with me.
  META (card 3 detail): Private cohort channel + weekly live office hours

  LABEL (card 4 label): 04 — Certificate
  CARD TITLE (card 4 title): Certificate
  CARD TEXT (card 4 description): Finish the capstone and get a certificate with a link anyone can verify, plus your project for your portfolio.
  META (card 4 detail): Verifiable completion link tied to your capstone project

---

### 11. "05 — Instructor"  (11)
- File: `src/components/sections/InstructorSection.tsx`, `src/config/academy.ts`
- Config key: `ACADEMY_CONFIG.instructor`, `ACADEMY_CONFIG.brand.fullName`
- Status: ACTIVE (`portraitImage` is `null`, so placeholder card renders instead of `<Image>` and `portraitAlt` is not rendered in DOM; `introVideoUrl` is `null` and `IS_DRAFT_MODE === false`, so video slot and draft hints are HIDDEN)
  LABEL (sectionLabel): 05 — Instructor
  LABEL (portrait placeholder card top label): Instructor
  CARD TITLE (portrait placeholder card name): [Your name]
  META (portrait placeholder draft hint — HIDDEN while IS_DRAFT_MODE === false): Draft: add photo in public/images/ and set portraitImage in src/config/academy.ts
  META (portrait placeholder card bottom left): YouVo AI Academy
  META (portrait placeholder card bottom right): Live cohorts
  META (portraitAlt — in config, HIDDEN while portraitImage === null): Portrait of the YouVo AI Academy instructor
  META (video iframe title — HIDDEN while introVideoUrl === null): Instructor 60-second intro
  META (video slot draft note — HIDDEN while introVideoUrl === null and IS_DRAFT_MODE === false): Optional 60–90s intro video slot (set instructor.introVideoUrl when ready)
  H2 (instructor.name): [Your name]
  LABEL (instructor.role): Founder & Instructor, YouVo AI Academy
  BODY (bioParagraphs[0]): [Paragraph 1 — One concrete thing I've built: describe a real AI system, workflow, or product you built and what it actually did in practice.]
  BODY (bioParagraphs[1]): [Paragraph 2 — What I kept seeing people get wrong: explain why copy-pasted prompts and hype demos keep failing people at work.]
  BODY (bioParagraphs[2]): [Paragraph 3 — Why I started YouVo and who I teach: explain in plain words who both courses are designed for and what happens in your classes.]
  LABEL (credentials heading): Background
  LIST (credentials[0]): [Credential 01 — Verifiable role, company, or product built]
  LIST (credentials[1]): [Credential 02 — Verifiable technical or teaching background]
  LIST (credentials[2]): [Credential 03 — Verifiable public work, talks, or open-source work]
  BODY (quote — rendered inside curly quotes “...”): “Power without understanding is brittle. Once you see how these systems work, AI stops being a gamble and becomes something you can rely on.”
  META (quote attribution): — [Your name]

---

### 12. "What you'll build"  (12)
- File: `src/components/sections/ShowcaseSection.tsx`, `src/config/academy.ts`
- Config key: `ACADEMY_CONFIG.showcase`
- Status: ACTIVE — showing **example projects** (`studentWork` is empty `[]`, so `hasRealStudents === false`). `mediaSlotNote` on each card is HIDDEN (`IS_DRAFT_MODE === false`). `studentWork` UI labels are HIDDEN until `studentWork.length > 0`.
  LABEL (sectionLabel): 06 — What you'll build
  H2 (exampleHeading — italicizes "build."): What you'll build. (italic: build.)
  LEAD (exampleSubheading): Real projects, built live in class. Here's the kind of work you'll finish with.

  LABEL (ex-1 courseLabel): AI Essentials · Example project by [Your name]
  H3 (ex-1 title): A personal AI assistant for your own job
  LABEL (ex-1 dt 1): The problem
  BODY (ex-1 problem): Starting from a blank chat every day means re-explaining your context, tone and format over and over.
  LABEL (ex-1 dt 2): The tools
  BODY (ex-1 tools): ChatGPT / Claude Projects, custom system instructions, n8n
  LABEL (ex-1 dt 3): What you learn
  BODY (ex-1 whatYouLearn): How to structure reference docs, lock in your voice, and connect a form or inbox trigger without writing code.
  LABEL (ex-1 image fallback pill): Built live in cohort
  META (ex-1 mediaSlotNote — HIDDEN while IS_DRAFT_MODE === false): Screenshot or short Loom clip slot

  LABEL (ex-2 courseLabel): AI Mastery · Example project by [Your name]
  H3 (ex-2 title): A chatbot that answers from your documents, with sources and an accuracy report
  LABEL (ex-2 dt 1): The problem
  BODY (ex-2 problem): Out-of-the-box document bots often miss the right paragraph or invent answers that sound confident.
  LABEL (ex-2 dt 2): The tools
  BODY (ex-2 tools): Python, LLM APIs, hybrid vector search, eval harness
  LABEL (ex-2 dt 3): What you learn
  BODY (ex-2 whatYouLearn): Chunking, retrieval tuning, strict source citations, and how to score accuracy on a test set before shipping.
  LABEL (ex-2 image fallback pill): Built live in cohort
  META (ex-2 mediaSlotNote — HIDDEN while IS_DRAFT_MODE === false): Architecture diagram or live demo slot

  LABEL (ex-3 courseLabel): AI Mastery · Example project by [Your name]
  H3 (ex-3 title): An agent that handles a real workflow with human approval
  LABEL (ex-3 dt 1): The problem
  BODY (ex-3 problem): Fully autonomous agents break quietly or take risky actions without warning.
  LABEL (ex-3 dt 2): The tools
  BODY (ex-3 tools): Python / LangGraph, tool calling, n8n webhook checkpoints
  LABEL (ex-3 dt 3): What you learn
  BODY (ex-3 whatYouLearn): Bounding agent steps, sandboxing tool calls, and pausing cleanly for human approval before anything goes live.
  LABEL (ex-3 image fallback pill): Built live in cohort
  META (ex-3 mediaSlotNote — HIDDEN while IS_DRAFT_MODE === false): Trace log or demo recording slot

#### Hidden student-work mode text (when studentWork.length > 0):
  LABEL (sectionLabel — HIDDEN): 06 — Student work
  H2 (studentHeading — HIDDEN): Student work. (italic: work.)
  LEAD (studentSubheading — HIDDEN): Projects built and shipped by graduates across both cohorts.
  META (studentWork items): NOT PRESENT (`studentWork: []`)

---

### 13. "07 — FAQ"  (13)
- File: `src/components/sections/FaqSection.tsx`, `src/config/academy.ts`
- Config key: `ACADEMY_CONFIG.faq`
- Status: ACTIVE (`faq-prereq` is open by default; items 2–9 are collapsed accordions until clicked)
  LABEL (sectionLabel): 07 — FAQ
  H2 (heading — italicizes "before you join."): Straight answers before you join. (italic: before you join.)
  LEAD (subheading): Everything learners usually ask before picking a course.

  H3 / BUTTON (Q1 — faq-prereq, open by default): Do I need coding experience to join?
  BODY (A1): Not for AI Essentials. I designed Essentials for beginners and working professionals, so every workflow uses plain language and visual no-code tools. For AI Mastery, you should be comfortable reading basic Python or JavaScript and calling a web API, or have finished AI Essentials first.

  H3 / BUTTON (Q2 — faq-schedule): What are the session timings and time zone?
  BODY (A2): I run live sessions on [Days & Time, e.g. Saturdays and Sundays at 7:00 PM IST / 9:30 AM EST] so you can attend alongside a full-time job or classes. Check your course start card above for the upcoming cohort's exact schedule before enrolling.

  H3 / BUTTON (Q3 — faq-miss-session): What if I miss a live session?
  BODY (A3): You won't fall behind. I upload the full recording, slides, prompt templates, and code notebooks within [N] hours of every class. You can watch on your own schedule and bring any questions to weekly office hours or the cohort channel.

  H3 / BUTTON (Q4 — faq-extra-costs): What does it cost beyond tuition? (AI subscriptions, API credits)
  BODY (A4): For AI Essentials, free tiers of ChatGPT, Claude, or Gemini cover almost everything, though a $20/month plan on one tool is helpful. For AI Mastery, expect roughly $[5–15] in pay-as-you-go API credits during the cohort. I show you how to set hard spend caps.

  H3 / BUTTON (Q5 — faq-instalments): Can I pay in instalments, and which payment methods work?
  BODY (A5): Yes, you can pay by UPI, debit/credit card, or netbanking through Razorpay in INR, or international cards and Apple Pay through Stripe in USD. [Add your exact instalment note here, e.g. '2-part split payments are available at checkout or via WhatsApp before cohort start.']

  H3 / BUTTON (Q6 — faq-certificate): Do I receive a certificate?
  BODY (A6): Yes. Once you complete your weekly project submissions and present your final capstone project, I issue a verifiable YouVo AI Academy certificate with a shareable link you can add to your portfolio or LinkedIn profile.

  H3 / BUTTON (Q7 — faq-refund): What is your refund policy?
  BODY (A7): I offer a [N]-day refund window starting from day one of the cohort. Attend the first sessions, try the first build, and if you feel the course is not right for you, email me within [N] days for a full refund.

  H3 / BUTTON (Q8 — faq-language): What language are the classes taught in?
  BODY (A8): I teach every live session, review, and office hour in clear, plain English. Whenever technical terms like tokens, embeddings, or RAG come up, I explain what they mean in plain words before using them.

  H3 / BUTTON (Q9 — faq-support): What support do I get between live sessions?
  BODY (A9): You get access to a private cohort channel where I answer questions directly, plus weekly live office hours for screen-sharing and debugging. Whenever you submit a project, I review what you built and send written feedback.

---

### 14. Final CTA ("08 — Enrollment")  (14)
- File: `src/components/sections/FinalCtaSection.tsx`, `src/config/academy.ts`
- Config key: `ACADEMY_CONFIG.finalCta`, `ACADEMY_CONFIG.finalModel` (`"field"`), `ACADEMY_CONFIG.cohort.isOpen`, `ACADEMY_CONFIG.cohort.freeIntroSession`, `ACADEMY_CONFIG.nav.waitlistLabel`
- Status: ACTIVE (`finalModel: "field"` is active; 3D `aria-label` is inside `aria-hidden="true"` container as `sr-only`; visible model caption text: NOT PRESENT)
  LABEL (eyebrow): 08 — Enrollment
  H2 (headlineStart + headlineItalic): Your move. (italic: move.)
  LEAD (subline): Essentials starts [date]. Mastery starts [date]. [N] seats each.
  BUTTON (button 1, cohort.isOpen === true): Enroll — AI Essentials
  BUTTON (button 1, cohort.isOpen === false — HIDDEN): Join waitlist — AI Essentials
  BUTTON (button 2, cohort.isOpen === true): Enroll — AI Mastery
  BUTTON (button 2, cohort.isOpen === false — HIDDEN): Join waitlist — AI Mastery
  META (reassurance): [N]-day refund · Live + recordings · Certificate
  LINK (freeIntroSession): Not ready? Join the free intro session → #courses
  META (3D model aria-label inside aria-hidden container — active finalModel === "field"): Wide field of soft ivory dots gently swelling along the bottom horizon.
  META (3D model aria-label — HIDDEN finalModel === "dome"): Polished ivory marble dome rising cleanly from the bottom horizon with a thin Volt rim curve.
  META (3D model aria-label — HIDDEN finalModel === "doorway"): Ivory marble doorway frame and ambient ivory particles surrounding the enrollment section.
  META (3D model aria-label — HIDDEN finalModel === "neuralCore"): The Neural Core node network sphere assembling in the background.
  META (visible visual caption text): NOT PRESENT

---

### 15. Footer  (15)
- File: `src/components/sections/Footer.tsx`, `src/config/academy.ts`
- Config key: `ACADEMY_CONFIG.brand`, `ACADEMY_CONFIG.nav.links`, `ACADEMY_CONFIG.footer.socials`
- Status: ACTIVE
  CARD TITLE (brand.name): YouVo
  LABEL (brand.subname): AI ACADEMY
  BODY (brand.tagline): Live AI courses, from your first prompt to a shipped product.
  LINK (contactEmail): hello@youvo.ai → mailto:hello@youvo.ai
  LINK (WhatsApp): Ask on WhatsApp → https://wa.me/910000000000
  LABEL (column 2 heading): Links
  LINK (nav link 1): Courses → #courses
  LINK (nav link 2): Curriculum → #curriculum
  LINK (nav link 3): Method → #method
  LINK (nav link 4): Instructor → #instructor
  LINK (nav link 5): FAQ → #faq
  LINK (enroll link): Enroll → /enroll
  LINK (privacy link): Privacy policy → /privacy
  LINK (terms link): Terms → /terms
  LINK (refund link): Refund policy → /refund
  LINK (contact link): Contact → mailto:hello@youvo.ai
  LABEL (column 3 heading): Connect
  META (social 1 aria-label): X (Twitter) → https://x.com
  META (social 2 aria-label): LinkedIn → https://linkedin.com
  META (social 3 aria-label): YouTube → https://youtube.com
  META (social 4 aria-label): GitHub → https://github.com
  META (copyright): © 2026 YouVo AI Academy. All rights reserved.
  META (right motto): Where power meets intelligence
  META (legal disclaimer & logo credits): Product names and logos belong to their respective owners. YouVo AI Academy is not affiliated with them. Logos via Simple Icons and Lobe Icons.

---

### 16. Enrollment flow  (16)
- File: `src/components/modals/EnrollmentModal.tsx`, `src/components/enrollment/EnrollmentForm.tsx`, `src/app/enroll/page.tsx`, `src/app/api/enroll/route.ts`, `src/lib/payments.ts`
- Config key: `ACADEMY_CONFIG.brand.fullName`, `ACADEMY_CONFIG.cohort.isOpen`, `ACADEMY_CONFIG.courses.items`, `ACADEMY_CONFIG.payment`
- Status: ACTIVE (`EnrollmentModal` opens on clicking any Enroll CTA; standalone page at `/enroll`; currently `cohort.isOpen === true`, so waitlist copy is HIDDEN)

#### Modal wrapper (`EnrollmentModal.tsx`):
  LABEL (eyebrow): YouVo AI Academy
  H2 (title when cohort.isOpen === true): Enroll in the next cohort
  H2 (title when cohort.isOpen === false — HIDDEN): Join the waitlist
  META (close button aria-label): Close enrollment dialog

#### Standalone page wrapper (`src/app/enroll/page.tsx`):
  META (page title): Enroll — YouVo AI Academy
  META (page description): Enroll in AI Essentials or AI Mastery at YouVo AI Academy.
  LINK (back link → /): Back to YouVo AI Academy
  LABEL (eyebrow, cohort.isOpen === true): Cohort enrollment
  LABEL (eyebrow, cohort.isOpen === false — HIDDEN): Cohort waitlist
  H1 (cohort.isOpen === true): Enroll in the next cohort. (italic: cohort.)
  H1 (cohort.isOpen === false — HIDDEN): Join the waitlist. (italic: waitlist.)
  LEAD (cohort.isOpen === true): Pick your course and enter your details below.
  LEAD (cohort.isOpen === false — HIDDEN): Both cohorts are currently full. Leave your details and I'll notify you when the next dates open.
  META (Suspense fallback): Loading enrollment options...

#### Form step header & shared footer (`EnrollmentForm.tsx`):
  BUTTON (step pill 1): 01 Course
  BUTTON (step pill 2): 02 Details
  BUTTON (step pill 3 — shown when cohort.isOpen === true): 03 Payment
  LABEL (step counter, cohort.isOpen === true): Step {step + 1} of 3 (Step 1 of 3 | Step 2 of 3 | Step 3 of 3)
  LABEL (step counter, cohort.isOpen === false — HIDDEN): Step {step + 1} of 2 (Step 1 of 2 | Step 2 of 2)
  META (footer reassurance — selectedCourse.refundLine): [N]-day refund window
  BUTTON (when step > 0): Back
  BUTTON (when step < totalSteps - 1): Continue
  BUTTON (submit, submitting === true): Submitting...
  BUTTON (submit, cohort.isOpen === true, gateway === "razorpay"): Enroll · Razorpay
  BUTTON (submit, cohort.isOpen === true, gateway === "stripe"): Enroll · Stripe
  BUTTON (submit, cohort.isOpen === false — HIDDEN): Join waitlist

#### Step 0 — Select course:
  LABEL (legend): 1. Select course
  LABEL (course 1 badge): 01 [ Basic ]
  CARD TITLE (course 1 title): AI Essentials
  META (course 1 price · date): ₹[XX,XXX] / $[XXX] · Starts [DD Mon]
  CARD TEXT (course 1 tagline): Use AI properly and automate the boring parts of your work. No coding.
  LABEL (course 2 badge): 02 [ Advanced ]
  CARD TITLE (course 2 title): AI Mastery
  META (course 2 price · date): ₹[XX,XXX] / $[XXX] · Starts [DD Mon]
  CARD TEXT (course 2 tagline): Build AI products that work in the real world, not just in a demo.

#### Step 1 — Details:
  LABEL (fullName): Full name *
  PLACEHOLDER (fullName): Your full name
  LABEL (email): Email address *
  PLACEHOLDER (email): you@domain.com
  LABEL (phone): Phone or WhatsApp *
  PLACEHOLDER (phone): +91 / +1 ...
  LABEL (goalNote): What do you want to build or automate? (Optional)
  PLACEHOLDER (goalNote): e.g., Personal assistant, document chatbot, inbox automation...

#### Step 2 — Payment (cohort.isOpen === true):
  LABEL (legend): 3. Payment method
  LABEL (draft note — HIDDEN while IS_DRAFT_MODE === false): Draft: wire keys in .env.local
  BUTTON (gateway 1 — razorpay): Razorpay (INR · UPI / Cards / Netbanking)
  BUTTON (gateway 2 — stripe): Stripe (USD · Global Cards / Apple Pay)
  META (summary course): {selectedCourse.number} — {selectedCourse.title} (`01 — AI Essentials` or `02 — AI Mastery`)
  META (summary price): {selectedCourse.priceDisplay} (`₹[XX,XXX] / $[XXX]`)
  META (summary applicant label): Applicant
  META (summary applicant value): {fullName} · {email}

#### Validation & error messages (`EnrollmentForm.tsx`, `src/app/api/enroll/route.ts`, `src/lib/payments.ts`):
  BODY (client & API validation — fullName.trim().length < 2): Please enter your full name.
  BODY (client & API validation — invalid email): Please enter a valid email address.
  BODY (client & API validation — phone digits < 7): Please enter a valid phone or WhatsApp number.
  BODY (API validation — invalid courseId): Please select a course.
  BODY (API validation — invalid gateway): Please select a valid payment gateway.
  BODY (API validation — malformed JSON/object): Invalid request payload.
  BODY (payments.ts fallback HTTP error): Unable to submit your request.
  BODY (EnrollmentForm catch fallback): Something went wrong. Try again.

#### Confirmation / success state (`EnrollmentForm.tsx` & `src/app/api/enroll/route.ts`):
  LABEL (confirmation eyebrow, mode !== "waitlist"): Registration received · {confirmation.referenceId}
  LABEL (confirmation eyebrow, mode === "waitlist" — HIDDEN): Waitlist confirmed · {confirmation.referenceId}
  H3 (confirmation greeting): Thanks, {fullName.trim().split(" ")[0]}.
  BODY (API message when cohort.isOpen === true): Your registration details are saved. Complete payment confirmation via the payment link or reply to your confirmation email.
  BODY (API message when cohort.isOpen === false — HIDDEN): You're on the waitlist. I'll send next cohort dates and early registration details to your email.
  LABEL (dt 1): Course
  META (dd 1): {selectedCourse.number} — {selectedCourse.title}
  LABEL (dt 2, mode !== "waitlist"): Payment option
  LABEL (dt 2, mode === "waitlist" — HIDDEN): Status
  META (dd 2, mode !== "waitlist"): Razorpay / Stripe
  META (dd 2, mode === "waitlist" — HIDDEN): Priority waitlist
  LABEL (dt 3): Email
  META (dd 3): {email}
  LABEL (dt 4): Phone
  META (dd 4): {phone}
  BUTTON (confirmation edit): Edit details
  BUTTON (confirmation close, shown in modal when onDone prop exists): Done

---

### 17. Other pages  (17)
- File: `src/components/legal/LegalPageShell.tsx`, `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`, `src/app/refund/page.tsx`, `src/app/enroll/page.tsx`
- Config key: `ACADEMY_CONFIG.brand.fullName`, `ACADEMY_CONFIG.brand.contactEmail`, `ACADEMY_CONFIG.legal`
- Status: ACTIVE routes (`/privacy`, `/terms`, `/refund`, `/enroll`). Draft notes inside Privacy, Terms, and Refund are HIDDEN while `IS_DRAFT_MODE === false`. Dedicated 404 (`not-found.tsx`) and thank-you pages: NOT PRESENT.

#### Shared Legal Shell (`src/components/legal/LegalPageShell.tsx`):
  LINK (back link → /): Back to YouVo AI Academy
  META (last updated line): Last updated: [DD Mon YYYY]
  LINK (footer 1): Privacy policy → /privacy
  LINK (footer 2): Terms → /terms
  LINK (footer 3): Refund policy → /refund
  LINK (footer 4): hello@youvo.ai → mailto:hello@youvo.ai

#### `/privacy` (`src/app/privacy/page.tsx`):
  META (title): Privacy policy — YouVo AI Academy
  LABEL (eyebrow): Policy
  H1 (title): Privacy policy
  H2 (section 1): 1. Information I collect
  BODY (section 1): When you enroll, join a waitlist, or message me about a course, I collect your name, email address, phone or WhatsApp number, and any learning goals you share. Payment details are processed directly by Razorpay or Stripe and are never stored on my servers.
  H2 (section 2): 2. How I use it
  BODY (section 2): I use your contact details only to send cohort schedules, session links, recordings, assignment feedback, and certificate verification. I do not sell or rent your data to third parties.
  H2 (section 3): 3. Data requests
  BODY (section 3): To update or delete your contact information from YouVo AI Academy records, email hello@youvo.ai.
  BODY (section 3 draft note — HIDDEN while IS_DRAFT_MODE === false):  [Draft note: add registered country and legal entity details here.]

#### `/terms` (`src/app/terms/page.tsx`):
  META (title): Terms — YouVo AI Academy
  LABEL (eyebrow): Policy
  H1 (title): Terms of enrollment
  H2 (section 1): 1. Course access
  BODY (section 1): Enrollment grants one individual access to the selected live cohort, session recordings, templates, and cohort community channels. Do not redistribute or resell course recordings or templates outside your seat.
  H2 (section 2): 2. Conduct
  BODY (section 2): Respect other learners during live sessions and in the community group. I reserve the right to remove anyone engaging in harassment or spam.
  H2 (section 3): 3. Questions and support
  BODY (section 3 draft note — HIDDEN while IS_DRAFT_MODE === false): [Draft note: add registered business name, city, and governing law here.] 
  BODY (section 3): For any enrollment or policy questions regarding YouVo AI Academy, write to hello@youvo.ai.

#### `/refund` (`src/app/refund/page.tsx`):
  META (title): Refund policy — YouVo AI Academy
  LABEL (eyebrow): Policy
  H1 (title): Refund policy
  H2 (section 1): 1. [N]-day refund window
  BODY (section 1): Every cohort includes a [N]-day refund window from the first live session. If you attend the opening sessions and decide the course is not right for you, email hello@youvo.ai before the window closes for a full refund.
  H2 (section 2): 2. Processing time
  BODY (section 2): Approved refunds are sent back to your original payment method (Razorpay or Stripe) within 5 to 7 business days, depending on your card issuer or bank.
  H2 (section 3): 3. Cohort transfers
  BODY (section 3): If an unexpected emergency prevents you from joining live sessions, email hello@youvo.ai before week two to move your seat to the next cohort.
  BODY (section 3 draft note — HIDDEN while IS_DRAFT_MODE === false):  [Draft note: adjust transfer policy wording in refund/page.tsx if needed.]

#### `/enroll` (`src/app/enroll/page.tsx`):
  META: Full text reported in Section 16 above.

#### 404 & thank-you pages:
  META (custom 404 / not-found.tsx): NOT PRESENT
  META (dedicated thank-you page): NOT PRESENT (confirmation renders inline in `EnrollmentForm`)

---

### 18. All config files  (18)
- File: `src/config/academy.ts`, `src/config/typography.ts`, `.env.example`, `next.config.ts`
- Config key: `IS_DRAFT_MODE`, `ACADEMY_CONFIG`, `TYPOGRAPHY_CONFIG`, `.env.example`, `nextConfig`
- Status: ACTIVE (`src/config/academy.ts` holds central content & switches; note `priceInr`, `priceUsd`, `cohortStartIso`, `totalSeats`, `seatsLeft`, `portraitImage`, `portraitAlt`, `introVideoUrl`, `exampleProjects[*].imagePath`, `exampleProjects[*].mediaSlotNote`, `studentHeading`, `studentSubheading`, `studentWork`, `hero.eyebrow`, `hero.trustRow`, `hero.introModal.videoEmbedUrl`, `hero.introModal.draftHint`, `approach.facts`, `method.steps[0].description`, `method.steps[0].detail`, `courses.items[0].prerequisite`, `courses.items[1].notForYouNote` are set/defined in config but not all are displayed on the live page)

#### `.env.example`:
  META (`NEXT_PUBLIC_DRAFT_MODE`): `false`
  META (`NEXT_PUBLIC_RAZORPAY_KEY_ID`): `""` (empty)
  META (`RAZORPAY_KEY_SECRET`): `""` (empty)
  META (`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`): `""` (empty)
  META (`STRIPE_SECRET_KEY`): `""` (empty)

#### `next.config.ts`:
  META (`nextConfig.cacheComponents`): `true`
  META (`nextConfig.partialPrefetching`): `true`
  META (`nextConfig.turbopack.rules["*.css"]`): `{ loaders: ["@tailwindcss/turbopack"], as: "*.css" }`

#### `src/config/typography.ts` (`TYPOGRAPHY_CONFIG`):
  META (`displayFont`): `"serif"`
  META (`uiFont`): `"Plus Jakarta Sans"`
  META (`fallbackStack`): `["Geist", "system-ui", "sans-serif"]`

#### `src/config/academy.ts` (`IS_DRAFT_MODE` & `ACADEMY_CONFIG`):
  META (`IS_DRAFT_MODE`): `process.env.NEXT_PUBLIC_DRAFT_MODE === "true"` (`false` currently)
  META (`brand.name`): `"YouVo"`
  META (`brand.subname`): `"AI ACADEMY"`
  META (`brand.fullName`): `"YouVo AI Academy"`
  META (`brand.tagline`): `"Live AI courses, from your first prompt to a shipped product."`
  META (`brand.domain`): `"https://youvo.ai"`
  META (`brand.contactEmail`): `"hello@youvo.ai"`
  META (`brand.whatsappUrl`): `"https://wa.me/910000000000"`
  META (`brand.copyrightYear`): `"2026"`
  META (`heroModel`): `"neuralCore"`
  META (`pathModel`): `"stairs"`
  META (`finalModel`): `"field"`
  META (`pathSteps[0]`): `{ label: "Mental models", style: "marble" }`
  META (`pathSteps[1]`): `{ label: "No-code workflows", style: "marble" }`
  META (`pathSteps[2]`): `{ label: "APIs and RAG", style: "lattice" }`
  META (`pathSteps[3]`): `{ label: "Shipped apps", style: "lattice" }`
  META (`connectorStyle`): `"docks"`
  META (`marqueeStyle`): `"ivoryRail"`
  META (`showTrustStrip`): `false`
  META (`approachIntroStyle`): `"versus"`
  META (`approachCtaLine`): `true`
  META (`approachStyle`): `"legacy"`
  META (`cohort.isOpen`): `true`
  META (`cohort.freeIntroSession.enabled`): `true`
  META (`cohort.freeIntroSession.label`): `"Not ready? Join the free intro session"`
  META (`cohort.freeIntroSession.href`): `"#courses"`
  META (`seo.title`): `"YouVo AI Academy — Where Power Meets Intelligence"`
  META (`seo.description`): `"Two live courses. In AI Essentials you learn to use AI properly, no code needed. In AI Mastery you learn to build with it and ship."`
  META (`seo.keywords`): `["YouVo AI Academy", "AI Essentials", "AI Mastery", "Live AI courses", "Prompt engineering", "RAG chatbot", "AI agents"]`
  META (`nav.links[0]`): `{ label: "Courses", href: "#courses" }`
  META (`nav.links[1]`): `{ label: "Curriculum", href: "#curriculum" }`
  META (`nav.links[2]`): `{ label: "Method", href: "#method" }`
  META (`nav.links[3]`): `{ label: "Instructor", href: "#instructor" }`
  META (`nav.links[4]`): `{ label: "FAQ", href: "#faq" }`
  META (`nav.ctaLabel`): `"Enroll"`
  META (`nav.waitlistLabel`): `"Join waitlist"`
  META (`hero.eyebrow`): `"[Founding cohort · starts DD Mon · N seats]"` (not displayed when `IS_DRAFT_MODE === false`)
  META (`hero.headlineLine1`): `"Where power"`
  META (`hero.headlineLine2Prefix`): `"meets "`
  META (`hero.headlineLine2Italic`): `"intelligence."`
  META (`hero.subheadline`): `"Two live courses. In AI Essentials you learn to use AI properly, no code needed. In AI Mastery you learn to build with it and ship."`
  META (`hero.primaryCta`): `"See the courses"`
  META (`hero.secondaryCta`): `"Watch intro"`
  META (`hero.trustRow`): `"Small live cohorts · Max [N] seats · Taught by [Your name]"` (not displayed when `IS_DRAFT_MODE === false`)
  META (`hero.introModal.eyebrow`): `"00 — Intro"`
  META (`hero.introModal.title`): `"Inside YouVo AI Academy"`
  META (`hero.introModal.videoEmbedUrl`): `null`
  META (`hero.introModal.draftHint`): `"Draft note: Set hero.introModal.videoEmbedUrl in src/config/academy.ts to embed a 60–90 second welcome video."` (not displayed when `IS_DRAFT_MODE === false`)
  META (`hero.introModal.highlights`): `["Why I split the academy into Essentials (no code) and Mastery (shipping products)", "How every live session ends with a working project instead of passive slides", "How your assignments and capstone get direct feedback"]`
  META (`hero.floatingCards[0]`): `{ id: "prompt-engineering", label: "Prompt engineering", sublabel: "Reusable patterns", iconName: "terminal", dockAngle: 135, portSide: "bottom", positionClass: "top-0 left-0", depth: 5, floatDelay: 0, floatPeriod: 6.6, enabled: true }`
  META (`hero.floatingCards[1]`): `{ id: "build-ai-apps", label: "Build AI apps", sublabel: "APIs, RAG and apps", iconName: "layers", dockAngle: 45, portSide: "bottom", positionClass: "top-0 right-0", depth: 12, floatDelay: 1.4, floatPeriod: 7.4, enabled: true }`
  META (`hero.floatingCards[2]`): `{ id: "automation", label: "Automation", sublabel: "No-code workflows", iconName: "workflow", dockAngle: 225, portSide: "top", positionClass: "bottom-0 left-0", depth: 8, floatDelay: 2.6, floatPeriod: 8.6, enabled: true }`
  META (`hero.floatingCards[3]`): `{ id: "ai-agents", label: "AI agents", sublabel: "Tools and guardrails", iconName: "bot", dockAngle: 315, portSide: "top", positionClass: "bottom-0 right-0", depth: 10, floatDelay: 0.9, floatPeriod: 7.9, enabled: true }`
  META (`hero.floatingCards[4]`): `{ id: "ai-content-creation", label: "AI content creation", sublabel: "Images, videos and more", iconName: "clapperboard", dockAngle: 90, portSide: "bottom", positionClass: "top-0 left-1/2 -translate-x-1/2", depth: 7, floatDelay: 0.7, floatPeriod: 7.1, enabled: true }`
  META (`hero.floatingCards[5]`): `{ id: "ai-chatbots", label: "AI chatbots", sublabel: "Answers from your docs", iconName: "message-square-text", dockAngle: 270, portSide: "top", positionClass: "bottom-0 left-1/2 -translate-x-1/2", depth: 6, floatDelay: 1.8, floatPeriod: 8.1, enabled: true }`
  META (`toolsMarquee.label`): `"What you'll work with"`
  META (`toolsMarquee.items[0..11]`): `{ name: "ChatGPT", icon: "brand-openai" }`, `{ name: "Claude", icon: "brand-claude" }`, `{ name: "Gemini", icon: "brand-gemini" }`, `{ name: "n8n", icon: "brand-n8n" }`, `{ name: "Python", icon: "brand-python" }`, `{ name: "Prompt systems", icon: "terminal" }`, `{ name: "LLM APIs", icon: "plug-zap" }`, `{ name: "RAG pipelines", icon: "database" }`, `{ name: "Vector search", icon: "scan-search" }`, `{ name: "AI agents", icon: "bot" }`, `{ name: "Evaluations", icon: "gauge" }`, `{ name: "Deployment", icon: "rocket" }`
  META (`approach.sectionLabel`): `"01 — Approach"`
  META (`approach.versus.headlinePrefix`): `"Two ways to learn AI. I teach the "`
  META (`approach.versus.headlineItalic`): `"second."`
  META (`approach.versus.lead`): `"Tutorials show you what a tool can do. A live class shows you how to think with it, and you build something before you leave."`
  META (`approach.versus.leftCard`): `{ label: "THE USUAL WAY", title: "Tutorials and tool-hopping", summary: "Watch a video · Try it once · Forget it", rows: ["Prompt tricks that stop working when a model updates", "Videos you watch but never build from", "Nobody checks your work or answers your questions", "Half-finished projects and nothing to show for them"] }`
  META (`approach.versus.rightCard`): `{ label: "THE YOUVO WAY", title: "Live, hands-on, reviewed", summary: "Learn live · Build it · Get feedback", rows: ["Understand how the models work, so you can tell when they will fail", "Build something real in every module, live with me", "Get written feedback on what you make", "Finish with a capstone and a certificate anyone can verify"] }`
  META (`approach.versus.vsLabel`): `"VS"`
  META (`approach.versus.ctaLine`): `{ prompt: "Start with AI Essentials, or go straight to AI Mastery.", coursesLinkLabel: "See the courses", quizLinkLabel: "Take the 3-question quiz" }`
  META (`approach.facts[0..2]` — none displayed currently): `{ id: "fact-courses", valueDisplay: "2", label: "courses, one path" }`, `{ id: "fact-seats", valueDisplay: "[N]", label: "seats per cohort" }`, `{ id: "fact-sessions", valueDisplay: "[N]", label: "live sessions per course" }`
  META (`courses.sectionLabel`): `"02 — Courses"`
  META (`courses.headingLine1`): `"Two courses. Start"`
  META (`courses.headingLine2Italic`): `"where you are."`
  META (`courses.subheading`): `"Never gone past ChatGPT? Start with Essentials. Comfortable with basic Python? Go straight to Mastery."`
  META (`courses.bridge`): `{ title: "The path", description: "Essentials gives you the mental model and the no-code skills. Mastery turns them into code, APIs and apps other people can use." }`
  META (`courses.items[0].id`): `"essentials"`
  META (`courses.items[0].number`): `"01"`
  META (`courses.items[0].badge`): `"[ Basic ]"`
  META (`courses.items[0].title`): `"AI Essentials"`
  META (`courses.items[0].tagline`): `"Use AI properly and automate the boring parts of your work. No coding."`
  META (`courses.items[0].audience`): `"Students, freelancers, founders, marketers and working professionals who've tried ChatGPT and want better, more reliable results."`
  META (`courses.items[0].notForYouNote`): `"Not for you if you already call APIs from code. Start with Mastery."`
  META (`courses.items[0].prerequisite`): `null`
  META (`courses.items[0].duration`): `"[N] weeks"`
  META (`courses.items[0].format`): `"Live sessions · recordings · feedback"`
  META (`courses.items[0].nextStartDate`): `"Starts [DD Mon]"`
  META (`courses.items[0].cohortStartIso`): `null`
  META (`courses.items[0].totalSeats`): `null`
  META (`courses.items[0].seatsLeft`): `null`
  META (`courses.items[0].inclusionsLine`): `"[N] live sessions · recordings · templates · community · certificate"`
  META (`courses.items[0].refundLine`): `"[N]-day refund window"`
  META (`courses.items[0].paymentOptionsLine`): `"UPI, cards, netbanking via Razorpay or Stripe"`
  META (`courses.items[0].priceDisplay`): `"₹[XX,XXX] / $[XXX]"`
  META (`courses.items[0].priceInr`): `9999` (not displayed)
  META (`courses.items[0].priceUsd`): `149` (not displayed)
  META (`courses.items[0].outcomes[0]`): `"Understand how ChatGPT, Claude and Gemini work well enough to predict when they'll get things wrong"`
  META (`courses.items[0].outcomes[1]`): `"Write prompts you can reuse, and build your own prompt library"`
  META (`courses.items[0].outcomes[2]`): `"Automate repetitive tasks across email, docs and spreadsheets without code"`
  META (`courses.items[0].outcomes[3]`): `"Check AI output before you trust it, and keep private data out of the wrong places"`
  META (`courses.items[0].outcomes[4]`): `"Finish with a working AI assistant built around your own job"`
  META (`courses.items[0].ctaLabel`): `"Enroll"`
  META (`courses.items[1].id`): `"mastery"`
  META (`courses.items[1].number`): `"02"`
  META (`courses.items[1].badge`): `"[ Advanced ]"`
  META (`courses.items[1].title`): `"AI Mastery"`
  META (`courses.items[1].tagline`): `"Build AI products that work in the real world, not just in a demo."`
  META (`courses.items[1].audience`): `"Developers and technical builders who can read basic Python or JavaScript and want to ship AI features."`
  META (`courses.items[1].prerequisite`): `"AI Essentials, or comfort reading basic Python and calling an API."`
  META (`courses.items[1].duration`): `"[N] weeks"`
  META (`courses.items[1].format`): `"Live build labs · code reviews · recordings"`
  META (`courses.items[1].nextStartDate`): `"Starts [DD Mon]"`
  META (`courses.items[1].cohortStartIso`): `null`
  META (`courses.items[1].totalSeats`): `null`
  META (`courses.items[1].seatsLeft`): `null`
  META (`courses.items[1].inclusionsLine`): `"[N] live sessions · recordings · templates · community · certificate"`
  META (`courses.items[1].refundLine`): `"[N]-day refund window"`
  META (`courses.items[1].paymentOptionsLine`): `"UPI, cards, netbanking via Razorpay or Stripe"`
  META (`courses.items[1].priceDisplay`): `"₹[XX,XXX] / $[XXX]"`
  META (`courses.items[1].priceInr`): `24999` (not displayed)
  META (`courses.items[1].priceUsd`): `349` (not displayed)
  META (`courses.items[1].outcomes[0]`): `"Write Python that calls LLM APIs reliably: streaming, structured output, tool use"`
  META (`courses.items[1].outcomes[1]`): `"Build a RAG (retrieval-augmented generation) chatbot over your own documents and measure how accurate it is"`
  META (`courses.items[1].outcomes[2]`): `"Build agents that take multi-step actions, with guardrails and human approval where needed"`
  META (`courses.items[1].outcomes[3]`): `"Set up evaluations so you know whether a change made things better or worse"`
  META (`courses.items[1].outcomes[4]`): `"Deploy an AI app and keep latency and API cost under control"`
  META (`courses.items[1].ctaLabel`): `"Enroll"`
  META (`courses.selector.title`): `"Not sure which one?"`
  META (`courses.selector.subtitle`): `"Three questions. I'll tell you where to start."`
  META (`curriculum.sectionLabel`): `"03 — Curriculum"`
  META (`curriculum.heading`): `"What you'll learn, module by module."`
  META (`curriculum.subheading`): `"Pick a course to see every module and what you'll make in it."`
  META (`curriculum.tracks.essentials[0]`): `id: "ess-m1"`, `week: "Module 01"`, `title: "How AI actually works, in plain language"`, `description: "Tokens, context windows and temperature, explained without math. You'll see why models make things up and how to stop them."`, `youllMake: "You'll make: a one-page guide to which model to use for which job."`, `topics: ["How ChatGPT, Claude and Gemini differ in practice", "Why models invent facts and how constraints reduce mistakes", "Managing context windows on long documents"]`
  META (`curriculum.tracks.essentials[1]`): `id: "ess-m2"`, `week: "Module 02"`, `title: "Prompts that work every time"`, `description: "Stop rewriting prompts from scratch. Learn clear patterns for role, format, examples and self-checking so outputs stay consistent."`, `youllMake: "You'll make: a personal prompt library for your weekly work."`, `topics: ["Separating instructions, context and output rules", "Giving examples so the model matches your exact format", "Setting up custom system instructions and projects"]`
  META (`curriculum.tracks.essentials[2]`): `id: "ess-m3"`, `week: "Module 03"`, `title: "Writing, research and visual workflows"`, `description: "Summarize dense reports with citations, draft in your own tone without cliché phrasing, and iterate on visuals cleanly."`, `youllMake: "You'll make: a tone guide and research synthesis workflow."`, `topics: ["Capturing your real writing voice", "Checking numbers, quotes and sources fast", "Structuring repeatable visual concept prompts"]`
  META (`curriculum.tracks.essentials[3]`): `id: "ess-m4"`, `week: "Module 04"`, `title: "Automation without code"`, `description: "Connect your inbox, forms, spreadsheets and calendar to AI models using visual tools like n8n so routine tasks run automatically."`, `youllMake: "You'll make: a live no-code automation triggered by new messages or forms."`, `topics: ["Triggers, webhooks and conditional routing without writing code", "Summarizing incoming emails and drafting replies for review", "Adding human approval steps before anything sends"]`
  META (`curriculum.tracks.essentials[4]`): `id: "ess-m5"`, `week: "Module 05"`, `title: "Using AI safely"`, `description: "Learn what data should never go into consumer chat tools, how privacy settings work, and how to verify outputs before sending them."`, `youllMake: "You'll make: a safety and verification checklist for yourself or your team."`, `topics: ["Privacy controls across major AI tools", "Spotting subtle errors in spreadsheets, drafts and summaries", "Practical rules for client and company data"]`
  META (`curriculum.tracks.essentials[5]`): `id: "ess-m6"`, `week: "Capstone"`, `title: "Capstone: build your own AI assistant"`, `description: "Combine your files, instructions and an automation trigger into one assistant tailored to your daily work and present it live."`, `youllMake: "You'll make: a working AI assistant built around your own job."`, `topics: ["Picking one real bottleneck to solve end-to-end", "Testing edge cases and tightening instructions", "Live walkthrough with feedback from me and your cohort"]`
  META (`curriculum.tracks.mastery[0]`): `id: "mas-m1"`, `week: "Module 01"`, `title: "Python for AI work"`, `description: "Just the Python patterns you actually need for AI apps: async calls, Pydantic schemas for strict data shapes, and clean retries."`, `youllMake: "You'll make: a typed Python starter client that handles parallel API calls."`, `topics: ["Async requests for running batch prompts fast", "Pydantic models so model outputs match your schema", "Timeouts, rate limits and safe retry logic"]`
  META (`curriculum.tracks.mastery[1]`): `id: "mas-m2"`, `week: "Module 02"`, `title: "Working with LLM APIs"`, `description: "Move past chat interfaces. Stream tokens to a UI, force valid JSON outputs, and wire tool calling across OpenAI, Claude and Gemini."`, `youllMake: "You'll make: an API service with streaming responses and tool use."`, `topics: ["Streaming responses to the browser cleanly", "Structured JSON outputs without brittle regex parsing", "Reliable function calling and fallback routing"]`
  META (`curriculum.tracks.mastery[2]`): `id: "mas-m3"`, `week: "Module 03"`, `title: "RAG: chatbots that answer from your documents"`, `description: "Build RAG (a chatbot that answers from your own documents) using clean chunking, embeddings, hybrid search and source citations."`, `youllMake: "You'll make: a document chatbot with source links and an accuracy report."`, `topics: ["Chunking documents without cutting answers in half", "Combining keyword and vector search for better recall", "Making the model say 'I don't know' when sources lack the answer"]`
  META (`curriculum.tracks.mastery[3]`): `id: "mas-m4"`, `week: "Module 04"`, `title: "Agents with guardrails"`, `description: "Build multi-step agents that plan, call APIs and recover from errors, with strict step limits and human approval before risky actions."`, `youllMake: "You'll make: a stateful multi-step agent with a human approval checkpoint."`, `topics: ["When a fixed workflow beats an autonomous loop", "Step caps, loop detection and scoped tool permissions", "Wiring human sign-off into n8n or LangGraph steps"]`
  META (`curriculum.tracks.mastery[4]`): `id: "mas-m5"`, `week: "Module 05"`, `title: "Evaluation: knowing if it's actually better"`, `description: "Replace gut-feel prompt edits with a test dataset, retrieval metrics and automated checks, plus when fine-tuning makes sense."`, `youllMake: "You'll make: an automated evaluation script that scores accuracy and cost."`, `topics: ["Building a golden test set from real edge cases", "Measuring RAG retrieval quality separately from phrasing", "Prompting vs RAG vs fine-tuning: a practical decision checklist"]`
  META (`curriculum.tracks.mastery[5]`): `id: "mas-m6"`, `week: "Module 06"`, `title: "Deploying and costing an AI app"`, `description: "Ship an AI web app to real users with caching, prompt-injection defenses, request logging and per-user token budgets."`, `youllMake: "You'll make: a live deployed AI web app with trace logging and cost limits."`, `topics: ["Caching repeated queries and picking cheaper models where safe", "Defending against prompt injection and runaway token spend", "Deploying with Next.js and monitoring live failures"]`
  META (`curriculum.tracks.mastery[6]`): `id: "mas-m7"`, `week: "Capstone"`, `title: "Capstone: ship a real AI product"`, `description: "Design, build, evaluate and deploy a working AI product or internal tool, then present it on demo day with live code review."`, `youllMake: "You'll make: a shipped AI product with a live URL and eval report."`, `topics: ["Architecture sign-off before you start coding", "Live evaluation run against real user queries", "Final demo and deployment review"]`
  META (`method.sectionLabel`): `"04 — Method"`
  META (`method.headingLine1`): `"How a"`
  META (`method.headingLine2Italic`): `"cohort runs."`
  META (`method.subheading`): `"Scroll to see how every week is structured."`
  META (`method.steps[0]`): `number: "01"`, `label: "01 — Live sessions"`, `title: "Live sessions"`, `description: "Every concept is built live on screen with real prompts, real API calls and real failures. Ask questions as they happen. Recordings are up within [N] hours if you miss one."` (not displayed when `IS_DRAFT_MODE === false`), `descriptionFallback: "Every concept is built live on screen with real prompts, real API calls and real failures. Ask questions as they happen. Recordings are up shortly after each session."`, `detail: "Live screen-shared builds + recordings within [N] hours"` (not displayed when `IS_DRAFT_MODE === false`), `detailFallback: "Live screen-shared builds + recordings up shortly after each session"`, `iconName: "video"`
  META (`method.steps[1]`): `number: "02"`, `label: "02 — Projects, not homework"`, `title: "Projects, not homework"`, `description: "Every module ends with something you've built: an automation, an assistant, an eval suite, a deployed app. I review it and send written feedback."`, `detail: "Written feedback from me on every build you submit"`, `iconName: "code"`
  META (`method.steps[2]`): `number: "03"`, `label: "03 — Community"`, `title: "Community"`, `description: "A private group for your cohort to share what you're building, get unstuck and trade what works. Weekly office hours with me."`, `detail: "Private cohort channel + weekly live office hours"`, `iconName: "users"`
  META (`method.steps[3]`): `number: "04"`, `label: "04 — Certificate"`, `title: "Certificate"`, `description: "Finish the capstone and get a certificate with a link anyone can verify, plus your project for your portfolio."`, `detail: "Verifiable completion link tied to your capstone project"`, `iconName: "award"`
  META (`instructor.sectionLabel`): `"05 — Instructor"`
  META (`instructor.name`): `"[Your name]"`
  META (`instructor.role`): `"Founder & Instructor, YouVo AI Academy"`
  META (`instructor.portraitImage`): `null`
  META (`instructor.portraitAlt`): `"Portrait of the YouVo AI Academy instructor"` (not displayed while `portraitImage === null`)
  META (`instructor.introVideoUrl`): `null`
  META (`instructor.bioParagraphs[0]`): `"[Paragraph 1 — One concrete thing I've built: describe a real AI system, workflow, or product you built and what it actually did in practice.]"`
  META (`instructor.bioParagraphs[1]`): `"[Paragraph 2 — What I kept seeing people get wrong: explain why copy-pasted prompts and hype demos keep failing people at work.]"`
  META (`instructor.bioParagraphs[2]`): `"[Paragraph 3 — Why I started YouVo and who I teach: explain in plain words who both courses are designed for and what happens in your classes.]"`
  META (`instructor.credentials[0]`): `"[Credential 01 — Verifiable role, company, or product built]"`
  META (`instructor.credentials[1]`): `"[Credential 02 — Verifiable technical or teaching background]"`
  META (`instructor.credentials[2]`): `"[Credential 03 — Verifiable public work, talks, or open-source work]"`
  META (`instructor.quote`): `"Power without understanding is brittle. Once you see how these systems work, AI stops being a gamble and becomes something you can rely on."`
  META (`showcase.sectionLabel`): `"06 — What you'll build"`
  META (`showcase.exampleHeading`): `"What you'll build."`
  META (`showcase.exampleSubheading`): `"Real projects, built live in class. Here's the kind of work you'll finish with."`
  META (`showcase.exampleProjects[0]`): `id: "ex-1"`, `courseLabel: "AI Essentials · Example project by [Your name]"`, `title: "A personal AI assistant for your own job"`, `problem: "Starting from a blank chat every day means re-explaining your context, tone and format over and over."`, `tools: "ChatGPT / Claude Projects, custom system instructions, n8n"`, `whatYouLearn: "How to structure reference docs, lock in your voice, and connect a form or inbox trigger without writing code."`, `mediaSlotNote: "Screenshot or short Loom clip slot"` (not displayed when `IS_DRAFT_MODE === false`), `imagePath: null`
  META (`showcase.exampleProjects[1]`): `id: "ex-2"`, `courseLabel: "AI Mastery · Example project by [Your name]"`, `title: "A chatbot that answers from your documents, with sources and an accuracy report"`, `problem: "Out-of-the-box document bots often miss the right paragraph or invent answers that sound confident."`, `tools: "Python, LLM APIs, hybrid vector search, eval harness"`, `whatYouLearn: "Chunking, retrieval tuning, strict source citations, and how to score accuracy on a test set before shipping."`, `mediaSlotNote: "Architecture diagram or live demo slot"` (not displayed when `IS_DRAFT_MODE === false`), `imagePath: null`
  META (`showcase.exampleProjects[2]`): `id: "ex-3"`, `courseLabel: "AI Mastery · Example project by [Your name]"`, `title: "An agent that handles a real workflow with human approval"`, `problem: "Fully autonomous agents break quietly or take risky actions without warning."`, `tools: "Python / LangGraph, tool calling, n8n webhook checkpoints"`, `whatYouLearn: "Bounding agent steps, sandboxing tool calls, and pausing cleanly for human approval before anything goes live."`, `mediaSlotNote: "Trace log or demo recording slot"` (not displayed when `IS_DRAFT_MODE === false`), `imagePath: null`
  META (`showcase.studentHeading`): `"Student work."` (not displayed while `studentWork` is empty)
  META (`showcase.studentSubheading`): `"Projects built and shipped by graduates across both cohorts."` (not displayed while `studentWork` is empty)
  META (`showcase.studentWork`): `[]`
  META (`faq.sectionLabel`): `"07 — FAQ"`
  META (`faq.heading`): `"Straight answers before you join."`
  META (`faq.subheading`): `"Everything learners usually ask before picking a course."`
  META (`faq.items[0]`): `id: "faq-prereq"`, `question: "Do I need coding experience to join?"`, `answer: "Not for AI Essentials. I designed Essentials for beginners and working professionals, so every workflow uses plain language and visual no-code tools. For AI Mastery, you should be comfortable reading basic Python or JavaScript and calling a web API, or have finished AI Essentials first."`
  META (`faq.items[1]`): `id: "faq-schedule"`, `question: "What are the session timings and time zone?"`, `answer: "I run live sessions on [Days & Time, e.g. Saturdays and Sundays at 7:00 PM IST / 9:30 AM EST] so you can attend alongside a full-time job or classes. Check your course start card above for the upcoming cohort's exact schedule before enrolling."`
  META (`faq.items[2]`): `id: "faq-miss-session"`, `question: "What if I miss a live session?"`, `answer: "You won't fall behind. I upload the full recording, slides, prompt templates, and code notebooks within [N] hours of every class. You can watch on your own schedule and bring any questions to weekly office hours or the cohort channel."`
  META (`faq.items[3]`): `id: "faq-extra-costs"`, `question: "What does it cost beyond tuition? (AI subscriptions, API credits)"`, `answer: "For AI Essentials, free tiers of ChatGPT, Claude, or Gemini cover almost everything, though a $20/month plan on one tool is helpful. For AI Mastery, expect roughly $[5–15] in pay-as-you-go API credits during the cohort. I show you how to set hard spend caps."`
  META (`faq.items[4]`): `id: "faq-instalments"`, `question: "Can I pay in instalments, and which payment methods work?"`, `answer: "Yes, you can pay by UPI, debit/credit card, or netbanking through Razorpay in INR, or international cards and Apple Pay through Stripe in USD. [Add your exact instalment note here, e.g. '2-part split payments are available at checkout or via WhatsApp before cohort start.']"`
  META (`faq.items[5]`): `id: "faq-certificate"`, `question: "Do I receive a certificate?"`, `answer: "Yes. Once you complete your weekly project submissions and present your final capstone project, I issue a verifiable YouVo AI Academy certificate with a shareable link you can add to your portfolio or LinkedIn profile."`
  META (`faq.items[6]`): `id: "faq-refund"`, `question: "What is your refund policy?"`, `answer: "I offer a [N]-day refund window starting from day one of the cohort. Attend the first sessions, try the first build, and if you feel the course is not right for you, email me within [N] days for a full refund."`
  META (`faq.items[7]`): `id: "faq-language"`, `question: "What language are the classes taught in?"`, `answer: "I teach every live session, review, and office hour in clear, plain English. Whenever technical terms like tokens, embeddings, or RAG come up, I explain what they mean in plain words before using them."`
  META (`faq.items[8]`): `id: "faq-support"`, `question: "What support do I get between live sessions?"`, `answer: "You get access to a private cohort channel where I answer questions directly, plus weekly live office hours for screen-sharing and debugging. Whenever you submit a project, I review what you built and send written feedback."`
  META (`finalCta.eyebrow`): `"08 — Enrollment"`
  META (`finalCta.headlineStart`): `"Your "`
  META (`finalCta.headlineItalic`): `"move."`
  META (`finalCta.subline`): `"Essentials starts [date]. Mastery starts [date]. [N] seats each."`
  META (`finalCta.reassurance`): `"[N]-day refund · Live + recordings · Certificate"`
  META (`footer.socials[0]`): `{ label: "X (Twitter)", href: "https://x.com", iconName: "twitter" }`
  META (`footer.socials[1]`): `{ label: "LinkedIn", href: "https://linkedin.com", iconName: "linkedin" }`
  META (`footer.socials[2]`): `{ label: "YouTube", href: "https://youtube.com", iconName: "youtube" }`
  META (`footer.socials[3]`): `{ label: "GitHub", href: "https://github.com", iconName: "github" }`
  META (`legal.lastUpdated`): `"[DD Mon YYYY]"`
  META (`legal.entityName`): `"YouVo AI Academy"`
  META (`legal.refundWindowDays`): `"[N]"`
  META (`payment.defaultGateway`): `"razorpay"`
  META (`payment.razorpayLabel`): `"Razorpay (INR · UPI / Cards / Netbanking)"`
  META (`payment.stripeLabel`): `"Stripe (USD · Global Cards / Apple Pay)"`

---

### A. FACTS TABLE

| fact | exact wording | where it appears (file and key) |
| --- | --- | --- |
| Course count (2) | `Two live courses.` | `src/config/academy.ts`: `seo.description`, `hero.subheadline` (also `src/app/layout.tsx`, `src/app/opengraph-image.tsx`) |
| Course count (2) | `Two live courses · Cohort open` | `src/components/sections/MobileEnrollBar.tsx` |
| Course count (2) | `Two ways to learn AI. I teach the second.` | `src/config/academy.ts`: `approach.versus.headlinePrefix` + `headlineItalic` |
| Course count (2) | `2` / `courses, one path` | `src/config/academy.ts`: `approach.facts[0].valueDisplay`, `.label` (HIDDEN in non-draft) |
| Course count (2) | `Two courses. Start where you are.` | `src/config/academy.ts`: `courses.headingLine1`, `headingLine2Italic` |
| Course count (2) | `Both live cohorts` | `src/components/modals/IntroVideoModal.tsx` |
| Course count (2) | `both cohorts` | `src/config/academy.ts`: `showcase.studentSubheading` (HIDDEN); `src/app/enroll/page.tsx` (`Both cohorts are currently full...`, HIDDEN) |
| Track numbering | `01 ESSENTIALS • 02 MASTERY` | `src/app/opengraph-image.tsx` |
| Track numbering | `01 AI Essentials` / `02 AI Mastery` | `src/components/sections/CoursesSection.tsx` (path stepper); `src/components/sections/CurriculumSection.tsx` (tabs) |
| Duration (weeks) | `[N] weeks` | `src/config/academy.ts`: `courses.items[0].duration` |
| Duration (weeks) | `[N] weeks` | `src/config/academy.ts`: `courses.items[1].duration` |
| Transfer deadline (week) | `before week two` | `src/app/refund/page.tsx` |
| Weekly commitment | `3–4 hours / week` | `src/components/sections/CoursesSection.tsx` (Quiz Q3 option `light`) |
| Weekly commitment | `3–4 hours a week` | `src/components/sections/CoursesSection.tsx` (Quiz Result Card 3 `reason`) |
| Weekly commitment | `6+ hours / week` | `src/components/sections/CoursesSection.tsx` (Quiz Q3 option `deep`) |
| Weekly office hours | `Weekly office hours with me` / `weekly live office hours` | `src/config/academy.ts`: `method.steps[2].description`, `.detail`; `faq.items[2].answer`, `faq.items[8].answer` |
| Recording upload hours | `within [N] hours` | `src/config/academy.ts`: `method.steps[0].description`, `.detail` (HIDDEN by fallback); `src/components/sections/TrustStrip.tsx`: `trust-recordings.description` (HIDDEN); `src/config/academy.ts`: `faq.items[2].answer` (ACTIVE) |
| Recording fallback timing | `shortly after each session` | `src/config/academy.ts`: `method.steps[0].descriptionFallback`, `.detailFallback`; `src/components/sections/TrustStrip.tsx`: `trust-recordings.descriptionFallback` |
| Video duration | `60–90 second welcome video` / `60–90s intro video` / `Instructor 60-second intro` | `src/config/academy.ts`: `hero.introModal.draftHint`; `src/components/sections/InstructorSection.tsx` |
| Number of modules (Essentials) | `Module 01` .. `Module 05` + `Capstone` (6 entries; dynamic counter `01`..`06`) | `src/config/academy.ts`: `curriculum.tracks.essentials[0..5]`; `src/components/sections/CurriculumSection.tsx` |
| Number of modules (Mastery) | `Module 01` .. `Module 06` + `Capstone` (7 entries; dynamic counter `01`..`07`) | `src/config/academy.ts`: `curriculum.tracks.mastery[0..6]`; `src/components/sections/CurriculumSection.tsx` |
| Number of live sessions | `[N]` / `live sessions per course` | `src/config/academy.ts`: `approach.facts[2].valueDisplay`, `.label` (HIDDEN) |
| Number of live sessions | `[N] live sessions · recordings · templates · community · certificate` | `src/config/academy.ts`: `courses.items[0].inclusionsLine`, `courses.items[1].inclusionsLine` |
| Number of projects | 3 example projects (`ex-1`..`ex-3`); 0 student projects (`studentWork: []`) | `src/config/academy.ts`: `showcase.exampleProjects`, `showcase.studentWork` |
| Number of tools | 12 marquee items (5 brand logos + 7 skills) | `src/config/academy.ts`: `toolsMarquee.items[0..11]` |
| Number of hero cards | 6 enabled cards (`six hero capability cards`) | `src/config/academy.ts`: `hero.floatingCards[0..5]`; `src/components/three/HeroCenterpiece.tsx` |
| Number of method steps | `01 / 04` (`01`..`04`) | `src/components/sections/MethodSection.tsx`; `src/config/academy.ts`: `method.steps[0..3]` |
| Number of quiz questions | `Three questions.` / `3-question quiz` / `three questions` / `three options` | `src/config/academy.ts`: `courses.selector.subtitle`, `approach.versus.ctaLine.quizLinkLabel`; `src/components/sections/ApproachClosingPanel.tsx`, `ApproachPathRows.tsx`, `CoursesSection.tsx` |
| Seat count | `[Founding cohort · starts DD Mon · N seats]` | `src/config/academy.ts`: `hero.eyebrow` (HIDDEN in non-draft) |
| Seat count | `Max [N] seats` | `src/config/academy.ts`: `hero.trustRow` (HIDDEN in non-draft) |
| Seat count | `[N]` / `seats per cohort` | `src/config/academy.ts`: `approach.facts[1]` (HIDDEN in non-draft) |
| Seat count | `[N] seats per cohort` | `src/components/sections/TrustStrip.tsx`: `TRUST_STRIP_CONFIG.items[0].title` (HIDDEN) |
| Seat count | `totalSeats: null`, `seatsLeft: null` (`{safeLeft} of {totalSeats} seats left` when set) | `src/config/academy.ts`: `courses.items[0]`, `courses.items[1]`; `src/components/sections/CoursesSection.tsx` |
| Seat count | `[N] seats each.` | `src/config/academy.ts`: `finalCta.subline` |
| Price (Essentials) | `₹[XX,XXX] / $[XXX]` (`priceInr: 9999`, `priceUsd: 149` not displayed) | `src/config/academy.ts`: `courses.items[0].priceDisplay`, `.priceInr`, `.priceUsd`; `src/components/sections/CoursesSection.tsx`; `src/components/enrollment/EnrollmentForm.tsx` |
| Price (Mastery) | `₹[XX,XXX] / $[XXX]` (`priceInr: 24999`, `priceUsd: 349` not displayed) | `src/config/academy.ts`: `courses.items[1].priceDisplay`, `.priceInr`, `.priceUsd`; `src/components/sections/CoursesSection.tsx`; `src/components/enrollment/EnrollmentForm.tsx` |
| Extra tool/API costs | `$20/month plan` / `roughly $[5–15]` | `src/config/academy.ts`: `faq.items[3].answer` |
| Instalments note | `'2-part split payments are available at checkout or via WhatsApp before cohort start.'` | `src/config/academy.ts`: `faq.items[4].answer` |
| Cohort start date | `[Founding cohort · starts DD Mon · N seats]` | `src/config/academy.ts`: `hero.eyebrow` (HIDDEN in non-draft) |
| Cohort start date | `Starts [DD Mon]` (`cohortStartIso: null`) | `src/config/academy.ts`: `courses.items[0].nextStartDate`, `courses.items[1].nextStartDate`; `CoursesSection.tsx`; `EnrollmentForm.tsx` (`StickyCourseBar.tsx` hides `[DD Mon]` in non-draft) |
| Cohort start date | `Essentials starts [date]. Mastery starts [date].` | `src/config/academy.ts`: `finalCta.subline` |
| Session schedule | `[Days & Time, e.g. Saturdays and Sundays at 7:00 PM IST / 9:30 AM EST]` | `src/config/academy.ts`: `faq.items[1].answer` |
| Legal date & copyright | `[DD Mon YYYY]` / `2026` | `src/config/academy.ts`: `legal.lastUpdated`, `brand.copyrightYear` |
| Refund days | `[N]-day refund window` | `src/config/academy.ts`: `courses.items[0].refundLine`, `courses.items[1].refundLine`; `src/components/sections/TrustStrip.tsx` (HIDDEN); `src/components/enrollment/EnrollmentForm.tsx`; `src/app/refund/page.tsx` |
| Refund days | `[N]-day refund window` / `within [N] days` | `src/config/academy.ts`: `faq.items[6].answer` |
| Refund days | `[N]-day refund` | `src/config/academy.ts`: `finalCta.reassurance` |
| Refund days config | `refundWindowDays: "[N]"` | `src/config/academy.ts`: `legal.refundWindowDays`; `src/app/refund/page.tsx` |
| Refund processing time | `within 5 to 7 business days` | `src/app/refund/page.tsx` |
| Certificate claim | `Finish with a capstone and a certificate anyone can verify` | `src/config/academy.ts`: `approach.versus.rightCard.rows[3]` |
| Certificate claim | `Get a certificate anyone can verify, plus your project for your portfolio` | `src/components/sections/ApproachPersonas.tsx`: `APPROACH_PERSONAS_CONFIG.personas[0].outcomes[3]` |
| Certificate claim | `A certificate you can verify` / `A public link anyone can check.` | `src/components/sections/TrustStrip.tsx`: `TRUST_STRIP_CONFIG.items[3]` (HIDDEN) |
| Certificate claim | `[N] live sessions · recordings · templates · community · certificate` | `src/config/academy.ts`: `courses.items[0].inclusionsLine`, `courses.items[1].inclusionsLine` |
| Certificate claim | `Finish the capstone and get a certificate with a link anyone can verify, plus your project for your portfolio.` / `Verifiable completion link tied to your capstone project` | `src/config/academy.ts`: `method.steps[3].description`, `.detail` |
| Certificate claim | `Once you complete your weekly project submissions and present your final capstone project, I issue a verifiable YouVo AI Academy certificate with a shareable link you can add to your portfolio or LinkedIn profile.` | `src/config/academy.ts`: `faq.items[5].answer` |
| Certificate claim | `[N]-day refund · Live + recordings · Certificate` | `src/config/academy.ts`: `finalCta.reassurance` |
| Certificate claim | `certificate verification` | `src/app/privacy/page.tsx` |
| "Taught live" / live claim | `Live AI courses, from your first prompt to a shipped product.` | `src/config/academy.ts`: `brand.tagline` (`Footer.tsx`, `opengraph-image.tsx`) |
| "Taught live" / live claim | `Two live courses.` | `src/config/academy.ts`: `seo.description`, `hero.subheadline` |
| "Taught live" / live claim | `Small live cohorts · Max [N] seats · Taught by [Your name]` | `src/config/academy.ts`: `hero.trustRow` (HIDDEN in non-draft) |
| "Taught live" / live claim | `Two live courses · Cohort open` | `src/components/sections/MobileEnrollBar.tsx` |
| "Taught live" / live claim | `A live class shows you how to think with it` | `src/config/academy.ts`: `approach.versus.lead` |
| "Taught live" / live claim | `Live, hands-on, reviewed` / `Learn live · Build it · Get feedback` / `Build something real in every module, live with me` | `src/config/academy.ts`: `approach.versus.rightCard` |
| "Taught live" / live claim | `I build it live` | `src/components/sections/ApproachIntroTimeline.tsx`, `ApproachIntroLegacy.tsx` (HIDDEN) |
| "Taught live" / live claim | `Same live classes.` | `src/components/sections/ApproachPersonas.tsx` |
| "Taught live" / live claim | `Live, with recordings` | `src/components/sections/TrustStrip.tsx` (HIDDEN) |
| "Taught live" / live claim | `[N]` / `live sessions per course` | `src/config/academy.ts`: `approach.facts[2]` (HIDDEN) |
| "Taught live" / live claim | `Live sessions · recordings · feedback` | `src/config/academy.ts`: `courses.items[0].format` |
| "Taught live" / live claim | `Live build labs · code reviews · recordings` | `src/config/academy.ts`: `courses.items[1].format` |
| "Taught live" / live claim | `[N] live sessions · recordings · templates · community · certificate` | `src/config/academy.ts`: `courses.items[0].inclusionsLine`, `courses.items[1].inclusionsLine` |
| "Taught live" / live claim | `Live walkthrough with feedback from me and your cohort` | `src/config/academy.ts`: `curriculum.tracks.essentials[5].topics[2]` |
| "Taught live" / live claim | `Live evaluation run against real user queries` | `src/config/academy.ts`: `curriculum.tracks.mastery[6].topics[1]` |
| "Taught live" / live claim | `01 — Live sessions` / `Live sessions` / `Every concept is built live on screen...` / `Live screen-shared builds...` | `src/config/academy.ts`: `method.steps[0]` |
| "Taught live" / live claim | `weekly live office hours` | `src/config/academy.ts`: `method.steps[2].detail`, `faq.items[8].answer` |
| "Taught live" / live claim | `Live cohorts` | `src/components/sections/InstructorSection.tsx` |
| "Taught live" / live claim | `Real projects, built live in class.` / `Built live in cohort` | `src/config/academy.ts`: `showcase.exampleSubheading`; `src/components/sections/ShowcaseSection.tsx` |
| "Taught live" / live claim | `I run live sessions on...` / `What if I miss a live session?` / `I teach every live session, review, and office hour in clear, plain English.` | `src/config/academy.ts`: `faq.items[1].answer`, `faq.items[2].question`, `faq.items[7].answer` |
| "Taught live" / live claim | `both live cohorts` | `src/components/modals/IntroVideoModal.tsx` |
| "Taught live" / live claim | `Live + recordings` | `src/config/academy.ts`: `finalCta.reassurance` |
| "Taught live" / live claim | `selected live cohort` / `during live sessions` / `first live session` / `from joining live sessions` | `src/app/terms/page.tsx`, `src/app/refund/page.tsx` |

---

### B. PLACEHOLDERS

| placeholder / unfilled value | location (file and key) | hidden by DRAFT_MODE (`IS_DRAFT_MODE === false`)? |
| --- | --- | --- |
| `https://wa.me/910000000000` | `src/config/academy.ts`: `brand.whatsappUrl` | No (active on WhatsApp links) |
| `[Founding cohort · starts DD Mon · N seats]` | `src/config/academy.ts`: `hero.eyebrow` | Yes (`HeroSection.tsx` hides when `[...]` present and `!IS_DRAFT_MODE`) |
| `Small live cohorts · Max [N] seats · Taught by [Your name]` | `src/config/academy.ts`: `hero.trustRow` | Yes (`HeroSection.tsx` hides when `[...]` present and `!IS_DRAFT_MODE`) |
| `videoEmbedUrl: null` | `src/config/academy.ts`: `hero.introModal.videoEmbedUrl` | No (triggers fallback `"Course walkthrough coming soon"`) |
| `Draft note: Set hero.introModal.videoEmbedUrl in src/config/academy.ts to embed a 60–90 second welcome video.` | `src/config/academy.ts`: `hero.introModal.draftHint` | Yes (`IntroVideoModal.tsx` shows generic subtext when `!IS_DRAFT_MODE`) |
| `[N]` (`fact-seats`) | `src/config/academy.ts`: `approach.facts[1].valueDisplay` | Yes (`WhyYouVoSection.tsx` `resolveConfigCopy` returns `null`) |
| `[N]` (`fact-sessions`) | `src/config/academy.ts`: `approach.facts[2].valueDisplay` | Yes (`WhyYouVoSection.tsx` `resolveConfigCopy` returns `null`) |
| `[N] seats per cohort` | `src/components/sections/TrustStrip.tsx`: `TRUST_STRIP_CONFIG.items[0].title` | Yes (`resolveConfigCopy` returns `null`, and `showTrustStrip === false`) |
| `Miss a session? The recording is up within [N] hours.` | `src/components/sections/TrustStrip.tsx`: `TRUST_STRIP_CONFIG.items[1].description` | Yes (`resolveConfigCopy` uses `descriptionFallback`, and `showTrustStrip === false`) |
| `[N]-day refund window` | `src/components/sections/TrustStrip.tsx`: `TRUST_STRIP_CONFIG.items[2].title` | Yes (`resolveConfigCopy` returns `null`, and `showTrustStrip === false`) |
| `[N] weeks` | `src/config/academy.ts`: `courses.items[0].duration`, `courses.items[1].duration` | No (rendered directly) |
| `Starts [DD Mon]` | `src/config/academy.ts`: `courses.items[0].nextStartDate`, `courses.items[1].nextStartDate` | Mixed: rendered directly on Course cards and `EnrollmentForm`; HIDDEN in `StickyCourseBar` (`formatStartPhrase`) |
| `cohortStartIso: null`, `totalSeats: null`, `seatsLeft: null` | `src/config/academy.ts`: `courses.items[0]`, `courses.items[1]` | No (always hidden when `null`) |
| `[N] live sessions · recordings · templates · community · certificate` | `src/config/academy.ts`: `courses.items[0].inclusionsLine`, `courses.items[1].inclusionsLine` | No (rendered directly) |
| `[N]-day refund window` | `src/config/academy.ts`: `courses.items[0].refundLine`, `courses.items[1].refundLine` | No (rendered directly on Course cards & `EnrollmentForm`) |
| `₹[XX,XXX] / $[XXX]` | `src/config/academy.ts`: `courses.items[0].priceDisplay`, `courses.items[1].priceDisplay` | No (rendered directly on Course cards & `EnrollmentForm`) |
| `[N]` (`within [N] hours`) | `src/config/academy.ts`: `method.steps[0].description`, `.detail` | Yes (`MethodSection.tsx` `resolveConfigCopy` falls back to `descriptionFallback` / `detailFallback`) |
| `[Your name]` | `src/config/academy.ts`: `instructor.name` | No (rendered directly in placeholder card, H2, and quote attribution) |
| `portraitImage: null` | `src/config/academy.ts`: `instructor.portraitImage` | No (renders placeholder card without photo) |
| `Draft: add photo in public/images/ and set portraitImage in src/config/academy.ts` | `src/components/sections/InstructorSection.tsx` | Yes (`IS_DRAFT_MODE && ...`) |
| `introVideoUrl: null` | `src/config/academy.ts`: `instructor.introVideoUrl` | No (renders nothing when `null` & `!IS_DRAFT_MODE`) |
| `Optional 60–90s intro video slot (set instructor.introVideoUrl when ready)` | `src/components/sections/InstructorSection.tsx` | Yes (`IS_DRAFT_MODE && ...`) |
| `[Paragraph 1 — ...]` | `src/config/academy.ts`: `instructor.bioParagraphs[0]` | No (rendered directly) |
| `[Paragraph 2 — ...]` | `src/config/academy.ts`: `instructor.bioParagraphs[1]` | No (rendered directly) |
| `[Paragraph 3 — ...]` | `src/config/academy.ts`: `instructor.bioParagraphs[2]` | No (rendered directly) |
| `[Credential 01 — ...]` | `src/config/academy.ts`: `instructor.credentials[0]` | No in `InstructorSection`; Yes in `ApproachClosingPanel` (`resolveConfigCopy` hides it) |
| `[Credential 02 — ...]` | `src/config/academy.ts`: `instructor.credentials[1]` | No in `InstructorSection`; Yes in `ApproachClosingPanel` |
| `[Credential 03 — ...]` | `src/config/academy.ts`: `instructor.credentials[2]` | No in `InstructorSection`; Yes in `ApproachClosingPanel` |
| `AI Essentials · Example project by [Your name]` / `AI Mastery · Example project by [Your name]` | `src/config/academy.ts`: `showcase.exampleProjects[0..2].courseLabel` | No (rendered directly) |
| `Screenshot or short Loom clip slot` / `Architecture diagram or live demo slot` / `Trace log or demo recording slot` | `src/config/academy.ts`: `showcase.exampleProjects[0..2].mediaSlotNote` | Yes (`ShowcaseSection.tsx`: `{IS_DRAFT_MODE && <span>{project.mediaSlotNote}</span>}`) |
| `imagePath: null` | `src/config/academy.ts`: `showcase.exampleProjects[0..2].imagePath` | No (renders `"Built live in cohort"` card) |
| `studentWork: []` | `src/config/academy.ts`: `showcase.studentWork` | No (triggers example projects mode) |
| `[Days & Time, e.g. Saturdays and Sundays at 7:00 PM IST / 9:30 AM EST]` | `src/config/academy.ts`: `faq.items[1].answer` | No (rendered directly) |
| `[N]` (`within [N] hours`) | `src/config/academy.ts`: `faq.items[2].answer` | No (rendered directly) |
| `$[5–15]` | `src/config/academy.ts`: `faq.items[3].answer` | No (rendered directly) |
| `[Add your exact instalment note here, e.g. '2-part split payments are available at checkout or via WhatsApp before cohort start.']` | `src/config/academy.ts`: `faq.items[4].answer` | No (rendered directly) |
| `[N]` (`[N]-day refund window`, `within [N] days`) | `src/config/academy.ts`: `faq.items[6].answer` | No (rendered directly) |
| `[date]`, `[N]` (`Essentials starts [date]. Mastery starts [date]. [N] seats each.`) | `src/config/academy.ts`: `finalCta.subline` | No (rendered directly) |
| `[N]` (`[N]-day refund · Live + recordings · Certificate`) | `src/config/academy.ts`: `finalCta.reassurance` | No (rendered directly) |
| `[DD Mon YYYY]` | `src/config/academy.ts`: `legal.lastUpdated` | No (rendered directly on `/privacy`, `/terms`, `/refund`) |
| `[N]` (`refundWindowDays`) | `src/config/academy.ts`: `legal.refundWindowDays` | No (rendered directly on `/refund`) |
| `Draft: wire keys in .env.local` | `src/components/enrollment/EnrollmentForm.tsx` | Yes (`IS_DRAFT_MODE && ...`) |
| ` [Draft note: add registered country and legal entity details here.]` | `src/app/privacy/page.tsx` | Yes (`IS_DRAFT_MODE && ...`) |
| `[Draft note: add registered business name, city, and governing law here.] ` | `src/app/terms/page.tsx` | Yes (`IS_DRAFT_MODE && ...`) |
| ` [Draft note: adjust transfer policy wording in refund/page.tsx if needed.]` | `src/app/refund/page.tsx` | Yes (`IS_DRAFT_MODE && ...`) |
| `Your full name` / `you@domain.com` / `+91 / +1 ...` / `e.g., Personal assistant, document chatbot, inbox automation...` | `src/components/enrollment/EnrollmentForm.tsx` (HTML input `placeholder` attributes) | No (normal form input placeholders) |

---

### C. CONFIG SWITCHES

| switch | current value | allowed values / type | location |
| --- | --- | --- | --- |
| `IS_DRAFT_MODE` (`NEXT_PUBLIC_DRAFT_MODE`) | `false` (`process.env.NEXT_PUBLIC_DRAFT_MODE === "true"`; `.env.example` = `"false"`, no `.env.local`) | `boolean` | `src/config/academy.ts`, `.env.example` |
| `heroModel` | `"neuralCore"` | `"neuralCore" \| "legacy"` | `src/config/academy.ts` |
| `pathModel` | `"stairs"` | `"stairs" \| "neuralCore"` | `src/config/academy.ts` |
| `finalModel` | `"field"` | `"field" \| "dome" \| "doorway" \| "neuralCore" \| "none"` | `src/config/academy.ts` |
| `connectorStyle` | `"docks"` | `"docks" \| "legacy"` | `src/config/academy.ts` |
| `marqueeStyle` | `"ivoryRail"` | `"ivoryRail" \| "graphite"` | `src/config/academy.ts` |
| `showTrustStrip` | `false` | `boolean` | `src/config/academy.ts` |
| `approachIntroStyle` | `"versus"` | `"versus" \| "timeline" \| "legacy"` | `src/config/academy.ts` |
| `approachCtaLine` | `true` | `boolean` | `src/config/academy.ts` |
| `approachStyle` | `"legacy"` | `"pathRows" \| "legacy"` | `src/config/academy.ts` |
| `cohort.isOpen` | `true` | `boolean` | `src/config/academy.ts` |
| `cohort.freeIntroSession.enabled` | `true` | `boolean` | `src/config/academy.ts` |
| `hero.floatingCards[0..5].enabled` | `true` (all 6 cards) | `boolean` | `src/config/academy.ts` |
| `hero.introModal.videoEmbedUrl` | `null` | `string \| null` | `src/config/academy.ts` |
| `courses.items[0..1].cohortStartIso` | `null` (both) | `string \| null` | `src/config/academy.ts` |
| `courses.items[0..1].totalSeats` | `null` (both) | `number \| null` | `src/config/academy.ts` |
| `courses.items[0..1].seatsLeft` | `null` (both) | `number \| null` | `src/config/academy.ts` |
| `instructor.portraitImage` | `null` | `string \| null` | `src/config/academy.ts` |
| `instructor.introVideoUrl` | `null` | `string \| null` | `src/config/academy.ts` |
| `showcase.exampleProjects[0..2].imagePath` | `null` (all 3) | `string \| null` | `src/config/academy.ts` |
| `showcase.studentWork` | `[]` | `StudentWorkItem[]` | `src/config/academy.ts` |
| `payment.defaultGateway` | `"razorpay"` | `"razorpay" \| "stripe"` | `src/config/academy.ts` |
| `TYPOGRAPHY_CONFIG.displayFont` | `"serif"` | `"serif" \| "sans"` | `src/config/typography.ts` |
| `TYPOGRAPHY_CONFIG.uiFont` | `"Plus Jakarta Sans"` | `"Plus Jakarta Sans" \| "Hanken Grotesk" \| "Geist"` | `src/config/typography.ts` |
| `TYPOGRAPHY_CONFIG.fallbackStack` | `["Geist", "system-ui", "sans-serif"]` | `readonly string[]` | `src/config/typography.ts` |
| `nextConfig.cacheComponents` | `true` | `boolean` | `next.config.ts` |
| `nextConfig.partialPrefetching` | `true` | `boolean` | `next.config.ts` |
| `miniBarShowOnHero` | NOT PRESENT | N/A (`StickyCourseBar` uses fixed ScrollTrigger `#courses` bottom `140px` to `#final-cta` top `65%`) | `src/components/sections/StickyCourseBar.tsx` |

---

### D. TOOLS LIST

| tool / product / skill item | locations (files and keys) |
| --- | --- |
| `ChatGPT` | `src/config/academy.ts`: `toolsMarquee.items[0]`, `courses.subheading`, `courses.items[0].audience`, `courses.items[0].outcomes[0]`, `curriculum.tracks.essentials[0].topics[0]`, `showcase.exampleProjects[0].tools`, `faq.items[3].answer` |
| `Claude` (`Claude Projects`) | `src/config/academy.ts`: `toolsMarquee.items[1]`, `courses.items[0].outcomes[0]`, `curriculum.tracks.essentials[0].topics[0]`, `curriculum.tracks.mastery[1].description`, `showcase.exampleProjects[0].tools` (`Claude Projects`), `faq.items[3].answer` |
| `Gemini` | `src/config/academy.ts`: `toolsMarquee.items[2]`, `courses.items[0].outcomes[0]`, `curriculum.tracks.essentials[0].topics[0]`, `curriculum.tracks.mastery[1].description`, `faq.items[3].answer` |
| `n8n` | `src/config/academy.ts`: `toolsMarquee.items[3]`, `curriculum.tracks.essentials[3].description`, `curriculum.tracks.mastery[3].topics[2]`, `showcase.exampleProjects[0].tools`, `showcase.exampleProjects[2].tools` |
| `Python` | `src/config/academy.ts`: `toolsMarquee.items[4]`, `courses.subheading`, `courses.items[1].audience`, `courses.items[1].prerequisite`, `courses.items[1].outcomes[0]`, `curriculum.tracks.mastery[0].title`, `.description`, `.youllMake`, `showcase.exampleProjects[1].tools`, `showcase.exampleProjects[2].tools`, `faq.items[0].answer`; `src/components/sections/ApproachPersonas.tsx` (`developers.subnote`); `src/components/sections/ApproachPathRows.tsx` (`path-mastery.title`, HIDDEN); `src/components/sections/CoursesSection.tsx` (Quiz Q1 `basic`, Result Card 2 `reason`) |
| `JavaScript` (`JS`) | `src/config/academy.ts`: `courses.items[1].audience`, `faq.items[0].answer`; `src/components/sections/ApproachPersonas.tsx` (`developers.subnote`); `src/components/sections/ApproachPathRows.tsx` (`path-mastery.title`, HIDDEN); `src/components/sections/CoursesSection.tsx` (Quiz Q1 `basic`: `Read basic Python / JS`) |
| `OpenAI` | `src/config/academy.ts`: `curriculum.tracks.mastery[1].description` (and `brand-openai` icon key on `toolsMarquee.items[0]`) |
| `Pydantic` | `src/config/academy.ts`: `curriculum.tracks.mastery[0].description`, `curriculum.tracks.mastery[0].topics[1]` |
| `LangGraph` | `src/config/academy.ts`: `curriculum.tracks.mastery[3].topics[2]`, `showcase.exampleProjects[2].tools` |
| `Next.js` | `src/config/academy.ts`: `curriculum.tracks.mastery[5].topics[2]` |
| `Razorpay` | `src/config/academy.ts`: `courses.items[0..1].paymentOptionsLine`, `faq.items[4].answer`, `payment.razorpayLabel`; `src/components/enrollment/EnrollmentForm.tsx`; `src/app/privacy/page.tsx`; `src/app/refund/page.tsx` |
| `Stripe` | `src/config/academy.ts`: `courses.items[0..1].paymentOptionsLine`, `faq.items[4].answer`, `payment.stripeLabel`; `src/components/enrollment/EnrollmentForm.tsx`; `src/app/privacy/page.tsx`; `src/app/refund/page.tsx` |
| `UPI` | `src/config/academy.ts`: `courses.items[0..1].paymentOptionsLine`, `faq.items[4].answer`, `payment.razorpayLabel` |
| `Apple Pay` | `src/config/academy.ts`: `faq.items[4].answer`, `payment.stripeLabel` |
| `WhatsApp` | `src/config/academy.ts`: `brand.whatsappUrl`, `faq.items[4].answer`; `src/components/sections/ApproachClosingPanel.tsx`; `src/components/sections/ApproachPathRows.tsx` (HIDDEN); `src/components/sections/CoursesSection.tsx` (Quiz); `src/components/sections/Footer.tsx`; `src/components/enrollment/EnrollmentForm.tsx`; `src/app/api/enroll/route.ts`; `src/app/privacy/page.tsx` |
| `Loom` | `src/config/academy.ts`: `showcase.exampleProjects[0].mediaSlotNote` (HIDDEN in non-draft) |
| `LinkedIn` | `src/config/academy.ts`: `faq.items[5].answer`, `footer.socials[1].label` |
| `X (Twitter)` | `src/config/academy.ts`: `footer.socials[0].label` |
| `YouTube` | `src/config/academy.ts`: `footer.socials[2].label` |
| `GitHub` | `src/config/academy.ts`: `footer.socials[3].label` |
| `Simple Icons` & `Lobe Icons` | `src/components/sections/Footer.tsx` |
| `Prompt systems` (marquee item) | `src/config/academy.ts`: `toolsMarquee.items[5]` (`Prompt systems & no-code automation` in `CoursesSection.tsx` Quiz Q2) |
| `LLM APIs` (marquee item) | `src/config/academy.ts`: `toolsMarquee.items[6]`, `courses.items[1].outcomes[0]`, `curriculum.tracks.mastery[1].title`, `showcase.exampleProjects[1].tools` |
| `RAG pipelines` / `RAG` (marquee item) | `src/config/academy.ts`: `toolsMarquee.items[7]`, `seo.keywords`, `hero.floatingCards[1].sublabel`, `pathSteps[2].label`, `courses.items[1].outcomes[1]`, `curriculum.tracks.mastery[2].title`, `.description`, `curriculum.tracks.mastery[4].topics[1]`, `.topics[2]`, `faq.items[7].answer`; `src/components/sections/CoursesSection.tsx` (Quiz Q2 & Result Card 4) |
| `Vector search` (marquee item) | `src/config/academy.ts`: `toolsMarquee.items[8]`, `curriculum.tracks.mastery[2].topics[1]`, `showcase.exampleProjects[1].tools` (`hybrid vector search`) |
| `AI agents` (marquee item) | `src/config/academy.ts`: `toolsMarquee.items[9]`, `seo.keywords`, `hero.floatingCards[3].label` |
| `Evaluations` (marquee item) | `src/config/academy.ts`: `toolsMarquee.items[10]`, `courses.items[1].outcomes[3]`, `curriculum.tracks.mastery[4..6]`, `method.steps[1].description`, `showcase.exampleProjects[1].tools`; `src/components/sections/ApproachPersonas.tsx` (`developers.outcomes[2]`) |
| `Deployment` (marquee item) | `src/config/academy.ts`: `toolsMarquee.items[11]`, `curriculum.tracks.mastery[6].topics[2]` |

---

### E. CONFLICTS

1. **Recording upload window (`[N] hours` vs `shortly after each session`)**:
   - `src/config/academy.ts` (`method.steps[0].descriptionFallback`, active when `IS_DRAFT_MODE === false`): `"Recordings are up shortly after each session."` and `detailFallback`: `"Live screen-shared builds + recordings up shortly after each session"`
   - `src/config/academy.ts` (`faq.items[2].answer`, active): `"I upload the full recording, slides, prompt templates, and code notebooks within [N] hours of every class."` (and `method.steps[0].description`, hidden when `!IS_DRAFT_MODE`: `"Recordings are up within [N] hours if you miss one."`)
2. **Start date format & visibility (`Starts [DD Mon]` vs `[date]` vs hidden)**:
   - `src/config/academy.ts` (`courses.items[0..1].nextStartDate`, visible on Course cards & Enrollment step 0): `"Starts [DD Mon]"`
   - `src/config/academy.ts` (`finalCta.subline`, visible): `"Essentials starts [date]. Mastery starts [date]. [N] seats each."`
   - `src/config/academy.ts` (`hero.eyebrow`, hidden in non-draft): `"[Founding cohort · starts DD Mon · N seats]"`
   - `src/components/sections/StickyCourseBar.tsx`: hides `nextStartDate` completely when brackets exist and `IS_DRAFT_MODE === false`.
3. **Price display vs stored numeric prices**:
   - `src/config/academy.ts` (`courses.items[0].priceDisplay` and `courses.items[1].priceDisplay`): both are `"₹[XX,XXX] / $[XXX]"` (5-digit INR mask `XX,XXX`)
   - `src/config/academy.ts` (`courses.items[0]`): `priceInr: 9999` (4 digits), `priceUsd: 149`
   - `src/config/academy.ts` (`courses.items[1]`): `priceInr: 24999` (5 digits), `priceUsd: 349`
4. **Mastery prerequisite languages (`Python` only vs `Python or JavaScript` vs `AI Essentials`)**:
   - `src/config/academy.ts` (`courses.subheading`): `"Comfortable with basic Python? Go straight to Mastery."`
   - `src/config/academy.ts` (`courses.items[1].prerequisite`): `"AI Essentials, or comfort reading basic Python and calling an API."`
   - `src/config/academy.ts` (`courses.items[1].audience`, `faq.items[0].answer`) & `ApproachPersonas.tsx` (`developers.subnote`) & `CoursesSection.tsx` (Quiz Q1 `basic`): `"Python or JavaScript"` / `"basic Python / JS"`
5. **Who Essentials vs Mastery is for (`courses.items[0].notForYouNote` & `courses.subheading` vs Quiz Rule 3)**:
   - `src/config/academy.ts` (`courses.subheading`): `"Comfortable with basic Python? Go straight to Mastery."` and `courses.items[0].notForYouNote`: `"Not for you if you already call APIs from code. Start with Mastery."`
   - `src/components/sections/CoursesSection.tsx` (Quiz Rule 3): when `coding === "basic"` (`"Read basic Python / JS"`), `goal === "productivity"`, and `hours === "light"`, the quiz recommends `"AI Essentials"` instead of `"AI Mastery"`.
6. **Payment methods phrasing (`Razorpay / Stripe` vs `Apple Pay`)**:
   - `src/config/academy.ts` (`courses.items[0..1].paymentOptionsLine`): `"UPI, cards, netbanking via Razorpay or Stripe"`
   - `src/config/academy.ts` (`payment.stripeLabel` & `faq.items[4].answer`): `"Stripe (USD · Global Cards / Apple Pay)"` / `"or international cards and Apple Pay through Stripe in USD."`
7. **Module counts (6 vs 7) and `week` field values**:
   - `src/config/academy.ts` (`curriculum.tracks.essentials`): 6 items (`Module 01`–`Module 05` + `Capstone`)
   - `src/config/academy.ts` (`curriculum.tracks.mastery`): 7 items (`Module 01`–`Module 06` + `Capstone`)
   - Both courses share `duration: "[N] weeks"`, and `CurriculumModule.week` stores `"Module 01"`..`"Module 06"` / `"Capstone"` rather than week numbers.
8. **Approach intro timeline vs legacy step 01 wording (both hidden)**:
   - `src/components/sections/ApproachIntroTimeline.tsx`: `"Every session starts with something you'd do at work or study."` and statement `"AI tools change every month. The thinking behind them doesn't."` (`thinking` italic) + lead `"I teach how these models work, where they break, and how to build things you can trust."`
   - `src/components/sections/ApproachIntroLegacy.tsx`: `"Every session starts with something you'd actually do at work or study."` and statement `"AI tools change every month. The thinking behind them doesn't. I teach how these models work, where they break, and how to build things you can trust."` (`you can trust.` italic)
9. **Facts row visibility threshold (`WhyYouVoSection.tsx` vs `ApproachIntroLegacy.tsx`)**:
   - `src/components/sections/WhyYouVoSection.tsx` line 185: `{visibleFacts.length >= 2 && (...)}` — hides the entire facts row because only 1 of 3 facts (`"2"` `courses, one path`) has no `[N]` bracket.
   - `src/components/sections/ApproachIntroLegacy.tsx` line 309: `{visibleFacts.length > 0 && (...)}` — would display the single `"2"` / `"courses, one path"` tile if `approachIntroStyle` were `"legacy"`.
10. **`[...]` placeholder hiding inconsistency when `IS_DRAFT_MODE === false`**:
    - `HeroSection.tsx`, `WhyYouVoSection.tsx`, `MethodSection.tsx`, `StickyCourseBar.tsx`, and `TrustStrip.tsx` suppress or fall back when `[...]` brackets exist.
    - `CoursesSection.tsx`, `InstructorSection.tsx`, `ShowcaseSection.tsx`, `FaqSection.tsx`, `FinalCtaSection.tsx`, `LegalPageShell.tsx`, `refund/page.tsx`, and `EnrollmentForm.tsx` render `[N]`, `[DD Mon]`, `[date]`, `[Your name]`, `[Paragraph ...]`, `[Credential ...]`, `₹[XX,XXX] / $[XXX]`, `$[5–15]`, `[Days & Time...]`, `[Add your exact instalment note...]`, `[DD Mon YYYY]` directly to visitors.
11. **`Enroll` target discrepancy (modal vs `/enroll` route)**:
    - `Navbar.tsx`, `StickyCourseBar.tsx`, `MobileEnrollBar.tsx`, `CoursesSection.tsx`, `CurriculumSection.tsx`, `FinalCtaSection.tsx` open `EnrollmentModal` in-page.
    - `Footer.tsx` `Enroll` link navigates to `/enroll`.

---

### F. EDIT MAP

1. **Essentials course card**:
   - `src/config/academy.ts`: `ACADEMY_CONFIG.courses.items[0]` (`id`, `number`, `badge`, `title`, `tagline`, `audience`, `notForYouNote`, `prerequisite`, `duration`, `format`, `nextStartDate`, `cohortStartIso`, `totalSeats`, `seatsLeft`, `inclusionsLine`, `refundLine`, `paymentOptionsLine`, `priceDisplay`, `priceInr`, `priceUsd`, `outcomes`, `ctaLabel`), `ACADEMY_CONFIG.cohort.isOpen`, `ACADEMY_CONFIG.nav.waitlistLabel`
   - `src/components/sections/CoursesSection.tsx`: `TiltCourseCard`, `CohortCountdown`, `SeatsLeftBar` (hard-coded `"Recommended"`, `"Prerequisite: "`, `" of "` / `" seats left"`, `"Cohort started"`, `"Join the waitlist"`, `"< 1m"`)
2. **Mastery course card**:
   - `src/config/academy.ts`: `ACADEMY_CONFIG.courses.items[1]` (same keys as above), `ACADEMY_CONFIG.cohort.isOpen`, `ACADEMY_CONFIG.nav.waitlistLabel`
   - `src/components/sections/CoursesSection.tsx`: `TiltCourseCard`, `CohortCountdown`, `SeatsLeftBar`
3. **Curriculum modules and tabs**:
   - `src/config/academy.ts`: `ACADEMY_CONFIG.curriculum` (`sectionLabel`, `heading`, `subheading`, `tracks.essentials[0..5]`, `tracks.mastery[0..6]`), `ACADEMY_CONFIG.cohort.isOpen`, `ACADEMY_CONFIG.nav.waitlistLabel`
   - `src/components/sections/CurriculumSection.tsx` (hard-coded `"MODULE"`, italic `"What you'll learn, "` / `"module by module."`, tab labels `"01 AI Essentials"` & `"02 AI Mastery"`, `aria-label="Course curriculum tracks"`, `"Enroll"`)
4. **Quiz questions and results**:
   - `src/config/academy.ts`: `ACADEMY_CONFIG.courses.selector` (`title`, `subtitle`), `ACADEMY_CONFIG.cohort.isOpen`, `ACADEMY_CONFIG.nav.waitlistLabel`, `ACADEMY_CONFIG.brand.whatsappUrl`
   - `src/components/sections/CoursesSection.tsx`: `CourseSelectorWidget` (hard-coded Q1–Q3 legends & options, decision rules, all 4 result card `title`/`reason` strings, `"Reset"`, `"Recommended track"`, `"Enroll"`, `"View highlighted card"`, `"Ask me directly"`, `"Pick all three options to see your recommended starting course."`, `"Ask me directly on WhatsApp"`)
5. **FAQ**:
   - `src/config/academy.ts`: `ACADEMY_CONFIG.faq` (`sectionLabel`, `heading`, `subheading`, `items[0..8]` with `id`, `question`, `answer`)
   - `src/components/sections/FaqSection.tsx` (hard-coded italic split `"Straight answers "` / `"before you join."`)
6. **"What you'll build" cards**:
   - `src/config/academy.ts`: `ACADEMY_CONFIG.showcase` (`sectionLabel`, `exampleHeading`, `exampleSubheading`, `exampleProjects[0..2]`, `studentHeading`, `studentSubheading`, `studentWork`)
   - `src/components/sections/ShowcaseSection.tsx` (hard-coded `"06 — Student work"`, italic splits `"What you'll "` / `"build."` & `"Student "` / `"work."`, `"The problem"`, `"The tools"`, `"What you learn"`, `"Built live in cohort"`, `aria-label="View ${item.title}"`)
7. **Hero cards**:
   - `src/config/academy.ts`: `ACADEMY_CONFIG.hero.floatingCards[0..5]`, `ACADEMY_CONFIG.connectorStyle`
   - `src/components/three/HeroCenterpiece.tsx` (hard-coded `aria-label="Topics you will learn"`)
8. **Marquee items**:
   - `src/config/academy.ts`: `ACADEMY_CONFIG.toolsMarquee` (`label`, `items[0..11]`), `ACADEMY_CONFIG.marqueeStyle`
   - `src/components/sections/ToolsMarquee.tsx` (hard-coded `aria-label="Tools and skills taught"`) and `src/components/icons/ToolLogos.tsx` (SVG icon paths & Lucide icon switch)
9. **Course prerequisite and "not for you if" lines**:
   - `src/config/academy.ts`: `ACADEMY_CONFIG.courses.items[0].notForYouNote`, `ACADEMY_CONFIG.courses.items[0].prerequisite`, `ACADEMY_CONFIG.courses.items[1].notForYouNote` (optional, currently unset), `ACADEMY_CONFIG.courses.items[1].prerequisite` (also related lines in `courses.subheading`, `faq.items[0].answer`)
   - `src/components/sections/CoursesSection.tsx` (hard-coded `"Prerequisite: "` prefix at line 556)
   - `src/components/sections/ApproachPersonas.tsx` (`APPROACH_PERSONAS_CONFIG.personas[2].subnote`)
   - `src/components/sections/ApproachPathRows.tsx` (`APPROACH_PATH_ROWS_CONFIG.rows[1].title`, `.note`, HIDDEN)
10. **Hours, weeks and price lines**:
    - `src/config/academy.ts`: `courses.items[0..1].duration` (`[N] weeks`), `courses.items[0..1].priceDisplay` / `priceInr` / `priceUsd` / `paymentOptionsLine` / `refundLine`, `method.steps[0].description` / `.descriptionFallback` / `.detail` / `.detailFallback`, `faq.items[2].answer`, `faq.items[3].answer`, `faq.items[4].answer`, `faq.items[6].answer`, `finalCta.reassurance`, `legal.refundWindowDays`, `hero.introModal.draftHint`
    - `src/components/sections/CoursesSection.tsx` (hard-coded `"3–4 hours / week"`, `"6+ hours / week"`, `"3–4 hours a week"`)
    - `src/components/sections/TrustStrip.tsx` (`TRUST_STRIP_CONFIG.items[1]`, `[2]`, HIDDEN)
    - `src/components/sections/InstructorSection.tsx` (`"Instructor 60-second intro"`, `"Optional 60–90s intro video slot..."`)
    - `src/app/refund/page.tsx` (`"within 5 to 7 business days"`, `"before week two"`)

---

Self-check: (a) 18 sections reported (items 1–18 plus Tables A–F); (b) 9 FAQ questions reported; (c) 6 curriculum modules for AI Essentials and 7 curriculum modules for AI Mastery reported; (d) no text was paraphrased or corrected; (e) no file in the project was changed except `SITE_CONTENT.md`.
