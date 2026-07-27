import React from 'react';
import { Sparkles, FileText, Search, Cpu, CheckCircle2, ShieldCheck, ArrowRight, Zap, Database } from 'lucide-react';

interface LandingPageProps {
  onOpenAuth: () => void;
  onQuickDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth, onQuickDemo }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-blue-600/10 via-indigo-600/5 to-transparent blur-3xl pointer-events-none" />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 lg:px-6 pt-12 pb-20 relative z-10 space-y-20">
        {/* Hero Section */}
        <section className="text-center max-w-3xl mx-auto space-y-6 pt-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-blue-400 shadow-xl">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span>Next-Gen Academic RAG & Literature Intelligence</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
            Your Production-Grade <br />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              AI Research Assistant
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 font-normal leading-relaxed max-w-2xl mx-auto">
            Upload research papers, PDFs, or Word documents. Ask complex questions grounded in source text, generate peer-review summaries, and export professional PDF research reports.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={onQuickDemo}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs sm:text-sm shadow-xl shadow-blue-600/25 flex items-center justify-center gap-2 transition"
            >
              <Zap className="h-4 w-4 text-amber-300 fill-amber-300" />
              Instant Demo Access (1-Click)
            </button>
            <button
              onClick={onOpenAuth}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition"
            >
              Sign In / Register Account
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto text-left">
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <p className="text-xl font-bold text-white">0%</p>
              <p className="text-[11px] text-slate-400">Hallucination Rate (Grounded RAG)</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <p className="text-xl font-bold text-blue-400">PDF/DOCX</p>
              <p className="text-[11px] text-slate-400">Full Text Parsing & Chunking</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <p className="text-xl font-bold text-indigo-400">Gemini 3.6</p>
              <p className="text-[11px] text-slate-400">High-Precision LLM Engine</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <p className="text-xl font-bold text-emerald-400">PDF Report</p>
              <p className="text-[11px] text-slate-400">Automated 10-Section Export</p>
            </div>
          </div>
        </section>

        {/* Feature Cards Grid */}
        <section className="grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 relative overflow-hidden group hover:border-blue-500/40 transition">
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <Database className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Smart Document Analysis</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Automatically extract summaries, main objectives, methodology, key empirical findings, limitations, and future directions upon uploading any PDF or paper.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 relative overflow-hidden group hover:border-indigo-500/40 transition">
            <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Search className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Document-Aware RAG Chat</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ask targeted questions about formulas, datasets, BLEU/F1 metrics, or methodologies. AI retrieves relevant text chunks with exact source citations.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 relative overflow-hidden group hover:border-purple-500/40 transition">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Automated Report Generator</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Generate 10-section formal academic research reports (Abstract through References) and download clean, formatted PDFs ready for publication.
            </p>
          </div>
        </section>

        {/* Workflow Showcase */}
        <section className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl font-bold text-white">The End-to-End Research Pipeline</h2>
            <p className="text-xs text-slate-400">How AI Research Mate turns raw papers into actionable knowledge</p>
          </div>

          <div className="grid sm:grid-cols-4 gap-4 text-center">
            <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 space-y-2">
              <div className="h-8 w-8 rounded-lg bg-blue-600/20 text-blue-400 mx-auto flex items-center justify-center font-bold text-xs">1</div>
              <p className="text-xs font-semibold text-white">Upload Document</p>
              <p className="text-[11px] text-slate-400">PDF, DOCX, TXT, or manual research notes</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 space-y-2">
              <div className="h-8 w-8 rounded-lg bg-blue-600/20 text-blue-400 mx-auto flex items-center justify-center font-bold text-xs">2</div>
              <p className="text-xs font-semibold text-white">Extract & Chunk</p>
              <p className="text-[11px] text-slate-400">Text cleaned & vector indexed in database</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 space-y-2">
              <div className="h-8 w-8 rounded-lg bg-blue-600/20 text-blue-400 mx-auto flex items-center justify-center font-bold text-xs">3</div>
              <p className="text-xs font-semibold text-white">Ground Q&A</p>
              <p className="text-[11px] text-slate-400">Gemini answer with page-level citations</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 space-y-2">
              <div className="h-8 w-8 rounded-lg bg-blue-600/20 text-blue-400 mx-auto flex items-center justify-center font-bold text-xs">4</div>
              <p className="text-xs font-semibold text-white">Generate PDF</p>
              <p className="text-[11px] text-slate-400">Export publication-ready research reports</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <p>© 2026 AI Research Mate • Powered by Google Gemini AI & Node Full-Stack Architecture</p>
      </footer>
    </div>
  );
};
