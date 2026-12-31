export type AudienceLens = "executive" | "technical";
export type SurfaceTheme = "daylight" | "night";

export interface DualCopy {
  executive: string;
  technical: string;
}

export const HERO_CONTENT = {
  fileRef: "FILE REF: IBD-2026 // CHARLOTTE, NC",
  credentialsLine: "PMP • ISC2 CC • 15+ YRS ENTERPRISE IAM & SECURITY DESIGN",
  headline: "Cyber Threat Intelligence & Interactive Security Design.",
  subheadline:
    "I turn breaking cyber threats and complex identity risks into clear, interactive visual tools that help teams see—and stop—modern attacks.",
  redactedHighlights: [
    { label: "MITRE ATT&CK", tone: "crimson" as const },
    { label: "MITRE ATLAS", tone: "amber" as const },
    { label: "NIST AI RMF", tone: "crimson" as const },
    { label: "ENTRA ID · PAM", tone: "neutral" as const },
    { label: "HASHICORP VAULT", tone: "neutral" as const },
  ],
  pedigree: [
    {
      org: "BANK OF AMERICA",
      role: "Enterprise IAM & HashiCorp Vault",
      code: "TENURE 01",
    },
    {
      org: "WELLS FARGO",
      role: "IAM & SharePoint UAT",
      code: "TENURE 02",
    },
    {
      org: "STARBUCKS",
      role: "Enterprise Identity Operations",
      code: "TENURE 03",
    },
  ],
} as const;

export const FEATURED_PROJECT = {
  fileCode: "EXHIBIT 01 // FEATURED PROJECT",
  status: "LIVE INTERACTIVE DEMO",
  title: "GLASSBOX — Interactive AI & Cloud Permission Auditor",
  liveUrl: "https://glassbox.iambrucedavis.com",
  liveLabel: "Launch Live Demo",
  tags: [
    { label: "NON-HUMAN IDENTITY", tone: "crimson" as const },
    { label: "OWASP LLM06", tone: "amber" as const },
    { label: "ENTRA ID / GCP", tone: "neutral" as const },
    { label: "MCP GUARDRAILS", tone: "neutral" as const },
  ],
  framing: {
    executive:
      "An interactive visual auditor that exposes hidden AI agent, bot, and cloud app permissions in plain English—giving leadership, recruiters, and operations teams an instant risk map and clear top-three remediation steps without sifting through raw security logs.",
    technical:
      "Parses Entra ID service principals, GCP RAG service accounts, MCP tool manifests, and raw multi-cloud JSON policies to score lateral blast radius, isolate wildcard privilege escalation paths, and generate least-privilege remediation diffs mapped to NIST AI RMF and OWASP LLM06.",
  } satisfies DualCopy,
  metrics: [
    {
      label: "TRIAGE VELOCITY",
      executive: "< 10 SEC RISK SUMMARY",
      technical: "AUTOMATED BLAST-RADIUS SCORING",
    },
    {
      label: "COVERAGE",
      executive: "CLOUD APPS + AI AGENTS",
      technical: "ENTRA SP · GCP IAM · MCP JSON",
    },
    {
      label: "REMEDIATION",
      executive: "PLAIN-ENGLISH ACTION PLAN",
      technical: "LEAST-PRIVILEGE DIFF + HITL GATE",
    },
  ],
} as const;

export interface SupportingDossier {
  id: string;
  fileCode: string;
  title: string;
  frameworkTag: string;
  summary: DualCopy;
  drawerLabel: string;
  bullets: { heading: string; detail: DualCopy }[];
}

