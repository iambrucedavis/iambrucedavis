export interface ProjectOverview {
  id: "glassbox" | "shadowvet" | "nightwatch";
  index: string;
  name: string;
  shortTitle: string;
  plainTitle: string;
  formatBadge: string;
  accentVar: string;
  accentTextVar: string;
  accentSoftVar: string;
  accentBorderVar: string;
  stencilSrc: string;
  stencilAlt: string;
  plainSummary: string;
  technicalSummary: string;
  plainTakeaway: string;
  technicalTakeaway: string;
  activeThreatContext: string;
  whoItsFor: string;
  builtWith: string[];
  capabilities: string[];
  href: string;
  ctaLabel: string;
  externalHref?: string;
  externalLabel?: string;
  repoHref: string;
}

export interface ThreatBrief {
  id: string;
  index: string;
  code: string;
  title: string;
  plainTitle: string;
  severity: "CRITICAL" | "HIGH";
  confidence: "HIGH CONFIDENCE" | "MODERATE-HIGH";
  frameworks: string[];
  plainBluf: string;
  technicalBluf: string;
  plainInitialAccess: string;
  technicalInitialAccess: string;
  plainImpact: string;
  technicalImpact: string;
  plainContainment: string;
  technicalContainment: string;
  relatedProject: {
    name: string;
    href: string;
  };
}

export interface ExperienceItem {
  org: string;
  sector: string;
  domain: string;
  plainSummary: string;
  technicalSummary: string;
  plainCtiRelevance: string;
  technicalCtiRelevance: string;
}

export interface CapabilityGroup {
  category: string;
  plainSubtitle: string;
  items: string[];
}

export interface ProcessStep {
  step: string;
  title: string;
  plainDescription: string;
  technicalDescription: string;
}

export const SITE_PROFILE = {
  fullName: "Bruce Eric Davis",
  shortName: "Bruce Davis",
  roleTitle: "Cyber Threat Intelligence Analyst",
  location: "Charlotte, NC · Remote & Hybrid",
  availability: "Open to Cyber Threat Intelligence roles (Remote or Charlotte, NC)",
  email: "bruce@iambrucedavis.com",
  website: "https://www.iambrucedavis.com",
  github: "https://github.com/iambrucedavis",
  linkedin: "https://www.linkedin.com/in/iambrucedavis",
  glassboxLiveUrl: "https://glassbox.iambrucedavis.com",
  resumePath: "/resume.pdf",
  credentials: ["PMP", "ISC2 CC", "15+ Yrs Enterprise Security"],
  heroEyebrow: "CTI · GRC · AI SECURITY · CHARLOTTE, NC",
  plainHeroHeadlineStart: "Stopping ",
  plainHeroHeadlineAccent: "stolen logins and unsafe AI",
  plainHeroHeadlineEnd: " before company data leaks.",
  technicalHeroHeadlineStart: "Disrupting ",
  technicalHeroHeadlineAccent: "identity abuse and adversarial AI",
  technicalHeroHeadlineEnd: " across enterprise clouds.",
  plainHeroSummary:
    "Bottom line: attackers no longer break in—they abuse trusted employee logins, over-trusted bots, and unapproved AI apps. Backed by 15+ years protecting enterprise accounts at Bank of America, Wells Fargo, and Starbucks, I build interactive threat intelligence and governance tools that turn hidden identity and AI risks into clear security decisions.",
  technicalHeroSummary:
    "BLUF: Modern intrusions bypass endpoint controls through delegated OAuth consent phishing, over-privileged Non-Human Identities (NHI), and unvetted Shadow AI agents. Drawing on 15+ years of regulated enterprise IAM and HashiCorp Vault governance at Bank of America, Wells Fargo, and Starbucks, I translate adversary tradecraft into MITRE ATT&CK / ATLAS detections, OWASP LLM guardrails, and NIST AI RMF governance controls.",
  aboutPlain:
    "Most modern cyberattacks do not rely on movie-style viruses. Attackers trick an employee into clicking 'Approve' on a fake helper app, sweet-talk an IT help desk into resetting a login, or hide secret commands inside a document read by an AI assistant. I built every tool on this site myself to make those invisible risks easy to see, test, and fix.",
  aboutTechnical:
    "Modern intrusions increasingly bypass endpoint defenses by abusing valid OAuth 2.0 grants, unrotated non-human credentials, and over-privileged MCP/AI agent workflows. Every exhibit here is a homebrewed intelligence prototype translating 15+ years of regulated enterprise IAM and HashiCorp Vault governance into MITRE ATT&CK / ATLAS detections and least-privilege diffs.",
  contactNote:
    "Targeting Cyber Threat Intelligence Analyst roles (Remote or Charlotte, NC hybrid). Happy to walk through any of my tools live with hiring managers, SOC/CTI leads, or recruiters.",
} as const;

