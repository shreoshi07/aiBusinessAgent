"use client";

import React, { useEffect, useMemo, useState } from "react";
import { SimpleAssistant } from "@/components/assistant/SimpleAssistant";
import { StructuredBusinessMetrics } from "@/types/metrics";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

function buildExecutiveSummary(metrics: StructuredBusinessMetrics) {
  const topStage = metrics.dealStageSummaries[0];
  const topSector = metrics.sectorPerformance[0];
  const delayedItem = metrics.delayedWork.delayedItems[0];

  const weeklySummary = `Weekly performance remained healthy with ${metrics.pipeline.activeDealsCount} active opportunities, ${formatCurrency(metrics.leadershipKPIs.activePipelineValue)} in open pipeline, and ${formatPercent(metrics.leadershipKPIs.overallWinRatePercentage)} win rate. Delivery execution is tracking at ${formatPercent(metrics.leadershipKPIs.projectExecutionRatePercentage)}.`;

  const monthlySummary = `Month-to-date revenue realization stands at ${formatCurrency(metrics.leadershipKPIs.totalRevenueRealized)} against ${formatCurrency(metrics.revenue.totalWorkOrderAmount)} in work order value. Billing conversion reached ${formatPercent(metrics.leadershipKPIs.billedRatioPercentage)} with ${formatPercent(metrics.revenue.collectionRatioPercentage)} collection efficiency.`;

  const risks = [
    metrics.delayedWork.totalDelayedItemsCount > 0
      ? `${metrics.delayedWork.totalDelayedItemsCount} delayed items remain active and require intervention.`
      : "No major delivery delays are currently visible.",
    metrics.leadershipKPIs.delayedWorkValue > 0
      ? `Value-at-risk is ${formatCurrency(metrics.leadershipKPIs.delayedWorkValue)}.`
      : "No material value-at-risk is currently flagged.",
  ];

  const opportunities = [
    topSector
      ? `${topSector.sector} is the strongest sector by current contribution and deserves continued focus.`
      : "Priority sectors are trending positively.",
    topStage
      ? `${topStage.stage} remains the largest stage in the pipeline, offering the most near-term upside.`
      : "Pipeline depth remains healthy across stages.",
  ];

  const recommendations = [
    "Prioritize follow-up on delayed accounts and close open commitments before they slip further.",
    "Accelerate billing and collections on the highest-value work orders to improve cash conversion.",
    "Reallocate outreach resources toward the strongest-performing sector and top-value deal stages.",
  ];

  const pipelineChanges = [
    `${metrics.pipeline.activeDealsCount} active deals remain open with ${metrics.pipeline.wonDealsCount} closed wins and ${metrics.pipeline.lostDealsCount} losses.`,
    `The weighted pipeline value is ${formatCurrency(metrics.leadershipKPIs.weightedPipelineValue)}.`
  ];

  const revenueHighlights = [
    `Realized revenue reached ${formatCurrency(metrics.leadershipKPIs.totalRevenueRealized)}.`,
    `Billed value totals ${formatCurrency(metrics.revenue.totalBilledValue)} versus ${formatCurrency(metrics.revenue.totalUnbilledValue)} still to bill.`
  ];

  const delayedProjects = metrics.delayedWork.delayedItems.slice(0, 4).map((item) => `${item.name} (${item.sector}) is ${item.daysOverdue} days overdue and owned by ${item.owner}.`);

  const exportText = [
    "Executive Summary",
    "",
    `Weekly Summary: ${weeklySummary}`,
    `Monthly Summary: ${monthlySummary}`,
    "Risks:",
    ...risks.map((item) => `- ${item}`),
    "Opportunities:",
    ...opportunities.map((item) => `- ${item}`),
    "Recommendations:",
    ...recommendations.map((item) => `- ${item}`),
    "Pipeline Changes:",
    ...pipelineChanges.map((item) => `- ${item}`),
    "Revenue Highlights:",
    ...revenueHighlights.map((item) => `- ${item}`),
    "Delayed Projects:",
    ...(delayedProjects.length > 0 ? delayedProjects.map((item) => `- ${item}`) : ["- No delayed projects currently flagged."]),
  ].join("\n");

  return {
    weeklySummary,
    monthlySummary,
    risks,
    opportunities,
    recommendations,
    pipelineChanges,
    revenueHighlights,
    delayedProjects,
    exportText,
    topStage,
    topSector,
    delayedItem,
  };
}

