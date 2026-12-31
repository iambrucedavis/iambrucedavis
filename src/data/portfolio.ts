export type AudienceLens = "executive" | "technical";
export type SurfaceTheme = "light" | "dark";

export interface DualCopy {
  executive: string;
  technical: string;
}

export const HERO_CONTENT = {
  brandMark: "BRUCE DAVIS // SECURITY & THREAT DESIGN",
  eyebrow:
    "CHARLOTTE, NC • PMP • ISC2 CC • 15+ YRS ENTERPRISE IAM & SECURITY ARCHITECTURE",
  headline: "Cyber Threat Intelligence & Interactive Security Design.",
  caption: {
    executive:
      "Visual security tools that expose hidden cloud and AI attacks—and stop them fast.",
    technical:
      "Interactive visual systems for OAuth abuse, non-human identity sprawl, and MCP attack paths.",
  } satisfies DualCopy,
  skills: [
    "IDENTITY & IAM",
    "AI AGENT SECURITY",
    "THREAT INTELLIGENCE",
    "CLOUD GOVERNANCE",
    "HASHICORP VAULT",
  ],
  pedigree: [
    { org: "BANK OF AMERICA", role: "Enterprise IAM & Vault" },
    { org: "WELLS FARGO", role: "IAM & SharePoint UAT" },
    { org: "STARBUCKS", role: "Identity Operations" },
  ],
} as const;

export interface ExhibitionProject {
  id: "glassbox" | "shadowvet" | "pulse";
  index: string;
  name: string;
  subtitle: string;
  caption: DualCopy;
  tags: string[];
  actionLabel: string;
  href?: string;
  external?: boolean;
}

export const EXHIBITION_PROJECTS: ExhibitionProject[] = [
  {
    id: "glassbox",
    index: "01",
    name: "GLASSBOX",
    subtitle: "AI & Cloud Permission Auditor",
    caption: {
      executive:
        "Maps hidden AI bot permissions into a plain-English risk score and instant fix.",
      technical:
        "Audits Entra ID, GCP RAG, and MCP tool manifests for least-privilege blast radius.",
    },
    tags: ["ENTRA ID", "MCP", "LIVE DEMO"],
    actionLabel: "Launch Live Demo",
    href: "https://glassbox.iambrucedavis.com",
    external: true,
  },
  {
    id: "shadowvet",
    index: "02",
    name: "SHADOWVET",
    subtitle: "Shadow AI & Vendor Risk Radar",
    caption: {
      executive:
        "Scores new AI tools in seconds before customer records slip into unvetted clouds.",
      technical:
        "OSINT posture checks, OAuth consent blast radius, and NIST AI RMF verdicts.",
    },
    tags: ["NIST AI RMF", "OSINT", "VENDOR RISK"],
    actionLabel: "Inspect Risk Matrix",
    href: "#pulse",
    external: false,
  },
  {
    id: "pulse",
    index: "03",
    name: "PULSE",
    subtitle: "Interactive Attack Time-Scrubber",
    caption: {
      executive:
        "Scrub forward and backward through live cloud identity attacks in seconds.",
      technical:
        "Interactive MITRE ATT&CK and ATLAS kill-chain visualizer from compromise to containment.",
    },
    tags: ["MITRE ATT&CK", "ATLAS", "TIMELINE"],
    actionLabel: "Launch PULSE Scrubber",
    href: "/projects/pulse",
    external: false,
  },
];

export interface PulseScenario {
  id: "oauth" | "prompt" | "shadow";
  label: string;
  framework: string;
  nodes: [string, string, string];
  stages: {
    secure: {
      timestamp: string;
      status: string;
      caption: DualCopy;
      telemetry: [string, string, string];
    };
    breach: {
      timestamp: string;
      status: string;
      caption: DualCopy;
      telemetry: [string, string, string];
    };
    locked: {
      timestamp: string;
      status: string;
      caption: DualCopy;
      telemetry: [string, string, string];
    };
  };
}

