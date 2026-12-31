export type AudienceLens = "plain" | "technical";
export type SurfaceTheme = "midnight" | "daylight";

export type ArtifactCategory =
  | "ALL"
  | "NON-HUMAN IDENTITY"
  | "AGENTIC AI & MCP"
  | "ENTERPRISE IAM / PAM";

export interface DualCopy {
  plain: string;
  technical: string;
}

export const HERO_CONTENT = {
  monogram: "BD // IA-GRC.27",
  eyebrow:
    "CHARLOTTE, NC • REMOTE • PMP • ISC2 CC • 15+ YRS PROTECTING BUSINESS ACCESS",
  headline: "Making AI & Digital Risk Simple Enough to See—and Easy to Fix.",
  subheadline: {
    plain:
      "From local businesses and nonprofits to government agencies and Fortune 500 banks, everyone is plugging AI tools, bots, and automated apps into their daily work. Those digital tools often get wide-open access to customer records and finances—and attackers are walking right through those unlocked doors. With 15 years protecting access at Bank of America, Wells Fargo, and Starbucks, I build visual, easy-to-use security tools that show any organization where it's exposed and how to lock it down.",
    technical:
      "Non-human identities now outnumber human staff by 100-to-1, while unauthenticated MCP servers, exposed API keys, and over-privileged AI agents drive 2026's fastest cloud breaches. Combining 15 years of enterprise IAM/PAM delivery (Entra ID, CyberArk, HashiCorp Vault) with OWASP LLM Top 10 and NIST AI RMF controls, I translate tangled permissions into clear visual maps and enforceable guardrails.",
  } satisfies DualCopy,
  frameworkTags: ["NIST AI RMF", "OWASP LLM01", "MITRE ATLAS", "ISO 42001"],
  pedigree: [
    {
      org: "BANK OF AMERICA",
      role: "Enterprise IAM & HashiCorp Vault",
      code: "PED.01",
    },
    {
      org: "WELLS FARGO",
      role: "IAM & SharePoint UAT",
      code: "PED.02",
    },
    {
      org: "STARBUCKS",
      role: "Enterprise Identity Operations",
      code: "PED.03",
    },
  ],
} as const;

export interface ValueCardItem {
  index: string;
  title: string;
  frameworkBadge: string;
  metricTag: DualCopy;
  copy: DualCopy;
}

export const MANIFESTO_ITEMS: ValueCardItem[] = [
  {
    index: "01",
    title: "Know Every Digital Key in the Building",
    frameworkBadge: "NIST AI RMF",
    metricTag: {
      plain: "EVERY KEY HAS AN OWNER",
      technical: "DETERMINISTIC NHI INVENTORY",
    },
    copy: {
      plain:
        "You wouldn't hand out 50 spare store keys without writing down who has them. Modern software and AI apps create hidden 'digital keys' every day. I organize all of your automated accounts, bots, and AI tools into one clean, visual map so every single one has a clear owner.",
      technical:
        "Unowned service principals, API tokens, RAG vector stores, and MCP tool manifests create invisible privilege paths across cloud tenants. I enforce deterministic metadata schemas and least-privilege role taxonomies so every non-human identity has a verified owner and expiration.",
    },
  },
  {
    index: "02",
    title: "Cut Through the Tech Noise",
    frameworkBadge: "OWASP LLM01",
    metricTag: {
      plain: "TOP 3 RISKS IN PLAIN VIEW",
      technical: "<10s BLAST-RADIUS TRIAGE",
    },
    copy: {
      plain:
        "Most security tools spit out thousands of confusing alerts that overwhelm small teams and slow down big ones. I design visual dashboards that strip away the clutter and highlight the top three risks you actually need to fix today.",
      technical:
        "Raw JSON IAM policies and noisy SIEM logs trigger alert fatigue. I structure high-contrast visual telemetry and progressive-disclosure workflows that isolate critical blast-radius paths in under 10 seconds.",
    },
  },
  {
    index: "03",
    title: "Real Protection—Not Just Paper Rules",
    frameworkBadge: "ISO 42001",
    metricTag: {
      plain: "VERIFIABLE SAFEGUARDS",
      technical: "RUNTIME CONTROL LINEAGE",
    },
    copy: {
      plain:
        "A binder of written rules won't stop an AI assistant from accidentally leaking customer files or a vendor's compromised link from reaching your data. I build practical safeguards and step-by-step audit trails you can verify—whether you're answering to a regulator, an insurer, or your own customers.",
      technical:
        "Continuous governance requires verifiable runtime controls, not static PDFs. I map autonomous agent actions, OAuth 2.0 RFC 8693 token exchanges, and human-in-the-loop approval gates directly to NIST AI RMF, ISO 42001, and SOC 2 controls.",
    },
  },
];

