import React, { useState } from 'react';
import { User, DocumentItem, ChatThread, ResearchReport } from '../types';
import { Upload, FileText, Plus, Sparkles, MessageSquare, ArrowRight, BookOpen, Clock, CheckCircle, FilePlus, ExternalLink, Search, Globe, Zap, FileCode2 } from 'lucide-react';

interface DashboardViewProps {
  user: User;
  documents: DocumentItem[];
  chats: ChatThread[];
  reports: ResearchReport[];
  onUploadFile: (file: File) => Promise<void>;
  onPasteText: (title: string, text: string) => Promise<void>;
  onSelectDocument: (doc: DocumentItem) => void;
  onStartChatWithDoc: (docId: string) => void;
  onNavigateTab: (tab: 'dashboard' | 'chat' | 'documents' | 'reports') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  documents,
  chats,
  reports,
  onUploadFile,
  onPasteText,
  onSelectDocument,
  onStartChatWithDoc,
  onNavigateTab,
}) => {
  const [queryInput, setQueryInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isPasteOpen, setIsPasteOpen] = useState(false);
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteTextContent, setPasteTextContent] = useState('');
  const [isSubmittingText, setIsSubmittingText] = useState(false);

  const handleQuerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim()) return;
    onNavigateTab('chat');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setIsUploading(true);
    try {
      await onUploadFile(file);
    } catch (err: any) {
      setUploadError(err.message || 'Failed to process document');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handlePasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteTextContent.trim()) return;
    setIsSubmittingText(true);
    setUploadError(null);
    try {
      await onPasteText(pasteTitle || 'Research Note', pasteTextContent);
      setIsPasteOpen(false);
      setPasteTitle('');
      setPasteTextContent('');
    } catch (err: any) {
      setUploadError(err.message || 'Failed to submit text');
    } finally {
      setIsSubmittingText(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 py-6 animate-fade-in">
      {/* Perplexity-style Hero Ask Box */}
      <div className="text-center space-y-3 pt-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[11px] font-semibold">
          <Sparkles className="h-3.5 w-3.5" />
          Academic RAG Intelligence Engine
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Where research begins.
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
          Ask questions across papers, summarize literature, or attach documents for grounded synthesis.
        </p>
      </div>

      {/* Main Search Input Container */}
      <div className="relative bg-slate-900 border border-slate-800 focus-within:border-blue-500/80 rounded-2xl p-4 shadow-2xl transition-all">
        <form onSubmit={handleQuerySubmit} className="space-y-3">
          <textarea
            rows={3}
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Ask anything about research papers, methodologies, or uploaded literature..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none resize-none leading-relaxed"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
            {/* File upload / Paste action triggers */}
            <div className="flex items-center gap-2">
              <label className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-slate-300 hover:text-white text-xs font-medium cursor-pointer transition flex items-center gap-1.5">
                <input type="file" accept=".pdf,.docx,.txt" onChange={handleFileChange} className="hidden" />
                <Upload className="h-3.5 w-3.5 text-blue-400" />
                <span>{isUploading ? 'Extracting Paper...' : 'Attach PDF Paper'}</span>
              </label>

              <button
                type="button"
                onClick={() => setIsPasteOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-slate-300 hover:text-white text-xs font-medium transition flex items-center gap-1.5"
              >
                <FilePlus className="h-3.5 w-3.5 text-indigo-400" />
                <span>Paste Text</span>
              </button>
            </div>

            {/* Scope / Model Pill & Submit button */}
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-slate-400 bg-slate-800/60 px-2.5 py-1 rounded-lg border border-slate-700/50">
                <Zap className="h-3 w-3 text-amber-400" />
                {documents.length} Papers Grounded
              </span>

              <button
                type="button"
                onClick={() => onNavigateTab('chat')}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/25 flex items-center gap-1.5 transition"
              >
                <Search className="h-3.5 w-3.5" />
                Ask AI
              </button>
            </div>
          </div>
        </form>

        {uploadError && (
          <p className="text-xs text-rose-400 mt-2 font-medium">{uploadError}</p>
        )}
      </div>

      {/* Perplexity-style Quick Prompt Suggestions */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-1">
          Suggested Research Questions
        </p>
        <div className="grid sm:grid-cols-2 gap-2.5">
          <button
            onClick={() => onNavigateTab('chat')}
            className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-left text-xs text-slate-300 hover:text-white transition flex items-center justify-between group"
          >
            <span>Summarize core methodology & empirical benchmarks</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-blue-400 transition" />
          </button>
          <button
            onClick={() => onNavigateTab('chat')}
            className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-left text-xs text-slate-300 hover:text-white transition flex items-center justify-between group"
          >
            <span>Compare evaluation metrics against prior state-of-the-art</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-blue-400 transition" />
          </button>
          <button
            onClick={() => onNavigateTab('reports')}
            className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-left text-xs text-slate-300 hover:text-white transition flex items-center justify-between group"
          >
            <span>Generate formal 10-section Literature Review Report</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-indigo-400 transition" />
          </button>
          <button
            onClick={() => onNavigateTab('chat')}
            className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-left text-xs text-slate-300 hover:text-white transition flex items-center justify-between group"
          >
            <span>What are explicit limitations acknowledged by authors?</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-amber-400 transition" />
          </button>
        </div>
      </div>

      {/* Recent Library Papers & Generated Reports (Minimal Perplexity Rows) */}
      <div className="grid md:grid-cols-2 gap-6 pt-4">
        {/* Recent Papers */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-emerald-400" />
              Indexed Papers ({documents.length})
            </h3>
            <button
              onClick={() => onNavigateTab('documents')}
              className="text-[11px] text-blue-400 hover:underline font-medium"
            >
              Library →
            </button>
          </div>

          {documents.length === 0 ? (
            <p className="text-xs text-slate-500 py-3">No paper PDFs uploaded yet.</p>
          ) : (
            <div className="space-y-2">
              {documents.slice(0, 3).map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => onSelectDocument(doc)}
                  className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800 transition cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="truncate pr-2">
                    <p className="text-xs font-semibold text-white truncate">{doc.filename}</p>
                    <p className="text-[10px] text-slate-400 truncate">{doc.analysis.summary.slice(0, 60)}...</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartChatWithDoc(doc.id);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-blue-600/20 text-blue-300 text-[10px] font-semibold hover:bg-blue-600 hover:text-white transition shrink-0"
                  >
                    Ask
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Reports */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <FileText className="h-4 w-4 text-indigo-400" />
              Generated Reports ({reports.length})
            </h3>
            <button
              onClick={() => onNavigateTab('reports')}
              className="text-[11px] text-indigo-400 hover:underline font-medium"
            >
              Reports →
            </button>
          </div>

          {reports.length === 0 ? (
            <p className="text-xs text-slate-500 py-3">No research reports generated yet.</p>
          ) : (
            <div className="space-y-2">
              {reports.slice(0, 3).map((rep) => (
                <div
                  key={rep.id}
                  onClick={() => onNavigateTab('reports')}
                  className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800 transition cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="truncate pr-2">
                    <p className="text-xs font-semibold text-white truncate">{rep.title}</p>
                    <p className="text-[10px] text-slate-400">{rep.reportType} • {rep.sections.length} Sections</p>
                  </div>
                  <span className="text-[10px] text-indigo-400 font-semibold shrink-0">PDF</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Paste Modal */}
      {isPasteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 space-y-4">
            <h3 className="text-base font-bold text-white">Paste Research Text or Notes</h3>
            <form onSubmit={handlePasteSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Document Title</label>
                <input
                  type="text"
                  placeholder="e.g. Attention Is All You Need Abstract"
                  value={pasteTitle}
                  onChange={(e) => setPasteTitle(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Text Content</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Paste research contents here..."
                  value={pasteTextContent}
                  onChange={(e) => setPasteTextContent(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPasteOpen(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingText}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                >
                  {isSubmittingText ? 'Indexing...' : 'Save & Analyze'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

