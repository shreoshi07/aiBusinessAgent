import { DealTrackerRecord, WorkOrderTrackerRecord } from "@/lib/csv/service";
import {
  ClosureProbabilityAnalysis,
  ClosureProbabilityBucket,
  DealStageSummary,
  DelayedWorkDetection,
  DelayedWorkItem,
  ExecutionStatusBreakdown,
  LeadershipKPIs,
  OwnerPerformance,
  PipelineMetrics,
  ProjectExecutionMetrics,
  QuarterlySummary,
  RevenueMetrics,
  SectorPerformance,
  StructuredBusinessMetrics,
} from "@/types/metrics";

/**
 * Cleanly parse numeric value from currency or raw string
 */
export function parseNumeric(val?: string | number | null): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  const cleaned = String(val).replace(/,/g, "").trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

/**
 * Parse closure probability string to numeric ratio (0.0 to 1.0)
 */
export function parseClosureProbability(val?: string | null): number {
  if (!val || !val.trim()) return 0.5; // default 50% if unassigned
  const clean = val.trim().toLowerCase();

  if (clean === "high") return 0.8;
  if (clean === "medium") return 0.5;
  if (clean === "low") return 0.2;
  if (clean === "won" || clean === "100%") return 1.0;

  const num = parseFloat(clean.replace("%", ""));
  if (!isNaN(num)) {
    return num > 1 ? num / 100 : num;
  }

  return 0.5;
}

/**
 * Check if a deal is Won
 */
export function isDealWon(deal: DealTrackerRecord): boolean {
  const status = (deal["Deal Status"] || "").toLowerCase();
  const stage = (deal["Deal Stage"] || "").toLowerCase();
  return (
    status.includes("won") ||
    stage.includes("work order received") ||
    stage.includes("closed won") ||
    stage.startsWith("h.")
  );
}

/**
 * Check if a deal is Lost
 */
export function isDealLost(deal: DealTrackerRecord): boolean {
  const status = (deal["Deal Status"] || "").toLowerCase();
  const stage = (deal["Deal Stage"] || "").toLowerCase();
  return status.includes("lost") || stage.includes("lost") || status.includes("cancelled");
}

/**
 * Check if a deal is Active/Open
 */
export function isDealActive(deal: DealTrackerRecord): boolean {
  const status = (deal["Deal Status"] || "").toLowerCase();
  if (status.includes("on hold")) return false;
  return !isDealWon(deal) && !isDealLost(deal);
}

/**
 * 1. Revenue Calculations
 */
export function calculateRevenueMetrics(
  deals: DealTrackerRecord[],
  workOrders: WorkOrderTrackerRecord[]
): RevenueMetrics {
  let totalWonValue = 0;
  for (const deal of deals) {
    if (isDealWon(deal)) {
      totalWonValue += parseNumeric(deal["Masked Deal value"]);
    }
  }

  let totalWorkOrderAmount = 0;
  let totalBilledValue = 0;
  let totalUnbilledValue = 0;
  let totalCollectedAmount = 0;

  for (const wo of workOrders) {
    totalWorkOrderAmount += parseNumeric(wo["Amount in Rupees (Excl of GST) (Masked)"]);
    totalBilledValue += parseNumeric(wo["Billed Value in Rupees (Excl of GST.) (Masked)"]);
    totalUnbilledValue += parseNumeric(wo["Amount to be billed in Rs. (Exl. of GST) (Masked)"]);
    totalCollectedAmount += parseNumeric(wo["Collected Amount in Rupees (Incl of GST.) (Masked)"]);
  }

  const billedRatioPercentage = totalWorkOrderAmount > 0
    ? (totalBilledValue / totalWorkOrderAmount) * 100
    : 0;

  const collectionRatioPercentage = totalBilledValue > 0
    ? (totalCollectedAmount / totalBilledValue) * 100
    : 0;

  return {
    totalWonValue,
    totalWorkOrderAmount,
    totalBilledValue,
    totalUnbilledValue,
    totalCollectedAmount,
    billedRatioPercentage: Number(billedRatioPercentage.toFixed(2)),
    collectionRatioPercentage: Number(collectionRatioPercentage.toFixed(2)),
  };
}