export const ARTIFACT_CATEGORIES: {
  id: ArtifactCategory;
  label: string;
}[] = [
  { id: "ALL", label: "ALL ARTIFACTS (03)" },
  { id: "NON-HUMAN IDENTITY", label: "NON-HUMAN IDENTITY" },
  { id: "AGENTIC AI & MCP", label: "AGENTIC AI & MCP" },
  { id: "ENTERPRISE IAM / PAM", label: "ENTERPRISE IAM / PAM" },
];

export interface ArtifactItem {
  id: string;
  code: string;
  title: string;
  categories: Exclude<ArtifactCategory, "ALL">[];
  tags: string[];
  flagship?: boolean;
  liveUrl?: string;
  liveLabel?: string;
  status: string;
  description: DualCopy;
}

export const ARTIFACTS: ArtifactItem[] = [
  {
    id: "glassbox",
    code: "ART.01 // FLAGSHIP",
    title: "GLASSBOX — Non-Human Identity & AI Agent Permission Auditor",
    categories: ["NON-HUMAN IDENTITY", "AGENTIC AI & MCP"],
    tags: ["NIST AI RMF", "OWASP LLM06", "ENTRA ID", "MCP MANIFESTS"],
    flagship: true,
    liveUrl: "https://glassbox.iambrucedavis.com",
    liveLabel: "Launch GLASSBOX Live",
    status: "LIVE PRODUCTION SANDBOX",
    description: {
      plain:
        "A visual security checkup for any organization using cloud apps or AI tools. It turns hidden bot and app permissions into a clear risk map—showing business owners, nonprofit directors, IT teams, and agency leaders exactly what is exposed and the plain-English steps to lock it down.",
      technical:
        "Audits Entra ID service principals, GCP RAG accounts, MCP tool manifests, and custom multi-cloud JSON payloads for over-privileged scopes—mapping blast-radius findings to least-privilege remediation diffs and dual-lens reporting.",
    },
  },
  {
    id: "mcp-oauth-guardrails",
    code: "ART.02 // GUARDRAILS",
    title: "AI Agent & MCP Permission Guardrails",
    categories: ["AGENTIC AI & MCP", "NON-HUMAN IDENTITY"],
    tags: ["OWASP LLM01 / LLM06", "MITRE ATLAS", "OAUTH 2.0 TOKEN EXCHANGE"],
    status: "REFERENCE ARCHITECTURE",
    description: {
      plain:
        "A practical safety system that keeps AI assistants in their lane—whether you run a local clinic, a city department, or a large company. It limits what an AI helper can touch on its own and pauses for a real human click before moving money, deleting records, or sharing customer files.",
      technical:
        "Enforces RFC 8693 OAuth 2.0 Token Exchange with explicit actor (act) claims across Entra ID and MCP tool servers, issuing short-lived downscoped tokens and requiring human-in-the-loop cryptographic sign-off on state-mutating tool calls.",
    },
  },
  {
    id: "enterprise-iam-vault",
    code: "ART.03 // ACCESS MODERNIZATION",
    title: "Password & Vault Access Governance",
    categories: ["ENTERPRISE IAM / PAM", "NON-HUMAN IDENTITY"],
    tags: [
      "BANK OF AMERICA / WELLS FARGO",
      "HASHICORP VAULT",
      "CYBERARK",
      "PMP",
    ],
    status: "FIELD-PROVEN DELIVERY",
    description: {
      plain:
        "Hands-on access cleanup built from 15 years at Bank of America, Wells Fargo, and Starbucks—now scaled to help organizations of any size replace shared password spreadsheets, rotate sensitive logins automatically, and roll out security upgrades without interrupting daily work.",
      technical:
        "Architected automated secret rotation pipelines with HashiCorp Vault dynamic secret engines and CyberArk PAM safes, reconciling application-tier service accounts through structured SharePoint UAT validation gates and zero-downtime multi-team cutovers.",
    },
  },
];

export const RAW_PERMISSION_JSON = `{
  "tenant_id": "9c4e71a0-2f8b-4b11-9c2d",
  "principal": {
    "objectId": "sp-rag-orchestrator-prod",
    "type": "ServicePrincipal::AutonomousAgent",
    "owner": null,
    "created": "2024-03-18T14:22:09Z"
  },
  "entra_appRoles": [
    "Directory.ReadWrite.All",
    "Mail.ReadWrite",
    "Files.ReadWrite.All",
    "Application.ReadWrite.OwnedBy"
  ],
  "gcp_iam_bindings": [
    { "role": "roles/owner", "resource": "projects/fin-rag-prod" },
    { "role": "roles/storage.admin", "condition": null }
  ],
  "mcp_tool_manifest": {
    "transport": "streamable-http",
    "tools": [
      { "name": "fs_exec", "scope": "mcp://fs/*", "hitl": false },
      { "name": "sql_query", "scope": "db://prod/ledger:*", "hitl": false }
    ]
  },
  "credentials": {
    "client_secret_id": "key_id_9a8f21e",
    "rotation_policy": "NONE",
    "age_days": 418,
    "last_audit": "UNKNOWN"
  }
}`;

