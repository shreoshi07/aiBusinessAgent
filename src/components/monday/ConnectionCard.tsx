"use client";

import { MondayConnectionStatus } from "@/types/monday";
import { useEffect, useState } from "react";

interface ConnectionCardProps {
  apiToken: string;
  onTokenChange: (newToken: string) => void;
  onVerify: () => void;
  status: MondayConnectionStatus | null;
  loading: boolean;
}

export function ConnectionCard({
  apiToken,
  onTokenChange,
  onVerify,
  status,
  loading,
}: ConnectionCardProps) {
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [inputToken, setInputToken] = useState(apiToken);
  const [copiedEnv, setCopiedEnv] = useState(false);

  useEffect(() => {
    setInputToken(apiToken);
  }, [apiToken]);

  const handleApplyToken = () => {
    onTokenChange(inputToken.trim());
    setShowTokenInput(false);
  };

  const copyEnvSnippet = () => {
    const snippet = `MONDAY_API_TOKEN=${inputToken || "your_token_here"}`;
    navigator.clipboard.writeText(snippet);
    setCopiedEnv(true);
    setTimeout(() => setCopiedEnv(false), 2000);
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-6 shadow-xl text-slate-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div
              className={`w-4 h-4 rounded-full ${
                status?.connected
                  ? "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.6)] animate-pulse"
                  : "bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.6)]"
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-white">
                monday.com Connection Status
              </h2>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${
                  status?.connected
                    ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/60"
                    : "bg-rose-950/60 text-rose-300 border-rose-800/60"
                }`}
              >
                {loading
                  ? "Verifying..."
                  : status?.connected
                  ? "Connected"
                  : "Disconnected / Unauthorized"}
              </span>
            </div>

            {status?.user ? (
              <p className="text-xs text-slate-400 mt-1">
                Account:{" "}
                <span className="text-slate-200 font-medium">
                  {status.user.account?.name || "N/A"}
                </span>{" "}
                • User:{" "}
                <span className="text-slate-200 font-medium">
                  {status.user.name} ({status.user.email})
                </span>
              </p>
            ) : (
              <p className="text-xs text-slate-400 mt-1">
                {status?.error ||
                  "Provide a valid MONDAY_API_TOKEN in .env.local or enter it below to connect."}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowTokenInput(!showTokenInput)}
            className="px-3.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors flex items-center gap-1.5"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 0121 9z"
              />
            </svg>
            {apiToken ? "Change API Key" : "Add API Key"}
          </button>

          <button
            onClick={onVerify}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg transition-all shadow-md hover:shadow-blue-500/25 flex items-center gap-1.5"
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
            Verify Connection
          </button>
        </div>
      </div>

      {showTokenInput && (
        <div className="mt-4 pt-4 border-t border-slate-800 bg-slate-950/60 p-4 rounded-lg">
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Dynamic monday.com Personal Access Token
          </label>
          <div className="flex gap-2">
            <input
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiJ9..."
              value={inputToken}
              onChange={(e) => setInputToken(e.target.value)}
              className="flex-1 px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-md text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
            />
            <button
              onClick={handleApplyToken}
              className="px-3 py-2 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-md transition-colors"
            >
              Use Token
            </button>
            <button
              onClick={copyEnvSnippet}
              className="px-3 py-2 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-md transition-colors"
            >
              {copiedEnv ? "Copied!" : "Copy to .env.local"}
            </button>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Tip: You can also paste your token into{" "}
            <code className="bg-slate-800 text-blue-300 px-1 rounded">
              MONDAY_API_TOKEN
            </code>{" "}
            inside <code className="bg-slate-800 text-blue-300 px-1 rounded">.env.local</code> for persistent server access.
          </p>
        </div>
      )}
    </div>
  );
}