/**
 * 2. Pipeline Calculations
 */
export function calculatePipelineMetrics(deals: DealTrackerRecord[]): PipelineMetrics {
  const totalDealsCount = deals.length;
  let activeDealsCount = 0;
  let wonDealsCount = 0;
  let lostDealsCount = 0;
  let onHoldDealsCount = 0;

  let totalPipelineValue = 0;
  let activePipelineValue = 0;
  let weightedPipelineValue = 0;

  for (const deal of deals) {
    const val = parseNumeric(deal["Masked Deal value"]);
    const prob = parseClosureProbability(deal["Closure Probability"]);
    const status = (deal["Deal Status"] || "").toLowerCase();

    totalPipelineValue += val;

    if (isDealWon(deal)) {
      wonDealsCount++;
    } else if (isDealLost(deal)) {
      lostDealsCount++;
    } else if (status.includes("on hold")) {
      onHoldDealsCount++;
    } else {
      activeDealsCount++;
      activePipelineValue += val;
      weightedPipelineValue += val * prob;
    }
  }

  const averageDealSize = totalDealsCount > 0 ? totalPipelineValue / totalDealsCount : 0;
  const closedCount = wonDealsCount + lostDealsCount;
  const winRatePercentage = closedCount > 0 ? (wonDealsCount / closedCount) * 100 : 0;

  return {
    totalDealsCount,
    activeDealsCount,
    wonDealsCount,
    lostDealsCount,
    onHoldDealsCount,
    totalPipelineValue,
    activePipelineValue,
    weightedPipelineValue: Number(weightedPipelineValue.toFixed(2)),
    averageDealSize: Number(averageDealSize.toFixed(2)),
    winRatePercentage: Number(winRatePercentage.toFixed(2)),
  };
}

/**
 * 3. Deal Stage Summaries
 */
export function calculateDealStageSummaries(deals: DealTrackerRecord[]): DealStageSummary[] {
  const stageMap = new Map<string, { count: number; totalVal: number; weightedVal: number }>();
  let grandTotalValue = 0;

  for (const deal of deals) {
    const stage = deal["Deal Stage"]?.trim() || "Unassigned";
    const val = parseNumeric(deal["Masked Deal value"]);
    const prob = parseClosureProbability(deal["Closure Probability"]);

    grandTotalValue += val;

    const existing = stageMap.get(stage) || { count: 0, totalVal: 0, weightedVal: 0 };
    existing.count += 1;
    existing.totalVal += val;
    existing.weightedVal += val * prob;
    stageMap.set(stage, existing);
  }

  const summaries: DealStageSummary[] = [];

  stageMap.forEach((data, stage) => {
    summaries.push({
      stage,
      dealCount: data.count,
      totalValue: data.totalVal,
      weightedValue: Number(data.weightedVal.toFixed(2)),
      percentageOfTotalValue: grandTotalValue > 0
        ? Number(((data.totalVal / grandTotalValue) * 100).toFixed(2))
        : 0,
    });
  });

  return summaries.sort((a, b) => b.totalValue - a.totalValue);
}

/**
 * 4. Closure Probability Analysis
 */
