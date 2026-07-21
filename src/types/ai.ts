import { StructuredBusinessMetrics } from "@/types/metrics";

/**
 * Supported Intent Types
 */
export type UserIntentType =
  | "REVENUE_ANALYSIS"
  | "PIPELINE_HEALTH"
  | "SECTOR_DEEP_DIVE"
  | "EXECUTION_RISK"
  | "OWNER_PERFORMANCE"
  | "DELAYED_WORK_ALERT"
  | "QUARTERLY_TRENDS"
  | "GENERAL_BI_OVERVIEW"
  | "AMBIGUOUS_QUERY";

/**
 * Intent Detection Result
 */
export interface IntentDetectionResult {
  intent: UserIntentType;
  confidence: number; // 0.0 to 1.0
  description: string;
  extractedEntities: {
    sectors?: string[];
    owners?: string[];
    dateRanges?: string[];
    statusFilters?: string[];
  };
  clarifyingQuestionsNeeded?: string[];
  requiredMetricKeys: Array<keyof StructuredBusinessMetrics>;
}

/**
 * Data Quality Anomaly & Audit
 */
export interface DataQualityAnomaly {
  category: "missing_field" | "unassigned_entity" | "date_anomaly" | "status_mismatch" | "probability_gap";
  description: string;
  severity: "high" | "medium" | "low";
  impactedRecordCount: number;
}

export interface DataQualityAudit {
  overallDataQualityScore: number; // 0 to 100
  confidenceRating: "HIGH" | "MEDIUM" | "LOW";
  confidenceRationale: string;
  anomalies: DataQualityAnomaly[];
  recordCounts: {
    totalDeals: number;
    totalWorkOrders: number;
    dealsMissingProbability: number;
    dealsUnassignedOwner: number;
    workOrdersMissingDates: number;
    unbilledWorkOrders: number;
  };
  auditedAt: string;
}

/**
 * Transparent Calculation Explanation
 */
export interface MetricExplanation {
  metricName: string;
  calculatedValue: string | number;
  formulaExplanation: string;
  underlyingRecordCount: number;
  dataSource: "Deal Tracker CSV" | "Work Order Tracker CSV" | "Combined Data Engine";
}

/**
 * Master Senior BI Analyst Output Structure
 */
export interface SeniorBIAnalysisResult {
  analysisId: string;
  timestamp: string;
  userQuestion: string;
  intentResult: IntentDetectionResult;
  executiveSummary: string;
  confidenceLevel: "HIGH" | "MEDIUM" | "LOW";
  confidenceRationale: string;
  dataQualityAudit: DataQualityAudit;
  metricExplanations: MetricExplanation[];
  keyTakeaways: string[];
  actionableRecommendations: string[];
  clarifyingQuestions?: string[];
  underlyingMetrics: StructuredBusinessMetrics;
}