export const SUPPORTING_DOSSIERS: SupportingDossier[] = [
  {
    id: "mcp-oauth-guardrails",
    fileCode: "EXHIBIT 02 // AGENTIC AI",
    title: "AI Agent & MCP Permission Guardrails",
    frameworkTag: "RFC 8693 · HITL",
    summary: {
      executive:
        "Keeps autonomous AI assistants within strict boundaries—issuing short-lived access passes and pausing for human approval before sending data, moving money, or modifying files.",
      technical:
        "Enforces OAuth 2.0 RFC 8693 Token Exchange with explicit actor (act) claims across MCP servers, downscoping permissions per tool call with cryptographic human-in-the-loop gates.",
    },
    drawerLabel: "OPEN ARCHITECTURE BRIEF // RFC 8693 & HITL",
    bullets: [
      {
        heading: "Short-Lived Scoped Tokens",
        detail: {
          executive:
            "AI assistants never receive standing master credentials—every tool call uses a 5-minute single-purpose pass.",
          technical:
            "Single-audience JWTs with sub + act provenance claims prevent token replay and cross-service lateral movement.",
        },
      },
      {
        heading: "Human-in-the-Loop Interlock",
        detail: {
          executive:
            "High-impact actions pause and display a plain-English impact summary before any record is changed or exported.",
          technical:
            "Deterministic policy engine intercepts destructive MCP mutations (fs_exec, sql_write, external egress) for explicit operator sign-off.",
        },
      },
    ],
  },
  {
    id: "enterprise-vault-governance",
    fileCode: "EXHIBIT 03 // ENTERPRISE IAM",
    title: "Password & HashiCorp Vault Access Governance",
    frameworkTag: "VAULT · CYBERARK · PMP",
    summary: {
      executive:
        "15+ years modernizing business access at Bank of America, Wells Fargo, and Starbucks—eliminating static passwords, rotating keys automatically, and delivering zero-downtime cutovers.",
      technical:
        "Architected dynamic secret rotation pipelines using HashiCorp Vault engines and CyberArk PAM safes, reconciling service accounts through structured SharePoint UAT gates and audit traceability.",
    },
    drawerLabel: "OPEN DELIVERY BRIEF // VAULT & CUTOVERS",
    bullets: [
      {
        heading: "Automated Secret Lifecycle",
        detail: {
          executive:
            "Replaces static shared credentials and spreadsheets with automated 24-hour rotating access leases.",
          technical:
            "Migrated legacy application-tier service accounts into HashiCorp Vault dynamic secret engines with LOB namespace taxonomies.",
        },
      },
      {
        heading: "Zero-Downtime Cutover Discipline",
        detail: {
          executive:
            "PMP-led checklists and clear testing gates keep daily operations running smoothly while passing regulatory audits cleanly.",
          technical:
            "Coordinated multi-team IAM, app engineering, and SharePoint UAT sign-offs across Tier-1 financial infrastructure cutovers.",
        },
      },
    ],
  },
];

export interface IntelligenceBrief {
  id: string;
  briefCode: string;
  categoryLabel: string;
  title: string;
  framework: string;
  frameworkTone: "crimson" | "amber";
  techniqueId: string;
  severity: "CRITICAL" | "HIGH";
  summary: DualCopy;
  attackMechanism: DualCopy;
  defensiveControl: DualCopy;
  auditArtifact: string;
}

