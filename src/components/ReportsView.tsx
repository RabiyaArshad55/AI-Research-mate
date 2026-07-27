import React, { useState } from 'react';
import { ResearchReport, DocumentItem } from '../types';
import { api } from '../services/api';
import { FileText, Download, Sparkles, Plus, CheckCircle2, BookOpen, Layers, ArrowRight, RefreshCw, FileCheck } from 'lucide-react';

interface ReportsViewProps {
  reports: ResearchReport[];
  documents: DocumentItem[];
  onGenerateReport: (reportType: string, topic: string, length: 'short' | 'medium' | 'detailed', docIds: string[]) => Promise<ResearchReport>;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ reports, documents, onGenerateReport }) => {
  const [selectedReport, setSelectedReport] = useState<ResearchReport | null>(reports[0] || null);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);

  // Form State
  const [reportType, setReportType] = useState('Literature Review');
  const [topic, setTopic] = useState('');
  const [length, setLength] = useState<'short' | 'medium' | 'detailed'>('detailed');
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>(documents.map((d) => d.id));
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenError(null);
    setIsGenerating(true);

    try {
      const newReport = await onGenerateReport(reportType, topic || 'Academic Synthesis', length, selectedDocIds);
      setSelectedReport(newReport);
      setIsGeneratorOpen(false);
    } catch (err: any) {
      setGenError(err.message || 'Failed to generate research report');
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleDocSelect = (id: string) => {
    setSelectedDocIds((prev) =>
      prev.includes(id) ? prev.filter((dId) => dId !== id) : [...prev, id]
    );
  };

  const handleDownloadPdf = async (reportId: string, title?: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/reports/${reportId}/pdf`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error('Failed to fetch PDF stream');
      }

      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      const fileName = title ? `${title.replace(/[^a-zA-Z0-9_\-]/g, '_')}.pdf` : `Research_Report_${reportId}.pdf`;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Blob download failed, falling back:', err);
      const url = api.downloadReportPdfUrl(reportId);
      window.open(url, '_blank');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <FileText className="h-6 w-6 text-indigo-400" />
            Research Report Generator
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Synthesize uploaded literature into structured 10-section formal academic reports and export PDF files.
          </p>
        </div>

        <button
          onClick={() => setIsGeneratorOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 flex items-center gap-2 shrink-0 transition"
        >
          <Plus className="h-4 w-4" />
          Generate New Report
        </button>
      </div>

      {/* Generator Wizard Modal */}
      {isGeneratorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                Configure Research Report
              </h2>
              <button onClick={() => setIsGeneratorOpen(false)} className="text-xs text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            {genError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {genError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Report Type</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Literature Review">Literature Review Synthesis</option>
                  <option value="Comprehensive Analysis">Comprehensive Technical Analysis</option>
                  <option value="Executive Brief">Executive Research Brief</option>
                  <option value="Methodology Evaluation">Methodology Assessment</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Target Topic / Research Focus</label>
                <input
                  type="text"
                  placeholder="e.g. Multi-Head Attention Mechanisms in Transformer Networks"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Target Length</label>
                  <select
                    value={length}
                    onChange={(e) => setLength(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="short">Brief (Concise)</option>
                    <option value="medium">Standard</option>
                    <option value="detailed">In-Depth (Detailed)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Source Papers Included ({selectedDocIds.length})</label>
                <div className="space-y-1.5 max-h-36 overflow-y-auto p-2 bg-slate-950/60 rounded-xl border border-slate-800 custom-scrollbar">
                  {documents.length === 0 ? (
                    <p className="text-slate-500 text-[11px]">No uploaded papers found.</p>
                  ) : (
                    documents.map((doc) => {
                      const isSel = selectedDocIds.includes(doc.id);
                      return (
                        <div
                          key={doc.id}
                          onClick={() => toggleDocSelect(doc.id)}
                          className={`p-2 rounded-lg cursor-pointer transition flex items-center justify-between text-xs ${
                            isSel ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' : 'bg-slate-800/60 text-slate-400'
                          }`}
                        >
                          <span className="truncate pr-2">{doc.filename}</span>
                          <span className="text-[10px] font-bold">{isSel ? '✓' : '+'}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsGeneratorOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/20"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin text-white" />
                      <span>Synthesizing Academic Report...</span>
                    </>
                  ) : (
                    'Generate Academic Report'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Layout: List vs Report Preview */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Reports History (Left) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 px-1">
            <span>GENERATED REPORTS ({reports.length})</span>
          </div>

          {reports.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-slate-900 border border-slate-800 text-slate-500">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs">No research reports generated yet.</p>
              <button
                onClick={() => setIsGeneratorOpen(true)}
                className="mt-3 text-xs text-indigo-400 hover:underline font-semibold"
              >
                Create your first report
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {reports.map((rep) => {
                const isSelected = selectedReport?.id === rep.id;
                return (
                  <div
                    key={rep.id}
                    onClick={() => setSelectedReport(rep)}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-2 ${
                      isSelected
                        ? 'bg-indigo-600/15 border-indigo-500/50 shadow-md'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        {rep.reportType}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(rep.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-white line-clamp-1">{rep.title}</h3>
                    <p className="text-[10px] text-slate-400 line-clamp-1">
                      Topic: {rep.topic} • {rep.sections.length} Sections
                    </p>

                    <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between">
                      <span className="text-[10px] text-slate-500">
                        {rep.sections.length} Academic Sections
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadPdf(rep.id, rep.title);
                        }}
                        className="text-indigo-400 hover:text-indigo-300 text-[11px] font-semibold flex items-center gap-1"
                      >
                        <Download className="h-3 w-3" />
                        PDF
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Report Inspection & PDF Download (Right) */}
        {selectedReport ? (
          <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {selectedReport.reportType}
                </span>
                <h2 className="text-xl font-bold text-white">{selectedReport.title}</h2>
                <p className="text-xs text-slate-400">
                  Generated {new Date(selectedReport.createdAt).toLocaleString()} • Scope: {selectedReport.topic}
                </p>
              </div>

              <button
                onClick={() => handleDownloadPdf(selectedReport.id, selectedReport.title)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 flex items-center gap-2 shrink-0 transition"
              >
                <Download className="h-4 w-4" />
                Download PDF Report
              </button>
            </div>

            {/* Table of Contents & Sections Preview */}
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Layers className="h-4 w-4 text-indigo-400" />
                  Table of Contents (10 Sections)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-slate-400 pt-1">
                  {selectedReport.sections.map((sec, idx) => (
                    <div key={idx} className="truncate">
                      <span className="text-indigo-400 font-bold mr-1">{idx + 1}.</span>
                      <span>{sec.title}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sections List */}
              <div className="space-y-6">
                {selectedReport.sections.map((sec, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-950/40 border border-slate-800/80 space-y-2">
                    <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wide flex items-center gap-2">
                      <span className="text-xs bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20">
                        {idx + 1}
                      </span>
                      {sec.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {sec.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-8 p-12 text-center rounded-3xl bg-slate-900 border border-slate-800 text-slate-500">
            <FileText className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm font-semibold text-slate-300">Select or generate a report to preview</p>
          </div>
        )}
      </div>
    </div>
  );
};