export const PULSE_SCENARIOS: PulseScenario[] = [
  {
    id: "oauth",
    label: "OAUTH TOKEN TRAP",
    framework: "MITRE ATT&CK · T1528",
    nodes: ["IDENTITY TOKEN", "CLOUD API", "VAULT"],
    stages: {
      secure: {
        timestamp: "T-00: SECURE",
        status: "BASELINE VERIFIED",
        caption: {
          executive:
            "Every connected app uses short-lived keys with verified owners and strict folder limits.",
          technical:
            "Entra ID service principals scoped to least privilege; 15m Vault dynamic leases active.",
        },
        telemetry: ["TTL: 15m SCOPED", "READ-ONLY API", "VAULT SEALED"],
      },
      breach: {
        timestamp: "T+04m: TOKEN HIJACKED",
        status: "MFA BYPASSED · EXFIL ACTIVE",
        caption: {
          executive:
            "A stolen OAuth token bypasses MFA and pulls private records from cloud storage.",
          technical:
            "Hijacked Mail.ReadWrite bearer token pivots across Graph API straight toward Vault secrets.",
        },
        telemetry: ["TOKEN HIJACKED", "WILDCARD GRAPH", "EXPOSURE: 94%"],
      },
      locked: {
        timestamp: "T+18m: LOCKED DOWN",
        status: "CONTAINED & ROTATED",
        caption: {
          executive:
            "Stolen token revoked automatically, permissions narrowed, and Vault keys rotated with zero downtime.",
          technical:
            "CAE revokes session, RFC 8693 downscopes token, HashiCorp Vault rotates dynamic lease.",
        },
        telemetry: ["REVOKED + CAE", "SCOPED RFC 8693", "ROTATED · 0%"],
      },
    },
  },
  {
    id: "prompt",
    label: "PROMPT INJECTION",
    framework: "MITRE ATLAS · AML.T0051",
    nodes: ["AI ASSISTANT", "MCP TOOL API", "DATA VAULT"],
    stages: {
      secure: {
        timestamp: "T-00: SECURE",
        status: "GUARDRAILS ARMED",
        caption: {
          executive:
            "The AI helper reads only approved folders and requires human approval for sensitive actions.",
          technical:
            "MCP manifest pinned to read-only URIs; HITL approval gate enforced on write tools.",
        },
        telemetry: ["SCOPED RAG", "MCP READ-ONLY", "HITL ARMED"],
      },
      breach: {
        timestamp: "T+04m: TOKEN HIJACKED",
        status: "AGENT HIJACKED",
        caption: {
          executive:
            "Hidden instructions inside an email trick the AI into exporting private vault files.",
          technical:
            "Indirect prompt injection hijacks the agent token to invoke unguarded mcp://fs/* egress.",
        },
        telemetry: ["POISONED INPUT", "mcp://fs/* EXEC", "EGRESS SPIKE"],
      },
      locked: {
        timestamp: "T+18m: LOCKED DOWN",
        status: "HITL INTERLOCK HELD",
        caption: {
          executive:
            "Human approval gate freezes the export mid-flight and isolates the compromised AI session.",
          technical:
            "Deterministic HITL interlock blocks unsigned mutation; downscoped act-claim token invalidated.",
        },
        telemetry: ["INPUT QUARANTINED", "HITL BLOCKED", "VAULT INTACT"],
      },
    },
  },
  {
    id: "shadow",
    label: "SHADOW AI LEAK",
    framework: "NIST AI RMF · MAP 4.1",
    nodes: ["VENDOR APP", "TENANT OAUTH", "CUSTOMER DATA"],
    stages: {
      secure: {
        timestamp: "T-00: SECURE",
        status: "CATALOG VETTED",
        caption: {
          executive:
            "Only pre-vetted AI tools with zero-data-retention terms can connect to company accounts.",
          technical:
            "Approved AIBOM catalog enforced via Entra ID app consent policies and ZDR contracts.",
        },
        telemetry: ["AIBOM VERIFIED", "CONSENT GATED", "ZDR ENFORCED"],
      },
      breach: {
        timestamp: "T+04m: TOKEN HIJACKED",
        status: "UNVETTED APP CONNECTED",
        caption: {
          executive:
            "An unapproved meeting bot grabs tenant-wide inbox access and trains on client data.",
          technical:
            "NotePulse AI obtains unrestricted offline_access, routing transcripts to three unlisted sub-processors.",
        },
        telemetry: ["RISK SCORE: 84", "TENANT CONSENT", "TRAINING LEAK"],
      },
      locked: {
        timestamp: "T+18m: LOCKED DOWN",
        status: "VENDOR BLOCKED",
        caption: {
          executive:
            "SHADOWVET flags the vendor red, blocks tenant consent, and steers staff to an approved alternative.",
          technical:
            "Entra ID app registration disabled; team routed to ZDR-verified VPC FinBrief tier.",
        },
        telemetry: ["VERDICT: BLOCK", "CONSENT REVOKED", "SAFE TIER LIVE"],
      },
    },
  },
];

export const RAW_PERMISSION_JSON = `{
  "tenant_id": "9c4e71a0-2f8b-4b11-9c2d",
  "principal": {
    "objectId": "sp-rag-orchestrator-prod",
    "type": "ServicePrincipal::AutonomousAgent",
    "owner": null
  },
  "entra_appRoles": [
    "Directory.ReadWrite.All",
    "Mail.ReadWrite",
    "Files.ReadWrite.All"
  ],
  "gcp_iam_bindings": [
    { "role": "roles/owner", "resource": "projects/fin-rag-prod" }
  ],
  "mcp_tool_manifest": {
    "tools": [
      { "name": "fs_exec", "scope": "mcp://fs/*", "hitl": false },
      { "name": "sql_query", "scope": "db://prod/ledger:*", "hitl": false }
    ]
  },
  "credentials": {
    "client_secret_id": "key_id_9a8f21e",
    "rotation_policy": "NONE",
    "age_days": 418
  }
}`;

export const CONTACT_INFO = {
  name: "Bruce Davis",
  email: "bruce@iambrucedavis.com",
  location: "Charlotte, NC • Remote & Hybrid",
  credentials: ["PMP", "ISC2 CC", "15+ Yrs Enterprise IAM"],
  welcomeNote:
    "Open to hiring teams, security leaders, agencies, and business owners building clearer AI and identity defenses.",
  github: "https://github.com/iambrucedavis",
  linkedin: "https://www.linkedin.com/in/iambrucedavis",
  glassbox: "https://glassbox.iambrucedavis.com",
  resumePath: "/resume.pdf",
} as const;