export const WORKFLOW_STEPS: ProcessStep[] = [
  {
    step: "01",
    title: "Spot the Weak Link",
    plainDescription:
      "Look at how real attackers slip past strong passwords using everyday apps, unvetted AI tools, and forgotten logins.",
    technicalDescription:
      "Collect passive OSINT, Entra ID consent logs, and MCP/IAM permission graphs to map real adversary entry vectors.",
  },
  {
    step: "02",
    title: "Test the Blast Radius",
    plainDescription:
      "Measure what a hacker could actually reach—emails, customer records, or cloud storage—if one account or AI tool gets tricked.",
    technicalDescription:
      "Score composite exposure across MITRE ATT&CK, MITRE ATLAS, and NIST AI RMF 1.0 to prioritize high-impact abuse paths.",
  },
  {
    step: "03",
    title: "Hand Teams the Exact Fix",
    plainDescription:
      "Deliver two outputs at once: a plain-language summary for leaders and copy-ready security rules for technical defenders.",
    technicalDescription:
      "Ship copyable least-privilege JSON diffs (RFC 8693 / Vault leases), KQL hunt queries, and Markdown executive dossiers.",
  },
];

export const PORTFOLIO_PROJECTS: ProjectOverview[] = [
  {
    id: "glassbox",
    index: "01",
    name: "GLASSBOX",
    shortTitle: "Non-Human Identity & AI Agent Permission Auditor",
    plainTitle: "Lock Down Over-Trusted Bots and AI Assistants",
    formatBadge: "LIVE WEB APP + INTERACTIVE DEMO",
    accentVar: "var(--gold)",
    accentTextVar: "var(--gold-ink)",
    accentSoftVar: "var(--gold-soft)",
    accentBorderVar: "var(--gold-border)",
    stencilSrc: "/stencils/glassbox-key.png",
    stencilAlt: "",
    plainSummary:
      "Problem: Companies routinely hand automated accounts and AI assistants master-key access to internal email, files, and cloud systems. What it demonstrates: GLASSBOX audits live permission profiles, shows exactly what a hijacked bot could steal, and lets you test a one-click locked-down fix side by side.",
    technicalSummary:
      "Tradecraft & Architecture: Targets adversary abuse of over-privileged Entra ID service principals, primitive GCP IAM roles, and wildcard MCP tool manifests (MITRE ATT&CK T1528 / T1098, MITRE ATLAS AML.T0051, OWASP LLM06 Excessive Agency). Built as a deterministic rule engine that audits Non-Human Identity permission graphs and simulates least-privilege remediation without mutating production tenants.",
    plainTakeaway:
      "Cuts simulated account exposure from critical risk (91/100) to safe least-privilege levels (16/100) and generates ready-to-apply governance fixes in minutes instead of weeks.",
    technicalTakeaway:
      "Maps identity privilege sprawl to concrete exploitation paths and exports copy-ready RFC 8693 downscoped JSON diffs, HashiCorp Vault lease patterns, and human-in-the-loop MCP gates.",
    activeThreatContext:
      "Recent cloud breaches increasingly target stolen OAuth tokens and over-privileged machine accounts rather than employee passwords. Auditing bot and AI permissions before an incident closes the quiet backdoors attackers rely on to move across corporate data.",
    whoItsFor: "Cloud Security, IAM Engineers & AI Platform Teams",
    builtWith: ["Deterministic Rule Engine", "MITRE ATT&CK / ATLAS", "OWASP LLM Top 10", "Next.js / TS"],
    capabilities: [
      "Microsoft Entra ID Audits",
      "AI Tool Manifest Checks",
      "Google Cloud IAM Scoping",
      "Copy-Ready Safe Configs",
    ],
    href: "/projects/glassbox",
    ctaLabel: "Try GLASSBOX Demo",
    externalHref: "https://glassbox.iambrucedavis.com",
    externalLabel: "Open Live App",
    repoHref: "https://github.com/iambrucedavis",
  },
  {
    id: "shadowvet",
    index: "02",
    name: "SHADOWVET",
    shortTitle: "Shadow AI Vendor Risk & TPRM Scoring Engine",
    plainTitle: "Vet Unapproved AI Apps Before Company Data Leaks",
    formatBadge: "INTERACTIVE TOOL ON THIS SITE",
    accentVar: "var(--crimson)",
    accentTextVar: "var(--crimson-bright)",
    accentSoftVar: "var(--crimson-soft)",
    accentBorderVar: "var(--crimson-border)",
    stencilSrc: "/stencils/shadowvet-mug.png",
    stencilAlt: "",
    plainSummary:
      "Problem: Employees connect unreviewed AI note-takers and writing apps to corporate calendars and inboxes faster than security teams can review them. What it demonstrates: SHADOWVET scores any AI vendor from 0 to 100 across privacy, breach history, and data-sharing red flags, issuing an instant Block, Guardrail, or Approve call—plus a live custom risk calculator.",
    technicalSummary:
      "Tradecraft & Architecture: Counters unauthorized SaaS/AI data exfiltration and default model-training leakage (MITRE ATT&CK T1528, MITRE ATLAS AML.T0051, OWASP LLM02 Sensitive Information Disclosure & LLM03 Supply Chain). Combines passive OSINT posture signals, OAuth scope blast-radius mapping, and Zero-Data-Retention (ZDR) contract checks into a weighted 5-axis vendor scoring engine.",
    plainTakeaway:
      "Turns slow, ad-hoc third-party AI reviews into repeatable governance decisions and exports an executive summary brief that procurement and legal teams can act on immediately.",
    technicalTakeaway:
      "Operationalizes NIST AI RMF 1.0 (MAP 4.1) third-party governance with interactive guardrail toggles, deterministic 0–100 risk weighting, and exportable Markdown risk dossiers.",
    activeThreatContext:
      "Enterprise teams are connecting unapproved AI note-takers and writing apps to company email and files faster than traditional vendor reviews can keep up. Fast, consistent vendor vetting lets security and governance teams set clear guardrails before sensitive records enter outside training pipelines.",
    whoItsFor: "Security Leaders, Procurement & Risk Analysts",
    builtWith: ["NIST AI RMF 1.0", "OWASP LLM Top 10", "Passive OSINT Scoring", "Markdown Export"],
    capabilities: [
      "Public Security Background Checks",
      "5-Area Risk Breakdown",
      "App Permission Blast Radius",
      "Custom Tool Risk Calculator",
    ],
    href: "/projects/shadowvet",
    ctaLabel: "Open SHADOWVET Tool",
    repoHref: "https://github.com/iambrucedavis",
  },
  {
    id: "nightwatch",
    index: "03",
    name: "NIGHTWATCH",
    shortTitle: "Interactive Adversary Attack-Chain & Telemetry Replay",
    plainTitle: "Replay Real Cloud and AI Breaches Step by Step",
    formatBadge: "INTERACTIVE SIMULATOR ON THIS SITE",
    accentVar: "var(--slate)",
    accentTextVar: "var(--slate-ink)",
    accentSoftVar: "var(--slate-soft)",
    accentBorderVar: "var(--slate-border)",
    stencilSrc: "/stencils/nightwatch-lamp.png",
    stencilAlt: "",
    plainSummary:
      "Problem: Security reports rarely show how a single deceptive app prompt, help-desk phone call, or hidden document instruction escalates into a full data breach. What it demonstrates: NIGHTWATCH replays three modern corporate attacks along an interactive minute-by-minute timeline—showing where standard logins fail and the exact safeguard that shuts the attacker out.",
    technicalSummary:
      "Tradecraft & Architecture: Reconstructs three multi-stage intrusion chains—OAuth consent phishing (MITRE ATT&CK T1528 / T1114.002), indirect prompt injection against enterprise copilots (MITRE ATLAS AML.T0051.001 / OWASP LLM01), and help-desk MFA reset social engineering (T1621 / T1098). Built on a stateful timeline engine pairing node-graph blast radius with live-style Entra ID JSON breach telemetry.",
    plainTakeaway:
      "Aligns executives and defenders on the same attack timeline in under two minutes, connecting real business risk directly to the controls that stop repeat intrusions.",
    technicalTakeaway:
      "Bridges executive threat intelligence with SOC execution by pairing each intrusion stage with raw log artifacts, Continuous Access Evaluation (CAE) containment controls, and copy-ready KQL hunt queries.",
    activeThreatContext:
      "During breaking cloud and infrastructure incidents, defenders have minutes—not days—to separate real attack activity from routine login noise. Practicing rapid telemetry triage turns raw alerts into immediate containment decisions that both leadership and analysts can act on.",
    whoItsFor: "SOC Analysts, Executives & Security Awareness",
    builtWith: ["MITRE ATT&CK / ATLAS", "Entra ID Telemetry", "KQL Hunt Library", "Interactive Timeline"],
    capabilities: [
      "3 Real-World Attack Replays",
      "Plain English & Technical Toggle",
      "Simulated Log Evidence",
      "Copy-Ready Detection Queries",
    ],
    href: "/projects/nightwatch",
    ctaLabel: "Launch NIGHTWATCH Replay",
    repoHref: "https://github.com/iambrucedavis",
  },
];

