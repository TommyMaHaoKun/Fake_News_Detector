"use client";

export default function Header() {
  return (
    <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xl font-bold shrink-0">
          F
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            Fake News Detector
          </h1>
          <p className="text-xs text-gray-400">
            AI-powered fact checking with real-time web search
          </p>
        </div>
      </div>
    </header>
  );
}
