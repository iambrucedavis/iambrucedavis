export interface ProjectOverview {
  id: "glassbox" | "shadowvet" | "nightwatch";
  index: string;
  name: string;
  shortTitle: string;
  status: string;
  accentHex: string;
  accentInkHex: string;
  stencilSrc: string;
  stencilAlt: string;
  summary: string;
  ctiFocus: string;
  capabilities: string[];
  href: string;
  ctaLabel: string;
  externalHref?: string;
  externalLabel?: string;
}

export interface ThreatBrief {
  id: string;
  index: string;
  code: string;
  title: string;
  severity: "CRITICAL" | "HIGH";
  confidence: "HIGH CONFIDENCE" | "MODERATE-HIGH";
  frameworks: string[];
  bluf: string;
  initialAccess: string;
  impact: string;
  containment: string;
  relatedProject: {
    name: string;
    href: string;
  };
}

export interface ExperienceItem {
  org: string;
  sector: string;
  domain: string;
  summary: string;
  ctiRelevance: string;
}

export interface CapabilityGroup {
  category: string;
  items: string[];
}

export const SITE_PROFILE = {
  fullName: "Bruce Eric Davis",
  shortName: "Bruce Davis",
  roleTitle: "Cyber Threat Intelligence Analyst",
  location: "Charlotte, NC · Remote & Hybrid",
  email: "bruce@iambrucedavis.com",
  website: "https://www.iambrucedavis.com",
  github: "https://github.com/iambrucedavis",
  linkedin: "https://www.linkedin.com/in/iambrucedavis",
  glassboxLiveUrl: "https://glassbox.iambrucedavis.com",
  resumePath: "/resume.pdf",
  credentials: ["PMP", "ISC2 CC", "15+ Yrs Enterprise IAM"],
  heroEyebrow: "CYBER THREAT INTELLIGENCE ANALYST · CHARLOTTE, NC",
  heroHeadline:
    "Exposing how adversaries abuse enterprise identities and AI.",
  heroSummary:
    "Backed by 15+ years defending enterprise IAM across Bank of America, Wells Fargo, and Starbucks, I investigate OAuth consent phishing, non-human privilege sprawl, and Shadow AI supply-chain risk—translating complex intrusions into detection-ready SOC intelligence and executive risk briefs.",
  contactNote:
    "Targeting Cyber Threat Intelligence Analyst roles (Remote or Charlotte, NC hybrid). Open to conversations with hiring managers, SOC/CTI leads, and security recruiters.",
} as const;

