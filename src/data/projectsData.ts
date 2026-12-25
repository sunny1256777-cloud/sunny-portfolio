export interface Chapter {
  number: string;
  title: string;
  description: string;
  points?: { title: string; desc: string }[];
  highlight?: string;
}

export interface SubExtension {
  id: string;
  name: string;
  tagline: string;
  description: string;
  githubUrl: string;
  badge: string;
  features: string[];
  gradient?: string;
  stats: string;
  previewImage?: string;
  liveUrl?: string;
  liveLabel?: string;
  caseStudyId?: string;
}

export interface ProjectDetail {
  id: string;
  title: string;
  subtitle: string;
  client: string;
  year: string;
  discipline: string;
  tags: string;
  gradient: string;
  poster: string;
  metrics: { value: string; label: string }[];
  role: string;
  scope: string[];
  contributions: string[];
  chapters: Chapter[];
  nextProjectId: string;
  nextProjectTitle: string;
  externalLink?: string;
  externalLinkLabel?: string;
  githubUrl?: string;
  extensions?: SubExtension[];
  suiteSection?: {
    eyebrow: string;
    title: string;
    subtitle: string;
    columns?: number;
  };
}

export const projectsData: Record<string, ProjectDetail> = {
  'nightbite-hostel-store': {
    id: 'nightbite-hostel-store',
    title: 'NightBite — Hostel Late-Night Quick-Commerce Store',
    subtitle: 'A custom quick-commerce platform built exclusively for college hostel students — pre-stocked late-night essentials delivered to rooms in 8 minutes with real-time stock control, 4+1 loyalty stamp coupons, automated win-back retention, UPI QR checkout, and a secured owner admin dashboard.',
    client: 'Campus Hostel Dark-Store Initiative',
    year: '2026',
    discipline: 'Full-Stack · Quick-Commerce PWA',
    tags: 'Full-Stack · Quick Commerce PWA',
    gradient: 'bg-gradient-to-br from-[#0A3A3E] via-[#0F5257] to-[#1F1B18]',
    poster: '/nightbite-store.png',
    metrics: [
      { value: '8 Mins', label: 'Hostel Room Delivery & Free Pickup' },
      { value: '4+1 & 7d', label: 'Loyalty Stamps + Win-Back Coupons' },
      { value: 'Zero Oversell', label: 'Atomic Live Stock Locking' },
    ],
    role: 'Product Designer & Full-Stack Developer',
    scope: ['Quick-Commerce UX', 'Atomic Stock Engine', 'UPI QR Checkout', 'Loyalty & Win-Back Rules', 'Admin Console', 'PWA & Responsive UI'],
    contributions: [
      'Designed an original warm café-inspired design system (Velvet Teal, Spiced Terracotta, Warm Oat-Cream & Obsidian Espresso Midnight Mode) across Mobile, Tablet, and Desktop.',
      'Built real-time public stock count badges on every product card with strict server-side atomic locking so students can never over-order beyond available packets.',
      'Engineered a 4+1 Regular Customer Loyalty Stamp card awarding shareable certified coupons (20% OFF capped on ₹100–₹200) and an automated 7-day inactivity Win-Back engine (10% OFF capped at ₹20).',
      'Created a zero-redirect checkout with live scannable UPI QR generation, Cash on Delivery change selector, hostel block/room instructions, and silent backend order dispatch architecture.',
      'Shipped a PIN-protected Owner Admin dashboard for live store OPEN/CLOSED control, order progression, manual restocking, customer database tracking, and configurable pricing/delivery rules.',
    ],
    chapters: [
      {
        number: '01',
        title: 'Solving Late-Night Hostel Cravings',
        description: 'When college mess food falls short at night, students scramble borrowing Maggi, Lay’s, Kurkure, or cold coffee from friends. NightBite turns a pre-stocked hostel room into a reliable, campus-only mini dark-store with room delivery or 2-minute pickup.',
      },
      {
        number: '02',
        title: 'Zero-Oversell Inventory & Retention Engine',
        description: 'Every packet is counted accurately on the storefront and locked atomically during checkout, eliminating disappointment and manual bookkeeping.',
        points: [
          {
            title: 'Live Public Stock Badges',
            desc: 'Every card clearly displays remaining packets (e.g. Stock: 5 left!) and automatically flips to OUT OF STOCK / SOLD at zero.',
          },
          {
            title: '4+1 Loyalty Stamp Card',
            desc: 'Four ₹100+ orders unlock a certified single-use coupon (NB20-XXXX) that auto-applies on the owner’s phone or can be shared with a roommate.',
          },
          {
            title: 'Automated 7-Day Win-Back',
            desc: 'Stores customer order history and automatically issues a 10% return coupon (₹100–₹200 cap, max ₹20 off) when a student goes inactive for a week.',
          },
        ],
      },
      {
        number: '03',
        title: 'Secured Operations & Frictionless Checkout',
        description: 'Students simply pick snacks, pay via UPI QR or Cash on Delivery, and hit Submit Order with zero WhatsApp/Email redirection, while backend alerts and stock updates stay completely under admin control.',
      },
    ],
    nextProjectId: 'youtube-extensions',
    nextProjectTitle: 'YouTube Extensions — High-Performance Browser Tools',
    externalLink: 'https://nightbite-hostel-store.vercel.app',
    externalLinkLabel: 'Launch NightBite Live',
    githubUrl: 'https://github.com/sunny1256777-cloud/nightbite-hostel-store-showcase',
  },

  'namrata-textiles': {
    id: 'namrata-textiles',
    title: 'Namrata Textiles — Luxury 3D E-Commerce',
    subtitle: "Rethinking traditional textile shopping through an interactive 3D WebGL fabric inspector, real-time procedural silk shaders, and a digital luxury lookbook for Surat's premier textile market.",
    client: 'Namrata Textiles (Surat, Gujarat)',
    year: '2025',
    discipline: 'Client Project · WebGL & 3D Web',
    tags: 'Client Project · WebGL & 3D',
    gradient: 'bg-gradient-to-br from-[oklch(0.55_0.16_240)] via-[oklch(0.40_0.14_245)] to-[oklch(0.22_0.09_252)]',
    poster: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: '360°', label: 'Interactive Fabric Orbit Inspector' },
      { value: '100%', label: 'Procedural WebGL Silk Shaders' },
      { value: '3×', label: 'Customer Engagement vs Static Photos' },
    ],
    role: 'Lead Full-Stack & 3D Web Developer',
    scope: ['WebGL & Three.js', 'Procedural Shaders', 'E-Commerce UX', 'Performance Optimization'],
    contributions: [
      'Engineered procedural GLSL silk shaders to recreate real-world light anisotropic reflection on luxury fabrics.',
      'Built an orbit-controlled 360° fabric inspection tool allowing buyers to inspect weaving density, gloss, and drape.',
      'Designed a sleek editorial lookbook matching high-fashion luxury standards for domestic and export clients.',
      'Optimized 3D render pipelines for mobile devices, maintaining consistent 60 FPS on standard smartphones.',
    ],
    chapters: [
      {
        number: '01',
        title: "The Vision: Beyond Flat Product Photos",
        description: "Surat's textile market produces some of the finest silk and designer fabrics in the world, yet online presentation was trapped in flat, static photos that failed to convey texture, sheen, or drape. Namrata Textiles wanted a digital flagship that gave remote wholesale and retail buyers the tactile sensation of holding silk under natural showroom lights.",
      },
      {
        number: '02',
        title: 'Procedural Silk Shaders & 3D Orbit Pipeline',
        description: 'Rather than using heavy, pre-baked 3D video loops, we implemented real-time procedural WebGL shaders that react dynamically to cursor movement and ambient virtual lighting.',
        points: [
          {
            title: 'Anisotropic Specular Highlights',
            desc: 'Simulates the micro-threads of raw silk where light refracts in continuous streaks along the weave direction.',
          },
          {
            title: 'Interactive 360° Orbit',
            desc: 'Buyers can zoom, pan, and tilt the fabric swatch to inspect edge stitching, weave density, and light falloff in real time.',
          },
          {
            title: 'Instant Palette Swapping',
            desc: 'Allowed buyers to switch yarn colorways without downloading separate 3D assets, reducing bundle sizes by 70%.',
          },
        ],
      },
      {
        number: '03',
        title: 'Business Impact & Wholesale Velocity',
        description: 'The platform transformed client conversations from days of courier fabric swatch samples to immediate digital approvals, expanding the brand reach across India and foreign export inquiries.',
      },
    ],
    nextProjectId: 'consultancy-crm',
    nextProjectTitle: 'AI-Powered Offline Consultancy CRM',
    externalLink: 'https://namrata-textiles.vercel.app',
    externalLinkLabel: 'Launch Live 3D Store',
  },

  'consultancy-crm': {
    id: 'consultancy-crm',
    title: 'AI-Powered Offline Consultancy CRM',
    subtitle: 'An offline-first operational operating system for business consultants and agency teams, engineered using Claude Code AI-assisted development workflows.',
    client: 'Consultancy & Agency Infrastructure',
    year: '2025',
    discipline: 'Business Systems · AI-Assisted Dev',
    tags: 'Business Systems · AI Assisted',
    gradient: 'bg-gradient-to-br from-[oklch(0.58_0.15_160)] via-[oklch(0.42_0.13_170)] to-[oklch(0.20_0.08_250)]',
    poster: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: '100% Offline', label: 'Local-First Data Architecture' },
      { value: '4 Modules', label: 'Pipeline, Leads, Docs, Automated Tracking' },
      { value: 'Zero Latency', label: 'Instant Client File Retrieval' },
    ],
    role: 'Systems Architect & Lead Developer',
    scope: ['Offline-First DB', 'Claude Code Workflows', 'Client Management UX', 'Export & Reporting Engine'],
    contributions: [
      'Architected local SQLite and IndexedDB persistent storage ensuring zero data loss during unstable connectivity.',
      'Constructed pipeline visualizers with kanban drag-and-drop states tailored specifically to high-ticket consultancy engagements.',
      'Leveraged Claude Code CLI workflows to rapidly scaffold, test, and iterate complex data schema migrations.',
      'Integrated auto-generating proposal documents and invoice previews with one-click export capabilities.',
    ],
    chapters: [
      {
        number: '01',
        title: 'The Challenge: Fragile SaaS in Mobile Environments',
        description: 'Consultants travel frequently between client factories, workshops, and transit hubs where cellular signals drop. Typical web-based CRMs choke on slow connections, losing unsaved notes and stalling critical calls. We engineered an offline-first desktop/web architecture where all operations happen locally first and synchronize invisibly when connectivity returns.',
      },
      {
        number: '02',
        title: 'Engineering With Claude Code',
        description: 'Leveraging AI-native development practices, we accelerated the design and implementation of nested relational data models and complex query optimizers.',
        points: [
          {
            title: 'Conflict-Free Synchronization',
            desc: 'Ensures changes made offline never overwrite collaborative updates from other agency members.',
          },
          {
            title: 'Granular Client Dossiers',
            desc: 'Every client interaction, call recording summary, and deliverable timeline is unified in a single, high-density dashboard.',
          },
          {
            title: 'Financial & Invoice Automation',
            desc: 'Generates GST-compliant PDF billing records directly in the browser with zero external API dependencies.',
          },
        ],
      },
      {
        number: '03',
        title: 'Operational Independence',
        description: 'Agency teams gained complete data privacy, lightning-fast search across thousands of records, and total freedom from recurring SaaS subscription costs.',
      },
    ],
    nextProjectId: 'govconnect',
    nextProjectTitle: 'GovConnect — Public Transparency Portal',
    externalLink: 'https://github.com/sunny1256777-cloud/SIYA-CONSULTANCY-CRM',
    externalLinkLabel: 'Explore on GitHub',
  },

  'govconnect': {
    id: 'govconnect',
    title: 'GovConnect — Public Transparency Portal',
    subtitle: 'A modern digital governance portal tracking public municipal projects, RTI applications, and infrastructure expenditures with radical clarity and citizen-friendly interfaces.',
    client: 'Civic Technology & Open Governance',
    year: '2025',
    discipline: 'Civic Tech · Full-Stack Development',
    tags: 'Civic Tech · Full Stack',
    gradient: 'bg-gradient-to-br from-[oklch(0.60_0.16_236)] via-[oklch(0.40_0.15_244)] to-[oklch(0.20_0.08_252)]',
    poster: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: 'Real-Time', label: 'Ward & Municipal Project Statuses' },
      { value: 'Open Data', label: 'Transparent Budget Allocation Charts' },
      { value: '100%', label: 'Mobile Responsive Citizen Portal' },
    ],
    role: 'Full-Stack Developer & UI Architect',
    scope: ['Public Data Aggregation', 'Interactive Charts', 'Citizen Feedback Pipeline', 'Accessibility (a11y)'],
    contributions: [
      'Designed a clean, high-contrast user interface prioritizing readability for citizens across diverse age groups and devices.',
      'Developed interactive budgetary breakdown charts illustrating fund utilization across roads, sanitation, and parks.',
      'Created a streamlined grievance submission flow with automatic reference ticket generation.',
      'Engineered localized multi-language toggle components allowing seamless transition between regional dialects.',
    ],
    chapters: [
      {
        number: '01',
        title: 'Democratizing Public Accountability',
        description: 'Municipal governance information is often buried inside complex departmental PDFs and fragmented government portals. Citizens struggle to verify whether road tenders, park renovations, or street lighting projects in their ward are on schedule or where funds were allocated. GovConnect synthesizes this information into an intuitive dashboard.',
      },
      {
        number: '02',
        title: 'Designing for Radical Clarity',
        description: 'Every interface element was measured against strict usability and accessibility heuristics.',
        points: [
          {
            title: 'Ward-Level Drilldown',
            desc: 'Citizens can select their locality and instantly view all active municipal tenders with budget vs spent figures.',
          },
          {
            title: 'Timeline Tracker',
            desc: 'Visual milestone stepper showing tender issue date, contractor assignment, progress percentage, and targeted completion.',
          },
          {
            title: 'Citizen Audit Photos',
            desc: 'Allows verified local residents to upload on-site photographic proof of project progress.',
          },
        ],
      },
      {
        number: '03',
        title: 'Civic Impact',
        description: 'Demonstrated how clean design, transparent open data, and modern web frameworks can make government accountability as effortless as checking a social feed.',
      },
    ],
    nextProjectId: 'prd-generator',
    nextProjectTitle: 'Autonomous PRD Generator & Requirement Collector',
    externalLink: 'https://gov-connect-fc9d2537.base44.app',
    externalLinkLabel: 'Launch GovConnect Portal',
  },

  'prd-generator': {
    id: 'prd-generator',
    title: 'Autonomous PRD Generator & Requirement Collector',
    subtitle: 'An intelligent AI product discovery agent that dynamically interviews non-technical founders and clients to automatically engineer complete, production-ready Product Requirements Documents.',
    client: 'Generative AI & Software Discovery',
    year: '2025',
    discipline: 'Generative AI · Autonomous Tools',
    tags: 'Generative AI · Automation',
    gradient: 'bg-gradient-to-br from-[oklch(0.55_0.18_300)] via-[oklch(0.38_0.14_290)] to-[oklch(0.18_0.08_270)]',
    poster: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: 'Dynamic AI', label: 'Contextual Follow-Up Questioning' },
      { value: '90% Faster', label: 'Requirement Scoping to PRD Delivery' },
      { value: 'Production Ready', label: 'Structured Tech Specs & User Stories' },
    ],
    role: 'AI System Designer & Engineer',
    scope: ['Prompt Engineering', 'Multi-turn LLM Context', 'Structured JSON Output', 'Export Engine'],
    contributions: [
      'Designed dynamic question chaining: the AI analyzes each answer and detects edge-cases or missing specifications before proceeding.',
      'Constructed prompt schemas enforcing strict software engineering standards (User Personas, Acceptance Criteria, API Models).',
      'Implemented automated Markdown and PDF exports with formatted tables, tech stack recommendations, and database schemas.',
      'Reduced software scoping turnaround time from multiple client consultation calls down to a single 15-minute interactive session.',
    ],
    chapters: [
      {
        number: '01',
        title: 'The Problem: Lost in Translation',
        description: 'When clients hire developers or agencies, requirements are almost always vague: "I want an app like Airbnb but for fitness". Developers spend weeks asking back-and-forth questions, or start coding based on assumptions that inevitably lead to expensive scope creep. What was needed was an intelligent agent that could interrogate the idea thoroughly before a single line of code is written.',
      },
      {
        number: '02',
        title: 'The Interactive Discovery Engine',
        description: 'Rather than presenting a static form, the application acts as an experienced Technical Product Manager.',
        points: [
          {
            title: 'Adaptive Socratic Questioning',
            desc: 'If a user mentions "user payments", the agent immediately branches to ask about gateway preferences, recurring billing, and refund policies.',
          },
          {
            title: 'Edge-Case Identification',
            desc: 'Actively flags missing details such as offline behavior, role-based access control, and GDPR/privacy compliance.',
          },
          {
            title: 'Structured Output Synthesis',
            desc: 'Transforms conversational transcripts into rigorous engineering documents with Epics, User Stories, and Data Models.',
          },
        ],
      },
      {
        number: '03',
        title: 'Empowering Builders Everywhere',
        description: 'Bridged the gap between non-technical dreamers and technical executors, proving how generative AI can transform chaotic brainstorming into bulletproof engineering roadmaps.',
      },
    ],
    nextProjectId: 'river-foundation',
    nextProjectTitle: 'River Charitable Foundation',
    externalLink: 'https://ai.studio/apps/b429f882-d743-4311-8e4e-0c9f844c17ec',
    externalLinkLabel: 'Launch ScopeForge AI',
  },

  'river-foundation': {
    id: 'river-foundation',
    title: 'River Charitable Foundation — NGO Web Portal',
    subtitle: 'An emotionally resonant, high-performance web platform built for an NGO dedicated to child rights, primary education, nutrition, and urgent grassroots community aid.',
    client: 'River Charitable Foundation (NGO)',
    year: '2025',
    discipline: 'Client Project · Non-Profit & Web',
    tags: 'Client Project · NGO Web',
    gradient: 'bg-gradient-to-br from-rose-600 via-pink-700 to-purple-900',
    poster: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: '100%', label: 'Mobile Optimized & Accessible' },
      { value: 'Instant', label: 'Transparent Donor Impact Breakdown' },
      { value: '4 Pillars', label: 'Education, Nutrition, Health & Shelter' },
    ],
    role: 'Lead Designer & Frontend Architect',
    scope: ['UI/UX Design', 'Donation Flows', 'Impact Storytelling', 'High Accessibility'],
    contributions: [
      'Created an immersive storytelling layout showcasing real field missions, volunteer narratives, and verified beneficiary impact.',
      'Engineered transparent fund tracking so donors can see exactly how each contribution converts to meals, books, or medical aid.',
      'Designed responsive donor onboarding with automated tax receipt generation and recurring pledge options.',
      'Engineered ultra-lightweight page payloads for instant loading even on 2G/3G mobile devices in rural areas.',
    ],
    chapters: [
      {
        number: '01',
        title: 'The Mission: Human Connection at Scale',
        description: 'Non-governmental organizations thrive on trust and transparency. River Charitable Foundation needed a digital portal that moved beyond standard charitable appeals, giving visitors a palpable, tangible view into field operations, children supported, and schools rehabilitated.',
      },
      {
        number: '02',
        title: 'Storytelling Meets Transparent Ledger',
        description: 'We built a digital experience that bridges the gap between urban donors and grassroots rural operations.',
        points: [
          {
            title: 'Impact Calculator',
            desc: 'Allows contributors to visualize exactly what their contribution delivers—from 30 days of mid-day nutrition to a semester of STEM kits.',
          },
          {
            title: 'Volunteer Dispatch Portal',
            desc: 'Coordinates local on-ground volunteers with automated schedule notifications and campaign supplies.',
          },
          {
            title: 'Radical Financial Transparency',
            desc: 'Integrates public annual financial audit summaries and project-wise expenditure pie charts.',
          },
        ],
      },
      {
        number: '03',
        title: 'Amplifying Real Grassroots Change',
        description: 'The foundation reported record online volunteer signups and sustained corporate sponsorship inquiries within weeks of the digital launch.',
      },
    ],
    nextProjectId: 'sparclo-agents',
    nextProjectTitle: 'Sparclo Multi-Agent Pipeline',
    externalLink: 'https://ai.studio/apps/0d1ef5cf-7b8f-481e-b2e9-2563b554b843?fullscreenApplet=true',
    externalLinkLabel: 'Visit River Foundation Live',
  },

  'sparclo-agents': {
    id: 'sparclo-agents',
    title: 'Sparclo Multi-Agent Pipeline — Autonomous Agency Ops',
    subtitle: 'A 4-agent autonomous AI workflow engine orchestrating influencer discovery, brand deal qualification, customized outreach, and daily pipeline intelligence for Sparclo Media.',
    client: 'Sparclo Media (Internal Infrastructure)',
    year: '2025',
    discipline: 'AI Agent Architectures · Automation',
    tags: '4 Autonomous Agents · AI Ops',
    gradient: 'bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-900',
    poster: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: '4 Agents', label: 'Discovery, Qualify, Outreach & Intelligence' },
      { value: '10×', label: 'Agency Deal Pipeline Throughput' },
      { value: '24/7', label: 'Autonomous Lead Ingestion & Scoring' },
    ],
    role: 'Founder & AI Systems Architect',
    scope: ['Multi-Agent Orchestration', 'LLM Context Engineering', 'CRM Sync', 'Automated Scoring'],
    contributions: [
      'Architected 4 specialized AI agents that pass structured JSON payloads asynchronously to qualify creators and brands.',
      'Engineered an influencer vetting algorithm analyzing engagement genuineness, follower demographics, and niche affinity.',
      'Implemented automated personalized cold-outreach templates based on recent brand releases and creator aesthetic.',
      'Integrated daily executive Telegram/WhatsApp brief summarizing new warm replies and scheduling calls.',
    ],
    chapters: [
      {
        number: '01',
        title: 'The Bottleneck of Modern Media Agencies',
        description: 'Traditional talent and marketing agencies spend 70% of human hours manually scrolling social media feeds, copying profile metrics into spreadsheets, and drafting repetitive outreach emails. At Sparclo Media, we wanted to replace manual drudgery with an autonomous pipeline of coordinated AI agents.',
      },
      {
        number: '02',
        title: 'The 4-Agent Autonomous System',
        description: 'Each agent is specialized with a distinct role, prompt guidelines, and strict validation guardrails.',
        points: [
          {
            title: 'Lead Finder Agent',
            desc: 'Monitors brand campaigns, sponsored posts, and creator growth metrics to spot emerging match opportunities.',
          },
          {
            title: 'Qualification Agent',
            desc: 'Audits engagement velocity, audience quality, and brand safety parameters before adding prospects to pipeline.',
          },
          {
            title: 'Outreach & Follow-Up Agent',
            desc: 'Drafts bespoke multi-stage communication tailored specifically to each brand manager and creator voice.',
          },
          {
            title: 'Executive Summary Agent',
            desc: 'Compiles overnight pipeline health, conversion ratios, and critical action items every morning at 8 AM.',
          },
        ],
      },
      {
        number: '03',
        title: 'Superhuman Agency Scalability',
        description: 'Allowed Sparclo Media to operate with the capacity of a 15-person agency team while maintaining boutique personalization and high-touch relationship management.',
      },
    ],
    nextProjectId: 'erm-system',
    nextProjectTitle: 'Employee Relationship Management (ERM)',
    externalLink: 'https://instagram.com/sparclo.media',
    externalLinkLabel: 'Explore Sparclo Media',
  },

  'erm-system': {
    id: 'erm-system',
    title: 'Kuldeep ERM — Employee Relationship Management',
    subtitle: 'A full-spectrum enterprise operations platform built for factory supervisors and department leads to oversee workforce attendance, daily shift tasks, and operational efficiency.',
    client: 'Enterprise Industrial Operations',
    year: '2025',
    discipline: 'Enterprise Software · Operations',
    tags: 'Enterprise Systems · Workforce Ops',
    gradient: 'bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900',
    poster: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: 'Shift-Ready', label: 'Instant Daily Task Allocation' },
      { value: 'Zero Latency', label: 'Optimized Real-Time Rostering' },
      { value: '100%', label: 'Audit-Proof Attendance Logs' },
    ],
    role: 'Full-Stack Developer & Product Lead',
    scope: ['Role-Based Access Control', 'Shift Scheduling', 'Performance Metrics', 'Supervisor UX'],
    contributions: [
      'Developed a clean, high-efficiency dashboard tailored for busy supervisors operating in factory floor environments.',
      'Implemented robust role-based permissions separating workers, department heads, and executive management.',
      'Designed automated attendance anomaly detection flagging late logins, unscheduled overtime, and unassigned shifts.',
      'Engineered CSV/Excel batch imports and automated end-of-month payroll reconciliation exports.',
    ],
    chapters: [
      {
        number: '01',
        title: 'Tackling Industrial Workforce Friction',
        description: 'In fast-paced manufacturing and enterprise operations, supervisor hours are drained by paper attendance registers, verbal shift handovers, and disorganized task dispatching. Mistakes in logs cause payroll disputes and delayed production quotas. Kuldeep ERM was engineered to digitize the entire daily floor lifecycle.',
      },
      {
        number: '02',
        title: 'Floor-First Architecture',
        description: 'Built with rugged usability principles so supervisors can execute core tasks in 3 clicks or less on tablet devices.',
        points: [
          {
            title: 'Rapid Shift Roster Grid',
            desc: 'Drag-and-drop workforce assignment across assembly lines, maintenance bays, and packaging stations.',
          },
          {
            title: 'Task Completion Verification',
            desc: 'Real-time checklists with photo verification requirements for critical machinery safety inspections.',
          },
          {
            title: 'Incident & Grievance Reporting',
            desc: 'Confidential digital logging for floor accidents, equipment breakdowns, and worker requests.',
          },
        ],
      },
      {
        number: '03',
        title: 'Measurable Floor Productivity',
        description: 'Cut morning shift transition delays from 35 minutes down to 8 minutes, boosting plant floor utilization and worker satisfaction.',
      },
    ],
    nextProjectId: 'consultancy-web',
    nextProjectTitle: 'Consultancy Web Portal',
    externalLink: 'https://github.com/sunny1256777-cloud/kuldeep-erm-',
    externalLinkLabel: 'View ERM on GitHub',
  },

  'consultancy-web': {
    id: 'consultancy-web',
    title: 'Siya Consultancy — High-Converting Web Platform',
    subtitle: 'A high-impact digital presence and interactive client intake pipeline engineered for business consultants to convert cold traffic into qualified retainer proposals.',
    client: 'Siya Consultancy & Advisory',
    year: '2025',
    discipline: 'Web Architecture · Conversion UX',
    tags: 'Client Web · Conversion Systems',
    gradient: 'bg-gradient-to-br from-amber-600 via-orange-700 to-stone-900',
    poster: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: '4.2×', label: 'Consultation Inquiry Rate' },
      { value: '<1s', label: 'Ultra-Fast Page Load Time' },
      { value: 'Dynamic', label: 'Interactive Project Estimator' },
    ],
    role: 'Full-Stack Developer & Growth Engineer',
    scope: ['Interactive Forms', 'Brand Strategy', 'SEO & Performance', 'CRM Webhook Pipeline'],
    contributions: [
      'Designed an authoritative, corporate-grade visual aesthetic tailored to high-net-worth commercial clients.',
      'Created a multi-step dynamic inquiry calculator that pre-qualifies client budget and timeline expectations.',
      'Built automated webhooks routing qualified leads directly into CRM pipelines with instantaneous email acknowledgments.',
      'Achieved a 99+ Google Lighthouse performance score through optimized asset delivery and semantic markup.',
    ],
    chapters: [
      {
        number: '01',
        title: 'The Challenge: Establishing Unmistakable Authority',
        description: 'High-ticket advisory firms compete in crowded markets where clients demand proof of competence before scheduling a call. Static brochure sites fail because they do not engage visitors or collect actionable scoping requirements. Siya Consultancy required an interactive digital flagship.',
      },
      {
        number: '02',
        title: 'Interactive Scope Qualification',
        description: 'Engineered an intuitive consultation builder that turns prospective clients into active participants.',
        points: [
          {
            title: 'Dynamic Scope Calculator',
            desc: 'Guides prospective clients through service selection, company size, and deliverable targets to generate custom advisory bundles.',
          },
          {
            title: 'Interactive Case Study Sliders',
            desc: 'Presents before/after client transformation metrics with verified financial and operational impact graphs.',
          },
          {
            title: 'Instant Calendar Integration',
            desc: 'Allows pre-qualified enterprise leads to book confidential advisory sessions directly on partner calendars.',
          },
        ],
      },
      {
        number: '03',
        title: 'Transforming Inbound Pipeline',
        description: 'Replaced endless back-and-forth introductory calls with pre-qualified discovery meetings, dramatically accelerating deal closure cycles.',
      },
    ],
    nextProjectId: 'outreach-engine',
    nextProjectTitle: 'D2C Outreach Automation Engine',
    externalLink: 'https://github.com/sunny1256777-cloud/SIYA-CONSULTANCY-CRM',
    externalLinkLabel: 'View Consultancy Repository',
  },

  'outreach-engine': {
    id: 'outreach-engine',
    title: 'D2C Outreach Automation — Brand Pipeline Engine',
    subtitle: 'An automated outbound prospecting and deal pipeline tracker built for Sparclo Media to match high-growth D2C consumer brands with target creators at scale.',
    client: 'Sparclo Media Agency Suite',
    year: '2025',
    discipline: 'Automation & Data Pipelines',
    tags: 'Agency Tooling · Growth Engineering',
    gradient: 'bg-gradient-to-br from-purple-700 via-violet-800 to-slate-900',
    poster: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: '500+', label: 'Personalized D2C Brand Contacts / Week' },
      { value: '38%', label: 'Open & Engagement Response Rate' },
      { value: 'Custom', label: 'Real-Time Excel/Sheets Sync' },
    ],
    role: 'Growth Automation Architect',
    scope: ['Outreach Orchestration', 'Domain Health Management', 'Data Scraping', 'Dynamic Templates'],
    contributions: [
      'Engineered automated cold outreach sequences with randomized delays and inbox rotation to protect sender reputation.',
      'Developed real-time bidirectional synchronization between outreach engines and internal master agency tracking sheets.',
      'Built custom enrichment scripts extracting brand CMO/Marketing Director verified contact coordinates.',
      'Configured automated reminder triggers when high-intent prospects view proposals or open deck attachments.',
    ],
    chapters: [
      {
        number: '01',
        title: 'Scaling Personalization Without Spam',
        description: 'Brand decision makers receive dozens of bland, AI-generated pitches daily. Standard mass mailers end up straight in spam folders and damage agency credibility. Sparclo Media required a system that could generate deep, genuinely personalized campaign ideas for each individual consumer brand at scale.',
      },
      {
        number: '02',
        title: 'The Precision Outbound Architecture',
        description: 'Combines dynamic brand data enrichment with intelligent follow-up mechanics.',
        points: [
          {
            title: 'Dynamic Angle Synthesis',
            desc: 'Scrapes brand product launches and pairs them with specific creators whose audience demographics align with the brand’s target customer.',
          },
          {
            title: 'Multi-Channel Touchpoints',
            desc: 'Coordinates email outreach with professional LinkedIn connection sequences and Instagram brand partnership inquiries.',
          },
          {
            title: 'Sentiment Detection',
            desc: 'Parses incoming replies to detect buying signals vs "not interested", immediately escalating warm opportunities to the agency founders.',
          },
        ],
      },
      {
        number: '03',
        title: 'Sustained Commercial Growth',
        description: 'Established consistent monthly sponsor retainers for Sparclo creators across apparel, wellness, and tech verticals.',
      },
    ],
    nextProjectId: 'webgl-shaders',
    nextProjectTitle: 'Procedural WebGL Fabric Shaders',
    externalLink: 'https://instagram.com/sparclo.media',
    externalLinkLabel: 'Discover Sparclo Media',
  },

  'webgl-shaders': {
    id: 'webgl-shaders',
    title: 'Procedural WebGL Shaders & 3D Fabric Sim',
    subtitle: 'An experimental 3D laboratory rendering real-time procedural silk, velvet, and metallic jacquard textiles in the browser with physically-accurate light scattering.',
    client: 'Graphics Research & 3D Web',
    year: '2025',
    discipline: 'WebGL · GLSL Shaders · Three.js',
    tags: 'WebGL · 3D Shaders · Interactive',
    gradient: 'bg-gradient-to-br from-cyan-600 via-blue-700 to-indigo-950',
    poster: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: '60 FPS', label: 'Smooth Render On Mobile Hardware' },
      { value: '<300KB', label: 'Asset Payload Without Heavy Textures' },
      { value: 'Real-Time', label: 'Procedural Anisotropic Reflections' },
    ],
    role: 'Creative Technologist & Shader Engineer',
    scope: ['GLSL Programming', 'Three.js Pipeline', 'Mathematical Lighting Models', 'Mobile Shader Optimization'],
    contributions: [
      'Wrote custom GLSL vertex and fragment shaders calculating micro-facet normal perturbations procedurally on the GPU.',
      'Implemented real-time mouse/touch light tracking allowing users to see anisotropic streaks shift across virtual silk folds.',
      'Eliminated megabytes of heavy 4K texture downloads by synthesizing weave patterns purely via mathematical noise algorithms.',
      'Developed responsive viewport resizing and dynamic DPI scaling for crisp rendering on high-density Retina and OLED screens.',
    ],
    chapters: [
      {
        number: '01',
        title: 'The Art of Simulating Sheen on the GPU',
        description: 'Standard phong and PBR lighting models treat surfaces as uniformly rough or smooth. Natural fabrics—especially Indian silks, brocades, and velvets—possess directional weave microstructures that bend specular highlights into elliptical ribbons of light. Simulating this in real time on mobile browsers without lagging required bespoke GLSL shader development.',
      },
      {
        number: '02',
        title: 'Algorithmic Textile Synthesis',
        description: 'Pushing the boundaries of what is possible in contemporary browser-based 3D graphics.',
        points: [
          {
            title: 'Ward Anisotropic Reflection',
            desc: 'Calculates custom tangent and binormal vector reflections to generate the signature streak of luxury silk.',
          },
          {
            title: 'Procedural Normal Map Generation',
            desc: 'Synthesizes thread weave density and cross-stitch relief using sine wave interference and simplex noise.',
          },
          {
            title: 'Subsurface Scattering Approximation',
            desc: 'Simulates the warm light transmission through thin fabric edges, giving materials an authentic organic softness.',
          },
        ],
      },
      {
        number: '03',
        title: 'Next-Generation E-Commerce Standard',
        description: 'Demonstrated how high-performance creative coding can elevate standard product catalogs into unforgettable sensory interactions.',
      },
    ],
    nextProjectId: 'youtube-extensions',
    nextProjectTitle: 'YouTube Extensions — High-Performance Browser Tools',
    externalLink: 'https://namrata-textiles.vercel.app',
    externalLinkLabel: 'Launch Interactive 3D Demo',
  },

  'yt-frame-extractor': {
    id: 'yt-frame-extractor',
    title: 'YouTube Frame Extractor — Chrome Extension',
    subtitle: 'High-performance browser extension extracting 1 FPS video frames to downloadable ZIP bundles at 30× real-time speed using HTML5 Canvas & MSE seek synchronization.',
    client: 'Open Source Tooling · Browser Extension',
    year: '2026',
    discipline: 'Chrome Extension · Video Engineering',
    tags: 'Browser Extension · Media API',
    gradient: 'bg-gradient-to-br from-[oklch(0.55_0.22_25)] via-[oklch(0.38_0.18_20)] to-[oklch(0.18_0.08_250)]',
    poster: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: '30×', label: 'Real-Time Capture Acceleration' },
      { value: '1 FPS', label: 'Frame-Accurate Synchronization' },
      { value: '100% Offline', label: 'Local-Only Processing & ZIP Bundling' },
    ],
    role: 'Extension Architect & Core Developer',
    scope: ['Manifest V3 Extension', 'HTML5 Media Source Scrubbing', 'Canvas GPU Acceleration', 'JSZip Client Bundling'],
    contributions: [
      'Engineered a deterministic seek synchronization pipeline that eliminates video frame callback stalls on paused videos.',
      'Constructed an in-page floating glassmorphic overlay for instant single-click execution directly within YouTube.',
      'Implemented zero-recompression ZIP packaging with STORE mode, accelerating 60-frame archive generation to under 150ms.',
      'Designed an intuitive Manifest V3 popup interface featuring dynamic frame-count estimation and custom range slicing.',
    ],
    chapters: [
      {
        number: '01',
        title: 'The Challenge: Frame-Accurate Web Video Scrubbing',
        description: 'Computer vision researchers, video editors, and AI creators frequently need clean image sequences from YouTube videos. Traditional approaches required screen recording, python scripts with yt-dlp/ffmpeg, or slow online downloaders plagued by rate limits and ads. We set out to engineer a zero-friction, client-side Chrome extension that extracts exact 1 FPS frames directly from the active YouTube HTML5 player tab.',
      },
      {
        number: '02',
        title: 'Overcoming Chrome Compositor Bottlenecks on Paused Video',
        description: 'Standard requestVideoFrameCallback implementations hang when media is paused because Chrome halts compositor presentation ticks. We replaced this with a custom HTML5 seeked event listener paired with a 12ms micro-delay for GPU texture commit.',
        points: [
          {
            title: 'Deterministic Seek Synchronization',
            desc: 'Guarantees reliable, uncorrupted frame captures whether the video is actively playing or paused.',
          },
          {
            title: 'Blazing Fast 20ms Frame Cycles',
            desc: 'Achieves capture throughput of up to 40 frames per second on buffered media, processing a 1-minute video in just 2.5 seconds.',
          },
          {
            title: 'Memory-Safe Direct Ingestion',
            desc: 'Streams canvas image blobs directly into JSZip folders, preventing memory leaks and browser tab crashes on long videos.',
          },
        ],
      },
      {
        number: '03',
        title: 'Single-Click User Experience',
        description: 'The extension introduces an unobtrusive in-page floating pill with a live progress bar, temporary auto-muting to silence rapid scrub audio, and instant ZIP download upon completion.',
      },
    ],
    nextProjectId: 'noslop-ai-blocker',
    nextProjectTitle: 'NoSlop — YouTube AI Content & Slop Blocker',
    externalLink: 'https://github.com/sunny1256777-cloud/yt-frame-extractor',
    externalLinkLabel: 'Explore on GitHub',
  },

  'noslop-ai-blocker': {
    id: 'noslop-ai-blocker',
    title: 'NoSlop — YouTube AI Content & Slop Blocker',
    subtitle: 'High-performance Manifest V3 browser extension actively eliminating synthetic AI slop, deepfakes, AI voiceovers, and auto-generated spam from YouTube feeds and search with zero frame drops.',
    client: 'Open Source Tooling · Browser Extension',
    year: '2026',
    discipline: 'Chrome Extension · Real-Time DOM',
    tags: 'Browser Extension · AI & Content Filter',
    gradient: 'bg-gradient-to-br from-red-600 via-rose-700 to-slate-900',
    poster: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: '60 FPS', label: 'Zero-Lag MutationObserver Engine' },
      { value: '100%', label: 'Client-Side Real-Time DOM Filtering' },
      { value: 'Official', label: 'YouTube Synthetic Disclosure Integration' },
    ],
    role: 'Extension Architect & Core Developer',
    scope: ['Manifest V3 Architecture', 'DOM MutationObserver Engine', 'Regex Boundary Parser', 'Chrome Storage Sync'],
    contributions: [
      'Engineered a throttled MutationObserver with requestAnimationFrame debouncing, ensuring YouTube home feed scrolls at fluid 60 FPS.',
      'Implemented smart word-boundary regex matching to block AI buzzwords (#ai, #sora, ElevenLabs, deepfakes) without false positives on normal words.',
      'Built an automated detector for YouTube’s official Altered and Synthetic content disclosure metadata badges.',
      'Crafted a modern dark-mode popup interface with dynamic keyword chips, custom channel blocklists, and live counter analytics.',
    ],
    chapters: [
      {
        number: '01',
        title: 'The AI Slop Epidemic on Video Feeds',
        description: 'With the explosion of generative video tools (Sora, Kling, Midjourney, ElevenLabs), video platforms are flooded with low-effort faceless AI shorts, synthetic voiceover documentaries, and fake AI music covers. Audiences find their feeds overwhelmed by robotic content. We engineered NoSlop to restore human-curated authenticity to YouTube.',
      },
      {
        number: '02',
        title: 'Zero-Lag DOM Filtering at Scale',
        description: 'YouTube is a complex Single Page Application (SPA) loading dozens of dynamic custom web components simultaneously. Naive DOM listeners trigger massive reflow loops and stuttering. We designed a non-blocking observation pipeline.',
        points: [
          {
            title: 'RAF Throttling & WeakSet Tracking',
            desc: 'Debounces inspection cycles with window.requestAnimationFrame and tags processed containers to prevent redundant CPU cycles.',
          },
          {
            title: 'Boundary-Safe Regex Engine',
            desc: 'Guarantees that words like container, captain, and trailer never trigger false positive blocks while catching all AI hashtags and phrases.',
          },
          {
            title: 'YouTube Disclosure Badge Parsing',
            desc: 'Directly reads YouTube internal aria-labels and metadata tags indicating altered and synthetic media.',
          },
        ],
      },
      {
        number: '03',
        title: 'Complete User Agency',
        description: 'Users maintain 100% control through custom keywords, channel blocklists, live blocked counters, and instant toggle between Complete Hide and Blur modes.',
      },
    ],
    nextProjectId: 'yt-live-simulator',
    nextProjectTitle: 'YouTube Live Simulator — Anti-Procrastination Engine',
    externalLink: 'https://github.com/sunny1256777-cloud/youtube-ai-slop-blocker',
    externalLinkLabel: 'Explore on GitHub',
  },

  'yt-live-simulator': {
    id: 'yt-live-simulator',
    title: 'YouTube Live Simulator — Anti-Procrastination Lecture Engine',
    subtitle: 'Behavioral commitment browser extension transforming long recorded YouTube lectures into authentic real-time live broadcasts with wall-clock DVR lock & live latency tracking.',
    client: 'Open Source Tooling · Browser Extension',
    year: '2026',
    discipline: 'Chrome Extension · Behavioral UX',
    tags: 'Browser Extension · Focus & Productivity',
    gradient: 'bg-gradient-to-br from-red-700 via-rose-800 to-zinc-950',
    poster: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: '100% Real-Time', label: 'Wall-Clock Broadcast Synchronization' },
      { value: 'Zero Skip', label: 'Future Seek Anti-Cheat Locking' },
      { value: '1:1 Parity', label: 'Authentic YouTube Live Player Controls' },
    ],
    role: 'Extension Architect & Core Developer',
    scope: ['Manifest V3 Extension', 'HTML5 Media Controller', 'YouTube DOM Injection', 'Wall-Clock DVR State Engine'],
    contributions: [
      'Engineered a deterministic wall-clock state synchronization engine in chrome.storage.local resilient to browser closures and reboots.',
      'Constructed a 1:1 authentic YouTube Live control bar interface with dynamic Live latency badges and DVR scrubber tracking.',
      'Developed an anti-cheat buffer boundary parser preventing forward skipping beyond the simulated live head.',
      'Crafted a high-density Manifest V3 popup interface for instant one-click session activation and active session monitoring.',
    ],
    chapters: [
      {
        number: '01',
        title: 'The Psychological Trap of Recorded Video',
        description: 'Self-learners frequently suffer from procrastination when tackling 8-hour recorded video lectures because recorded video creates an illusion of infinite time. Without temporal scarcity, pausing becomes frictionless and a single lecture drags across 4 days. In contrast, genuine live broadcasts impose natural social synchronicity and temporal urgency, driving students to finish on time. We built YouTube Live Simulator to bridge this gap.',
      },
      {
        number: '02',
        title: 'Wall-Clock DVR Synchronization & Buffer Locking',
        description: 'Rather than using a fragile in-memory timer, we bind playback strictly to the system wall-clock (Date.now() - startTime). If a user begins an 8-hour lecture at 2:00 PM and closes the browser, reopening at 2:45 PM strictly anchors the live head at exactly 45:00.',
        points: [
          {
            title: 'Authentic Live Control Transformation',
            desc: 'Replaces recorded time markers (e.g. 2:49 / 44:38) with an authentic red-dot Live badge and custom DVR timeline spanning from 0 to the current broadcast head.',
          },
          {
            title: 'Dynamic Behind-Live Latency Indicator',
            desc: 'When lagging behind, the dot shifts to grey and prominently displays the exact latency (e.g. -02:15 Behind Live), triggering natural urgency to catch up.',
          },
          {
            title: 'One-Click Catch-Up Synchronization',
            desc: 'Clicking the Live badge immediately snaps playback to the live head, restoring the full solid-red timeline to the right edge.',
          },
        ],
      },
      {
        number: '03',
        title: 'Behavioral Efficacy & Study Velocity',
        description: 'By eliminating the cognitive permission to pause without consequence, users complete complex multi-hour lectures in real time with significantly higher engagement and material retention.',
      },
    ],
    nextProjectId: 'yt-playlist-fusion-splitter',
    nextProjectTitle: 'YouTube Fusion & Slicer — Playlist Merger & Chapter Splitter',
    externalLink: 'https://github.com/sunny1256777-cloud/yt-live-simulator',
    externalLinkLabel: 'Explore on GitHub',
  },

  'yt-playlist-fusion-splitter': {
    id: 'yt-playlist-fusion-splitter',
    title: 'YouTube Fusion & Slicer — Playlist Merger & Chapter Splitter',
    subtitle: 'High-performance browser extension merging multi-part playlists into unified continuous streams while slicing monolithic 10-hour lectures into isolated topic mini-videos.',
    client: 'Open Source Tooling · Browser Extension',
    year: '2026',
    discipline: 'Chrome Extension · Video Engineering',
    tags: 'Browser Extension · Study & Focus',
    gradient: 'bg-gradient-to-br from-indigo-700 via-sky-800 to-slate-950',
    poster: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: 'Zero Wait', label: 'Seamless Playlist Video Fusion' },
      { value: '100% Client-Side', label: 'Zero Downloads & Zero Disk Space' },
      { value: '10-Hr Split', label: 'Isolated Chapter & Topic Player' },
    ],
    role: 'Extension Architect & Core Developer',
    scope: ['Manifest V3 Architecture', 'HTML5 Video Stream Concatenation', 'Timestamp & Chapter Parser', 'DOM Mutation Engine'],
    contributions: [
      'Engineered a virtual multi-video timeline synthesizing individual playlist items into a single continuous scrubber.',
      'Constructed a deterministic chapter detection engine parsing native markers and description timestamps with 99.9% accuracy.',
      'Built an isolated topic player interface that scales timeline bounds strictly to individual chapter durations.',
      'Implemented an anti-burnout topic completion celebration guard preventing cognitive fatigue on marathon masterclasses.',
    ],
    chapters: [
      {
        number: '01',
        title: 'The Dual Fatigue of Online Video Education',
        description: 'Students face two frustrating extremes when learning on YouTube: fragmented 30-video playlists that constantly break focus with page loads, and monolithic 10-hour masterclasses that trigger cognitive fatigue. We built YouTube Fusion & Slicer to give learners complete control over video granularity.',
      },
      {
        number: '02',
        title: 'Virtual Stream Fusion & Global Playlist Scrubbing',
        description: 'Rather than downloading gigabytes of video to stitch files offline, we constructed a virtual timeline in the DOM that tracks cumulative playlist offsets. Clicking anywhere across a 4-hour playlist instantly seeks to the exact video and timestamp without reloading.',
        points: [
          {
            title: 'Unified Multi-Video Timeline',
            desc: 'Overlays a continuous scrubber with subtle boundary markers indicating the start and end of every video in the playlist.',
          },
          {
            title: 'Isolated Topic Slicing',
            desc: 'Transforms 10-hour lectures into bite-sized 15-minute mini-videos, isolating player time to 00:00 - ChapterDuration.',
          },
          {
            title: 'Auto-Pause Topic Completion Guard',
            desc: 'Celebrates chapter completions and offers structured breaks before prompting continuation to the next topic.',
          },
        ],
      },
      {
        number: '03',
        title: 'Study Velocity & Material Retention',
        description: 'By eliminating playlist fragmentation and breaking giant lectures into digestible milestones, learners experience higher completion rates and dramatically reduced study friction.',
      },
    ],
    nextProjectId: 'youtube-extensions',
    nextProjectTitle: 'YouTube Extensions — High-Performance Browser Tools',
    externalLink: 'https://github.com/sunny1256777-cloud/yt-playlist-fusion-splitter',
    externalLinkLabel: 'Explore on GitHub',
  },

  'youtube-extensions': {
    id: 'youtube-extensions',
    title: 'YouTube Extensions — High-Performance Browser Tools',
    subtitle: 'A specialized suite of 4 Manifest V3 browser tools engineered to supercharge focus, automate media extraction, filter synthetic AI noise, and revolutionize playlist learning on YouTube.',
    client: 'Open Source Suite · Chrome Web Store',
    year: '2026',
    discipline: 'Browser Extensions · Video & DOM Engineering',
    tags: 'Chrome Extensions · Manifest V3 · Media APIs',
    gradient: 'bg-gradient-to-br from-red-700 via-rose-900 to-slate-950',
    poster: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=1400&q=80',
    metrics: [
      { value: '4 Tools', label: 'Engineered Browser Extensions' },
      { value: '0 Reload', label: 'Zero-Reload In-Memory Switching' },
      { value: '30×', label: 'Real-Time Frame Capture Speed' },
    ],
    role: 'Creator & Lead Browser Systems Engineer',
    scope: ['Manifest V3', 'Chrome Extension APIs', 'HTML5 Canvas & Media', 'DOM MutationObserver', 'YouTube Player API'],
    contributions: [
      'Architected 4 modular Manifest V3 extensions solving focused learning and media extraction problems on YouTube.',
      'Engineered zero-reload in-memory playlist merging using YouTube main-world player API bindings.',
      'Created an authentic wall-clock live broadcast simulation engine to prevent video lecture procrastination.',
      'Built 60 FPS real-time DOM mutation observers eliminating AI slop, deepfakes, and synthetic noise.',
      'Implemented high-speed HTML5 Canvas frame snapshotting extracting HD frames at 30× speed to instant ZIPs.',
    ],
    extensions: [
      {
        id: 'yt-playlist-fusion-splitter',
        name: 'YouTube Playlist Fusion & Slicer',
        tagline: 'Playlist Merger & Chapter Topic Slicer',
        description: 'Stitches multi-video playlists into one continuous stream with a unified multi-video timeline and zero-reload video switching. Slices 10-hour mega lectures into topic-by-topic mini videos with countdown timer and completion guards.',
        githubUrl: 'https://github.com/sunny1256777-cloud/yt-playlist-fusion-splitter',
        badge: 'v1.2 · Zero Reload',
        features: [
          'Unified multi-video timeline scrubbing across full playlists',
          'Zero-reload in-memory stream transitions without browser refreshes',
          '10-hour lecture topic slicer with isolated drawer',
          'Auto-pause topic completion guards and celebration alerts',
        ],
        gradient: 'bg-indigo-600',
        stats: 'Continuous Playback · Slicer',
      },
      {
        id: 'yt-live-simulator',
        name: 'YouTube Live Broadcast Simulator',
        tagline: 'Real-Time Lecture Focus & Anti-Procrastination Engine',
        description: 'Locks long recorded YouTube video lectures to real-world wall-clock time, strictly disallowing forward seeking while tracking exact live latency (e.g. "• -04:12 behind live") like an authentic live stream broadcast.',
        githubUrl: 'https://github.com/sunny1256777-cloud/yt-live-simulator',
        badge: 'v1.3 · Focus Engine',
        features: [
          'Wall-clock UTC synchronization preventing video rushing',
          'Forward seek lock & anti-skipping barrier',
          'Live latency tracking badge (• -MM:SS behind live)',
          'Catch up to Live one-click jump button in player controls',
        ],
        gradient: 'bg-red-600',
        stats: 'Wall-Clock Sync · Zero Skips',
      },
      {
        id: 'noslop-ai-blocker',
        name: 'NoSlop — YouTube AI Slop Blocker',
        tagline: 'Real-Time Feed Cleanser for AI Noise & Synthetic Slop',
        description: 'Monitors the YouTube DOM via high-efficiency MutationObserver to detect and instantly eradicate AI-generated slop, synthetic voices, deepfake channels, and spammy farm content before it reaches your eyes.',
        githubUrl: 'https://github.com/sunny1256777-cloud/youtube-ai-slop-blocker',
        badge: 'v1.1 · AI Cleanse',
        features: [
          'High-speed DOM MutationObserver scanner running at 60 FPS',
          'Synthetic channel & voiceover pattern filtering',
          'Zero layout shifts or stuttering on infinite scroll',
          'Configurable strictness and keyword filters in popup UI',
        ],
        gradient: 'bg-rose-600',
        stats: '60 FPS · Zero AI Slop',
      },
      {
        id: 'yt-frame-extractor',
        name: 'YouTube HD Frame Extractor',
        tagline: 'High-Speed 1-FPS Video Frame to ZIP Downloader',
        description: 'Extracts crystal-clear high-definition video frames from any YouTube video at 1 FPS, running at 30× real-time playback speed and bundling everything into an instant ZIP download directly in browser memory.',
        githubUrl: 'https://github.com/sunny1256777-cloud/yt-frame-extractor',
        badge: 'v1.2 · 30× Speed',
        features: [
          '30× accelerated frame capture pipeline',
          'Native HTML5 Canvas frame snapshotting directly from stream',
          'Instant in-memory JSZip packaging with zero server uploads',
          'Selectable frame-rate and resolution exports',
        ],
        gradient: 'bg-amber-600',
        stats: '30× Real-Time · 1-Click ZIP',
      },
    ],
    chapters: [
      {
        number: '01',
        title: 'The Vision: Turning YouTube Into a Frictionless Learning Platform',
        description: 'YouTube is the world’s largest knowledge repository, yet studying on it comes with severe friction: fragmented playlists, clickbait AI spam, overwhelming 10-hour video durations, and constant temptation to skip forward. Rather than building a separate video platform, we built lightweight client-side extensions that alter the YouTube DOM directly to enhance focus and productivity.',
      },
      {
        number: '02',
        title: 'Architectural Philosophy: Manifest V3 & Client-Side Media Engineering',
        description: 'Every extension in this suite is built strictly on modern Manifest V3 standards with zero external telemetry or server dependencies. All computations—whether frame extraction, DOM mutation observation, or playlist timeline computation—execute locally inside browser memory at zero latency.',
        points: [
          {
            title: 'Zero-Reload Player Bridge',
            desc: 'Injected main-world scripts invoke YouTube internal player APIs (loadVideoById, nextVideo) directly, achieving seamless transitions without page reloads.',
          },
          {
            title: '60 FPS Mutation Observers',
            desc: 'Batched DOM mutation listeners filter out synthetic spam and feed distractions with zero perceptible layout shifts or scroll jank.',
          },
          {
            title: 'Memory-Safe Canvas Processing',
            desc: 'Leveraged native canvas drawImage and JSZip client-side compression to export thousands of frames without exceeding browser memory limits.',
          },
        ],
      },
      {
        number: '03',
        title: 'Modularity & User Impact',
        description: 'By treating each extension as an independent, focused micro-tool rather than a bloated monolithic add-on, users can install only what they need: focus seekers install Live Simulator, serious students install Fusion & Slicer, researchers install Frame Extractor, and everyday viewers install NoSlop.',
      },
    ],
    nextProjectId: 'blender-design',
    nextProjectTitle: 'Blender Design — Interactive 3D & ArchViz Studio',
    externalLink: 'https://github.com/sunny1256777-cloud',
    externalLinkLabel: 'Explore All Repositories on GitHub',
  },

  'blender-design': {
    id: 'blender-design',
    title: 'Blender Design — Interactive 3D & ArchViz Studio',
    subtitle: 'A curated studio collection bringing together 8 real-time 3D architectural, heritage, and atmospheric worlds: Tidepost (Aonagi, Japan cozy coastal life game), Fern Room 3D (botanical baked-GI & VR room), HANAMI (Harunagi-chō playable Japanese town), a photorealistic G+2 Modern Green Villa estate, Howrah Bridge over the Hooghly River, the Olive Room 3D baked-GI & VR walkthrough, the atmospheric Serow Spirit Japanese alleyway, and a floating Visual Second Brain knowledge world.',
    client: '3D Design & ArchViz Collection',
    year: '2026',
    discipline: 'Blender Design · Three.js · Real-Time 4K ArchViz',
    tags: '8 Worlds · ArchViz & Spatial 3D',
    gradient: 'bg-gradient-to-br from-[#2d3b2d] via-[#1b221e] to-[#0a0d12]',
    poster: '/modern-green-villa.png',
    metrics: [
      { value: '8 Worlds', label: 'Unified 3D Design Collection' },
      { value: '4K UHD', label: 'Photorealistic Dusk ArchViz & 3D Renders' },
      { value: 'Real-Time', label: 'Interactive Orbit, Walk & VR Modes' },
    ],
    role: '3D Designer, ArchViz Artist & WebGL Engineer',
    scope: ['Three.js & WebGL2', 'Blender-Style Modeling', 'AgX + SSAO + Grading', 'Procedural PBR Maps', 'GLSL Fur & Volumetrics'],
    contributions: [
      'Consolidated 8 interactive 3D worlds into a single clean Blender Design hub so visitors can explore all architectural, landmark, and atmospheric 3D works without cluttering the portfolio front page.',
      'Built Tidepost (青凪 / Aonagi, Japan) — a zero-dependency single-file 3.98 MB WebGL2 coastal life simulator featuring 19 destinations, rideable train & bicycle, Mugi Coffee barista shifts, kitchen garden cooking, Ao Stationery postcards, dynamic day-night/rain cycle, 1P/3P camera modes, and mobile touch controls.',
      'Crafted Fern Room 3D — a zero-dependency single-file WebGL2 botanical bedroom walkthrough featuring baked lightmap GI, planar FBO floor reflections, 27 fairy-light bulbs, Warm/Reading light modes, 56s Auto Tour, stereoscopic VR Box gaze navigation, and 3840×2160 4K PNG photo capture.',
      'Built HANAMI (花見 / 春凪町) — an interactive Seto Inland Sea 3D walking game in Three.js with 6 rigged MIT Microsoft Rocketbox GLB humans, 1K Poly Haven PBR textures, HDRI sky reflections, enterable Kissa Shione cafe (3-step pour-over brew), Tsubame Stationery postcard shop, 7-state railway crossing, and a working 35mm camera.',
      'Built Modern Green Villa (191) — a full G+2 ~3,600 sq.ft digital twin with 4K camera presets, cutaway floorplans, recessed arched tower glazing, Areca palms, driveway sedan, and a 6-act 4K showcase film.',
      'Crafted Olive Room 3D — a zero-dependency single-file WebGL2 walkthrough with baked global illumination lighting, 16 procedural surfaces, 4-stop Auto Tour, VR Box gyroscope mode with gaze teleportation, and 3840×2160 4K PNG capture.',
      'Crafted Serow Spirit — Night Alley featuring an anatomical 3/4 4-eyed white serow with edge-feathered GLSL fur shells, volumetric forest god rays, wet cobblestone alleyways, and a Viewport Clay vs Final Render switcher.',
      'Created Visual Second Brain — a walkable floating studio island with overhead glowing constellation nodes, GSAP camera fly-to, and procedural Web Audio lo-fi synth.',
      'Constructed Howrah Bridge · Hooghly River — a zero-dependency WebGL2 3D reconstruction of Rabindra Setu (457.2 m main span) with Daylight/Sunset/Night lighting, River/Walk/Ferry/Aerial cameras, synthesized river audio, 4K PNG capture, and stereoscopic VR Box mode.',
    ],
    suiteSection: {
      eyebrow: '3D & ArchViz Collection',
      title: 'All 8 Interactive 3D Worlds',
      subtitle: 'Launch any world live in 3D or inspect its complete architectural and technical deep dive below.',
      columns: 2,
    },
    extensions: [
      {
        id: 'tidepost-3d',
        name: 'Tidepost (青凪) — Aonagi, Japan',
        tagline: 'Zero-Dependency Single-File 3D Coastal Life Game',
        description: 'Self-contained 3.98 MB WebGL2 coastal Japanese town with zero external URLs: 19 destinations (Mt. Fuji fishing pier, Lookout Shrine, Blossom Park, Mugi Coffee, Minato Market, Ao Stationery), rideable train & bicycle, home kitchen garden & cooking, barista shifts, customizable postcards, dynamic day-night/rain cycle, 1P/3P modes, and mobile touch controls.',
        githubUrl: 'https://github.com/sunny1256777-cloud/tidepost-3d',
        liveUrl: 'https://tidepost-3d.vercel.app',
        liveLabel: 'Launch 3D',
        caseStudyId: 'tidepost-3d',
        previewImage: '/tidepost-3d.png',
        badge: 'Single-File WebGL2 · 2026',
        features: [
          '19 locations, 3-station rideable coastal train, bicycle & home garden',
          'Mugi Coffee shifts, Minato Market jobs, cooking & customizable postcards',
          'Dynamic Dawn/Day/Sunset/Night + rain, 1P/3P view, camera & mobile joystick',
        ],
        stats: 'Zero-CDN · 3.98 MB HTML',
      },
      {
        id: 'hanami-harunagi',
        name: 'HANAMI (花見) — Harunagi-chō',
        tagline: 'Playable Coastal Japanese Town & Rigged GLB Humans',
        description: 'Interactive Three.js walking game inspired by Seto Inland Sea towns: 6 rigged MIT Microsoft Rocketbox GLB humans (21-bone walk/pose/head-track rig), 1K Poly Haven PBR textures, HDRI sky reflections, enterable Kissa Shione cafe with 3-step pour-over brewing, Tsubame Stationery postcard shop, 7-state railway crossing, and a 35mm film camera.',
        githubUrl: 'https://github.com/sunny1256777-cloud/hanami-harunagi-3d',
        liveUrl: 'https://hanami-harunagi-3d.vercel.app',
        liveLabel: 'Launch 3D',
        caseStudyId: 'hanami-harunagi',
        previewImage: '/hanami-harunagi-3d.png',
        badge: 'Three.js + GLB · 2026',
        features: [
          '6 rigged Rocketbox GLB humans + CC-BY bicycle, animated cat & potted plants',
          '7-state railway crossing FSM, Seto Inland Sea shader & HDRI bloom pipeline',
          'Enterable cafe brewing minigame, postcard inspect/flip, ¥3,000 economy & 35mm camera',
        ],
        stats: 'Three.js · Rocketbox GLB',
      },
      {
        id: 'modern-green-villa',
        name: 'Modern Green Villa · 191',
        tagline: '30×50 ft G+2 Architectural Twin & 4K Film',
        description: 'Photorealistic G+2 residential villa (~3,600 sq.ft) with twilight grading, world-space weathered stucco & charcoal slate, recessed tower arches, dense bougainvillea & Areca palms, walkable interiors, G/1F/2F cutaways, and a 4K UHD tour.',
        githubUrl: 'https://github.com/sunny1256777-cloud/modern-green-villa',
        liveUrl: '/villa/index.html',
        liveLabel: 'Launch 3D',
        caseStudyId: 'modern-green-villa',
        previewImage: '/modern-green-villa.png',
        badge: '4K ArchViz · 2026',
        features: [
          '15 camera views: Exterior, G/1F/2F 3D plans, Interiors & Macro zoom',
          'Procedural 4K PBR weathering, micro-botanical clusters & dusk grading',
          'Interactive Gate 191, interior sconce lights, Walk Mode & 6-act 4K film',
        ],
        stats: 'G+2 Villa · 3,600 sq.ft',
      },
      {
        id: 'olive-room-3d',
        name: 'Olive Room · 3D Walkthrough',
        tagline: 'Baked GI WebGL2 · 4K Photo & VR Box',
        description: 'Zero-dependency WebGL2 furnished bedroom suite featuring baked global illumination, 16 procedural material classes (marble, walnut, olive plaster, linen), Entrance/Study/Bed/Library Auto Tour, mobile joystick, Cardboard VR gaze teleportation, and 3840×2160 4K capture.',
        githubUrl: 'https://github.com/sunny1256777-cloud/sage-walnut-3d-bedroom',
        liveUrl: 'https://olive-room-3d.vercel.app',
        liveLabel: 'Launch 3D',
        caseStudyId: 'olive-room-3d',
        previewImage: '/olive-room-3d.png',
        badge: 'WebGL2 + VR · 2026',
        features: [
          'Baked lightmap illumination across 16 procedural surfaces & marble floor',
          'Entrance, Study, Bed & Library Auto Tour + click-floor & WASD walking',
          'Stereoscopic VR Box mode (1.5s gaze walk) & one-click 3840×2160 4K PNG',
        ],
        stats: 'WebGL2 + VR · 4K Photo',
      },
      {
        id: 'visual-second-brain',
        name: 'Visual Second Brain 3D',
        tagline: 'Floating Studio Island & Knowledge Cosmos',
        description: 'Walkable 3D glass studio island tethered to a blooming overhead knowledge constellation using UnrealBloomPass, CSS2DRenderer glass pills, GSAP fly-to search, and a procedural Web Audio Rhodes turntable.',
        githubUrl: 'https://github.com/sunny1256777-cloud/visual-second-brain',
        liveUrl: '/second-brain/index.html',
        liveLabel: 'Launch 3D',
        caseStudyId: 'visual-second-brain',
        previewImage: '/visual-second-brain.png',
        badge: 'Spatial PKM · 2026',
        features: [
          'Walkable WASD avatar with AABB collision across room workstations',
          'Selective Bloom cosmic node graph with orbital rings & tethers',
          'Instant keyword search camera fly-to + JSON exportable PKM state',
        ],
        stats: 'Three.js · Spatial UI',
      },
      {
        id: 'serow-spirit-alley',
        name: 'Serow Spirit — Night Alley',
        tagline: '4K Atmospheric Forest Alley & GLSL Fur',
        description: 'Real-time WebGL2 recreation of an overgrown Japanese machiya alleyway featuring a 4-eyed white serow spirit with edge-feathered fur shells, diagonal canopy god rays, wet cobblestone bricks, and a Viewport Clay vs Final Render toggle.',
        githubUrl: 'https://github.com/sunny1256777-cloud/serow-spirit-alley',
        liveUrl: 'https://serow-spirit-alley.vercel.app',
        liveLabel: 'Launch 3D',
        caseStudyId: 'serow-spirit-alley',
        previewImage: '/serow-spirit.png',
        badge: 'WebGL2 Fur · 2026',
        features: [
          'Sculpted 3/4 white serow with 4 glowing spirit eyes & combed hair coat',
          'Wet basalt brick alley with 3D moss tufts, Tenji strip, bicycle & wires',
          'Live Viewport Clay vs Final Render switch & direct 2160x3840 4K PNG export',
        ],
        stats: 'GLSL Fur · 4K Export',
      },
      {
        id: 'howrah-bridge-3d',
        name: 'Howrah Bridge — Hooghly River',
        tagline: 'WebGL2 Cantilever Bridge, Water Reflections & VR',
        description: 'Zero-dependency WebGL2 reconstruction of Kolkata’s iconic Howrah Bridge (Rabindra Setu, 457.2 m main span) over the Hooghly River with Daylight/Sunset/Night illumination, four camera modes, ambient audio, 4K capture, and VR Box mode.',
        githubUrl: 'https://github.com/sunny1256777-cloud/howrah-bridge-3d',
        liveUrl: 'https://howrah-bridge-3d.vercel.app',
        liveLabel: 'Launch 3D',
        caseStudyId: 'howrah-bridge-3d',
        previewImage: '/howrah-bridge-3d.png',
        badge: 'WebGL2 · VR & 4K · 2026',
        features: [
          'Daylight, Sunset & Night lighting with real-time Hooghly River reflections',
          'River, Footpath Walk (WASD + progress), Moving Ferry & Free Aerial cameras',
          'Synthesized Web Audio river ambiance, Ultra 4K PNG capture & VR Box mode',
        ],
        stats: 'WebGL2 · 4K & VR',
      },
      {
        id: 'fern-room-3d',
        name: 'Fern Room — 3D Walkthrough',
        tagline: 'Botanical Baked-GI Bedroom · 4K Photo & VR',
        description: 'Zero-dependency WebGL2 furnished bedroom walkthrough bathed in cozy fairy lights & baked global illumination, featuring botanical textures, planar tiled-floor reflections, Warm/Reading light modes, 56s Auto Tour, stereoscopic VR Box gaze walking, and 3840×2160 4K capture.',
        githubUrl: 'https://github.com/sunny1256777-cloud/fern-room-3d',
        liveUrl: 'https://fern-room-3d.vercel.app',
        liveLabel: 'Launch 3D',
        caseStudyId: 'fern-room-3d',
        previewImage: '/fern-room-3d.png',
        badge: 'WebGL2 + VR · 2026',
        features: [
          'Baked GI lighting + 27 fairy bulbs, Warm/Reading toggle & planar tile reflections',
          'Room, Study, Bed & Window views + 56s Auto Tour & tap-floor / WASD walk',
          'Stereoscopic VR Box mode (1.5s gaze walk) & Ultra 4K 3840×2160 PNG photo export',
        ],
        stats: 'WebGL2 + VR · 4K Photo',
      },
    ],
    chapters: [
      {
        number: '01',
        title: 'Keeping the Front Page Focused While Scaling 3D Depth',
        description: 'Each standalone 3D world contains bespoke lighting rigs, procedural materials, and interactive camera systems. Grouping Fern Room 3D, HANAMI, Modern Green Villa, Howrah Bridge 3D, Olive Room 3D, Serow Spirit, and Visual Second Brain into this unified Blender Design hub keeps the portfolio front page clean while giving every 3D build its own launchable playground and technical breakdown.',
      },
      {
        number: '02',
        title: 'Zero-Asset Procedural Photorealism at Web Speed',
        description: 'All three experiences synthesize textures, normal maps, foliage clusters, and custom environment lighting directly via Three.js and Canvas/GLSL rather than waiting on multi-megabyte external meshes.',
        points: [
          {
            title: 'World-Meter Triplanar & Weathering',
            desc: 'Prevents blur on zoom by tiling brick, slate, stucco, and wood in physical meters plus fragment-level weathering.',
          },
          {
            title: 'Deterministic Cinema Touring',
            desc: 'Custom Hermite and Catmull-Rom timeline controllers render matching real-time web playback and 4K UHD offline MP4 exports.',
          },
          {
            title: 'Cross-Device Ergonomics',
            desc: 'Seamless Orbit, first-person WASD/touch walking, cutaway plans, and responsive HUD controls across desktop and mobile.',
          },
        ],
      },
    ],
    nextProjectId: 'modern-green-villa',
    nextProjectTitle: 'Modern Green Villa · 191 — 4K G+2 Architectural Twin',
    externalLink: '/villa/index.html',
    externalLinkLabel: 'Launch 3D Villa',
    githubUrl: 'https://github.com/sunny1256777-cloud/modern-green-villa',
  },

  'modern-green-villa': {
    id: 'modern-green-villa',
    title: 'Modern Green Villa · 191 — 4K G+2 Architectural Twin',
    subtitle: 'A full-scale 30×50 ft G+2 architectural visualization (~3,600 sq.ft) built pixel-by-pixel with twilight grading, world-space weathered stucco and charcoal slate, recessed tower arches, dense bougainvillea cascades, Areca palms, floorplan cutaways, Walk Mode, and a 4K UHD showcase film.',
    client: 'Residential Architecture · 4K 3D Twin',
    year: '2026',
    discipline: 'Blender Design · Three.js · 4K ArchViz',
    tags: '3D ArchViz · 4K Film & Interactive Twin',
    gradient: 'bg-gradient-to-br from-[#2d3b2d] via-[#1c2320] to-[#0a0d12]',
    poster: '/modern-green-villa.png',
    metrics: [
      { value: '3,600 sq.ft', label: '30×50 ft G+2 Full Interior & Exterior' },
      { value: '3840×2160', label: 'Rendered 4K UHD 6-Act Showcase Film' },
      { value: '15 Views', label: 'Exterior, Cutaway Plans & Macro Zoom' },
    ],
    role: '3D Architectural Visualizer & Graphics Engineer',
    scope: ['Three.js & WebGL2', 'Custom Twilight GLSL Grading', 'Procedural Foliage & Palms', 'FFmpeg 4K UHD Pipeline'],
    contributions: [
      'Modeled the complete G+2 villa: cream & warm taupe facade, charcoal arched tower, wrought-iron 191 driveway gate with silver sedan, 5 bathrooms, 5 bedrooms, living/dining/kitchen, and Edison-lit terrace pergola.',
      'Built custom ArchVizGradeShader post-processing combining SSAO, bloom, unsharp crispness, twilight split-toning, and applyArchWeathering micro-patina.',
      'Generated 1024px stratified micro-leaf sprites, 68-blossom bougainvillea sprays, feathery 3D Areca palms, and sinuous CatmullRomCurve3 bark trees rooted in stone pits.',
      'Rendered a synchronized 36.4-second 4K UHD (3840×2160) showcase film via Playwright + FFmpeg Lanczos upscaling with lower-third act cards and spatial ambient score.',
    ],
    chapters: [
      {
        number: '01',
        title: 'From Architectural Sheet to Living 4K Digital Twin',
        description: 'Translating the architectural sheet into real-time 3D required matching exact plot dimensions (30×50 ft), recessed semicircular arch geometry, warm sconces, neighborhood brick context, and dense cascading greenery without losing frame sharpness on macro zoom.',
      },
      {
        number: '02',
        title: 'Eliminating CGI Look via Light, Glass Depth & Micro-Botany',
        description: 'Upgraded flat polygon leaves, bright backing cards, and uniform materials into physical depth and natural twilight contrast.',
        points: [
          {
            title: 'Recessed Glazing & Interior Depth',
            desc: 'Replaced opaque window glow planes with dark reflective glass, recessed jambs, drapes, and interior stairwell depth.',
          },
          {
            title: 'Stratified Foliage & Areca Palms',
            desc: 'Layered 135-leaf clusters, crinkled bougainvillea bracts, curved palm fronds, and furrowed bark branches across 3-plane 3D tufts.',
          },
          {
            title: 'Twilight Grading & Weathering',
            desc: 'Paired blue-hour sky domes and raking sunset shadows with world-space moisture grounding and subtle edge sharpening.',
          },
        ],
      },
      {
        number: '03',
        title: 'Interactive Cutaways & 4K Cinema Pipeline',
        description: 'Visitors can inspect Ground, 1st, and 2nd floor 3D cutaway plans, toggle Gate 191 or facade lighting, walk inside room-to-room, or launch the deterministic 6-act 4K tour.',
      },
    ],
    nextProjectId: 'olive-room-3d',
    nextProjectTitle: 'Olive Room · 3D Walkthrough — Baked GI & VR ArchViz',
    externalLink: '/villa/index.html',
    externalLinkLabel: 'Launch 3D Villa Live',
    githubUrl: 'https://github.com/sunny1256777-cloud/modern-green-villa',
  },

  'visual-second-brain': {
    id: 'visual-second-brain',
    title: 'Visual Second Brain — 3D Spatial Knowledge World',
    subtitle: 'An interactive 3D spatial knowledge system combining a walkable floating glass-house studio island with a blooming cosmic constellation graph tethered to physical room anchors.',
    client: 'Spatial Computing · Creative 3D Web',
    year: '2026',
    discipline: 'Three.js · Spatial UI · WebGL',
    tags: '3D Web · Three.js & Spatial PKM',
    gradient: 'bg-gradient-to-br from-emerald-700 via-slate-900 to-indigo-950',
    poster: '/visual-second-brain.png',
    metrics: [
      { value: 'UnrealBloom', label: 'Post-Processed 3D Constellation' },
      { value: 'WASD + E', label: 'Walkable Studio Avatar & Zone Triggers' },
      { value: 'Local-First', label: 'Auto-Linking PKM Graph & JSON Export' },
    ],
    role: '3D Graphics & Full-Stack Web Engineer',
    scope: ['Three.js & WebGL', 'EffectComposer & Bloom', 'Procedural CanvasTextures', 'GSAP Camera Orchestration', 'Web Audio API'],
    contributions: [
      'Crafted a complete 3D floating mossy studio island with glass pavilion, procedural herringbone wood floor, crimson rug, pink mushroom lamp, bio-terrarium, waterfall, and pond.',
      'Built a walkable 3D avatar controlled via WASD / Arrow keys with collision avoidance and proximity-triggered studio zone filtering.',
      'Engineered an overhead cosmic knowledge graph using UnrealBloomPass, Saturn-style orbital rings, curved constellation edges, vertical studio tethers, and CSS2DRenderer glass pill badges.',
      'Implemented instant keyword search with GSAP camera fly-to transitions, a slide-over Node Inspector with tag/keyword auto-linking, and a procedural Web Audio lo-fi turntable synth.',
    ],
    chapters: [
      {
        number: '01',
        title: 'Giving Personal Knowledge a Physical Space',
        description: 'Traditional note-taking apps trap ideas inside flat folders and endless text lists. Visual Second Brain turns personal knowledge management into a serene 3D sanctuary where Ideas, Conversations, Reflections, and Reference Docs orbit overhead like stars—each tethered directly to a corresponding workstation inside a cozy floating studio.',
      },
      {
        number: '02',
        title: 'Procedural 3D World & Post-Processing Pipeline',
        description: 'Built entirely in TypeScript and Three.js without heavy external 3D model downloads so the world boots instantaneously in the browser.',
        points: [
          {
            title: 'Procedural Textures & Studio Props',
            desc: 'Generates herringbone oak flooring, woven rug geometry, mossy terrain gradients, and radial star halos dynamically via HTML5 Canvas.',
          },
          {
            title: 'Selective Bloom & Hybrid CSS2D Labels',
            desc: 'Pairs EffectComposer + UnrealBloomPass with CSS2DRenderer so glowing sky nodes radiate soft cosmic aura while floating pill titles remain razor-sharp.',
          },
          {
            title: 'Walkable Avatar & Turntable Synth',
            desc: 'Supports free WASD studio exploration with furniture AABB bounds and a Web Audio API Rhodes-style lo-fi chord synth tied to the spinning vinyl deck.',
          },
        ],
      },
      {
        number: '03',
        title: 'Interactive Recall & Local-First Persistence',
        description: 'Users can spawn new nodes straight into category clusters, auto-link related thoughts by keyword overlap, fly smoothly across stars via search, and export their entire constellation to portable JSON.',
      },
    ],
    nextProjectId: 'olive-room-3d',
    nextProjectTitle: 'Olive Room · 3D Walkthrough — Baked GI & VR ArchViz',
    externalLink: '/second-brain/index.html',
    externalLinkLabel: 'Launch 3D Second Brain',
    githubUrl: 'https://github.com/sunny1256777-cloud/visual-second-brain',
  },

  'olive-room-3d': {
    id: 'olive-room-3d',
    title: 'Olive Room · 3D Walkthrough — Baked GI & VR ArchViz',
    subtitle: 'A handcrafted single-file WebGL2 architectural walkthrough featuring baked global illumination, 16 procedural material classes, mirrored porcelain floor tiles, a 4-stop Auto Tour (Entrance, Study, Bed, Library), desktop + touch joystick navigation, stereoscopic VR Box gaze walking, and one-click 3840×2160 4K PNG photography.',
    client: 'Architectural Visualization · 3D & VR Web',
    year: '2026',
    discipline: 'WebGL2 · Baked GI & VR Walkthrough',
    tags: '3D ArchViz · WebGL2, VR & 4K Capture',
    gradient: 'bg-gradient-to-br from-[#556642] via-[#342619] to-[#111612]',
    poster: '/olive-room-3d.png',
    metrics: [
      { value: 'Baked GI', label: 'Lightmap Radiosity & Floor Reflections' },
      { value: '3840×2160', label: 'Native 4K Photo Capture & Quality Modes' },
      { value: 'VR Box', label: 'Split-Screen Gyro & 1.5s Gaze Teleport' },
    ],
    role: '3D Graphics Architect & Creative Technologist',
    scope: ['Raw WebGL2 Engine', 'Baked GI Lightmaps', '16 Procedural PBR Surfaces', 'Walk, Touch & VR Gaze'],
    contributions: [
      'Engineered an ultra-fast zero-dependency WebGL2 interior scene pairing precomputed lightmap radiosity (`LIGHTING`) with planar porcelain marble floor reflections.',
      'Constructed custom parametric beveled geometry (`grid`, `plane`, `box`, `tube`, `ell`) across 16 material shaders covering olive walls, chocolate walnut wood, sisal rug weave, linen shades, ceramic pots, and foliage.',
      'Built seamless multi-modal locomotion: Auto Tour across Entrance, Study, Bed, and Library stops, click-to-walk floor targeting, desktop WASD/Q/E flight controls, and a responsive mobile touch joystick.',
      'Added full side-by-side stereoscopic VR Box mode supporting DeviceOrientation head tracking, idle auto-ride, and a 1.5-second conic-progress gaze teleportation reticle.',
    ],
    chapters: [
      {
        number: '01',
        title: 'From Real-Time Approximations to Baked Radiosity Warmth',
        description: 'Shipping photorealistic indoor bounces in a browser usually takes heavy engines and multi-megabyte assets. Olive Room packs pre-baked soft shadows, warm cove ceiling spill, bedside lamp bounce, and outdoor forest window light directly into one crisp, instant-loading HTML experience.',
      },
      {
        number: '02',
        title: '16 Parametric Material Shaders & Custom Quality Scaling',
        description: 'Every piece of furniture, ceiling molding, hanging vine, framed forest print, bookcase strip light, and marble floor tile is generated mathematically with clean vertex normals.',
        points: [
          {
            title: '3 Render Tiers & 4K Snapshot Mode',
            desc: 'Switches smoothly between Fast, Detail, and 4K render scales while letting visitors export an instant 3840×2160 Olive-Room-4K.png frame.',
          },
          {
            title: 'Universal Walk, Tap & Joystick Input',
            desc: 'Lets desktop users glide with WASD or click anywhere on the marble floor while mobile users get a zero-overlap thumb joystick and Hindi UI guidance.',
          },
          {
            title: 'Stereoscopic Cardboard VR Walkthrough',
            desc: 'Splits the viewport cleanly with gyroscope smoothing and a 1.5-second floor gaze reticle to teleport hands-free inside VR headsets.',
          },
        ],
      },
    ],
    nextProjectId: 'serow-spirit-alley',
    nextProjectTitle: 'Serow Spirit — Night Alley 4K Scene',
    externalLink: 'https://olive-room-3d.vercel.app',
    externalLinkLabel: 'Launch 3D Room',
    githubUrl: 'https://github.com/sunny1256777-cloud/sage-walnut-3d-bedroom',
  },

  'serow-spirit-alley': {
    id: 'serow-spirit-alley',
    title: 'Serow Spirit — Night Alley 4K Interactive Scene',
    subtitle: 'A real-time WebGL2 environmental and character study set in a damp mossy Japanese alleyway featuring an anatomical 4-eyed white serow spirit with edge-feathered fur shells, backlit botanical foliage canopy, volumetric sunbeams, and an instant Blender-style Viewport Clay toggle.',
    client: '3D Character & Environment Study · 4K WebGL2',
    year: '2026',
    discipline: 'Three.js · GLSL Fur & Volumetrics',
    tags: '3D Environment · GLSL Fur & 4K Export',
    gradient: 'bg-gradient-to-br from-[#2a3b28] via-[#131d16] to-[#070a09]',
    poster: '/serow-spirit.png',
    metrics: [
      { value: '2160×3840', label: 'Zero-Pixel-Drop 4K PNG Export' },
      { value: 'GLSL Fur', label: 'Combed Hair Coat & Rim Scattering' },
      { value: 'Clay / Lit', label: 'Real-Time Viewport Mode Switch' },
    ],
    role: 'Technical 3D Artist & WebGL2 Shader Engineer',
    scope: ['Three.js & WebGL2', 'Custom GLSL Fur Shells', 'AgX + Cinema Grading', 'Botanical Foliage Atlases', 'Volumetric God Rays'],
    contributions: [
      'Sculpted a 3/4 posed quadruped White Serow Spirit with tapered muscle lofts, directional hair grain textures, edge-feathered silhouette fur shells, curved ringed horns, and 4 glowing white spirit eyes.',
      'Staged a sailor-uniform schoolgirl facing down the sunlit mossy alley in crisp perspective behind the creature with layered silky hair strands catching warm backlight.',
      'Generated procedural wet basalt cobble brick PBR textures, 1,350+ instanced 3D moss tufts, weathered yellow Tenji blocks, dark yakisugi machiya facades, utility poles, crisscrossing power lines, and backlit botanical leaf canopies.',
      'Engineered an AgX post-processing composer with selective HDR eye bloom, chiaroscuro cinema split-toning, curling mist tendrils, camera presets, Viewport Clay toggle, and supersampled 4K PNG capture.',
    ],
    chapters: [
      {
        number: '01',
        title: 'Matching Atmospheric Photography & Anatomy in WebGL2',
        description: 'Recreating a Blender/Embergen atmospheric still inside the browser without multi-megabyte external meshes required balancing sleek anatomical form, dramatic forest canopy light gaps, and wet ground contrast.',
      },
      {
        number: '02',
        title: 'Shader Craft: Silky Fur, Canopy Foliage & Volumetrics',
        description: 'Every material and atmospheric shaft runs procedurally on the GPU at smooth interactive frame rates.',
        points: [
          {
            title: 'Edge-Feathered Fur Shells',
            desc: 'Pairs continuous procedural hair-comb bump maps on the sculpted mesh with silhouette-fresnel fur shells so fur edges glow in sunlight without spotted interior artifacts.',
          },
          {
            title: 'Botanical Canopy & Catenary Wires',
            desc: 'Stratifies 390-leaf twig atlases across arching curved boughs while leaving a central sky aperture sliced by overhead utility cables.',
          },
          {
            title: 'Viewport Clay & 4K Capture Engine',
            desc: 'Switches instantaneously between untextured Blender clay geometry and AgX graded final rendering, with deterministic offscreen capture up to 2160×3840 and 3840×2160.',
          },
        ],
      },
    ],
    nextProjectId: 'howrah-bridge-3d',
    nextProjectTitle: 'Howrah Bridge — Hooghly River 3D Tour',
    externalLink: 'https://serow-spirit-alley.vercel.app',
    externalLinkLabel: 'Launch 3D Scene Live',
    githubUrl: 'https://github.com/sunny1256777-cloud/serow-spirit-alley',
  },
  'howrah-bridge-3d': {
    id: 'howrah-bridge-3d',
    title: 'Howrah Bridge — Hooghly River 3D Tour',
    subtitle: 'Interactive WebGL2 3D reconstruction of Kolkata’s iconic cantilever truss Howrah Bridge (Rabindra Setu, 457.2 m main span) over the Hooghly River featuring Daylight, Sunset & Night illumination, River/Walk/Ferry/Aerial cameras, synthesized ambient audio, Ultra 4K capture, and stereoscopic VR Box mode.',
    client: 'Personal Architectural & Heritage Visualization',
    year: '2026',
    discipline: 'WebGL2 · Procedural Engineering · Spatial Audio · VR',
    tags: 'WebGL2 Heritage · 4K & VR',
    gradient: 'bg-gradient-to-br from-[#1b2b4b] via-[#12192c] to-[#080b12]',
    poster: '/howrah-bridge-3d.png',
    metrics: [
      { value: '457.2 m', label: 'Balanced Cantilever Main Span Scale' },
      { value: '4 Modes', label: 'River, Footpath Walk, Ferry & Aerial' },
      { value: '4K + VR', label: 'Ultra 4K PNG & Stereoscopic Gyroscope' },
    ],
    role: '3D Graphics Engineer & Interactive Experience Designer',
    scope: ['Raw WebGL2 Pipeline', 'Cantilever Truss Geometry', 'Dynamic Water & Reflections', 'Web Audio Synthesis', 'Stereoscopic VR Box'],
    contributions: [
      'Engineered a zero-dependency WebGL2 3D scene depicting the twin main towers, suspended cantilever trusswork, roadway traffic, pedestrians, and harbour boats along the Hooghly River.',
      'Built seamless lighting presets switching between Daylight, Golden Sunset, and Illuminated Night with vibrant bridge floodlights reflecting across animated river ripples.',
      'Designed four interactive camera experiences: River Bank orbit, South/North Footpath Walk (WASD, mobile joystick & deck progress slider), Moving Ferry viewpoint, and Free Aerial exploration plus a Guided Auto Tour.',
      'Integrated Web Audio API soundscapes (river laps and vessel horns), single-click Ultra 4K (3840×2160) PNG export, and stereoscopic VR Box mode with gyroscope tracking and 1.5s gaze control.',
    ],
    chapters: [
      {
        number: '01',
        title: 'Engineering the Balanced Cantilever Truss in Raw WebGL2',
        description: 'Modeled the iconic riveted steel silhouette of Rabindra Setu without external 3D libraries, balancing detailed truss members, deck lighting, traffic lanes, and riverfront context in a single lightweight file.',
        points: [
          {
            title: 'Multi-Lighting Mood System',
            desc: 'Live toggling between Daylight, Sunset, and multi-color Night illumination (royal blue, violet, and warm amber uplights) with synchronized sky domes and water reflections.',
          },
          {
            title: 'Four Distinct Perspectives',
            desc: 'Switch effortlessly from waterside Nouka views to walking directly along the busy bridge footpath, riding a passing Hooghly ferry, or orbiting freely from above.',
          },
        ],
        highlight: 'Full 457.2 m cantilever span rendered smoothly in browser WebGL2 with zero external assets or CDN dependencies.',
      },
      {
        number: '02',
        title: 'Cinematic Guided Tour, Spatial Audio & VR Box Immersion',
        description: 'Paired real-time visuals with synthesized Web Audio river ambiance and accessibility across desktop keyboard/mouse, touch joysticks, and smartphone VR headsets.',
        points: [
          {
            title: 'Ultra 4K Snapshot & Auto Tour',
            desc: 'Hands-free Spacebar cinematic camera tour plus one-click 3840×2160 lossless PNG frame capture straight from the WebGL2 framebuffer.',
          },
          {
            title: 'Mobile VR Box & Gaze Navigation',
            desc: 'Dual-eye stereoscopic split rendering with device orientation sensors and 1.5-second gaze interaction for untethered immersion.',
          },
        ],
        highlight: 'Deployed live with one-click launching directly from the Blender Design showcase hub.',
      },
    ],
    nextProjectId: 'hanami-harunagi',
    nextProjectTitle: 'HANAMI (花見) — Harunagi-chō 3D Walking Game',
    externalLink: 'https://howrah-bridge-3d.vercel.app',
    externalLinkLabel: 'Launch 3D Scene Live',
    githubUrl: 'https://github.com/sunny1256777-cloud/howrah-bridge-3d',
  },

  'hanami-harunagi': {
    id: 'hanami-harunagi',
    title: 'HANAMI (花見) — Harunagi-chō 3D Walking Game',
    subtitle: 'An interactive Seto Inland Sea Japanese town built in Three.js & Vite featuring 6 rigged MIT Microsoft Rocketbox GLB humans, CC-BY-4.0 props (bicycle, animated cat, plants), 1K Poly Haven PBR textures, HDRI sky reflections, an enterable coffee house & stationery shop, a 7-state railway crossing, and a working 35mm camera with photo album.',
    client: 'Interactive 3D Game & WebGL2 Showcase',
    year: '2026',
    discipline: 'Three.js · Rigged GLB · PBR · Web Audio',
    tags: '3D Walking Game · Three.js & GLB',
    gradient: 'bg-gradient-to-br from-[#3d4d5c] via-[#2b343d] to-[#12161c]',
    poster: '/hanami-harunagi-3d.png',
    metrics: [
      { value: '11 GLBs', label: '6 Rigged Humans + 5 Real Props' },
      { value: '7-State', label: 'Railway Crossing FSM & Occupancy' },
      { value: '1K PBR', label: 'Poly Haven Maps + HDRI + Bloom' },
    ],
    role: '3D Gameplay Engineer & Technical Artist',
    scope: ['Three.js & WebGL2', 'Rocketbox GLB Rigging', 'KTX2 & Meshopt Loaders', 'HDRI + EffectComposer', 'Web Audio Synthesis'],
    contributions: [
      'Wired 6 MIT Microsoft Rocketbox lod1 avatars (80-joint skeleton) through a cached GLTFLoader + KTX2Loader + MeshoptDecoder singleton with bone-name normalization, relaxed arm drop math, walk-cycle animation, head tracking, and cyclist handlebar reach.',
      'Integrated 1K CC0 Poly Haven PBR triples (asphalt, concrete, plaster, cedar, walnut, granite, ballast, grass, block, bark), alpha-matted DSLR sakura branch cards, post-rain puddle reflections, and PMREM HDRI sky IBL.',
      'Built a full 7-state Harunagi Electric Railway crossing FSM (clear -> warning -> lowering -> secured -> passing -> clearing -> raising) with flashing signals, lowering booms, and live player/NPC track occupancy checks.',
      'Crafted enterable Kissa Shione (お品書き menu, 3-step gooseneck pour-over coffee brewing minigame) and Tsubame Stationery (inspect, flip, and purchase postcards & notebooks) backed by a ¥3,000 yen wallet.',
      'Shipped a 35mm film camera mode (24–85 mm scroll zoom, EV compensation, JPEG capture) saved to a persistent localStorage Photo Album, verified across 18 automated Playwright GPU screenshots with zero console errors.',
    ],
    chapters: [
      {
        number: '01',
        title: 'Photorealistic Atmosphere in Browser WebGL2',
        description: 'Built as a smooth-running browser experience targeting everyday laptop GPUs (verified on Intel HD 610) using compressed Meshopt/KTX2 GLB assets, instanced sakura branch cards, real 1K PBR materials, ACESFilmic tone mapping, and restrained UnrealBloomPass post-processing.',
        points: [
          {
            title: 'Real Rigged GLB Humans',
            desc: 'Replaced placeholder shapes with 6 MIT Microsoft Rocketbox avatars whose 21-bone runtime pose system eliminates A-pose artifacts and connects the crossing cyclist cleanly to her bicycle handlebar.',
          },
          {
            title: 'Coherent Japanese Town Details',
            desc: 'Features sloped Shiomi-zaka asphalt, flush storm grates, white ceramic pole insulators with catenary spans, AC conduits, kawara roofs, and a Seto Inland Sea GLSL ocean horizon with a bobbing ferry.',
          },
          {
            title: 'Honest Engine Optimization',
            desc: 'Runs cleanly in Chromium via KTX2 Basis transcoding, frustum-safe skinned meshes, contact AO discs/strips, and configurable Low/Medium/High/Best quality presets.',
          },
        ],
        highlight: 'Verified across 18 multi-angle Playwright WebGL2 screenshots with zero console or page errors.',
      },
      {
        number: '02',
        title: 'Interactive Interiors, Economy & 35mm Photography',
        description: 'Beyond strolling the sloped town, visitors can step inside warm walnut-and-subway-tile interiors, brew pour-over coffee, inspect postcards up close, pet the grooming wall cat, and capture custom framed photographs.',
        points: [
          {
            title: 'Kissa Shione Pour-Over Ritual',
            desc: 'Three-step interactive brewing flow (paper filter, coffee grounds, hold-to-pour gooseneck kettle) aligned over the ceramic dripper with rising steam wisps and procedural pour audio.',
          },
          {
            title: 'Tsubame Stationery & Yen Economy',
            desc: 'Manage a ¥3,000 wallet across cafe items (¥350–¥550), postcards (¥150–¥180), field notebooks (¥480), and the glowing street vending machine (¥130).',
          },
          {
            title: 'Persistent 35mm Photo Album',
            desc: 'Press F to frame shots across 24–85 mm focal lengths with ±EV adjustment, save captures directly to localStorage, edit captions, and export JPEGs anytime.',
          },
        ],
        highlight: 'Open-source repository includes full asset attribution (MIT Rocketbox, CC-BY-4.0 Objaverse, CC0 Poly Haven) and Vercel deployment config.',
      },
    ],
    nextProjectId: 'fern-room-3d',
    nextProjectTitle: 'Fern Room · 3D Walkthrough',
    externalLink: 'https://hanami-harunagi-3d.vercel.app',
    externalLinkLabel: 'Launch 3D Game Live',
    githubUrl: 'https://github.com/sunny1256777-cloud/hanami-harunagi-3d',
  },
  'fern-room-3d': {
    id: 'fern-room-3d',
    title: 'Fern Room — Botanical 3D Walkthrough',
    subtitle: 'Zero-dependency WebGL2 3D bedroom walkthrough lit by baked global illumination, fairy lights, and a warm desk lamp — featuring procedural botanical textiles, planar floor reflections, Warm/Reading light modes, 56-second Auto Tour, stereoscopic VR Box gaze walking, and lossless 3840×2160 4K PNG photo capture.',
    client: 'Personal Interior & Spatial WebGL2 Showcase',
    year: '2026',
    discipline: 'WebGL2 · Baked Global Illumination · Planar Reflections · VR',
    tags: 'WebGL2 Interior · 4K & VR',
    gradient: 'bg-gradient-to-br from-[#2b3424] via-[#1c2117] to-[#0c0f0a]',
    poster: '/fern-room-3d.png',
    metrics: [
      { value: '3840×2160', label: 'Lossless 4K PNG Frame Export' },
      { value: '4 Presets', label: 'Room, Study, Bed & Window Views' },
      { value: 'VR Box', label: 'Gyroscope & 1.5s Gaze Teleportation' },
    ],
    role: '3D Graphics Engineer & Interactive Interior Designer',
    scope: ['Raw WebGL2 Pipeline', 'Baked GI Lightmapping', 'Planar FBO Reflections', 'Procedural Cloth & Wood', 'Stereoscopic VR Box'],
    contributions: [
      'Constructed a self-contained single-file WebGL2 3D bedroom featuring green sheer curtains with fairy lights, hanging foliage vines, leafy bedding, wooden study desk with laptop and lamp, woven round rug, and motivational wall art.',
      'Combined precomputed vertex global illumination lightmaps with ACES filmic tone mapping, soft bulb halos (27 fairy-light points + desk lamp glow), and an instant Warm light / Reading light ambiance switcher.',
      'Implemented mipmapped offscreen FBO planar reflections across the tiled ceramic floor alongside procedural wood grain, woven cord rug ridges, and stitched botanical bedsheet shaders.',
      'Built desktop (drag + WASD/arrow keys + floor click) and mobile (touch joystick) locomotion with obstacle collision bounds, 56s Auto Tour, Fast/Detail/4K quality presets, and dual-eye VR Box mode with 1.5s gaze teleportation.',
    ],
    chapters: [
      {
        number: '01',
        title: 'Warm Botanical Lighting & Procedural Interior Materials in Zero-Dependency WebGL2',
        description: 'Achieving cozy indoor atmosphere at instant load speed without external 3D asset packs or frameworks by pairing compact baked lightmaps with rich fragment-shader surface detail and Canvas-synthesized prints.',
        points: [
          {
            title: 'Baked GI + Dynamic Warm/Reading Switch',
            desc: 'Blends warm tungsten bounce light and 27 glowing fairy bulbs with a cooler balanced Reading light state inside an ACES filmic tonemapper.',
          },
          {
            title: 'Planar Tile Reflections & Tactile Shaders',
            desc: 'Renders a mirrored pass to an offscreen FBO texture for subtle ceramic floor reflections alongside woven twine rug normals, wood grain, and botanical canvas prints.',
          },
        ],
        highlight: 'Loads near-instantly as a single static HTML file while delivering crisp 4K (3840×2160) offscreen renders.',
      },
      {
        number: '02',
        title: 'Seamless Cross-Device Walkthrough & Cardboard VR Box Mode',
        description: 'Designed to feel effortless across mouse/keyboard, touchscreens, and mobile VR viewers with smooth Hermite camera touring and collision-aware movement.',
        points: [
          {
            title: 'Smart Collision & Presets',
            desc: 'Prevents walking into furniture bounds across Room, Study, Bed, and Window presets or during the 56-second Auto Tour.',
          },
          {
            title: 'Stereoscopic Gaze & Gyroscope VR',
            desc: 'Splits the WebGL2 framebuffer into calibrated dual eyes with DeviceOrientation tracking and a 1.5-second circular reticle for hands-free floor teleportation.',
          },
        ],
        highlight: 'Live on Vercel and integrated directly into the unified Blender Design 8-World hub.',
      },
    ],
    nextProjectId: 'tidepost-3d',
    nextProjectTitle: 'Tidepost (青凪) — Aonagi, Japan 3D Coastal Life Game',
    externalLink: 'https://fern-room-3d.vercel.app',
    externalLinkLabel: 'Launch 3D Scene Live',
    githubUrl: 'https://github.com/sunny1256777-cloud/fern-room-3d',
  },

  'tidepost-3d': {
    id: 'tidepost-3d',
    title: 'Tidepost (青凪) — Aonagi, Japan 3D Coastal Life Game',
    subtitle: 'A completely self-contained, single-file 3.98 MB WebGL2 coastal Japanese town & cozy life simulator with zero external CDN dependencies — featuring 19 destinations, a rideable train & bicycle, Mugi Coffee barista shifts, home kitchen garden, customizable postcards, dynamic day-night & rain weather, 1P/3P camera modes, and mobile touch controls.',
    client: 'Interactive 3D Coastal Life Game',
    year: '2026',
    discipline: 'Raw WebGL2 · Single-File Engine · Cozy Sim',
    tags: '3D Coastal Game · Zero-CDN WebGL2',
    gradient: 'bg-gradient-to-br from-[#16383c] via-[#122e32] to-[#08171c]',
    poster: '/tidepost-3d.png',
    metrics: [
      { value: '3.98 MB', label: 'Single Zero-CDN Self-Contained HTML' },
      { value: '19 Spots', label: 'Town, Shrine, Pier, Park & 3 Stations' },
      { value: '1P / 3P', label: 'Walk, Train, Bike, Jobs & Camera' },
    ],
    role: '3D Game Designer & WebGL2 Engineer',
    scope: ['Raw WebGL2 Engine', 'Embedded Character Textures', 'Day/Night & Rain Sky', 'Economy & Mini-Jobs', 'Postcard Canvas Studio'],
    contributions: [
      'Engineered an entire cozy coastal Japanese town (青凪 / Aonagi) inside a single portable 3.98 MB HTML file with zero external URLs or runtime network fetches, embedding all geometry, shaders, textures, character maps, audio, and UI locally.',
      'Built 19 interconnected destinations across Sakura Street, Rail Crossing, Mugi Coffee, Ao Stationery, My Home & Kitchen Garden, Minato Market, Lookout Shrine, Red Postbox, Fishing Pier (with Mt. Fuji vista), Blossom Park, East Beach, twin lighthouses, and 3 coastal train stations.',
      'Implemented full cozy-life loops: ride the coastal train between Aonagi, Westhaven, and East Garden; cycle around town; plant & harvest tomatoes; cook Onigiri, Bento, Milk Coffee, and Buttered Toast; work 3-order barista shifts at Mugi Coffee; and run deliveries for Minato Market.',
      'Created Ao Stationery customizable postcards (choose built-in prints or your own snapped in-game photos, write a personal note, flip & save PNGs, then mail at the red pier postbox) alongside a 6-memory Travel Journal.',
      'Paired real-time Dawn/Day/Sunset/Night transitions and automatic rain showers with desktop WASD controls, mobile touch joystick + Run toggle, First/Third-person switching (V), camera zoom (F), and local photo album persistence.',
    ],
    chapters: [
      {
        number: '01',
        title: 'Everything in One Instant-Loading 3.98 MB File',
        description: 'Unlike asset-heavy web games that stall waiting on dozens of network requests, Tidepost packs its entire WebGL2 engine, world, embedded character textures, soundscape, and interface inside a single HTML file that opens instantaneously from any browser or CDN.',
        points: [
          {
            title: 'Zero External Runtime Fetches',
            desc: 'All geometry, procedural materials, sky domes, and compressed base64 character textures live inside index.html for instant, reliable loading anywhere.',
          },
          {
            title: '19 Explorable Coastal Destinations',
            desc: 'Move seamlessly on foot, bicycle, or coastal train across Sakura Street, Fishing Pier, Lookout Shrine, Mugi Coffee, Minato Market, Blossom Park, and twin lighthouses.',
          },
          {
            title: 'Desktop & Mobile Ergonomics',
            desc: 'Switches cleanly between keyboard/mouse (WASD, E, V, I, M, T, F, P) and a responsive mobile touch joystick with Run toggle and camera UI.',
          },
        ],
        highlight: 'Verified across multiple Playwright WebGL2 views (title, Sakura Street, train crossing, Lookout Shrine, Fishing Pier, Mugi Coffee) with zero console or page errors.',
      },
      {
        number: '02',
        title: 'Cozy Life Systems, Economy & Postcard Memories',
        description: 'Beyond sightseeing beneath Mt. Fuji and drifting sakura petals, players build a daily seaside routine earning yen, cooking meals, photographing Aonagi, and mailing postcards home.',
        points: [
          {
            title: 'Jobs, Gardening & Cooking',
            desc: 'Prepare 3-step drinks during Mugi Coffee shifts, handle Minato Market stock runs, grow tomatoes in your kitchen garden, and cook energizing meals.',
          },
          {
            title: 'Photo-to-Postcard Pipeline',
            desc: 'Snap in-game photos with adjustable zoom in camera mode (F), place any photo directly onto an Ao Stationery postcard front, write a note, export PNGs, and post it by the pier.',
          },
          {
            title: 'Dynamic Weather & Mood Cycle',
            desc: 'Cycles through Dawn, Day, Sunset, and Night skies (~11-minute day) with automatic rain showers and instant time-of-day overrides via the T weather menu.',
          },
        ],
        highlight: 'Deployed live on Vercel (tidepost-3d.vercel.app) and linked directly inside the Blender Design 8-World hub.',
      },
    ],
    nextProjectId: 'blender-design',
    nextProjectTitle: 'Blender Design — Interactive 3D & ArchViz Studio',
    externalLink: 'https://tidepost-3d.vercel.app',
    externalLinkLabel: 'Launch 3D Game Live',
    githubUrl: 'https://github.com/sunny1256777-cloud/tidepost-3d',
  },
};
