export type AudienceLens = "executive" | "architect";
export type SurfaceTheme = "daylight" | "night";

export type ArtifactCategory =
  | "ALL"
  | "NON-HUMAN IDENTITY"
  | "AGENTIC AI & MCP"
  | "ENTERPRISE IAM / PAM";

export interface DualCopy {
  executive: string;
  architect: string;
}

export const HERO_CONTENT = {
  monogram: "BD // IA-GRC.27",
  eyebrow: "CHARLOTTE, NC • REMOTE • PMP • ISC2 CC • 15+ YRS ENTERPRISE IAM",
  headline: "Information Architecture for AI Governance & GRC.",
  subheadline: {
    executive:
      "AI can generate a thousand pages of compliance policy in seconds—and nobody will read any of it. I combine 15 years of enterprise Identity & Access Management (Bank of America, Wells Fargo, Starbucks) with PMP delivery and UX design to build clear, interactive GRC systems that turn complex AI risk into executive decisions.",
    architect:
      "Modern AI deployments fail at the boundary of identity, metadata, and agent autonomy. Drawing on 15 years of enterprise IAM/PAM architecture (Entra ID, CyberArk, HashiCorp Vault) and AI security engineering (OWASP LLM Top 10, MITRE ATLAS, MCP least-privilege), I design structured permission taxonomies and auditable governance tools.",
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

export interface ManifestoItem {
  index: string;
  title: string;
  frameworkBadge: string;
  metricTag: DualCopy;
  copy: DualCopy;
}

export const MANIFESTO_ITEMS: ManifestoItem[] = [
  {
    index: "01",
    title: "Taxonomy Over Chaos",
    frameworkBadge: "NIST AI RMF",
    metricTag: {
      executive: "BOARD-READY VISIBILITY",
      architect: "DETERMINISTIC METADATA SCHEMAS",
    },
    copy: {
      executive:
        "AI agents and machine accounts multiply faster than spreadsheets can track. I organize messy cloud permissions into clean, logical categories so leaders can see exactly who—and what—has access to critical data.",
      architect:
        "Unstructured service principals, RAG vector stores, and MCP tool manifests create invisible privilege escalation paths. I design deterministic metadata schemas and least-privilege role taxonomies before enforcement begins.",
    },
  },
  {
    index: "02",
    title: "Signal Over Noise",
    frameworkBadge: "OWASP LLM01",
    metricTag: {
      executive: "DECISION VELOCITY",
      architect: "<10s BLAST-RADIUS TRIAGE",
    },
    copy: {
      executive:
        "Security tools flood teams with thousands of alerts. Using human-centered UX and technical writing discipline, I strip away clutter so decision-makers see the three risks that actually matter right now.",
      architect:
        "Raw JSON policies and verbose SIEM logs cause alert fatigue. I structure high-contrast telemetry hierarchies and progressive disclosure interfaces that isolate critical blast-radius paths in under 10 seconds.",
    },
  },
  {
    index: "03",
    title: "Epistemic Provenance",
    frameworkBadge: "ISO 42001",
    metricTag: {
      executive: "VERIFIABLE AUDIT TRAILS",
      architect: "CONTROL-TO-EVENT LINEAGE",
    },
    copy: {
      executive:
        "Regulators and boards don't trust 'black box' AI answers. I build governance workflows with clear audit trails showing where data came from, who approved it, and how it complies with global standards.",
      architect:
        "Continuous compliance requires verifiable chain-of-custody. I map autonomous agent actions, OAuth token exchanges, and human-in-the-loop gates directly to NIST AI RMF, ISO 42001, and SOC 2 controls.",
    },
  },
];

export const ARTIFACT_CATEGORIES: {
  id: ArtifactCategory;
  code: string;
  label: string;
}[] = [
  { id: "ALL", code: "CLR.00", label: "ALL ARTIFACTS (03)" },
  { id: "NON-HUMAN IDENTITY", code: "CLR.01", label: "NON-HUMAN IDENTITY" },
  { id: "AGENTIC AI & MCP", code: "CLR.02", label: "AGENTIC AI & MCP" },
  { id: "ENTERPRISE IAM / PAM", code: "CLR.03", label: "ENTERPRISE IAM / PAM" },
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
      executive:
        "An interactive audit workbench that translates invisible machine and AI agent permissions into a visual risk map—giving executives plain-English remediation steps and engineers instant policy fixes.",
      architect:
        "Audits Entra ID service principals, GCP RAG accounts, MCP tool manifests, and custom JSON payloads for over-privileged scopes, mapping findings to least-privilege remediation wizards and dual-lens reporting.",
    },
  },
  {
    id: "mcp-oauth-guardrails",
    code: "ART.02 // ARCHITECTURE",
    title: "MCP & OAuth Agent Delegation Guardrail Framework",
    categories: ["AGENTIC AI & MCP", "NON-HUMAN IDENTITY"],
    tags: ["OWASP LLM01 / LLM06", "MITRE ATLAS", "OAUTH 2.0 TOKEN EXCHANGE"],
    status: "REFERENCE ARCHITECTURE",
    description: {
      executive:
        "A practical blueprint that stops autonomous AI assistants from overstepping their authority—requiring time-boxed permissions and human sign-off before any high-impact data or financial action executes.",
      architect:
        "Enforces RFC 8693 OAuth 2.0 Token Exchange with explicit actor (act) claims, scope downscoping across MCP tool boundaries, and deterministic human-in-the-loop approval gates for destructive mutations.",
    },
  },
  {
    id: "enterprise-iam-vault",
    code: "ART.03 // ENTERPRISE DELIVERY",
    title: "Enterprise IAM & HashiCorp Vault Secret Governance",
    categories: ["ENTERPRISE IAM / PAM", "NON-HUMAN IDENTITY"],
    tags: [
      "BANK OF AMERICA / WELLS FARGO",
      "HASHICORP VAULT",
      "CYBERARK",
      "PMP",
    ],
    status: "FIELD-PROVEN CASE STUDY",
    description: {
      executive:
        "Led multi-team enterprise credential modernization across Tier-1 financial institutions—eliminating hardcoded passwords, passing regulatory audits cleanly, and coordinating zero-downtime infrastructure cutovers.",
      architect:
        "Architected dynamic secret rotation pipelines using HashiCorp Vault and CyberArk PAM, reconciling application-tier service accounts through structured UAT governance, runbook taxonomies, and automated lease lifecycles.",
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

export interface ThreatRadarItem {
  id: string;
  index: string;
  title: string;
  shortTag: string;
  severity: "CRITICAL" | "HIGH";
  attackVector: string;
  activeFrameworks: {
    name: "NIST AI RMF" | "ISO 42001" | "OWASP LLM Top 10" | "MITRE ATLAS";
    applicable: boolean;
    controlRef: string;
  }[];
  controlTitle: string;
  controlSummary: DualCopy;
  verificationArtifact: string;
}

export const THREAT_RADAR_ITEMS: ThreatRadarItem[] = [
  {
    id: "nhi-sprawl",
    index: "01",
    title: "Non-Human Identity Sprawl",
    shortTag: "ORPHANED TOKENS & WILDCARD SCOPES",
    severity: "CRITICAL",
    attackVector:
      "Unowned service principals, long-lived API keys, and autonomous AI agents accumulate standing cross-cloud privileges without lifecycle ownership or expiration.",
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
    controlTitle: "Canonical NHI Ownership Taxonomy & Ephemeral Lease Enforcement",
    controlSummary: {
      executive:
        "Assign every machine account and AI agent a named business owner, automatically expire unused keys, and surface over-privileged bots in a single executive dashboard before auditors find them.",
      architect:
        "Enforce mandatory owner/purpose metadata schemas across Entra ID and GCP IAM, replace static client secrets with Workload Identity Federation + HashiCorp Vault dynamic leases, and run continuous GLASSBOX scope-diff linting.",
    },
    verificationArtifact:
      "GLASSBOX Non-Human Permission Ledger + Vault Dynamic Lease Audit",
  },
  {
    id: "shadow-ai",
    index: "02",
    title: "Shadow AI & Model Serialization",
    shortTag: "UNVETTED WEIGHTS & UNGOVERNED ENDPOINTS",
    severity: "HIGH",
    attackVector:
      "Teams deploy unapproved SaaS copilots or load untrusted serialized model artifacts (pickle/checkpoint files) directly into enterprise pipelines, bypassing data-classification boundaries.",
    activeFrameworks: [
      {
        name: "NIST AI RMF",
        applicable: true,
        controlRef: "MAP 4.1 · Third-Party AI Risk",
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
        applicable: true,
        controlRef: "AML.T0010 · ML Supply Chain",
      },
    ],
    controlTitle: "AI Bill of Materials (AIBOM) & Model Provenance Registry",
    controlSummary: {
      executive:
        "Replace blanket AI bans with a clear 'approved catalog'—giving teams safe, pre-vetted models while maintaining an accurate inventory of what AI tools touch company data.",
      architect:
        "Mandate SafeTensors-only serialization policies, cryptographic hash pinning in an internal AIBOM registry, and egress gateway tagging that ties every inference call to an approved data-classification tier.",
    },
    verificationArtifact: "Signed AIBOM Manifest + Approved Model Tier Taxonomy",
  },
  {
    id: "indirect-prompt-injection",
    index: "03",
    title: "Indirect Prompt Injection",
    shortTag: "POISONED RAG CONTEXT & TOOL HIJACKING",
    severity: "CRITICAL",
    attackVector:
      "Malicious instructions embedded in retrieved documents, emails, or external web pages hijack an agent's reasoning loop and invoke connected MCP tools with the user's full privileges.",
    activeFrameworks: [
      {
        name: "NIST AI RMF",
        applicable: true,
        controlRef: "MEASURE 2.6 · Adversarial Testing",
      },
      {
        name: "ISO 42001",
        applicable: false,
        controlRef: "Advisory · A.8.4 Input Integrity",
      },
      {
        name: "OWASP LLM Top 10",
        applicable: true,
        controlRef: "LLM01:2025 Prompt Injection",
      },
      {
        name: "MITRE ATLAS",
        applicable: true,
        controlRef: "AML.T0051.001 · Indirect Injection",
      },
    ],
    controlTitle:
      "RFC 8693 Scoped Delegation & Human-in-the-Loop Execution Gates",
    controlSummary: {
      executive:
        "Assume untrusted documents will eventually trick an AI assistant—so lock down what tools the AI can trigger on its own and require a human click for sensitive exports, deletions, or money movement.",
      architect:
        "Decouple retrieval context from execution authority using OAuth 2.0 RFC 8693 downscoped tokens, strict JSON-schema tool parameter validation, and mandatory HITL cryptographic approval gates on state-mutating MCP calls.",
    },
    verificationArtifact: "MCP Guardrail Policy Spec + HITL Approval Audit Log",
  },
  {
    id: "static-compliance",
    index: "04",
    title: "Static Compliance vs. Exploit Speed",
    shortTag: "ANNUAL PDF AUDITS VS. RUNTIME DRIFT",
    severity: "HIGH",
    attackVector:
      "Point-in-time spreadsheets and 90-page policy PDFs go stale within hours as autonomous agents mutate prompts, rotate tools, and drift away from approved governance baselines.",
    activeFrameworks: [
      {
        name: "NIST AI RMF",
        applicable: true,
        controlRef: "MANAGE 4.1 · Continuous Monitoring",
      },
      {
        name: "ISO 42001",
        applicable: true,
        controlRef: "Clause 9.1 · Performance Evaluation",
      },
      {
        name: "OWASP LLM Top 10",
        applicable: true,
        controlRef: "LLM07 / LLM08 · Governance Drift",
      },
      {
        name: "MITRE ATLAS",
        applicable: false,
        controlRef: "Telemetry · Continuous Detection",
      },
    ],
    controlTitle:
      "Policy-as-Information-Architecture & Continuous Control Telemetry",
    controlSummary: {
      executive:
        "Transform annual binder audits into live, plain-English governance scorecards that continuously verify compliance posture and highlight drift in seconds rather than quarters.",
      architect:
        "Encode GRC controls as machine-readable OPA/JSON assertions mapped directly to NIST AI RMF & ISO 42001 control IDs, streaming pass/fail evidence into progressive-disclosure dashboards with immutable provenance.",
    },
    verificationArtifact:
      "Live Control-to-Evidence Matrix + Automated Drift Telemetry",
  },
];

export const CONTACT_INFO = {
  name: "Bruce Davis",
  email: "bruce@iambrucedavis.com",
  location: "Charlotte, NC • Open to Remote & Hybrid",
  credentials: ["PMP", "ISC2 CC", "15+ Yrs Enterprise IAM/PAM"],
  github: "https://github.com/iambrucedavis",
  linkedin: "https://www.linkedin.com/in/iambrucedavis",
  glassbox: "https://glassbox.iambrucedavis.com",
  resumePath: "/resume.pdf",
} as const;
