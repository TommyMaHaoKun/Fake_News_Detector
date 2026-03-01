"use client";

import { useState } from "react";
import Header from "@/components/Header";
import NewsInput from "@/components/NewsInput";
import ResultCard, { CheckResult } from "@/components/ResultCard";

export default function Home() {
  const [result, setResult] = useState<CheckResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async (claim: string) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claim }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      setResult(data.result);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold mb-2">
            Verify Before You Share
          </h2>
          <p className="text-gray-400 text-sm">
            Paste any news headline or claim below. Our AI will search the web
            for evidence and assess its credibility.
          </p>
        </div>

        <NewsInput onSubmit={handleCheck} loading={loading} />

        {loading && (
          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-3 px-5 py-3 bg-gray-900 rounded-xl border border-gray-800">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0ms]" />
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce [animation-delay:150ms]" />
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
              <span className="text-sm text-gray-400">
                Searching the web and analyzing evidence...
              </span>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-6 px-5 py-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-6">
            <ResultCard result={result} />
          </div>
        )}

        <footer className="mt-16 pb-8 text-center text-xs text-gray-600">
          Powered by Grok AI with real-time web search. Results are
          AI-generated and should be verified independently.
        </footer>
      </main>
    </>
  );
}