export const PORTFOLIO_PROJECTS: ProjectOverview[] = [
  {
    id: "glassbox",
    index: "01",
    name: "GLASSBOX",
    shortTitle: "Cloud & AI Permission Exposure Auditor",
    status: "LIVE AUDIT APP",
    accentHex: "#F59E0B",
    accentInkHex: "#FBBF24",
    stencilSrc: "/stencils/glassbox-key.png",
    stencilAlt:
      "Stencil illustration of a skeleton key taped to a wall with a gold crown tag representing over-privileged admin keys",
    summary:
      "Audits non-human identities, Entra ID service principals, GCP IAM bindings, and MCP tool manifests to uncover wildcard admin access and stale credentials before attackers exploit them.",
    ctiFocus:
      "Maps identity privilege sprawl to MITRE ATT&CK & ATLAS abuse paths with concrete RFC 8693 and least-privilege remediation diffs.",
    capabilities: [
      "Entra ID Service Principals",
      "MCP Tool Manifests",
      "GCP IAM Least-Privilege",
      "OAuth / RFC 8693 Scoping",
    ],
    href: "/projects/glassbox",
    ctaLabel: "Inspect Case Study",
    externalHref: "https://glassbox.iambrucedavis.com",
    externalLabel: "Launch Live App",
  },
  {
    id: "shadowvet",
    index: "02",
    name: "SHADOWVET",
    shortTitle: "Shadow AI & SaaS Vendor Risk Dossier",
    status: "INTERACTIVE RISK DOSSIER",
    accentHex: "#EF233C",
    accentInkHex: "#FF3B52",
    stencilSrc: "/stencils/shadowvet-mug.png",
    stencilAlt:
      "Stencil illustration of an office coffee mug casting a crimson octopus shadow reaching toward a cloud, representing unvetted Shadow AI tools",
    summary:
      "Evaluates unvetted AI and SaaS tools before employee OAuth grants leak company data—combining external OSINT posture signals, OAuth blast radius, and Zero-Data-Retention checks into live BLOCK, GUARDRAIL, or APPROVE dossiers.",
    ctiFocus:
      "Quantifies third-party AI supply-chain exposure across 5 weighted risk axes and exports executive Markdown briefs aligned with NIST AI RMF 1.0.",
    capabilities: [
      "OSINT Vendor Vetting",
      "5-Axis Exposure Scoring",
      "OAuth Consent Blast Radius",
      "Executive Brief Export",
    ],
    href: "/projects/shadowvet",
    ctaLabel: "Open SHADOWVET",
  },
  {
    id: "nightwatch",
    index: "03",
    name: "NIGHTWATCH",
    shortTitle: "Adversary Attack-Chain Simulator",
    status: "ATTACK-CHAIN SIMULATOR",
    accentHex: "#60A5FA",
    accentInkHex: "#93C5FD",
    stencilSrc: "/stencils/nightwatch-lamp.png",
    stencilAlt:
      "Stencil illustration of a desk lamp wearing a detective fedora shining a beam on footprints in the dark, representing threat investigation",
    summary:
      "Replays modern cloud identity and AI intrusions step by step—from baseline access and MFA bypass to exfiltration and containment—paired with Entra ID telemetry snippets and SOC hunt queries.",
    ctiFocus:
      "Bridges executive impact narratives with technical MITRE ATT&CK / ATLAS telemetry, raw log evidence, and KQL detection logic.",
    capabilities: [
      "MITRE ATT&CK & ATLAS",
      "Interactive Timeline Replay",
      "Log Telemetry & KQL Hunts",
      "Executive & Technical Views",
    ],
    href: "/projects/nightwatch",
    ctaLabel: "Open NIGHTWATCH",
  },
];