export function calculateClosureProbabilityAnalysis(
  deals: DealTrackerRecord[]
): ClosureProbabilityAnalysis {
  const buckets: Record<string, { count: number; totalVal: number; weightedVal: number; probSum: number }> = {
    "Won (100%)": { count: 0, totalVal: 0, weightedVal: 0, probSum: 0 },
    "High (>70%)": { count: 0, totalVal: 0, weightedVal: 0, probSum: 0 },
    "Medium (30-70%)": { count: 0, totalVal: 0, weightedVal: 0, probSum: 0 },
    "Low (<30%)": { count: 0, totalVal: 0, weightedVal: 0, probSum: 0 },
    "Unassigned": { count: 0, totalVal: 0, weightedVal: 0, probSum: 0 },
  };

  let totalProbSum = 0;
  let evaluatedDealsCount = 0;

  for (const deal of deals) {
    const val = parseNumeric(deal["Masked Deal value"]);
    const probRaw = deal["Closure Probability"]?.trim();
    const prob = parseClosureProbability(probRaw);

    totalProbSum += prob;
    evaluatedDealsCount++;

    let bucketKey = "Unassigned";

    if (isDealWon(deal)) {
      bucketKey = "Won (100%)";
    } else if (!probRaw) {
      bucketKey = "Unassigned";
    } else if (prob >= 0.7) {
      bucketKey = "High (>70%)";
    } else if (prob >= 0.3) {
      bucketKey = "Medium (30-70%)";
    } else {
      bucketKey = "Low (<30%)";
    }

    const b = buckets[bucketKey];
    b.count += 1;
    b.totalVal += val;
    b.weightedVal += val * prob;
    b.probSum += prob;
  }

  const resultBuckets: ClosureProbabilityBucket[] = Object.keys(buckets).map((key) => {
    const b = buckets[key];
    return {
      bucketName: key,
      dealCount: b.count,
      totalValue: b.totalVal,
      weightedValue: Number(b.weightedVal.toFixed(2)),
      averageProbability: b.count > 0 ? Number(((b.probSum / b.count) * 100).toFixed(1)) : 0,
    };
  });

  const overallAverageProbability = evaluatedDealsCount > 0
    ? Number(((totalProbSum / evaluatedDealsCount) * 100).toFixed(1))
    : 0;

  return {
    buckets: resultBuckets,
    overallAverageProbability,
  };
}

/**
 * 5. Sector Performance
 */
export function calculateSectorPerformance(
  deals: DealTrackerRecord[],
  workOrders: WorkOrderTrackerRecord[]
): SectorPerformance[] {
  const sectorMap = new Map<
    string,
    {
      dealCount: number;
      activePipelineValue: number;
      wonValue: number;
      workOrderCount: number;
      totalWorkOrderAmount: number;
      billedValue: number;
    }
  >();

  const getSectorObj = (name: string) => {
    const sName = name.trim() || "Unspecified Sector";
    if (!sectorMap.has(sName)) {
      sectorMap.set(sName, {
        dealCount: 0,
        activePipelineValue: 0,
        wonValue: 0,
        workOrderCount: 0,
        totalWorkOrderAmount: 0,
        billedValue: 0,
      });
    }
    return sectorMap.get(sName)!;
  };

  for (const deal of deals) {
    const sector = getSectorObj(deal["Sector/service"] || "Other");
    const val = parseNumeric(deal["Masked Deal value"]);
    sector.dealCount += 1;

    if (isDealWon(deal)) {
      sector.wonValue += val;
    } else if (isDealActive(deal)) {
      sector.activePipelineValue += val;
    }
  }

  for (const wo of workOrders) {
    const sector = getSectorObj(wo["Sector"] || "Other");
    sector.workOrderCount += 1;
    sector.totalWorkOrderAmount += parseNumeric(wo["Amount in Rupees (Excl of GST) (Masked)"]);
    sector.billedValue += parseNumeric(wo["Billed Value in Rupees (Excl of GST.) (Masked)"]);
  }

  const result: SectorPerformance[] = [];
  sectorMap.forEach((data, sector) => {
    result.push({
      sector,
      ...data,
    });
  });

  return result.sort((a, b) => (b.wonValue + b.totalWorkOrderAmount) - (a.wonValue + a.totalWorkOrderAmount));
}

/**
 * 6. Project Execution Metrics
 */
