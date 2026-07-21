"use client";

import { StructuredBusinessMetrics } from "@/types/metrics";
import { useEffect, useState } from "react";

export function MetricsDashboard() {
  const [metrics, setMetrics] = useState<StructuredBusinessMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "pipeline" | "sectors" | "execution" | "owners" | "delayed">("overview");

  const fetchMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/metrics");
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to fetch business metrics");
      }

      setMetrics(json.data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error fetching business metrics";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-8 text-center text-slate-400 mt-6 animate-pulse">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-medium">Computing deterministic business metrics engine...</p>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-6 text-rose-300 mt-6">
        <h4 className="font-bold text-sm">Error Loading Business Metrics</h4>
        <p className="text-xs mt-1 text-rose-400">{error || "No metrics data returned."}</p>
        <button
          onClick={fetchMetrics}
          className="mt-3 px-3 py-1.5 text-xs font-semibold bg-rose-800 hover:bg-rose-700 text-white rounded transition-colors"
        >
          Retry Engine
        </button>
      </div>
    );
  }

  const { leadershipKPIs, revenue, dealStageSummaries, closureProbability, sectorPerformance, projectExecution, delayedWork, ownerPerformance } = metrics;

  return (
    <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-6 shadow-2xl text-slate-100 mt-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black tracking-tight text-white">
              Executive Business Metrics & Intelligence
            </h2>
            <span className="text-xs font-mono bg-emerald-950/70 text-emerald-300 border border-emerald-800/60 px-2.5 py-0.5 rounded-full">
              Deterministic (0 LLM Estimation)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time TypeScript metric calculations across deals, fulfillment, pipeline, and execution status.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center bg-slate-950/80 p-1 rounded-lg border border-slate-800 gap-1">
          {(
            [
              { id: "overview", label: "Leadership KPIs" },
              { id: "pipeline", label: "Pipeline & Stages" },
              { id: "sectors", label: "Sectors" },
              { id: "execution", label: "Execution" },
              { id: "owners", label: "Owner Performance" },
              { id: "delayed", label: `Delayed Risk (${delayedWork.totalDelayedItemsCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Leadership Overview KPIs */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Revenue Realized</span>
              <p className="text-2xl font-extrabold text-emerald-400 mt-1">
                ₹{leadershipKPIs.totalRevenueRealized.toLocaleString("en-IN")}
              </p>
              <span className="text-[10px] text-slate-500 mt-1 block">Won Deals + Billed Work Orders</span>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Active Pipeline</span>
              <p className="text-2xl font-extrabold text-blue-400 mt-1">
                ₹{leadershipKPIs.activePipelineValue.toLocaleString("en-IN")}
              </p>
              <span className="text-[10px] text-slate-500 mt-1 block">Weighted: ₹{leadershipKPIs.weightedPipelineValue.toLocaleString("en-IN")}</span>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Win Rate %</span>
              <p className="text-2xl font-extrabold text-purple-400 mt-1">
                {leadershipKPIs.overallWinRatePercentage}%
              </p>
              <span className="text-[10px] text-slate-500 mt-1 block">Billed Ratio: {leadershipKPIs.billedRatioPercentage}%</span>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Delayed Work Risk</span>
              <p className="text-2xl font-extrabold text-rose-400 mt-1">
                {leadershipKPIs.delayedWorkCount} Items
              </p>
              <span className="text-[10px] text-rose-400/80 mt-1 block">Value at Risk: ₹{leadershipKPIs.delayedWorkValue.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-bold text-white mb-3">Top Sector & Top Owner</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="text-xs text-slate-400">Top Performing Sector:</span>
                  <span className="text-xs font-bold text-emerald-300 font-mono">{leadershipKPIs.topPerformingSector}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="text-xs text-slate-400">Top Performing Owner:</span>
                  <span className="text-xs font-bold text-blue-300 font-mono">{leadershipKPIs.topPerformingOwner}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="text-xs text-slate-400">Project Execution Rate:</span>
                  <span className="text-xs font-bold text-purple-300 font-mono">{leadershipKPIs.projectExecutionRatePercentage}%</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-bold text-white mb-3">Revenue & Financial Breakdown</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Total Work Order Value:</span>
                  <span className="font-mono text-white">₹{revenue.totalWorkOrderAmount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Total Billed Value:</span>
                  <span className="font-mono text-emerald-400">₹{revenue.totalBilledValue.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Total Unbilled Value:</span>
                  <span className="font-mono text-amber-400">₹{revenue.totalUnbilledValue.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Total Collected Value:</span>
                  <span className="font-mono text-blue-400">₹{revenue.totalCollectedAmount.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Pipeline & Stages */}
      {activeTab === "pipeline" && (
        <div className="space-y-6">
          <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Deal Stage Summaries</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Stage</th>
                    <th className="p-3">Deal Count</th>
                    <th className="p-3">Total Value (₹)</th>
                    <th className="p-3">Weighted Value (₹)</th>
                    <th className="p-3">% of Pipeline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {dealStageSummaries.map((s) => (
                    <tr key={s.stage} className="hover:bg-slate-800/40">
                      <td className="p-3 font-semibold text-white">{s.stage}</td>
                      <td className="p-3 font-mono">{s.dealCount}</td>
                      <td className="p-3 font-mono text-blue-300">₹{s.totalValue.toLocaleString("en-IN")}</td>
                      <td className="p-3 font-mono text-purple-300">₹{s.weightedValue.toLocaleString("en-IN")}</td>
                      <td className="p-3 font-mono">{s.percentageOfTotalValue}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Closure Probability Buckets</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {closureProbability.buckets.map((b) => (
                <div key={b.bucketName} className="bg-slate-900 border border-slate-800 p-3 rounded-lg">
                  <span className="text-[11px] font-bold text-slate-300 block">{b.bucketName}</span>
                  <div className="text-lg font-black text-white mt-1">{b.dealCount} Deals</div>
                  <span className="text-[10px] font-mono text-slate-400 block mt-1">₹{b.totalValue.toLocaleString("en-IN")}</span>
                  <span className="text-[10px] font-mono text-blue-400 block">Avg Prob: {b.averageProbability}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. Sector Performance */}
      {activeTab === "sectors" && (
        <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">Sector & Service Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Sector</th>
                  <th className="p-3">Deals</th>
                  <th className="p-3">Active Pipeline</th>
                  <th className="p-3">Won Value</th>
                  <th className="p-3">Work Orders</th>
                  <th className="p-3">WO Amount</th>
                  <th className="p-3">Billed Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sectorPerformance.map((sec) => (
                  <tr key={sec.sector} className="hover:bg-slate-800/40">
                    <td className="p-3 font-semibold text-white">{sec.sector}</td>
                    <td className="p-3 font-mono">{sec.dealCount}</td>
                    <td className="p-3 font-mono text-blue-300">₹{sec.activePipelineValue.toLocaleString("en-IN")}</td>
                    <td className="p-3 font-mono text-emerald-400">₹{sec.wonValue.toLocaleString("en-IN")}</td>
                    <td className="p-3 font-mono">{sec.workOrderCount}</td>
                    <td className="p-3 font-mono text-purple-300">₹{sec.totalWorkOrderAmount.toLocaleString("en-IN")}</td>
                    <td className="p-3 font-mono text-slate-300">₹{sec.billedValue.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Execution Metrics */}
      {activeTab === "execution" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs font-semibold text-slate-400">Total Work Orders</span>
              <p className="text-2xl font-black text-white mt-1">{projectExecution.totalWorkOrders}</p>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs font-semibold text-slate-400">Completed Work Orders</span>
              <p className="text-2xl font-black text-emerald-400 mt-1">{projectExecution.completedWorkOrdersCount}</p>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs font-semibold text-slate-400">Completion Rate</span>
              <p className="text-2xl font-black text-purple-400 mt-1">{projectExecution.executionCompletionRatePercentage}%</p>
            </div>
          </div>

          <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Execution Status Breakdown</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Status</th>
                    <th className="p-3">Count</th>
                    <th className="p-3">Total Amount</th>
                    <th className="p-3">% of Work Orders</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {projectExecution.statusBreakdown.map((s) => (
                    <tr key={s.status} className="hover:bg-slate-800/40">
                      <td className="p-3 font-semibold text-white">{s.status}</td>
                      <td className="p-3 font-mono">{s.count}</td>
                      <td className="p-3 font-mono text-emerald-400">₹{s.totalAmount.toLocaleString("en-IN")}</td>
                      <td className="p-3 font-mono">{s.percentageOfTotal}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. Owner Performance */}
      {activeTab === "owners" && (
        <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">Owner & BD Personnel Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Owner Code</th>
                  <th className="p-3">Total Deals</th>
                  <th className="p-3">Active</th>
                  <th className="p-3">Won</th>
                  <th className="p-3">Win Rate %</th>
                  <th className="p-3">Won Value</th>
                  <th className="p-3">Weighted Pipeline</th>
                  <th className="p-3">Work Orders</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {ownerPerformance.map((o) => (
                  <tr key={o.ownerCode} className="hover:bg-slate-800/40">
                    <td className="p-3 font-bold font-mono text-blue-300">{o.ownerCode}</td>
                    <td className="p-3 font-mono">{o.totalDeals}</td>
                    <td className="p-3 font-mono">{o.activeDeals}</td>
                    <td className="p-3 font-mono text-emerald-400">{o.wonDeals}</td>
                    <td className="p-3 font-mono text-purple-300">{o.winRatePercentage}%</td>
                    <td className="p-3 font-mono text-emerald-400">₹{o.wonValue.toLocaleString("en-IN")}</td>
                    <td className="p-3 font-mono text-blue-400">₹{o.weightedPipeline.toLocaleString("en-IN")}</td>
                    <td className="p-3 font-mono">{o.workOrderCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. Delayed Risk */}
      {activeTab === "delayed" && (
        <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white">Delayed Work & Overdue Items</h3>
            <span className="text-xs font-mono text-rose-400 bg-rose-950/60 border border-rose-800/60 px-2.5 py-0.5 rounded-full">
              {delayedWork.totalDelayedItemsCount} Total Items Overdue
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Type</th>
                  <th className="p-3">Name / Identifier</th>
                  <th className="p-3">Owner</th>
                  <th className="p-3">Target Date</th>
                  <th className="p-3">Days Overdue</th>
                  <th className="p-3">Reason / Details</th>
                  <th className="p-3 text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {delayedWork.delayedItems.map((item, idx) => (
                  <tr key={`${item.id}-${idx}`} className="hover:bg-slate-800/40">
                    <td className="p-3">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                        item.type === "deal" ? "bg-blue-950 text-blue-300 border border-blue-800" : "bg-purple-950 text-purple-300 border border-purple-800"
                      }`}>
                        {item.type.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-white">{item.name}</td>
                    <td className="p-3 font-mono text-slate-400">{item.owner}</td>
                    <td className="p-3 font-mono text-amber-300">{item.targetDate}</td>
                    <td className="p-3 font-bold font-mono text-rose-400">+{item.daysOverdue} days</td>
                    <td className="p-3 text-slate-400 text-[11px] max-w-xs">{item.reason}</td>
                    <td className="p-3 font-mono text-right text-rose-300">₹{item.value.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
