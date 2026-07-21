"use client";

import { Board1Item, Board2Item, MondayColumnValue } from "@/types/monday";
import { useState } from "react";

interface BoardViewerProps {
  activeTab: "board1" | "board2" | "custom";
  onTabChange: (tab: "board1" | "board2" | "custom") => void;
  customBoardId: string;
  onCustomBoardIdChange: (id: string) => void;
  boardData: {
    boardId?: string;
    boardName?: string;
    description?: string;
    items?: (Board1Item | Board2Item | Record<string, unknown>)[];
    fetchedAt?: string;
  } | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

interface BoardRow {
  id?: string | number;
  name?: string;
  group?: {
    title?: string;
    color?: string;
  };
  rawColumnValues?: MondayColumnValue[];
}

export function BoardViewer({
  activeTab,
  onTabChange,
  customBoardId,
  onCustomBoardIdChange,
  boardData,
  loading,
  error,
  onRefresh,
}: BoardViewerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRawItem, setSelectedRawItem] = useState<BoardRow | null>(null);

  const items = (boardData?.items || []) as BoardRow[];

  // Client-side search filtering across item name and raw column text
  const filteredItems = items.filter((item: BoardRow) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();

    const nameMatch = item.name?.toLowerCase().includes(term);
    const idMatch = String(item.id).toLowerCase().includes(term);
    const groupMatch = item.group?.title?.toLowerCase().includes(term);

    const columnMatch = item.rawColumnValues?.some((cv: MondayColumnValue) =>
      cv.text?.toLowerCase().includes(term) || cv.title?.toLowerCase().includes(term)
    );

    return nameMatch || idMatch || groupMatch || columnMatch;
  });

  return (
    <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-6 shadow-xl text-slate-100 mt-6">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold tracking-tight text-white">
              Dynamic Live Board Inspector
            </h3>
            <span className="text-xs font-mono bg-blue-950/60 text-blue-300 border border-blue-800/60 px-2.5 py-0.5 rounded-full">
              Live GraphQL Data
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Viewing real-time board items directly from monday.com API (No hardcoded data, clean raw payloads).
          </p>
        </div>

        {/* Board Selection Tabs */}
        <div className="flex items-center bg-slate-950/80 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => onTabChange("board1")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeTab === "board1"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Board 1 (Leads)
          </button>
          <button
            onClick={() => onTabChange("board2")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeTab === "board2"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Board 2 (Projects)
          </button>
          <button
            onClick={() => onTabChange("custom")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeTab === "custom"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Custom Board ID
          </button>
        </div>
      </div>

      {/* Custom Board ID Input Bar */}
      {activeTab === "custom" && (
        <div className="mt-4 p-3 bg-slate-950/60 rounded-lg border border-slate-800 flex items-center gap-3">
          <label className="text-xs font-medium text-slate-300 whitespace-nowrap">
            Custom Board ID:
          </label>
          <input
            type="text"
            placeholder="e.g. 1234567890"
            value={customBoardId}
            onChange={(e) => onCustomBoardIdChange(e.target.value)}
            className="flex-1 px-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-blue-500 font-mono"
          />
          <button
            onClick={onRefresh}
            className="px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded transition-colors"
          >
            Fetch Board
          </button>
        </div>
      )}

      {/* Toolbar & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search items, groups, column values..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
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

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <span className="text-xs text-slate-400 font-mono">
            Showing {filteredItems.length} of {items.length} items
          </span>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg transition-colors flex items-center gap-1"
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
            Refresh
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="mt-4 p-4 bg-rose-950/40 border border-rose-800/60 rounded-lg text-rose-300 text-xs flex items-start gap-2">
          <svg
            className="w-4 h-4 text-rose-400 shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div>
            <span className="font-semibold text-rose-200">API Error: </span>
            {error}
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="mt-4 space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-16 bg-slate-950/60 animate-pulse rounded-lg border border-slate-800/60"
            />
          ))}
        </div>
      )}

      {/* Main Items Table */}
      {!loading && !error && filteredItems.length > 0 && (
        <div className="mt-4 overflow-x-auto border border-slate-800 rounded-lg bg-slate-950/40">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[11px] font-semibold border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Item ID</th>
                <th className="px-4 py-3">Item Name</th>
                <th className="px-4 py-3">Group</th>
                <th className="px-4 py-3">Raw Columns & Values</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredItems.map((item: BoardRow) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-800/40 transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-slate-400 text-[11px]">
                    #{item.id}
                  </td>
                  <td className="px-4 py-3 font-semibold text-white">
                    {item.name}
                  </td>
                  <td className="px-4 py-3">
                    {item.group ? (
                      <span
                        className="px-2 py-0.5 text-[10px] font-medium rounded border"
                        style={{
                          backgroundColor: item.group.color
                            ? `${item.group.color}20`
                            : "#1e293b",
                          borderColor: item.group.color || "#334155",
                          color: item.group.color || "#94a3b8",
                        }}
                      >
                        {item.group.title}
                      </span>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 max-w-md">
                    <div className="flex flex-wrap gap-1.5 max-h-16 overflow-y-auto">
                      {(item.rawColumnValues?.length ?? 0) > 0 ? (
                        item.rawColumnValues?.map((cv: MondayColumnValue) => (
                          <span
                            key={cv.id}
                            className="bg-slate-900 border border-slate-800 text-slate-300 text-[10px] px-2 py-0.5 rounded font-mono"
                          >
                            <strong className="text-slate-400">
                              {cv.title || cv.id}:
                            </strong>{" "}
                            {cv.text || <em className="text-slate-600">null</em>}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-600 italic">No columns</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setSelectedRawItem(item)}
                      className="px-2.5 py-1 text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 rounded transition-colors"
                    >
                      Raw JSON
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredItems.length === 0 && (
        <div className="mt-6 p-12 text-center border border-dashed border-slate-800 rounded-lg bg-slate-950/30">
          <svg
            className="w-10 h-10 text-slate-600 mx-auto mb-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
          <p className="text-slate-300 text-sm font-medium">No board items found</p>
          <p className="text-slate-500 text-xs mt-1">
            Ensure your Board ID is valid and contains active items in your monday.com account.
          </p>
        </div>
      )}

      {/* Raw Item JSON Modal */}
      {Boolean(selectedRawItem) && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h4 className="text-sm font-bold text-white font-mono">
                Raw Item Payload Inspection
              </h4>
              <button
                onClick={() => setSelectedRawItem(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 bg-slate-950 font-mono text-xs text-emerald-400">
              <pre>{JSON.stringify(selectedRawItem, null, 2)}</pre>
            </div>
            <div className="p-3 border-t border-slate-800 text-right">
              <button
                onClick={() => setSelectedRawItem(null)}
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
