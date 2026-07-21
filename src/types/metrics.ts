/**
 * Structured Business Metrics Type Definitions
 * Covers all 10 core calculation responsibilities deterministically.
 */

// 1. Revenue Calculations
export interface RevenueMetrics {
  totalWonValue: number;
  totalWorkOrderAmount: number;
  totalBilledValue: number;
  totalUnbilledValue: number;
  totalCollectedAmount: number;
  billedRatioPercentage: number;
  collectionRatioPercentage: number;
}

// 2. Pipeline Calculations
export interface PipelineMetrics {
  totalDealsCount: number;
  activeDealsCount: number;
  wonDealsCount: number;
  lostDealsCount: number;
  onHoldDealsCount: number;
  totalPipelineValue: number;
  activePipelineValue: number;
  weightedPipelineValue: number;
  averageDealSize: number;
  winRatePercentage: number;
}

// 3. Deal Stage Summary
export interface DealStageSummary {
  stage: string;
  dealCount: number;
  totalValue: number;
  weightedValue: number;
  percentageOfTotalValue: number;
}

// 4. Closure Probability Analysis
export interface ClosureProbabilityBucket {
  bucketName: string; // 'High (>70%)', 'Medium (30-70%)', 'Low (<30%)', 'Won (100%)', 'Unassigned'
  dealCount: number;
  totalValue: number;
  weightedValue: number;
  averageProbability: number;
}

export interface ClosureProbabilityAnalysis {
  buckets: ClosureProbabilityBucket[];
  overallAverageProbability: number;
}

// 5. Sector Performance
export interface SectorPerformance {
  sector: string;
  dealCount: number;
  activePipelineValue: number;
  wonValue: number;
  workOrderCount: number;
  totalWorkOrderAmount: number;
  billedValue: number;
}

// 6. Project Execution Metrics
export interface ExecutionStatusBreakdown {
  status: string; // 'Completed', 'In Progress', 'Not Started', 'Executed until current month', 'Ongoing', etc.
  count: number;
  totalAmount: number;
  percentageOfTotal: number;
}

export interface ProjectExecutionMetrics {
  totalWorkOrders: number;
  completedWorkOrdersCount: number;
  ongoingWorkOrdersCount: number;
  pendingWorkOrdersCount: number;
  executionCompletionRatePercentage: number;
  statusBreakdown: ExecutionStatusBreakdown[];
}

// 7. Delayed Work Detection
export interface DelayedWorkItem {
  id: string;
  name: string;
  type: "deal" | "work_order";
  owner: string;
  sector: string;
  targetDate: string;
  daysOverdue: number;
  reason: string;
  value: number;
}

export interface DelayedWorkDetection {
  delayedWorkOrdersCount: number;
  delayedDealsCount: number;
  totalDelayedItemsCount: number;
  totalDelayedValue: number;
  delayedItems: DelayedWorkItem[];
}

// 8. Quarterly Summaries
export interface QuarterlySummary {
  quarter: string; // e.g. "2025-Q1", "2025-Q2"
  dealsCreatedCount: number;
  pipelineCreatedValue: number;
  dealsClosedWonCount: number;
  revenueWonValue: number;
  workOrderCount: number;
  workOrderAmount: number;
}

// 9. Owner Performance
export interface OwnerPerformance {
  ownerCode: string;
  totalDeals: number;
  activeDeals: number;
  wonDeals: number;
  lostDeals: number;
  totalPipelineValue: number;
  wonValue: number;
  weightedPipeline: number;
  winRatePercentage: number;
  workOrderCount: number;
  totalWorkOrderAmount: number;
}

// 10. Leadership KPIs
export interface LeadershipKPIs {
  totalRevenueRealized: number;
  activePipelineValue: number;
  weightedPipelineValue: number;
  overallWinRatePercentage: number;
  projectExecutionRatePercentage: number;
  billedRatioPercentage: number;
  delayedWorkCount: number;
  delayedWorkValue: number;
  topPerformingSector: string;
  topPerformingOwner: string;
}

// Composite Master Business Metrics Object
export interface StructuredBusinessMetrics {
  calculatedAt: string;
  revenue: RevenueMetrics;
  pipeline: PipelineMetrics;
  dealStageSummaries: DealStageSummary[];
  closureProbability: ClosureProbabilityAnalysis;
  sectorPerformance: SectorPerformance[];
  projectExecution: ProjectExecutionMetrics;
  delayedWork: DelayedWorkDetection;
  quarterlySummaries: QuarterlySummary[];
  ownerPerformance: OwnerPerformance[];
  leadershipKPIs: LeadershipKPIs;
}