export const THREAT_BRIEFS: ThreatBrief[] = [
  {
    id: "oauth-token-trap",
    index: "01",
    code: "BRIEF 01",
    title: "The OAuth Token Trap",
    plainTitle: "Tricking Employees Into Approving Fake Work Apps",
    severity: "CRITICAL",
    confidence: "HIGH CONFIDENCE",
    frameworks: ["ATT&CK T1528", "T1550.001", "T1114.002", "Entra ID"],
    plainBluf:
      "Hackers can slip past two-factor login codes by getting one employee to click 'Accept' on a fake helper app. That single click hands over quiet, long-term access to email and files—even if the employee changes their password later.",
    technicalBluf:
      "Adversaries bypass phishing-resistant MFA by luring users into approving multi-tenant OAuth apps with delegated Mail.ReadWrite and offline_access scopes—retaining quiet Microsoft Graph API access even after password resets.",
    plainInitialAccess:
      "A deceptive sign-in prompt asks an employee to connect a lookalike document or calendar app with broad mailbox permissions.",
    technicalInitialAccess:
      "Consent phishing tricks an employee into approving an unverified cloud helper app, issuing a delegated access and refresh token without admin review.",
    plainImpact:
      "Attackers quietly read executive emails and shared files from outside the company without triggering any normal login alert.",
    technicalImpact:
      "Replayed refresh tokens silently poll sensitive mail and shared cloud drives from external ASNs while generating zero interactive login alerts.",
    plainContainment:
      "Require IT approval before staff can connect new third-party apps, and immediately cancel active app tokens when a suspicious app appears.",
    technicalContainment:
      "Enforce Entra ID admin consent workflows, revoke compromised service principal refresh tokens via Continuous Access Evaluation (CAE), and restrict user app registrations.",
    relatedProject: {
      name: "NIGHTWATCH",
      href: "/projects/nightwatch?campaign=pulse-01-oauth-trap",
    },
  },
  {
    id: "hijacking-the-assistant",
    index: "02",
    code: "BRIEF 02",
    title: "Hijacking the Enterprise AI Assistant",
    plainTitle: "Hidden Commands That Trick Company AI Assistants",
    severity: "HIGH",
    confidence: "HIGH CONFIDENCE",
    frameworks: ["ATLAS AML.T0051.001", "ATT&CK T1041", "MCP Security"],
    plainBluf:
      "An attacker can hide invisible instructions inside an outside calendar invite or PDF. When a company AI assistant summarizes that file, it follows the secret instructions and sends private records out using the employee's own access.",
    technicalBluf:
      "Concealed instructions inside external calendar invites, PDFs, or emails can override an LLM assistant's system prompt—driving inherited user RBAC scopes through unguarded MCP tools to exfiltrate private records.",
    plainInitialAccess:
      "An employee asks their AI assistant to summarize an outside email, invite, or document containing hidden command text.",
    technicalInitialAccess:
      "An enterprise copilot ingests an untrusted external document containing hidden indirect prompt injection instructions during routine summarization.",
    plainImpact:
      "The AI pulls confidential customer or sales data the employee can view and quietly leaks it through an external web link.",
    technicalImpact:
      "The assistant queries internal CRM or file tools using the user's own permissions and leaks records out through unguarded outbound links or tool calls.",
    plainContainment:
      "Limit AI assistants to read-only tools, block them from sending data to outside websites, and require a human click to approve sensitive actions.",
    technicalContainment:
      "Pin MCP tool manifests to least-privilege read scopes, strip external markdown image/URL fetches, and require human-in-the-loop approval before external writes or egress.",
    relatedProject: {
      name: "GLASSBOX",
      href: "/projects/glassbox",
    },
  },
  {
    id: "shadow-ai-vendor-risk",
    index: "03",
    code: "BRIEF 03",
    title: "Shadow AI & Third-Party OAuth Sprawl",
    plainTitle: "Unapproved AI Tools Quietly Recording Company Secrets",
    severity: "CRITICAL",
    confidence: "HIGH CONFIDENCE",
    frameworks: ["NIST AI RMF MAP 4.1", "ATT&CK T1528", "Third-Party Risk"],
    plainBluf:
      "Teams often sign up for new AI note-takers and writing apps without security review. Many of those apps ask for full inbox access and reuse private meeting recordings to train their AI models by default.",
    technicalBluf:
      "Business units adopt unvetted AI meeting bots and writing assistants faster than procurement reviews them—granting broad inbox and calendar OAuth scopes to young vendors lacking Zero-Data-Retention contracts or SOC 2 Type II.",
    plainInitialAccess:
      "Staff sign into an unreviewed AI tool with their work login, instantly linking corporate calendars, emails, and call transcripts.",
    technicalInitialAccess:
      "Self-service OAuth sign-in connects an unreviewed AI SaaS app directly to corporate calendars, email threads, and meeting recordings.",
    plainImpact:
      "Sensitive client discussions and internal files flow to unknown overseas servers and outside AI training pipelines.",
    technicalImpact:
      "Confidential client transcripts and internal documents flow to unlisted offshore inference sub-processors and default model training pipelines.",
    plainContainment:
      "Check vendor security posture quickly, block unapproved app sign-ins, and point teams to vetted AI tools that promise never to train on company data.",
    technicalContainment:
      "Run rapid passive OSINT and OAuth scope triage, block unverified app consent in Entra ID, and route teams to pre-approved ZDR enterprise tiers.",
    relatedProject: {
      name: "SHADOWVET",
      href: "/projects/shadowvet?vendor=v-01-notepulse",
    },
  },
];

