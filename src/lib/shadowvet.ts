import shadowvetRaw from "@/data/shadowvet-vendors.json";
import type { AudienceLens } from "@/data/portfolio";

export type VendorVerdict = "BLOCK" | "APPROVE WITH GUARDRAILS" | "APPROVE";
export type OsintSeverity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface OsintSignal {
  source: string;
  finding: string;
  severity: OsintSeverity;
}

export interface PermissionBlastItem {
  scope: string;
  risk: string;
  mitreMapping: string;
}

export interface VendorRiskAxes {
  oauthScope: number;
  zdrPolicy: number;
  compliance: number;
  subProcessors: number;
  agentAutonomy: number;
}

export interface ShadowvetVendor {
  id: string;
  codename: string;
  vendorName: string;
  category: string;
  requestedBy: string;
  verdict: VendorVerdict;
  riskScore: number;
  executiveSummary: string;
  technicalSummary: string;
  osintSignals: OsintSignal[];
  permissionBlastRadius: PermissionBlastItem[];
  guardrails: string[];
}

export interface ShadowvetDataset {
  schemaVersion: string;
  framework: string;
  vendors: ShadowvetVendor[];
}

const dataset = shadowvetRaw as ShadowvetDataset;

export const SHADOWVET_FRAMEWORK = dataset.framework;
export const SHADOWVET_VENDORS: ShadowvetVendor[] = dataset.vendors;

const VENDOR_AXES_MAP: Record<string, VendorRiskAxes> = {
  "v-01-notepulse": {
    oauthScope: 92,
    zdrPolicy: 88,
    compliance: 85,
    subProcessors: 80,
    agentAutonomy: 75,
  },
  "v-02-codeforge": {
    oauthScope: 62,
    zdrPolicy: 34,
    compliance: 18,
    subProcessors: 28,
    agentAutonomy: 78,
  },
  "v-03-finbrief": {
    oauthScope: 22,
    zdrPolicy: 12,
    compliance: 14,
    subProcessors: 15,
    agentAutonomy: 24,
  },
};

export function getVendorRiskAxes(
  vendor: ShadowvetVendor,
  mitigationRatio = 0
): { baseline: VendorRiskAxes; current: VendorRiskAxes } {
  const base = VENDOR_AXES_MAP[vendor.id] ?? {
    oauthScope: vendor.riskScore,
    zdrPolicy: vendor.riskScore,
    compliance: vendor.riskScore,
    subProcessors: vendor.riskScore,
    agentAutonomy: vendor.riskScore,
  };

  const current: VendorRiskAxes = {
    oauthScope: Math.max(
      10,
      Math.round(base.oauthScope * (1 - mitigationRatio * 0.68))
    ),
    zdrPolicy: Math.max(
      10,
      Math.round(base.zdrPolicy * (1 - mitigationRatio * 0.65))
    ),
    compliance: Math.max(
      10,
      Math.round(base.compliance * (1 - mitigationRatio * 0.35))
    ),
    subProcessors: Math.max(
      10,
      Math.round(base.subProcessors * (1 - mitigationRatio * 0.45))
    ),
    agentAutonomy: Math.max(
      10,
      Math.round(base.agentAutonomy * (1 - mitigationRatio * 0.64))
    ),
  };

  return { baseline: base, current };
}

export function getScoreVerdict(score: number): VendorVerdict {
  if (score >= 70) return "BLOCK";
  if (score >= 35) return "APPROVE WITH GUARDRAILS";
  return "APPROVE";
}

export function getScoreBreakdown(
  vendor: ShadowvetVendor,
  mitigationRatio = 0
): { label: string; plainLabel: string; points: number; max: number }[] {
  const { current } = getVendorRiskAxes(vendor, mitigationRatio);
  const oauthPts = Math.round(current.oauthScope * 0.35);
  const governancePts = Math.round(
    ((current.zdrPolicy + current.agentAutonomy) / 2) * 0.35
  );
  const osintPts = Math.round(
    ((current.compliance + current.subProcessors) / 2) * 0.3
  );

  return [
    {
      label: "OAuth & API Scope Blast Radius",
      plainLabel: "Account & Email Access Requested",
      points: oauthPts,
      max: 35,
    },
    {
      label: "AI Governance, ZDR & Autonomy",
      plainLabel: "Data Training & AI Guardrails",
      points: governancePts,
      max: 35,
    },
    {
      label: "OSINT Posture & Compliance",
      plainLabel: "Security Track Record & Audits",
      points: osintPts,
      max: 30,
    },
  ];
}

export function getShortCode(codename: string): string {
  const parts = codename.split("//");
  return (parts[1] ?? codename).trim();
}

export function getVendorTabLabel(vendor: ShadowvetVendor): string {
  return `${getShortCode(vendor.codename)}: ${vendor.vendorName}`;
}