export const INTELLIGENCE_BRIEFS: IntelligenceBrief[] = [
  {
    id: "oauth-token-trap",
    briefCode: "BRIEF 01 // IDENTITY",
    categoryLabel: "CLOUD IDENTITY & MFA",
    title:
      "Brief 01: The OAuth Token Trap — How Attackers Bypass MFA in Cloud Apps",
    framework: "MITRE ATT&CK",
    frameworkTone: "crimson",
    techniqueId: "T1528 · STEAL APPLICATION ACCESS TOKEN",
    severity: "CRITICAL",
    summary: {
      executive:
        "Even when staff use strong passwords and multi-factor authentication, attackers trick users or apps into granting over-broad cloud OAuth permissions—gaining silent, persistent access without ever triggering an MFA prompt again.",
      technical:
        "Illicit consent grants, hijacked refresh tokens, and over-scoped Entra ID service principals bypass interactive MFA completely by operating directly at the OAuth 2.0 bearer-token layer across Microsoft Graph and cloud APIs.",
    },
    attackMechanism: {
      executive:
        "A single deceptive 'Sign in with Microsoft/Google' consent click—or a leaked app token—hands an attacker long-term read/write access to email, shared drives, and billing tools.",
      technical:
        "Adversaries abuse offline_access, Mail.ReadWrite, and Directory.ReadWrite.All delegated/app scopes via device-code phishing or compromised service principals.",
    },
    defensiveControl: {
      executive:
        "Lock down who can approve new connected apps, audit every active app token on one visual map, and automatically expire unused digital keys.",
      technical:
        "Restrict Entra ID user consent to admin-verified publishers, enforce Continuous Access Evaluation (CAE) + token protection, and run GLASSBOX continuous scope-diff audits.",
    },
    auditArtifact: "OAuth App Consent Inventory + Token Scope Diff Ledger",
  },
  {
    id: "hijacking-the-assistant",
    briefCode: "BRIEF 02 // AGENTIC AI",
    categoryLabel: "AI AGENT EXPLOITATION",
    title:
      "Brief 02: Hijacking the Assistant — Indirect Prompt Injection in Enterprise AI",
    framework: "MITRE ATLAS",
    frameworkTone: "amber",
    techniqueId: "AML.T0051.001 · INDIRECT PROMPT INJECTION",
    severity: "CRITICAL",
    summary: {
      executive:
        "When an AI assistant reads an incoming email, PDF, or web page containing hidden instructions, it can be tricked into treating attacker text as your command—quietly exporting private files or triggering connected tools.",
      technical:
        "Adversarial instructions embedded inside untrusted RAG documents or external tool outputs hijack the LLM control plane, chaining connected MCP tools under the invoking user's full standing session privileges.",
    },
    attackMechanism: {
      executive:
        "Hidden text inside an external resume, invoice, or support ticket instructs the AI helper to search internal folders and email sensitive data to an outside address.",
      technical:
        "Untrusted data crosses the LLM instruction boundary without privilege separation, invoking unguarded MCP tool calls (`hitl: false`) with broad delegated tokens.",
    },
    defensiveControl: {
      executive:
        "Give AI assistants read-only access to only the exact folders they need, and require a clear human click before any AI tool sends data outside or edits records.",
      technical:
        "Enforce OAuth 2.0 RFC 8693 token downscoping per MCP tool, strict JSON-schema parameter validation, and mandatory human-in-the-loop cryptographic approval gates.",
    },
    auditArtifact: "MCP Least-Privilege Manifest + HITL Approval Audit Trail",
  },
  {
    id: "shadow-ai-vendor-risk",
    briefCode: "BRIEF 03 // GOVERNANCE",
    categoryLabel: "THIRD-PARTY & SHADOW AI",
    title:
      "Brief 03: Shadow AI & Vendor Risk — Vetting New AI Tools Before Adoption",
    framework: "NIST AI RMF",
    frameworkTone: "crimson",
    techniqueId: "MAP 4.1 · THIRD-PARTY AI RISK",
    severity: "HIGH",
    summary: {
      executive:
        "Teams adopt new AI tools faster than traditional security reviews can keep up. Blanket bans just drive usage underground—leaving customer data flowing into unvetted apps and opaque vendor models.",
      technical:
        "Ungoverned SaaS copilots, unpinned serialized model weights, and sprawling third-party OAuth integrations create unmonitored data egress paths and supply-chain exposure outside compliance baselines.",
    },
    attackMechanism: {
      executive:
        "Well-meaning employees paste client records into free AI apps or connect third-party plugins that quietly retain data for model training or expose it during a vendor breach.",
      technical:
        "Unvetted API endpoints, unsafe pickle serialization, and standing vendor OAuth tokens bypass DLP policies, AIBOM tracking, and SOC 2 / ISO 42001 vendor controls.",
    },
    defensiveControl: {
      executive:
        "Replace slow red tape with a clear, fast vetting checklist and an approved AI tool catalog—so teams get safe tools quickly while leadership sees every vendor touching company data.",
      technical:
        "Implement a lightweight AIBOM & vendor intake rubric mapped to NIST AI RMF MAP 4.1, enforce SafeTensors/data-retention clauses, and isolate third-party integrations behind tenant-scoped OAuth policies.",
    },
    auditArtifact: "AI Tool Vetting Rubric + Approved Vendor Boundary Registry",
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

export const CONTACT_INFO = {
  name: "Bruce Davis",
  email: "bruce@iambrucedavis.com",
  location: "Charlotte, NC • Open to Remote & Hybrid",
  credentials: ["PMP", "ISC2 CC", "15+ Yrs Enterprise IAM"],
  welcomeNote:
    "Open to connecting with hiring teams, security leaders, agencies, and business owners looking for clear, interactive threat intelligence and identity governance.",
  github: "https://github.com/iambrucedavis",
  linkedin: "https://www.linkedin.com/in/iambrucedavis",
  glassbox: "https://glassbox.iambrucedavis.com",
  resumePath: "/resume.pdf",
} as const;