export function calculateProjectExecutionMetrics(
  workOrders: WorkOrderTrackerRecord[]
): ProjectExecutionMetrics {
  const totalWorkOrders = workOrders.length;
  const statusMap = new Map<string, { count: number; totalAmount: number }>();

  let completedWorkOrdersCount = 0;
  let ongoingWorkOrdersCount = 0;
  let pendingWorkOrdersCount = 0;

  for (const wo of workOrders) {
    const status = wo["Execution Status"]?.trim() || "Unspecified";
    const amount = parseNumeric(wo["Amount in Rupees (Excl of GST) (Masked)"]);

    const existing = statusMap.get(status) || { count: 0, totalAmount: 0 };
    existing.count += 1;
    existing.totalAmount += amount;
    statusMap.set(status, existing);

    const sLower = status.toLowerCase();
    if (sLower.includes("completed") || sLower.includes("executed until current month")) {
      completedWorkOrdersCount++;
    } else if (sLower.includes("ongoing") || sLower.includes("in progress")) {
      ongoingWorkOrdersCount++;
    } else if (sLower.includes("not started") || sLower.includes("pending")) {
      pendingWorkOrdersCount++;
    } else {
      ongoingWorkOrdersCount++;
    }
  }

  const statusBreakdown: ExecutionStatusBreakdown[] = [];
  statusMap.forEach((val, status) => {
    statusBreakdown.push({
      status,
      count: val.count,
      totalAmount: val.totalAmount,
      percentageOfTotal: totalWorkOrders > 0
        ? Number(((val.count / totalWorkOrders) * 100).toFixed(1))
        : 0,
    });
  });

  const executionCompletionRatePercentage = totalWorkOrders > 0
    ? Number(((completedWorkOrdersCount / totalWorkOrders) * 100).toFixed(1))
    : 0;

  return {
    totalWorkOrders,
    completedWorkOrdersCount,
    ongoingWorkOrdersCount,
    pendingWorkOrdersCount,
    executionCompletionRatePercentage,
    statusBreakdown: statusBreakdown.sort((a, b) => b.count - a.count),
  };
}

/**
 * 7. Delayed Work Detection
 */
export function detectDelayedWork(
  deals: DealTrackerRecord[],
  workOrders: WorkOrderTrackerRecord[],
  referenceDateStr: string = "2026-07-21"
): DelayedWorkDetection {
  const referenceDate = new Date(referenceDateStr).getTime();
  const delayedItems: DelayedWorkItem[] = [];

  let delayedDealsCount = 0;
  let delayedWorkOrdersCount = 0;
  let totalDelayedValue = 0;

  // 1. Check Deals with passed Tentative Close Date that are still active
  for (const deal of deals) {
    if (isDealActive(deal) && deal["Tentative Close Date"]) {
      const targetTime = new Date(deal["Tentative Close Date"]).getTime();
      if (!isNaN(targetTime) && targetTime < referenceDate) {
        const daysOverdue = Math.floor((referenceDate - targetTime) / (1000 * 60 * 60 * 24));
        const val = parseNumeric(deal["Masked Deal value"]);

        delayedDealsCount++;
        totalDelayedValue += val;
        delayedItems.push({
          id: deal["Deal Name"] || "Unknown Deal",
          name: deal["Deal Name"] || "Unnamed Deal",
          type: "deal",
          owner: deal["Owner code"] || "Unassigned",
          sector: deal["Sector/service"] || "General",
          targetDate: deal["Tentative Close Date"],
          daysOverdue,
          reason: `Tentative close date passed by ${daysOverdue} days while deal remains open in ${deal["Deal Stage"] || "pipeline"}.`,
          value: val,
        });
      }
    }
  }

  // 2. Check Work Orders with Delayed status or Probable End Date passed
  for (const wo of workOrders) {
    const status = (wo["Execution Status"] || "").toLowerCase();
    const endDateStr = wo["Probable End Date"];
    const isCompleted = status.includes("completed") || status.includes("executed until current month");

    let isDelayed = status.includes("delayed");
    let daysOverdue = 0;

    if (!isCompleted && endDateStr) {
      const targetTime = new Date(endDateStr).getTime();
      if (!isNaN(targetTime) && targetTime < referenceDate) {
        isDelayed = true;
        daysOverdue = Math.floor((referenceDate - targetTime) / (1000 * 60 * 60 * 24));
      }
    }

    if (isDelayed) {
      const val = parseNumeric(wo["Amount in Rupees (Excl of GST) (Masked)"]);
      delayedWorkOrdersCount++;
      totalDelayedValue += val;
      delayedItems.push({
        id: wo["Serial #"] || wo["Deal name masked"] || "WO-Unknown",
        name: `${wo["Deal name masked"] || "Work Order"} (${wo["Serial #"] || "N/A"})`,
        type: "work_order",
        owner: wo["BD/KAM Personnel code"] || "Unassigned",
        sector: wo["Sector"] || "General",
        targetDate: endDateStr || "N/A",
        daysOverdue,
        reason: daysOverdue > 0
          ? `Work order target end date passed by ${daysOverdue} days.`
          : `Execution status flagged as ${wo["Execution Status"]}.`,
        value: val,
      });
    }
  }

  return {
    delayedDealsCount,
    delayedWorkOrdersCount,
    totalDelayedItemsCount: delayedItems.length,
    totalDelayedValue,
    delayedItems: delayedItems.sort((a, b) => b.daysOverdue - a.daysOverdue),
  };
}

