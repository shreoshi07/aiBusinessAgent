import { IntentDetectionResult, UserIntentType } from "@/types/ai";
import { StructuredBusinessMetrics } from "@/types/metrics";

/**
 * Known entity keywords for matching
 */
const KNOWN_SECTORS = ["mining", "powerline", "renewables", "dsp", "railways", "tender"];
const KNOWN_OWNERS = ["owner_001", "owner_002", "owner_003", "owner_004", "owner_005"];

/**
 * Detect user intent, extract entities, and generate clarifying questions if needed.
 */
export function detectUserIntent(question: string): IntentDetectionResult {
  const qLower = question.toLowerCase().trim();

  const extractedSectors: string[] = [];
  const extractedOwners: string[] = [];
  const extractedDateRanges: string[] = [];
  const extractedStatusFilters: string[] = [];

  // 1. Entity Extraction
  KNOWN_SECTORS.forEach((sec) => {
    if (qLower.includes(sec)) extractedSectors.push(sec.toUpperCase());
  });

  KNOWN_OWNERS.forEach((o) => {
    if (qLower.includes(o)) extractedOwners.push(o.toUpperCase());
  });

  if (qLower.includes("q1") || qLower.includes("q2") || qLower.includes("q3") || qLower.includes("q4")) {
    const match = qLower.match(/q[1-4]/g);
    if (match) extractedDateRanges.push(...match.map((m) => m.toUpperCase()));
  }

  // 2. Ambiguity & Short Query Detection
  const words = qLower.split(/\s+/).filter(Boolean);
  const isTooShort = words.length <= 2;
  const isVague =
    qLower === "help" ||
    qLower === "metrics" ||
    qLower === "performance" ||
    qLower === "revenue" ||
    qLower === "status" ||
    qLower === "how are we doing";

  if (isVague || (isTooShort && !extractedSectors.length && !extractedOwners.length)) {
    return {
      intent: "AMBIGUOUS_QUERY",
      confidence: 0.4,
      description: "Founder query is broad or underspecified. Clarification requested.",
      extractedEntities: {
        sectors: extractedSectors,
        owners: extractedOwners,
        dateRanges: extractedDateRanges,
        statusFilters: extractedStatusFilters,
      },
      clarifyingQuestionsNeeded: [
        "Are you looking for Revenue & Collection metrics, or Active Pipeline health?",
        "Would you like a sector-by-sector deep dive (e.g. Mining vs Powerline)?",
        "Should we analyze delayed work orders and project execution bottlenecks?",
      ],
      requiredMetricKeys: ["leadershipKPIs", "revenue", "pipeline"],
    };
  }

  // 3. Intent Classification Rules
  let intent: UserIntentType = "GENERAL_BI_OVERVIEW";
  let confidence = 0.85;
  let description = "General Business Intelligence overview requested.";
  let requiredMetricKeys: Array<keyof StructuredBusinessMetrics> = [
    "leadershipKPIs",
    "revenue",
    "pipeline",
  ];

  if (
    qLower.includes("delay") ||
    qLower.includes("overdue") ||
    qLower.includes("late") ||
    qLower.includes("breach") ||
    qLower.includes("risk")
  ) {
    intent = "DELAYED_WORK_ALERT";
    confidence = 0.95;
    description = "Delayed work detection & execution risk analysis.";
    requiredMetricKeys = ["delayedWork", "projectExecution", "leadershipKPIs"];
  } else if (
    qLower.includes("revenue") ||
    qLower.includes("billed") ||
    qLower.includes("unbilled") ||
    qLower.includes("collected") ||
    qLower.includes("collection") ||
    qLower.includes("realized")
  ) {
    intent = "REVENUE_ANALYSIS";
    confidence = 0.92;
    description = "Revenue, billing ratios, and collection performance analysis.";
    requiredMetricKeys = ["revenue", "leadershipKPIs", "sectorPerformance"];
  } else if (
    qLower.includes("pipeline") ||
    qLower.includes("weighted") ||
    qLower.includes("probability") ||
    qLower.includes("stage") ||
    qLower.includes("funnel") ||
    qLower.includes("win rate")
  ) {
    intent = "PIPELINE_HEALTH";
    confidence = 0.92;
    description = "Pipeline health, closure probability breakdown, and stage progression.";
    requiredMetricKeys = ["pipeline", "dealStageSummaries", "closureProbability"];
  } else if (
    qLower.includes("sector") ||
    qLower.includes("service") ||
    qLower.includes("mining") ||
    qLower.includes("powerline") ||
    qLower.includes("renewables")
  ) {
    intent = "SECTOR_DEEP_DIVE";
    confidence = 0.94;
    description = "Sector & service performance breakdown.";
    requiredMetricKeys = ["sectorPerformance", "revenue", "pipeline"];
  } else if (
    qLower.includes("owner") ||
    qLower.includes("rep") ||
    qLower.includes("kam") ||
    qLower.includes("personnel") ||
    qLower.includes("performer") ||
    qLower.includes("bd")
  ) {
    intent = "OWNER_PERFORMANCE";
    confidence = 0.93;
    description = "Owner scorecard and win rate analysis.";
    requiredMetricKeys = ["ownerPerformance", "leadershipKPIs"];
  } else if (
    qLower.includes("execution") ||
    qLower.includes("fulfillment") ||
    qLower.includes("work order") ||
    qLower.includes("completion") ||
    qLower.includes("ongoing")
  ) {
    intent = "EXECUTION_RISK";
    confidence = 0.91;
    description = "Project execution and work order fulfillment status.";
    requiredMetricKeys = ["projectExecution", "delayedWork", "revenue"];
  } else if (
    qLower.includes("quarter") ||
    qLower.includes("quarterly") ||
    qLower.includes("q1") ||
    qLower.includes("q2") ||
    qLower.includes("q3") ||
    qLower.includes("q4") ||
    qLower.includes("trend")
  ) {
    intent = "QUARTERLY_TRENDS";
    confidence = 0.90;
    description = "Quarterly historical trends and projections.";
    requiredMetricKeys = ["quarterlySummaries", "revenue", "pipeline"];
  }

  return {
    intent,
    confidence,
    description,
    extractedEntities: {
      sectors: extractedSectors,
      owners: extractedOwners,
      dateRanges: extractedDateRanges,
      statusFilters: extractedStatusFilters,
    },
    requiredMetricKeys,
  };
}
