"use client";

interface Evidence {
  source: string;
  url: string;
  description: string;
}

export interface CheckResult {
  verdict: "TRUE" | "FALSE" | "MISLEADING" | "UNVERIFIED";
  confidence: number;
  summary: string;
  evidence: Evidence[];
  explanation: string;
}

const verdictConfig = {
  TRUE: {
    label: "Verified True",
    color: "bg-green-500/20 text-green-400 border-green-500/30",
    icon: "\u2713",
    bar: "bg-green-500",
  },
  FALSE: {
    label: "False",
    color: "bg-red-500/20 text-red-400 border-red-500/30",
    icon: "\u2717",
    bar: "bg-red-500",
  },
  MISLEADING: {
    label: "Misleading",
    color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    icon: "!",
    bar: "bg-yellow-500",
  },
  UNVERIFIED: {
    label: "Unverified",
    color: "bg-gray-500/20 text-gray-400 border-gray-500/30",
    icon: "?",
    bar: "bg-gray-500",
  },
};

export default function ResultCard({ result }: { result: CheckResult }) {
  const config = verdictConfig[result.verdict] || verdictConfig.UNVERIFIED;

  return (
    <div className="w-full animate-fade-in-up">
      {/* Verdict Badge */}
      <div
        className={`flex items-center gap-3 px-5 py-4 rounded-xl border ${config.color} mb-4`}
      >
        <span className="text-2xl font-bold w-9 h-9 flex items-center justify-center rounded-full border border-current">
          {config.icon}
        </span>
        <div className="flex-1">
          <div className="text-lg font-bold">{config.label}</div>
          <div className="text-sm opacity-80">{result.summary}</div>
        </div>
      </div>

      {/* Confidence Bar */}
      <div className="mb-4 px-1">
        <div className="flex justify-between text-sm text-gray-400 mb-1">
          <span>Confidence</span>
          <span>{result.confidence}%</span>
        </div>
        <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ease-out ${config.bar}`}
            style={{ width: `${result.confidence}%` }}
          />
        </div>
      </div>

      {/* Evidence */}
      {result.evidence && result.evidence.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-300 mb-2 px-1">
            Sources & Evidence
          </h3>
          <div className="space-y-2">
            {result.evidence.map((item, i) => (
              <div
                key={i}
                className="bg-gray-900 border border-gray-800 rounded-lg px-4 py-3"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                    {item.source}
                  </span>
                </div>
                <p className="text-sm text-gray-300">{item.description}</p>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-400 hover:text-blue-300 mt-1 inline-block break-all"
                  >
                    {item.url}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Explanation */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl px-5 py-4">
        <h3 className="text-sm font-semibold text-gray-300 mb-2">
          Detailed Analysis
        </h3>
        <p className="text-sm text-gray-400 leading-relaxed whitespace-pre-line">
          {result.explanation}
        </p>
      </div>
    </div>
  );
}