/**
 * 8. Quarterly Summaries
 */
export function calculateQuarterlySummaries(
  deals: DealTrackerRecord[],
  workOrders: WorkOrderTrackerRecord[]
): QuarterlySummary[] {
  const quarterMap = new Map<
    string,
    {
      dealsCreatedCount: number;
      pipelineCreatedValue: number;
      dealsClosedWonCount: number;
      revenueWonValue: number;
      workOrderCount: number;
      workOrderAmount: number;
    }
  >();

  const getQuarterKey = (dateStr?: string | null): string | null => {
    if (!dateStr || !dateStr.trim()) return null;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const q = Math.ceil(month / 3);
    return `${year}-Q${q}`;
  };

  const getQObj = (qKey: string) => {
    if (!quarterMap.has(qKey)) {
      quarterMap.set(qKey, {
        dealsCreatedCount: 0,
        pipelineCreatedValue: 0,
        dealsClosedWonCount: 0,
        revenueWonValue: 0,
        workOrderCount: 0,
        workOrderAmount: 0,
      });
    }
    return quarterMap.get(qKey)!;
  };

  for (const deal of deals) {
    const val = parseNumeric(deal["Masked Deal value"]);
    const createdQ = getQuarterKey(deal["Created Date"]);
    if (createdQ) {
      const q = getQObj(createdQ);
      q.dealsCreatedCount += 1;
      q.pipelineCreatedValue += val;
    }

    if (isDealWon(deal)) {
      const closeQ = getQuarterKey(deal["Close Date (A)"] || deal["Tentative Close Date"]);
      if (closeQ) {
        const q = getQObj(closeQ);
        q.dealsClosedWonCount += 1;
        q.revenueWonValue += val;
      }
    }
  }

  for (const wo of workOrders) {
    const startQ = getQuarterKey(wo["Probable Start Date"] || wo["Date of PO/LOI"]);
    if (startQ) {
      const q = getQObj(startQ);
      q.workOrderCount += 1;
      q.workOrderAmount += parseNumeric(wo["Amount in Rupees (Excl of GST) (Masked)"]);
    }
  }

  const result: QuarterlySummary[] = [];
  quarterMap.forEach((data, quarter) => {
    result.push({
      quarter,
      ...data,
    });
  });

  return result.sort((a, b) => a.quarter.localeCompare(b.quarter));
}

/**
 * 9. Owner Performance
 */
