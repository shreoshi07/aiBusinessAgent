"use client";

import { useEffect, useState } from "react";

interface CsvDatasetState {
  filename: string;
  title: string;
  totalRows: number;
  headers: string[];
  rows: Record<string, string>[];
  loadedAt: string;
}

export function CsvViewer() {
  const [activeTab, setActiveTab] = useState<"deals" | "workOrders">("deals");
  const [dataset, setDataset] = useState<CsvDatasetState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRow, setSelectedRow] = useState<Record<string, string> | null>(null);

  const fetchDataset = async (tab: "deals" | "workOrders") => {
    setLoading(true);
    setError(null);
    try {
      const endpoint = tab === "deals" ? "/api/csv/deals" : "/api/csv/work-orders";
      const res = await fetch(endpoint);
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load CSV dataset");
      }

      setDataset(json.data);
      setCurrentPage(1);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error loading CSV dataset";
      setError(msg);
      setDataset(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDataset(activeTab);
  }, [activeTab]);

  const headers = dataset?.headers || [];
  const rows = dataset?.rows || [];

  // Filter rows based on search term across all columns
  const filteredRows = rows.filter((row) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return Object.values(row).some((val) =>
      String(val || "").toLowerCase().includes(term)
    );
  });

  // Pagination slicing
  const totalFiltered = filteredRows.length;
  const totalPages = Math.ceil(totalFiltered / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedRows = filteredRows.slice(startIndex, startIndex + pageSize);

  return (
    <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-6 shadow-xl text-slate-100 mt-6">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold tracking-tight text-white">
              Local CSV Data Inspector
            </h3>
            <span className="text-xs font-mono bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 px-2.5 py-0.5 rounded-full">
              Parsed CSV Dataset
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Viewing structured dataset rows directly parsed from local CSV files in{" "}
            <code className="bg-slate-950 text-emerald-400 px-1 rounded font-mono">data/</code>.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center bg-slate-950/80 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setActiveTab("deals")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeTab === "deals"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Deal Tracker CSV ({activeTab === "deals" && dataset ? dataset.totalRows : "347"})
          </button>
          <button
            onClick={() => setActiveTab("workOrders")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeTab === "workOrders"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Work Order Tracker CSV ({activeTab === "workOrders" && dataset ? dataset.totalRows : "178"})
          </button>
        </div>
      </div>

      {/* Dataset Summary Banner */}
      {dataset && (
        <div className="mt-4 p-3 bg-slate-950/60 rounded-lg border border-slate-800 flex flex-wrap items-center justify-between text-xs gap-3">
          <div className="flex items-center gap-4">
            <span className="text-slate-300 font-medium">
              File: <code className="text-emerald-300 font-mono">{dataset.filename}</code>
            </span>
            <span className="text-slate-400">
              Columns: <strong className="text-white">{dataset.headers.length}</strong>
            </span>
            <span className="text-slate-400">
              Total Rows: <strong className="text-white">{dataset.totalRows}</strong>
            </span>
          </div>

          <div className="text-slate-500 font-mono text-[11px]">
            Loaded: {new Date(dataset.loadedAt).toLocaleTimeString()}
          </div>
        </div>
      )}

      {/* Search & Pagination Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search across CSV fields..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
          <svg
            className="w-4 h-4 text-slate-500 absolute left-3 top-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 0 0114 0z"
            />
          </svg>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 focus:outline-none"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <button
            onClick={() => fetchDataset(activeTab)}
            disabled={loading}
            className="px-3 py-1.5 font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg transition-colors flex items-center gap-1"
          >
            <svg
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Reload CSV
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="mt-4 p-4 bg-rose-950/40 border border-rose-800/60 rounded-lg text-rose-300 text-xs flex items-center gap-2">
          <span>Error reading CSV file: {error}</span>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="mt-4 space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-12 bg-slate-950/60 animate-pulse rounded-lg border border-slate-800/60"
            />
          ))}
        </div>
      )}

      {/* CSV Data Table */}
      {!loading && !error && paginatedRows.length > 0 && (
        <>
          <div className="mt-4 overflow-x-auto border border-slate-800 rounded-lg bg-slate-950/40">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[11px] font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-3 py-2.5 w-12 text-slate-500">#</th>
                  {headers.slice(0, 6).map((header) => (
                    <th key={header} className="px-3 py-2.5 whitespace-nowrap">
                      {header}
                    </th>
                  ))}
                  <th className="px-3 py-2.5 text-right">Row Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {paginatedRows.map((row, index) => (
                  <tr
                    key={index}
                    className="hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-3 py-2 text-[11px] font-mono text-slate-500">
                      {startIndex + index + 1}
                    </td>
                    {headers.slice(0, 6).map((header) => (
                      <td key={header} className="px-3 py-2 max-w-[200px] truncate">
                        {row[header] ? (
                          <span>{row[header]}</span>
                        ) : (
                          <span className="text-slate-600 font-mono text-[10px]">—</span>
                        )}
                      </td>
                    ))}
                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedRow(row)}
                        className="px-2 py-0.5 text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 rounded transition-colors"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 border-t border-slate-800/60 pt-3">
            <div>
              Showing <strong className="text-white">{startIndex + 1}</strong> to{" "}
              <strong className="text-white">
                {Math.min(startIndex + pageSize, totalFiltered)}
              </strong>{" "}
              of <strong className="text-white">{totalFiltered}</strong> matching rows
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded border border-slate-700"
              >
                Previous
              </button>
              <span className="px-3 py-1 font-mono text-slate-300">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded border border-slate-700"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {/* Empty State */}
      {!loading && !error && paginatedRows.length === 0 && (
        <div className="mt-6 p-8 text-center border border-dashed border-slate-800 rounded-lg bg-slate-950/30">
          <p className="text-slate-400 text-sm">No CSV matching records found.</p>
        </div>
      )}

      {/* Row Inspection Modal */}
      {selectedRow && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h4 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Row Field Inspection
              </h4>
              <button
                onClick={() => setSelectedRow(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 bg-slate-950 divide-y divide-slate-800/80">
              {Object.entries(selectedRow).map(([key, val]) => (
                <div key={key} className="py-2.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-400 sm:w-1/3 shrink-0">
                    {key}
                  </span>
                  <span className="font-mono text-emerald-300 sm:w-2/3 break-words bg-slate-900 px-2 py-1 rounded border border-slate-800">
                    {val || <em className="text-slate-600 font-sans">empty</em>}
                  </span>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-slate-800 text-right">
              <button
                onClick={() => setSelectedRow(null)}
                className="px-4 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