export function computeSimulatedRisk(
  vendor: ShadowvetVendor,
  checkedGuardrails: number[]
): {
  baseline: number;
  simulated: number;
  reduction: number;
  ratio: number;
  simulatedVerdict: VendorVerdict;
} {
  const total = vendor.guardrails.length;
  const activeCount = checkedGuardrails.length;
  const ratio = total > 0 ? activeCount / total : 0;

  const maxReducibleFraction =
    vendor.verdict === "BLOCK"
      ? 0.62
      : vendor.verdict === "APPROVE WITH GUARDRAILS"
        ? 0.65
        : 0.45;

  const reduction = Math.round(vendor.riskScore * maxReducibleFraction * ratio);
  const simulated = Math.max(6, vendor.riskScore - reduction);

  return {
    baseline: vendor.riskScore,
    simulated,
    reduction,
    ratio,
    simulatedVerdict: getScoreVerdict(simulated),
  };
}

export function formatMitreTagForLens(
  mitreMapping: string,
  lens: AudienceLens
): { framework: string; label: string } {
  const isAtlas = mitreMapping.toUpperCase().includes("ATLAS");
  const framework = isAtlas ? "MITRE ATLAS" : "MITRE ATT&CK";

  if (lens === "technical") {
    return { framework, label: mitreMapping };
  }

  const parenMatch = mitreMapping.match(/\(([^)]+)\)/);
  const concept = parenMatch ? parenMatch[1] : mitreMapping;

  if (mitreMapping.includes("T1528")) {
    return { framework, label: "Account Risk · Stolen App Access" };
  }
  if (mitreMapping.includes("AML.T0051")) {
    return { framework, label: "AI Risk · Hidden Prompt Hijacking" };
  }
  if (mitreMapping.includes("T1552")) {
    return { framework, label: "Code Risk · Exposed Secret Keys" };
  }
  if (mitreMapping.includes("AML.T0054")) {
    return { framework, label: "AI Risk · Unapproved System Commands" };
  }
  if (mitreMapping.includes("AML.T0024")) {
    return { framework, label: "AI Risk · Scoped & Safe Data Access" };
  }

  return { framework, label: `${framework} · ${concept}` };
}

export function formatSeverityLabel(
  severity: OsintSeverity,
  lens: AudienceLens
): string {
  if (lens === "technical") return severity;
  switch (severity) {
    case "CRITICAL":
      return "CRITICAL · STOP";
    case "HIGH":
      return "HIGH RISK";
    case "MEDIUM":
      return "MEDIUM · WATCH";
    case "LOW":
      return "LOW · VERIFIED";
  }
}

export function getRiskTierLabel(score: number, lens: AudienceLens): string {
  if (score >= 70) {
    return lens === "plain"
      ? "High Risk — Do Not Approve"
      : "HIGH BLAST RADIUS // REJECT CONSENT";
  }
  if (score >= 35) {
    return lens === "plain"
      ? "Medium Risk — Add Safety Rules First"
      : "CONDITIONAL POSTURE // ENFORCE ZDR & SCOPES";
  }
  return lens === "plain"
    ? "Low Risk — Safe To Approve"
    : "HARDENED POSTURE // LEAST PRIVILEGE VERIFIED";
}

export function formatExecutiveBriefMarkdown(
  vendor: ShadowvetVendor,
  checkedGuardrails: number[],
  lens: AudienceLens
): string {
  const { baseline, simulated, reduction, simulatedVerdict } =
    computeSimulatedRisk(vendor, checkedGuardrails);
  const shortCode = getShortCode(vendor.codename);

  const lines: string[] = [
    `# SHADOWVET // ${shortCode}: ${vendor.vendorName}`,
    `**Baseline Verdict:** ${vendor.verdict}${
      reduction > 0 && simulatedVerdict !== vendor.verdict
        ? ` -> **Simulated Verdict:** ${simulatedVerdict}`
        : ""
    }  `,
    `**Category:** ${vendor.category}  `,
    `**Requested By:** ${vendor.requestedBy}  `,
    `**Framework:** ${SHADOWVET_FRAMEWORK}  `,
    `**Risk Exposure Score:** ${baseline}/100${
      reduction > 0
        ? ` (Simulated Residual w/ ${checkedGuardrails.length}/${vendor.guardrails.length} Guardrails: ${simulated}/100)`
        : ""
    }`,
    "",
    `## ${lens === "plain" ? "Plain-English Summary" : "Technical Assessment"}`,
    lens === "plain" ? vendor.executiveSummary : vendor.technicalSummary,
    "",
    "## External OSINT Signals",
    ...vendor.osintSignals.map(
      (s) => `- **[${s.severity}] ${s.source}:** ${s.finding}`
    ),
    "",
    "## Permission Blast Radius",
    ...vendor.permissionBlastRadius.map(
      (p) => `- **${p.scope}** (${p.mitreMapping}): ${p.risk}`
    ),
    "",
    "## Mitigation Guardrails",
    ...vendor.guardrails.map((g, idx) => {
      const checked = checkedGuardrails.includes(idx) ? "x" : " ";
      return `- [${checked}] ${g}`;
    }),
    "",
    "_Generated via SHADOWVET — Bruce Eric Davis CTI Portfolio (iambrucedavis.com)_",
  ];

  return lines.join("\n");
}