export function calculateOwnerPerformance(
  deals: DealTrackerRecord[],
  workOrders: WorkOrderTrackerRecord[]
): OwnerPerformance[] {
  const ownerMap = new Map<
    string,
    {
      totalDeals: number;
      activeDeals: number;
      wonDeals: number;
      lostDeals: number;
      totalPipelineValue: number;
      wonValue: number;
      weightedPipeline: number;
      workOrderCount: number;
      totalWorkOrderAmount: number;
    }
  >();

  const getOwnerObj = (code?: string) => {
    const oCode = code?.trim() || "UNASSIGNED";
    if (!ownerMap.has(oCode)) {
      ownerMap.set(oCode, {
        totalDeals: 0,
        activeDeals: 0,
        wonDeals: 0,
        lostDeals: 0,
        totalPipelineValue: 0,
        wonValue: 0,
        weightedPipeline: 0,
        workOrderCount: 0,
        totalWorkOrderAmount: 0,
      });
    }
    return ownerMap.get(oCode)!;
  };

  for (const deal of deals) {
    const owner = getOwnerObj(deal["Owner code"]);
    const val = parseNumeric(deal["Masked Deal value"]);
    const prob = parseClosureProbability(deal["Closure Probability"]);

    owner.totalDeals += 1;
    owner.totalPipelineValue += val;

    if (isDealWon(deal)) {
      owner.wonDeals += 1;
      owner.wonValue += val;
    } else if (isDealLost(deal)) {
      owner.lostDeals += 1;
    } else if (isDealActive(deal)) {
      owner.activeDeals += 1;
      owner.weightedPipeline += val * prob;
    }
  }

  for (const wo of workOrders) {
    const owner = getOwnerObj(wo["BD/KAM Personnel code"]);
    owner.workOrderCount += 1;
    owner.totalWorkOrderAmount += parseNumeric(wo["Amount in Rupees (Excl of GST) (Masked)"]);
  }

  const result: OwnerPerformance[] = [];
  ownerMap.forEach((data, ownerCode) => {
    const closed = data.wonDeals + data.lostDeals;
    const winRatePercentage = closed > 0 ? (data.wonDeals / closed) * 100 : 0;

    result.push({
      ownerCode,
      ...data,
      weightedPipeline: Number(data.weightedPipeline.toFixed(2)),
      winRatePercentage: Number(winRatePercentage.toFixed(1)),
    });
  });

  return result.sort((a, b) => (b.wonValue + b.totalWorkOrderAmount) - (a.wonValue + a.totalWorkOrderAmount));
}

/**
 * 10. Leadership KPIs
 */
export function calculateLeadershipKPIs(
  revenue: RevenueMetrics,
  pipeline: PipelineMetrics,
  execution: ProjectExecutionMetrics,
  delayedWork: DelayedWorkDetection,
  sectors: SectorPerformance[],
  owners: OwnerPerformance[]
): LeadershipKPIs {
  const topSector = sectors.length > 0 ? sectors[0].sector : "N/A";
  const topOwner = owners.length > 0 ? owners[0].ownerCode : "N/A";

  return {
    totalRevenueRealized: revenue.totalWonValue + revenue.totalBilledValue,
    activePipelineValue: pipeline.activePipelineValue,
    weightedPipelineValue: pipeline.weightedPipelineValue,
    overallWinRatePercentage: pipeline.winRatePercentage,
    projectExecutionRatePercentage: execution.executionCompletionRatePercentage,
    billedRatioPercentage: revenue.billedRatioPercentage,
    delayedWorkCount: delayedWork.totalDelayedItemsCount,
    delayedWorkValue: delayedWork.totalDelayedValue,
    topPerformingSector: topSector,
    topPerformingOwner: topOwner,
  };
}

/**
 * Master Composite Deterministic Calculation Engine
 */
export function calculateStructuredBusinessMetrics(
  deals: DealTrackerRecord[],
  workOrders: WorkOrderTrackerRecord[],
  referenceDateStr: string = "2026-07-21"
): StructuredBusinessMetrics {
  const revenue = calculateRevenueMetrics(deals, workOrders);
  const pipeline = calculatePipelineMetrics(deals);
  const dealStageSummaries = calculateDealStageSummaries(deals);
  const closureProbability = calculateClosureProbabilityAnalysis(deals);
  const sectorPerformance = calculateSectorPerformance(deals, workOrders);
  const projectExecution = calculateProjectExecutionMetrics(workOrders);
  const delayedWork = detectDelayedWork(deals, workOrders, referenceDateStr);
  const quarterlySummaries = calculateQuarterlySummaries(deals, workOrders);
  const ownerPerformance = calculateOwnerPerformance(deals, workOrders);
  const leadershipKPIs = calculateLeadershipKPIs(
    revenue,
    pipeline,
    projectExecution,
    delayedWork,
    sectorPerformance,
    ownerPerformance
  );

  return {
    calculatedAt: new Date().toISOString(),
    revenue,
    pipeline,
    dealStageSummaries,
    closureProbability,
    sectorPerformance,
    projectExecution,
    delayedWork,
    quarterlySummaries,
    ownerPerformance,
    leadershipKPIs,
  };
}