export const THREAT_BRIEFS: ThreatBrief[] = [
  {
    id: "oauth-token-trap",
    index: "01",
    code: "INTEL // 01",
    title: "The OAuth Token Trap",
    severity: "CRITICAL",
    confidence: "HIGH CONFIDENCE",
    frameworks: ["ATT&CK T1528", "T1550.001", "T1114.002", "Entra ID"],
    bluf: "Adversaries bypass phishing-resistant MFA by luring users into approving multi-tenant OAuth apps with delegated Mail.ReadWrite and offline_access scopes—retaining quiet Microsoft Graph API access even after password resets.",
    initialAccess:
      "Consent phishing tricks an employee into approving an unverified cloud helper app, issuing a delegated access and refresh token without admin review.",
    impact:
      "Replayed refresh tokens silently poll sensitive mail and shared cloud drives from external ASNs while generating zero interactive login alerts.",
    containment:
      "Enforce Entra ID admin consent workflows, revoke compromised service principal refresh tokens via Continuous Access Evaluation (CAE), and restrict user app registrations.",
    relatedProject: {
      name: "NIGHTWATCH",
      href: "/projects/nightwatch?campaign=pulse-01-oauth-trap",
    },
  },
  {
    id: "hijacking-the-assistant",
    index: "02",
    code: "INTEL // 02",
    title: "Hijacking the Enterprise AI Assistant",
    severity: "HIGH",
    confidence: "HIGH CONFIDENCE",
    frameworks: ["ATLAS AML.T0051.001", "ATT&CK T1041", "MCP Security"],
    bluf: "Concealed instructions inside external calendar invites, PDFs, or emails can override an LLM assistant's system prompt—driving inherited user RBAC scopes through unguarded MCP tools to exfiltrate private records.",
    initialAccess:
      "An enterprise copilot ingests an untrusted external document containing hidden indirect prompt injection instructions during routine summarization.",
    impact:
      "The assistant queries internal CRM or file tools using the user's own permissions and leaks records out through unguarded outbound links or tool calls.",
    containment:
      "Pin MCP tool manifests to least-privilege read scopes, strip external markdown image/URL fetches, and require human-in-the-loop approval before external writes or egress.",
    relatedProject: {
      name: "GLASSBOX",
      href: "/projects/glassbox",
    },
  },
  {
    id: "shadow-ai-vendor-risk",
    index: "03",
    code: "INTEL // 03",
    title: "Shadow AI & Third-Party OAuth Sprawl",
    severity: "CRITICAL",
    confidence: "HIGH CONFIDENCE",
    frameworks: ["NIST AI RMF MAP 4.1", "ATT&CK T1528", "Third-Party Risk"],
    bluf: "Business units adopt unvetted AI meeting bots and writing assistants faster than procurement reviews them—granting broad inbox and calendar OAuth scopes to young vendors lacking Zero-Data-Retention contracts or SOC 2 Type II.",
    initialAccess:
      "Self-service OAuth sign-in connects an unreviewed AI SaaS app directly to corporate calendars, email threads, and meeting recordings.",
    impact:
      "Confidential client transcripts and internal documents flow to unlisted offshore inference sub-processors and default model training pipelines.",
    containment:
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
    domain: "Enterprise IAM & HashiCorp Vault Secret Governance",
    summary:
      "Governed enterprise identity controls and HashiCorp Vault secret lifecycles across regulated financial infrastructure, tightening non-human credential hygiene and dynamic lease discipline.",
    ctiRelevance:
      "First-hand defender context on how privileged tokens, service principals, and vault leases behave at enterprise scale—directly sharpening blast-radius triage.",
  },
  {
    org: "Wells Fargo",
    sector: "Enterprise Banking Delivery",
    domain: "IAM & SharePoint UAT Governance & Cutover Delivery",
    summary:
      "Led enterprise IAM validation, user acceptance testing (UAT) governance, and controlled production cutovers across complex multi-team identity workflows.",
    ctiRelevance:
      "PMP delivery rigor and control-oriented validation—turning threat intelligence findings into concrete remediation plans engineering teams can execute cleanly.",
  },
  {
    org: "Starbucks",
    sector: "Global Retail Enterprise",
    domain: "Enterprise Identity Operations",
    summary:
      "Supported high-volume global identity operations, access provisioning workflows, and identity reliability across distributed corporate and store business units.",
    ctiRelevance:
      "Frontline operational insight into help-desk verification flows, MFA recovery paths, and lifecycle gaps routinely exploited in modern social-engineering intrusions.",
  },
];

export const CTI_CAPABILITY_GROUPS: CapabilityGroup[] = [
  {
    category: "Threat Intelligence & Frameworks",
    items: [
      "MITRE ATT&CK (Enterprise & Cloud)",
      "MITRE ATLAS (Adversarial AI)",
      "NIST AI RMF 1.0 & NIST CSF",
      "OWASP Top 10 for LLM Applications",
      "BLUF Executive & SOC Reporting",
    ],
  },
  {
    category: "Identity & Cloud Attack Surface",
    items: [
      "Microsoft Entra ID & Conditional Access",
      "OAuth 2.0 Consent Abuse & RFC 8693",
      "Non-Human Identity (NHI) & Service Principals",
      "HashiCorp Vault & CyberArk PAM",
      "Help-Desk Vishing & MFA Reset Defense",
    ],
  },
  {
    category: "AI & Third-Party Risk Analysis",
    items: [
      "Shadow AI Discovery & Vendor Triage",
      "Passive OSINT Posture Vetting",
      "MCP Tool Manifest & Agent Guardrails",
      "Indirect Prompt Injection Analysis",
      "Zero-Data-Retention (ZDR) Assessment",
    ],
  },
  {
    category: "Credentials & Detection Tooling",
    items: [
      "PMP (Project Management Professional)",
      "ISC2 Certified in Cybersecurity (CC)",
      "15+ Years Enterprise IAM & Security",
      "KQL / Sigma Hunt Query Authoring",
      "Interactive Security Prototyping (Next.js / TS)",
    ],
  },
];