export function ExecutiveDashboard() {
  const [metrics, setMetrics] = useState<StructuredBusinessMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const response = await fetch("/api/metrics");
        const json = await response.json();
        if (!isMounted) return;

        if (!response.ok || !json.success) {
          throw new Error(json.error || "Failed to load metrics");
        }

        setMetrics(json.data);
      } catch (err) {
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : "Unable to load metrics");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const summary = useMemo(() => {
    if (!metrics) return null;

    const topSectors = [...metrics.sectorPerformance].slice(0, 4);
    const topStages = [...metrics.dealStageSummaries].slice(0, 4);
    const activeProjects = metrics.projectExecution.statusBreakdown.filter((item) =>
      item.status.toLowerCase().includes("progress") || item.status.toLowerCase().includes("ongoing")
    );

    return {
      topSectors,
      topStages,
      activeProjects,
    };
  }, [metrics]);

  const executiveSummary = useMemo(() => {
    if (!metrics) return null;
    return buildExecutiveSummary(metrics);
  }, [metrics]);

  const handleCopySummary = async () => {
    if (!executiveSummary) return;
    try {
      await navigator.clipboard.writeText(executiveSummary.exportText);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1600);
    } catch {
      // Ignore clipboard failures gracefully.
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(6,182,212,0.18),_transparent_35%),linear-gradient(135deg,_#020617_0%,_#0f172a_100%)] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-3xl border border-white/10 bg-slate-900/70 p-10 text-center shadow-2xl backdrop-blur-xl">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
          <h2 className="text-xl font-semibold">Loading executive analytics…</h2>
          <p className="mt-2 text-sm text-slate-400">Compiling revenue, pipeline, and delivery insights.</p>
        </div>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(248,113,113,0.16),_transparent_35%),linear-gradient(135deg,_#020617_0%,_#0f172a_100%)] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-3xl border border-rose-800/50 bg-rose-950/30 p-8 shadow-2xl backdrop-blur-xl">
          <h2 className="text-xl font-semibold">Unable to load analytics</h2>
          <p className="mt-2 text-sm text-slate-300">{error || "No metrics were returned."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.16),_transparent_35%),linear-gradient(135deg,_#020617_0%,_#0f172a_100%)] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4">
        <header className="rounded-3xl border border-white/10 bg-slate-900/70 px-6 py-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-cyan-300">Executive command center</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Enterprise analytics platform</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                A modern operating view of revenue performance, pipeline health, delivery execution, and risk signals.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-slate-300">
              <div className="font-medium text-white">Last updated</div>
              <div className="mt-1 text-xs text-slate-500">{new Date(metrics.calculatedAt).toLocaleString()}</div>
            </div>
          </div>
        </header>

        <section className="grid gap-4 xl:grid-cols-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-slate-900/70 to-slate-900/70 p-5 shadow-xl backdrop-blur-xl">
            <p className="text-sm text-emerald-300">Total revenue realized</p>
            <p className="mt-3 text-3xl font-semibold text-white">{formatCurrency(metrics.leadershipKPIs.totalRevenueRealized)}</p>
            <p className="mt-2 text-sm text-slate-400">Won deals + billed work orders</p>
          </div>
          <div className="rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 via-slate-900/70 to-slate-900/70 p-5 shadow-xl backdrop-blur-xl">
            <p className="text-sm text-cyan-300">Active pipeline</p>
            <p className="mt-3 text-3xl font-semibold text-white">{formatCurrency(metrics.leadershipKPIs.activePipelineValue)}</p>
            <p className="mt-2 text-sm text-slate-400">Weighted: {formatCurrency(metrics.leadershipKPIs.weightedPipelineValue)}</p>
          </div>
          <div className="rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-slate-900/70 to-slate-900/70 p-5 shadow-xl backdrop-blur-xl">
            <p className="text-sm text-violet-300">Win rate</p>
            <p className="mt-3 text-3xl font-semibold text-white">{formatPercent(metrics.leadershipKPIs.overallWinRatePercentage)}</p>
            <p className="mt-2 text-sm text-slate-400">Billed ratio {formatPercent(metrics.leadershipKPIs.billedRatioPercentage)}</p>
          </div>
          <div className="rounded-3xl border border-rose-500/20 bg-gradient-to-br from-rose-500/10 via-slate-900/70 to-slate-900/70 p-5 shadow-xl backdrop-blur-xl">
            <p className="text-sm text-rose-300">Delayed work risk</p>
            <p className="mt-3 text-3xl font-semibold text-white">{metrics.leadershipKPIs.delayedWorkCount} items</p>
            <p className="mt-2 text-sm text-slate-400">Value at risk {formatCurrency(metrics.leadershipKPIs.delayedWorkValue)}</p>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-cyan-300">Leadership-ready update</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Automated executive summary</h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                This view packages the latest metrics into weekly and monthly narrative updates, risk and opportunity flags, recommendations, and an export-friendly format.
              </p>
            </div>
            <button
              onClick={handleCopySummary}
              className="rounded-full border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-cyan-500 hover:text-white"
            >
              {copiedSummary ? "Copied" : "Copy summary"}
            </button>
          </div>

          <div className="mt-5 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <h3 className="text-sm font-semibold text-white">Export-friendly narrative</h3>
              <pre className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-300">{executiveSummary?.exportText}</pre>
            </div>
            <div className="grid gap-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <h3 className="text-sm font-semibold text-white">Weekly summary</h3>
                <p className="mt-2 text-sm leading-7 text-slate-400">{executiveSummary?.weeklySummary}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <h3 className="text-sm font-semibold text-white">Monthly summary</h3>
                <p className="mt-2 text-sm leading-7 text-slate-400">{executiveSummary?.monthlySummary}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Revenue & pipeline overview</h2>
              <span className="rounded-full border border-slate-700 px-2.5 py-1 text-[11px] uppercase tracking-[0.24em] text-slate-400">Performance</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">Total work order amount</p>
                <p className="mt-2 text-2xl font-semibold text-white">{formatCurrency(metrics.revenue.totalWorkOrderAmount)}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">Total billed value</p>
                <p className="mt-2 text-2xl font-semibold text-white">{formatCurrency(metrics.revenue.totalBilledValue)}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">Collection ratio</p>
                <p className="mt-2 text-2xl font-semibold text-white">{formatPercent(metrics.revenue.collectionRatioPercentage)}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">Open deals</p>
                <p className="mt-2 text-2xl font-semibold text-white">{metrics.pipeline.activeDealsCount}</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Quick insights</h2>
              <span className="rounded-full border border-slate-700 px-2.5 py-1 text-[11px] uppercase tracking-[0.24em] text-slate-400">Signals</span>
            </div>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="font-medium text-white">Top sector</div>
                <div className="mt-1 text-slate-400">{metrics.leadershipKPIs.topPerformingSector}</div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="font-medium text-white">Top owner</div>
                <div className="mt-1 text-slate-400">{metrics.leadershipKPIs.topPerformingOwner}</div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="font-medium text-white">Execution rate</div>
                <div className="mt-1 text-slate-400">{formatPercent(metrics.leadershipKPIs.projectExecutionRatePercentage)}</div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Sector distribution</h2>
              <span className="text-sm text-slate-400">By pipeline + delivery</span>
            </div>
            <div className="space-y-3">
              {summary?.topSectors.map((sector) => (
                <div key={sector.sector} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{sector.sector}</span>
                    <span className="text-sm text-cyan-300">{formatCurrency(sector.wonValue + sector.totalWorkOrderAmount)}</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-slate-800">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600"
                      style={{ width: `${Math.min(100, (sector.wonValue / Math.max(1, metrics.revenue.totalWonValue)) * 100)}%` }}
                    />
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-slate-400">
                    <span>{sector.dealCount} deals</span>
                    <span>{sector.workOrderCount} work orders</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Deal stages</h2>
              <span className="text-sm text-slate-400">Pipeline depth</span>
            </div>
            <div className="space-y-3">
              {summary?.topStages.map((stage) => (
                <div key={stage.stage} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{stage.stage}</span>
                    <span className="text-sm text-violet-300">{stage.dealCount} deals</span>
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-slate-400">
                    <span>{formatCurrency(stage.totalValue)}</span>
                    <span>{stage.percentageOfTotalValue.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <SimpleAssistant />

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <h2 className="text-lg font-semibold text-white">Risks & opportunities</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="font-medium text-white">Risks</div>
                <ul className="mt-2 space-y-2 text-slate-400">
                  {executiveSummary?.risks.map((item) => <li key={item} className="text-sm">• {item}</li>)}
                </ul>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="font-medium text-white">Opportunities</div>
                <ul className="mt-2 space-y-2 text-slate-400">
                  {executiveSummary?.opportunities.map((item) => <li key={item} className="text-sm">• {item}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <h2 className="text-lg font-semibold text-white">Risks & opportunities</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="font-medium text-white">Risks</div>
                <ul className="mt-2 space-y-2 text-slate-400">
                  {executiveSummary?.risks.map((item) => <li key={item} className="text-sm">• {item}</li>)}
                </ul>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="font-medium text-white">Opportunities</div>
                <ul className="mt-2 space-y-2 text-slate-400">
                  {executiveSummary?.opportunities.map((item) => <li key={item} className="text-sm">• {item}</li>)}
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <h2 className="text-lg font-semibold text-white">Recommendations</h2>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              {executiveSummary?.recommendations.map((item) => <li key={item} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">• {item}</li>)}
            </ul>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <h2 className="text-lg font-semibold text-white">Work order summary</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                <span>Total</span>
                <span className="font-medium text-white">{metrics.projectExecution.totalWorkOrders}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                <span>Completed</span>
                <span className="font-medium text-emerald-300">{metrics.projectExecution.completedWorkOrdersCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                <span>In progress</span>
                <span className="font-medium text-cyan-300">{metrics.projectExecution.ongoingWorkOrdersCount}</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <h2 className="text-lg font-semibold text-white">Active projects</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              {summary?.activeProjects.length ? summary.activeProjects.map((item) => (
                <div key={item.status} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-white">{item.status}</span>
                    <span className="text-cyan-300">{item.count}</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-400">{formatCurrency(item.totalAmount)}</div>
                </div>
              )) : <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-950/50 p-3 text-slate-400">No active project buckets found.</div>}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <h2 className="text-lg font-semibold text-white">Delayed projects</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              {metrics.delayedWork.delayedItems.slice(0, 4).map((item) => (
                <div key={item.id} className="rounded-2xl border border-rose-900/40 bg-rose-950/20 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-white">{item.name}</span>
                    <span className="text-rose-300">{item.daysOverdue}d</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-400">{item.sector} • {item.owner}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
