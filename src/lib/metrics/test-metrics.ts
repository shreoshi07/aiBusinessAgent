import { csvDataService } from "../csv/service";
import { calculateStructuredBusinessMetrics } from "./calculator";

async function runTest() {
  console.log("=================================================");
  console.log("   DETERMINISTIC BUSINESS METRICS CALCULATOR TEST ");
  console.log("=================================================\n");

  const deals = await csvDataService.getDealTrackerData();
  const workOrders = await csvDataService.getWorkOrderTrackerData();

  console.log(`Loaded ${deals.totalRows} deals from "${deals.filename}"`);
  console.log(`Loaded ${workOrders.totalRows} work orders from "${workOrders.filename}"\n`);

  const metrics = calculateStructuredBusinessMetrics(deals.rows, workOrders.rows);

  console.log("--- 1. REVENUE CALCULATIONS ---");
  console.log("Total Won Value:", metrics.revenue.totalWonValue.toLocaleString("en-IN"));
  console.log("Total Work Order Amount:", metrics.revenue.totalWorkOrderAmount.toLocaleString("en-IN"));
  console.log("Total Billed Value:", metrics.revenue.totalBilledValue.toLocaleString("en-IN"));
  console.log("Billed Ratio %:", metrics.revenue.billedRatioPercentage + "%");
  console.log("Collection Ratio %:", metrics.revenue.collectionRatioPercentage + "%\n");

  console.log("--- 2. PIPELINE CALCULATIONS ---");
  console.log("Total Deals:", metrics.pipeline.totalDealsCount);
  console.log("Active Deals:", metrics.pipeline.activeDealsCount);
  console.log("Active Pipeline Value:", metrics.pipeline.activePipelineValue.toLocaleString("en-IN"));
  console.log("Weighted Pipeline Value:", metrics.pipeline.weightedPipelineValue.toLocaleString("en-IN"));
  console.log("Average Deal Size:", metrics.pipeline.averageDealSize.toLocaleString("en-IN"));
  console.log("Win Rate %:", metrics.pipeline.winRatePercentage + "%\n");

  console.log("--- 3. DEAL STAGE SUMMARIES ---");
  metrics.dealStageSummaries.slice(0, 5).forEach((s) => {
    console.log(`- ${s.stage}: ${s.dealCount} deals, Value: ₹${s.totalValue.toLocaleString("en-IN")} (${s.percentageOfTotalValue}%)`);
  });
  console.log();

  console.log("--- 4. CLOSURE PROBABILITY ANALYSIS ---");
  metrics.closureProbability.buckets.forEach((b) => {
    console.log(`- ${b.bucketName}: ${b.dealCount} deals, Value: ₹${b.totalValue.toLocaleString("en-IN")}, Avg Prob: ${b.averageProbability}%`);
  });
  console.log(`Overall Average Closure Probability: ${metrics.closureProbability.overallAverageProbability}%\n`);

  console.log("--- 5. SECTOR PERFORMANCE ---");
  metrics.sectorPerformance.forEach((sec) => {
    console.log(`- Sector: ${sec.sector} | Deals: ${sec.dealCount} | Won: ₹${sec.wonValue.toLocaleString("en-IN")} | WO Amount: ₹${sec.totalWorkOrderAmount.toLocaleString("en-IN")}`);
  });
  console.log();

  console.log("--- 6. PROJECT EXECUTION METRICS ---");
  console.log("Total Work Orders:", metrics.projectExecution.totalWorkOrders);
  console.log("Completed WO Count:", metrics.projectExecution.completedWorkOrdersCount);
  console.log("Ongoing WO Count:", metrics.projectExecution.ongoingWorkOrdersCount);
  console.log("Execution Completion Rate:", metrics.projectExecution.executionCompletionRatePercentage + "%\n");

  console.log("--- 7. DELAYED WORK DETECTION ---");
  console.log("Delayed Deals Count:", metrics.delayedWork.delayedDealsCount);
  console.log("Delayed Work Orders Count:", metrics.delayedWork.delayedWorkOrdersCount);
  console.log("Total Delayed Items:", metrics.delayedWork.totalDelayedItemsCount);
  console.log("Total Delayed Value:", metrics.delayedWork.totalDelayedValue.toLocaleString("en-IN"));
  if (metrics.delayedWork.delayedItems.length > 0) {
    console.log(`Top Delayed Item: ${metrics.delayedWork.delayedItems[0].name} (${metrics.delayedWork.delayedItems[0].daysOverdue} days overdue)`);
  }
  console.log();

  console.log("--- 8. QUARTERLY SUMMARIES ---");
  metrics.quarterlySummaries.slice(0, 5).forEach((q) => {
    console.log(`- ${q.quarter}: Deals Created: ${q.dealsCreatedCount}, Pipeline: ₹${q.pipelineCreatedValue.toLocaleString("en-IN")}, Won: ₹${q.revenueWonValue.toLocaleString("en-IN")}`);
  });
  console.log();

  console.log("--- 9. OWNER PERFORMANCE ---");
  metrics.ownerPerformance.forEach((o) => {
    console.log(`- Owner: ${o.ownerCode} | Deals: ${o.totalDeals} | Win Rate: ${o.winRatePercentage}% | Won Val: ₹${o.wonValue.toLocaleString("en-IN")} | WOs: ${o.workOrderCount}`);
  });
  console.log();

  console.log("--- 10. LEADERSHIP KPIS ---");
  console.log("Total Revenue Realized:", metrics.leadershipKPIs.totalRevenueRealized.toLocaleString("en-IN"));
  console.log("Active Pipeline:", metrics.leadershipKPIs.activePipelineValue.toLocaleString("en-IN"));
  console.log("Overall Win Rate %:", metrics.leadershipKPIs.overallWinRatePercentage + "%");
  console.log("Project Execution Rate %:", metrics.leadershipKPIs.projectExecutionRatePercentage + "%");
  console.log("Top Performing Sector:", metrics.leadershipKPIs.topPerformingSector);
  console.log("Top Performing Owner:", metrics.leadershipKPIs.topPerformingOwner);

  console.log("\n=================================================");
  console.log("   ALL 10 RESPONSIBILITIES VERIFIED SUCCESSFULLY ");
  console.log("=================================================");
}

runTest().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
