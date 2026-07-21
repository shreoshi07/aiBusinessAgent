import { describe, expect, it } from "vitest";
import {
  calculateRevenueMetrics,
  calculatePipelineMetrics,
  calculateStructuredBusinessMetrics,
  parseClosureProbability,
} from "./calculator";

function asRecord(entry: Record<string, string>) {
  return entry as unknown as Record<string, string>;
}

describe("metrics calculator", () => {
  it("parses closure probability values consistently", () => {
    expect(parseClosureProbability("high")).toBe(0.8);
    expect(parseClosureProbability("medium")).toBe(0.5);
    expect(parseClosureProbability("low")).toBe(0.2);
    expect(parseClosureProbability("75%")).toBe(0.75);
    expect(parseClosureProbability(undefined)).toBe(0.5);
  });

  it("computes revenue metrics from deal and work order data", () => {
    const deals = [{ "Deal Status": "Won", "Masked Deal value": "100000" }];
    const workOrders = [{
      "Amount in Rupees (Excl of GST) (Masked)": "50000",
      "Billed Value in Rupees (Excl of GST.) (Masked)": "40000",
      "Amount to be billed in Rs. (Exl. of GST) (Masked)": "10000",
      "Collected Amount in Rupees (Incl of GST.) (Masked)": "30000",
    }];

    const result = calculateRevenueMetrics([asRecord(deals[0])], [asRecord(workOrders[0])]);

    expect(result.totalWonValue).toBe(100000);
    expect(result.totalWorkOrderAmount).toBe(50000);
    expect(result.totalBilledValue).toBe(40000);
    expect(result.totalUnbilledValue).toBe(10000);
    expect(result.totalCollectedAmount).toBe(30000);
  });

  it("computes pipeline metrics for active and closed deals", () => {
    const deals = [
      { "Deal Status": "Open", "Masked Deal value": "100000", "Closure Probability": "80%" },
      { "Deal Status": "Won", "Masked Deal value": "250000", "Closure Probability": "100%" },
      { "Deal Status": "Lost", "Masked Deal value": "50000", "Closure Probability": "10%" },
    ];

    const result = calculatePipelineMetrics(deals.map((deal) => asRecord(deal)));

    expect(result.totalDealsCount).toBe(3);
    expect(result.activeDealsCount).toBe(1);
    expect(result.wonDealsCount).toBe(1);
    expect(result.lostDealsCount).toBe(1);
    expect(result.activePipelineValue).toBe(100000);
    expect(result.winRatePercentage).toBe(50);
  });

  it("builds a complete structured metrics object", () => {
    const deals = [
      { "Deal Status": "Won", "Masked Deal value": "100000", "Closure Probability": "100%", "Sector/service": "Energy", "Owner code": "A1", "Deal Stage": "Closed Won", "Tentative Close Date": "2025-01-01" },
    ];
    const workOrders = [
      { "Amount in Rupees (Excl of GST) (Masked)": "50000", "Billed Value in Rupees (Excl of GST.) (Masked)": "50000", "Amount to be billed in Rs. (Exl. of GST) (Masked)": "0", "Collected Amount in Rupees (Incl of GST.) (Masked)": "40000", "Execution Status": "Completed", "Sector": "Energy", "BD/KAM Personnel code": "A1" },
    ];

    const result = calculateStructuredBusinessMetrics(deals.map((deal) => asRecord(deal)), workOrders.map((workOrder) => asRecord(workOrder)));

    expect(result.revenue.totalWonValue).toBe(100000);
    expect(result.pipeline.totalDealsCount).toBe(1);
    expect(result.projectExecution.totalWorkOrders).toBe(1);
    expect(result.leadershipKPIs.totalRevenueRealized).toBe(150000);
  });
});