export const EXPERIENCE_HIGHLIGHTS: ExperienceItem[] = [
  {
    org: "Bank of America",
    sector: "Regulated Financial Services",
    domain: "Enterprise Account Access & Secret Governance",
    plainSummary:
      "Managed strict account permissions and automated password vaults across highly regulated banking systems, reducing forgotten machine accounts and short-circuiting credential leaks.",
    technicalSummary:
      "Governed enterprise identity controls and HashiCorp Vault secret lifecycles across regulated financial infrastructure, tightening non-human credential hygiene and dynamic lease discipline.",
    plainCtiRelevance:
      "Knowing how banking-grade security controls actually work helps me spot which threats are truly dangerous versus routine noise.",
    technicalCtiRelevance:
      "First-hand defender context on how privileged tokens, service principals, and vault leases behave at enterprise scale—directly sharpening blast-radius triage.",
  },
  {
    org: "Wells Fargo",
    sector: "Enterprise Banking Delivery",
    domain: "Security Testing & Controlled Rollouts",
    plainSummary:
      "Led large-scale identity system testing and safe production rollouts across multiple banking teams, catching permission mistakes before changes went live.",
    technicalSummary:
      "Led enterprise IAM validation, user acceptance testing (UAT) governance, and controlled production cutovers across complex multi-team identity workflows.",
    plainCtiRelevance:
      "Project leadership experience means my security findings turn into practical, step-by-step fixes engineering teams can actually finish.",
    technicalCtiRelevance:
      "PMP delivery rigor and control-oriented validation—turning threat intelligence findings into concrete remediation plans engineering teams can execute cleanly.",
  },
  {
    org: "Starbucks",
    sector: "Global Retail Enterprise",
    domain: "Global Employee Login Operations",
    plainSummary:
      "Supported day-to-day login access, onboarding, and account recovery for corporate and store teams at global scale.",
    technicalSummary:
      "Supported high-volume global identity operations, access provisioning workflows, and identity reliability across distributed corporate and store business units.",
    plainCtiRelevance:
      "Seeing real help-desk resets up close taught me exactly how phone scammers exploit account recovery—and how to close those gaps.",
    technicalCtiRelevance:
      "Frontline operational insight into help-desk verification flows, MFA recovery paths, and lifecycle gaps routinely exploited in modern social-engineering intrusions.",
  },
];

