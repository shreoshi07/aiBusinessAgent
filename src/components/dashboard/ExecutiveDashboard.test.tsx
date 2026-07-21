import React from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ExecutiveDashboard } from "./ExecutiveDashboard";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      success: true,
      data: {
        calculatedAt: new Date().toISOString(),
        revenue: {
          totalWonValue: 100000,
          totalWorkOrderAmount: 50000,
          totalBilledValue: 40000,
          totalUnbilledValue: 10000,
          totalCollectedAmount: 30000,
          billedRatioPercentage: 80,
          collectionRatioPercentage: 75,
        },
        pipeline: {
          totalDealsCount: 3,
          activeDealsCount: 2,
          wonDealsCount: 1,
          lostDealsCount: 0,
          onHoldDealsCount: 0,
          totalPipelineValue: 300000,
          activePipelineValue: 200000,
          weightedPipelineValue: 180000,
          averageDealSize: 100000,
          winRatePercentage: 100,
        },
        dealStageSummaries: [{ stage: "Discovery", dealCount: 2, totalValue: 200000, weightedValue: 180000, percentageOfTotalValue: 100 }],
        closureProbability: { buckets: [], overallAverageProbability: 75 },
        sectorPerformance: [{ sector: "Energy", dealCount: 2, activePipelineValue: 200000, wonValue: 100000, workOrderCount: 2, totalWorkOrderAmount: 50000, billedValue: 40000 }],
        projectExecution: {
          totalWorkOrders: 2,
          completedWorkOrdersCount: 1,
          ongoingWorkOrdersCount: 1,
          pendingWorkOrdersCount: 0,
          executionCompletionRatePercentage: 50,
          statusBreakdown: [{ status: "In Progress", count: 1, totalAmount: 50000, percentageOfTotal: 50 }],
        },
        delayedWork: {
          delayedWorkOrdersCount: 1,
          delayedDealsCount: 0,
          totalDelayedItemsCount: 1,
          totalDelayedValue: 50000,
          delayedItems: [{ id: "1", name: "Delayed project", type: "work_order", owner: "A1", sector: "Energy", targetDate: "2025-01-01", daysOverdue: 10, reason: "Overdue", value: 50000 }],
        },
        quarterlySummaries: [],
        ownerPerformance: [],
        leadershipKPIs: {
          totalRevenueRealized: 140000,
          activePipelineValue: 200000,
          weightedPipelineValue: 180000,
          overallWinRatePercentage: 100,
          projectExecutionRatePercentage: 50,
          billedRatioPercentage: 80,
          delayedWorkCount: 1,
          delayedWorkValue: 50000,
          topPerformingSector: "Energy",
          topPerformingOwner: "A1",
        },
      },
    }),
  }));
});

describe("ExecutiveDashboard", () => {
  it("renders key executive sections", async () => {
    render(<ExecutiveDashboard />);

    expect(await screen.findByText(/executive command center/i)).toBeInTheDocument();
    expect(screen.getByText(/automated executive summary/i)).toBeInTheDocument();
    expect(screen.getByText(/revenue & pipeline overview/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /delayed projects/i })).toBeInTheDocument();
  });
});