export interface ThreatNewsItem {
  id: string;
  index: string;
  title: string;
  shortTag: string;
  severity: "CRITICAL" | "HIGH";
  inTheNews: string;
  activeFrameworks: {
    name: "NIST AI RMF" | "ISO 42001" | "OWASP LLM Top 10" | "MITRE ATLAS";
    applicable: boolean;
    controlRef: string;
  }[];
  solutionTitle: string;
  howItFixes: DualCopy;
  verificationArtifact: string;
}

export const THREAT_RADAR_ITEMS: ThreatNewsItem[] = [
  {
    id: "bots-100-to-1",
    index: "01",
    title:
      "01: Bots & AI Agents Outnumber People 100-to-1 (97% Over-Privileged)",
    shortTag: "UNTRACKED DIGITAL KEYS & FORGOTTEN LOGINS",
    severity: "CRITICAL",
    inTheNews:
      "Across organizations of every size, automated scripts, connected apps, and AI agents now outnumber human employees by roughly 100-to-1. Recent 2026 audits show that 97% of those machine accounts hold far more access than they need—and many stay active for years with no person responsible for them.",
    activeFrameworks: [
      {
        name: "NIST AI RMF",
        applicable: true,
        controlRef: "GOVERN 1.2 · MAP 1.5",
      },
      {
        name: "ISO 42001",
        applicable: true,
        controlRef: "Annex A.6.2.4 · System Lifecycle",
      },
      {
        name: "OWASP LLM Top 10",
        applicable: true,
        controlRef: "LLM06:2025 Excessive Agency",
      },
      {
        name: "MITRE ATLAS",
        applicable: true,
        controlRef: "AML.T0040 · Cloud Account Abuse",
      },
    ],
    solutionTitle: "One Visual Map & Auto-Expiring Digital Keys",
    howItFixes: {
      plain:
        "I inventory every bot, app login, and AI helper into one simple visual dashboard, assign a real person as the owner of each key, strip away unused admin rights, and set old keys to expire automatically so attackers have no forgotten doors left open.",
      technical:
        "Enforces mandatory owner/purpose metadata across Entra ID service principals and GCP IAM, replaces static client secrets with Workload Identity Federation and HashiCorp Vault dynamic leases, and runs continuous GLASSBOX least-privilege scope diffs.",
    },
    verificationArtifact:
      "GLASSBOX Digital Key Ledger + Automated Vault Lease Audit",
  },
  {
    id: "ai-exposing-data",
    index: "02",
    title: "02: Well-Meaning AI Assistants Accidentally Exposing Customer Data",
    shortTag: "OVER-SHARED FOLDERS & HIDDEN PROMPT TRICKS",
    severity: "CRITICAL",
    inTheNews:
      "Teams are connecting AI assistants to shared drives, email inboxes, and customer databases to save time. In 2026, some of the costliest data leaks happened without a traditional hack—an AI helper simply read an over-shared folder or followed hidden text inside an incoming email and sent private records outside the organization.",
    activeFrameworks: [
      {
        name: "NIST AI RMF",
        applicable: true,
        controlRef: "MEASURE 2.6 · Adversarial Testing",
      },
      {
        name: "ISO 42001",
        applicable: true,
        controlRef: "Annex A.8.4 · Data & Input Integrity",
      },
      {
        name: "OWASP LLM Top 10",
        applicable: true,
        controlRef: "LLM01 Prompt Injection · LLM02 Disclosure",
      },
      {
        name: "MITRE ATLAS",
        applicable: true,
        controlRef: "AML.T0051.001 · Indirect Injection",
      },
    ],
    solutionTitle: "Strict Need-to-Know Access & Human Approval Clicks",
    howItFixes: {
      plain:
        "Before an AI assistant connects to your files, I lock its access down to only the exact folders it needs—never your whole company drive—and add a mandatory human approval pop-up before it can email, export, or share sensitive customer information.",
      technical:
        "Decouples RAG retrieval scope from execution authority using OAuth 2.0 RFC 8693 downscoped tokens, folder-level ACL hygiene across SharePoint/Entra ID, and deterministic human-in-the-loop approval gates on external egress and state-mutating calls.",
    },
    verificationArtifact:
      "Scoped AI Permission Map + Human-in-the-Loop Approval Log",
  },
  {
    id: "smb-ai-vendor-attacks",
    index: "03",
    title:
      "03: Small & Midsize Businesses Hit by Automated AI Attacks & Vendor Links",
    shortTag: "AUTOMATED BREACHES VIA THIRD-PARTY APPS",
    severity: "HIGH",
    inTheNews:
      "Attackers now use automated AI tools to scan thousands of small shops, clinics, nonprofits, and regional agencies at once—looking for reused passwords, unmonitored vendor plug-ins, and billing or scheduling tools left connected with full admin access.",
    activeFrameworks: [
      {
        name: "NIST AI RMF",
        applicable: true,
        controlRef: "MAP 4.1 · Third-Party & Vendor Risk",
      },
      {
        name: "ISO 42001",
        applicable: true,
        controlRef: "Annex A.10.3 · Supplier Registry",
      },
      {
        name: "OWASP LLM Top 10",
        applicable: true,
        controlRef: "LLM03:2025 Supply Chain",
      },
      {
        name: "MITRE ATLAS",
        applicable: false,
        controlRef: "AML.T0010 · Supply Chain Compromise",
      },
    ],
    solutionTitle: "Fast Top-3 Risk Triage & Locked-Down Vendor Access",
    howItFixes: {
      plain:
        "You don't need a 50-person security team to block automated attacks. I replace shared passwords with managed vaults, isolate third-party vendor links so a breach at one supplier can't spread to your finances, and give your team a clear Top-3 fix list you can act on immediately.",
      technical:
        "Eliminates standing third-party credentials through CyberArk PAM / HashiCorp Vault just-in-time access, enforces tenant-boundary least privilege on OAuth vendor integrations, and streams prioritized blast-radius scores into plain-English remediation views.",
    },
    verificationArtifact:
      "Vendor Access Boundary Inventory + Priority Remediation Scorecard",
  },
  {
    id: "exposed-mcp-coding-tools",
    index: "04",
    title:
      "04: Exposed AI Coding Tools & Unprotected MCP Server Connections",
    shortTag: "UNAUTHENTICATED TOOL BRIDGES & LEAKED KEYS",
    severity: "CRITICAL",
    inTheNews:
      "Developers and tech-savvy staff are wiring AI coding assistants straight into company databases and internal tools using Model Context Protocol (MCP) connectors. Security researchers in 2026 have uncovered thousands of unprotected MCP servers and hardcoded API keys accidentally left open on the public internet.",
    activeFrameworks: [
      {
        name: "NIST AI RMF",
        applicable: true,
        controlRef: "MANAGE 4.1 · Continuous Monitoring",
      },
      {
        name: "ISO 42001",
        applicable: true,
        controlRef: "Clause 9.1 · Runtime Verification",
      },
      {
        name: "OWASP LLM Top 10",
        applicable: true,
        controlRef: "LLM06 Excessive Agency · LLM07 Leakage",
      },
      {
        name: "MITRE ATLAS",
        applicable: true,
        controlRef: "AML.T0054 · Tool & Plugin Exploitation",
      },
    ],
    solutionTitle: "Verified Connector Checklists & Safe-by-Default Guardrails",
    howItFixes: {
      plain:
        "I scan every AI coding tool and MCP connector for open doors, replace hardcoded passwords with short-lived temporary passes, and restrict each tool to safe, read-only actions unless a staff member explicitly approves a change.",
      technical:
        "Audits MCP tool manifests (`mcp://`) for wildcard scopes and missing `hitl` flags, enforces authenticated OAuth 2.0 RFC 8693 token exchange per tool server, and blocks static API key deployment via pre-commit and runtime Vault lease policies.",
    },
    verificationArtifact:
      "MCP Manifest Audit Report + RFC 8693 Token Downscope Policy",
  },
];

export const CONTACT_INFO = {
  name: "Bruce Davis",
  email: "bruce@iambrucedavis.com",
  location: "Charlotte, NC • Open to Remote & Hybrid",
  credentials: ["PMP", "ISC2 CC", "15+ Yrs Protecting Business Access"],
  welcomeNote:
    "Whether you're a hiring team, government agency, nonprofit leader, or business owner looking to make AI and digital access safer and clearer—I'd love to connect.",
  github: "https://github.com/iambrucedavis",
  linkedin: "https://www.linkedin.com/in/iambrucedavis",
  glassbox: "https://glassbox.iambrucedavis.com",
  resumePath: "/resume.pdf",
} as const;
