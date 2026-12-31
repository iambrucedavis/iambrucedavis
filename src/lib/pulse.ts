import pulseBriefsRaw from "@/data/pulse-briefs.json";

export type PulseNodeType = "identity" | "entry" | "bridge" | "target";

export interface PulseNode {
  id: string;
  label: string;
  type: PulseNodeType;
}

export type PulseStepStatus =
  | "SECURE"
  | "COMPROMISED"
  | "CRITICAL"
  | "LOCKED DOWN";

export interface PulseTimelineStep {
  time: string;
  phase: string;
  status: PulseStepStatus;
  activeNode: string;
  attackEdge: string | null;
  executiveCaption: string;
  technicalCaption: string;
  mitreTag: string;
}

export interface PulseCampaign {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  framework: string;
  severity: "CRITICAL" | "HIGH" | string;
  bluf: string;
  nodes: [PulseNode, PulseNode, PulseNode];
  timeline: PulseTimelineStep[];
}

export interface PulseBriefsDataset {
  schemaVersion: string;
  title: string;
  campaigns: PulseCampaign[];
}

const dataset = pulseBriefsRaw as PulseBriefsDataset;

export const PULSE_DATASET_TITLE = dataset.title;
export const PULSE_CAMPAIGNS: PulseCampaign[] = dataset.campaigns;

/**
 * Concise tab label matching the exhibition naming convention:
 * - PULSE // 01: OAuth Token Trap
 * - PULSE // 02: Hijacking the Assistant
 * - PULSE // 03: The Help-Desk Pivot
 */
export function getCampaignTabLabel(campaign: PulseCampaign): string {
  const shortTitle =
    campaign.id === "pulse-01-oauth-trap"
      ? campaign.title.replace(/^The\s+/i, "")
      : campaign.title;
  return `${campaign.code}: ${shortTitle}`;
}

/**
 * Maps a continuous scrubber value (0..300) across the 4 campaign timeline steps.
 * Returns the active step index (0..3) and normalized progress (0..1) within that step.
 */
export function resolveScrubState(
  scrubValue: number,
  stepCount: number
): { stepIndex: number; segmentProgress: number } {
  const clamped = Math.max(0, Math.min(300, scrubValue));
  if (stepCount <= 1) {
    return { stepIndex: 0, segmentProgress: 1 };
  }

  // 4-step milestone anchors sit at 0, 100, 200, 300.
  // Transitions occur smoothly between anchors so dragging feels tactile and responsive.
  if (clamped < 55) {
    return { stepIndex: 0, segmentProgress: clamped / 55 };
  }
  if (clamped < 155) {
    return {
      stepIndex: Math.min(1, stepCount - 1),
      segmentProgress: (clamped - 55) / 100,
    };
  }
  if (clamped < 250) {
    return {
      stepIndex: Math.min(2, stepCount - 1),
      segmentProgress: (clamped - 155) / 95,
    };
  }
  return {
    stepIndex: stepCount - 1,
    segmentProgress: (clamped - 250) / 50,
  };
}

export function getMilestoneScrubValue(
  stepIndex: number,
  stepCount: number
): number {
  if (stepCount <= 1) return 0;
  return Math.round((stepIndex / (stepCount - 1)) * 300);
}

export type EdgeVisualState = "idle" | "attack" | "residual" | "severed";
export type NodeVisualState =
  | "secure"
  | "active-secure"
  | "compromised"
  | "critical"
  | "locked";

export interface DerivedStageTopology {
  nodeStates: [NodeVisualState, NodeVisualState, NodeVisualState];
  edgeStates: [EdgeVisualState, EdgeVisualState];
  activeNodeIndex: number;
  activeEdgeIndex: 0 | 1 | null;
}

/**
 * Derives visual states for the 3 nodes and 2 connecting vector edges
 * from the active timeline step.
 */
export function deriveStageTopology(
  campaign: PulseCampaign,
  stepIndex: number
): DerivedStageTopology {
  const step = campaign.timeline[stepIndex] ?? campaign.timeline[0];
  const nodeIds = campaign.nodes.map((n) => n.id);
  const activeNodeIndex = Math.max(0, nodeIds.indexOf(step.activeNode));

  const edge0Key = `${nodeIds[0]}->${nodeIds[1]}`;
  const edge1Key = `${nodeIds[1]}->${nodeIds[2]}`;

  if (step.status === "LOCKED DOWN" || step.attackEdge === "mitigated") {
    const nodeStates: [NodeVisualState, NodeVisualState, NodeVisualState] = [
      "secure",
      "secure",
      "secure",
    ];
    nodeStates[activeNodeIndex] = "locked";
    return {
      nodeStates,
      edgeStates: ["severed", "severed"],
      activeNodeIndex,
      activeEdgeIndex: null,
    };
  }

  if (step.status === "SECURE" || !step.attackEdge) {
    const nodeStates: [NodeVisualState, NodeVisualState, NodeVisualState] = [
      "secure",
      "secure",
      "secure",
    ];
    nodeStates[activeNodeIndex] = "active-secure";
    return {
      nodeStates,
      edgeStates: ["idle", "idle"],
      activeNodeIndex,
      activeEdgeIndex: null,
    };
  }

  if (step.attackEdge === edge0Key) {
    return {
      nodeStates: ["compromised", "compromised", "secure"],
      edgeStates: ["attack", "idle"],
      activeNodeIndex,
      activeEdgeIndex: 0,
    };
  }

  if (step.attackEdge === edge1Key) {
    return {
      nodeStates: ["compromised", "compromised", "critical"],
      edgeStates: ["residual", "attack"],
      activeNodeIndex,
      activeEdgeIndex: 1,
    };
  }

  // Fallback for any custom edge direction
  const nodeStates: [NodeVisualState, NodeVisualState, NodeVisualState] = [
    "secure",
    "secure",
    "secure",
  ];
  nodeStates[activeNodeIndex] =
    step.status === "CRITICAL" ? "critical" : "compromised";
  return {
    nodeStates,
    edgeStates: ["attack", "idle"],
    activeNodeIndex,
    activeEdgeIndex: 0,
  };
}