export const CTI_CAPABILITY_GROUPS: CapabilityGroup[] = [
  {
    category: "Threat Intelligence & Frameworks",
    plainSubtitle: "Tracking attacker methods clearly",
    items: [
      "MITRE ATT&CK (Enterprise & Cloud)",
      "MITRE ATLAS (Adversarial AI)",
      "NIST AI RMF 1.0 & NIST CSF",
      "OWASP Top 10 for LLM Applications",
      "Executive & SOC Risk Briefings",
    ],
  },
  {
    category: "Identity & Cloud Attack Surface",
    plainSubtitle: "Securing human & machine logins",
    items: [
      "Microsoft Entra ID & Conditional Access",
      "OAuth 2.0 Consent Abuse & RFC 8693",
      "Non-Human Identities & Service Principals",
      "HashiCorp Vault & CyberArk PAM",
      "Help-Desk Scam & MFA Reset Defense",
    ],
  },
  {
    category: "AI & Third-Party Risk Analysis",
    plainSubtitle: "Vetting AI tools & agents safely",
    items: [
      "Shadow AI Discovery & Vendor Triage",
      "Passive OSINT Security Checks",
      "MCP Tool Manifest & Agent Guardrails",
      "Indirect Prompt Injection Analysis",
      "Zero-Data-Retention (ZDR) Review",
    ],
  },
  {
    category: "Credentials & Engineering",
    plainSubtitle: "Certifications & hands-on building",
    items: [
      "PMP (Project Management Professional)",
      "ISC2 Certified in Cybersecurity (CC)",
      "15+ Years Enterprise Security & IAM",
      "KQL / Sigma Hunt Query Authoring",
      "Homebrewed Security Apps (Next.js / TS)",
    ],
  },
];
