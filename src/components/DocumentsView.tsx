import React, { useState } from 'react';
import { DocumentItem } from '../types';
import { BookOpen, FileText, Trash2, MessageSquare, Search, Sparkles, CheckCircle2, Target, Cpu, AlertTriangle, Lightbulb, FileCheck } from 'lucide-react';

interface DocumentsViewProps {
  documents: DocumentItem[];
  selectedDocument: DocumentItem | null;
  onSelectDocument: (doc: DocumentItem | null) => void;
  onDeleteDocument: (id: string) => Promise<void>;
  onStartChatWithDoc: (docId: string) => void;
  onGenerateReportFromDoc: (docId: string) => void;
}

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  documents,
  selectedDocument,
  onSelectDocument,
  onDeleteDocument,
  onStartChatWithDoc,
  onGenerateReportFromDoc,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'summary' | 'objectives' | 'methodology' | 'findings' | 'limitations' | 'text'>('summary');

  const filteredDocs = documents.filter((doc) =>
    doc.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.analysis.summary.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-blue-400" />
            Research Papers Library
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse indexed research papers, view AI-extracted peer-review insights, and initiate grounded Q&A.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search papers or summaries..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Main Layout: List vs Inspection Detail */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Document List (Left) */}
        <div className={`${selectedDocument ? 'lg:col-span-4' : 'lg:col-span-12'} space-y-3`}>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 px-1">
            <span>INDEXED PAPERS ({filteredDocs.length})</span>
          </div>

          {filteredDocs.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-slate-900 border border-slate-800 text-slate-500">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs">No papers match your query.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredDocs.map((doc) => {
                const isSelected = selectedDocument?.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    onClick={() => onSelectDocument(doc)}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-2 ${
                      isSelected
                        ? 'bg-blue-600/15 border-blue-500/50 shadow-md'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {doc.fileType.toUpperCase()}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {doc.chunkCount} text chunks
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-white line-clamp-1">{doc.filename}</h3>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                      {doc.analysis.summary}
                    </p>

                    <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">
                        {new Date(doc.uploadedDate).toLocaleDateString()}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteDocument(doc.id);
                        }}
                        className="text-slate-500 hover:text-rose-400 p-1"
                        title="Delete paper"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Document Inspection Panel (Right) */}
        {selectedDocument && (
          <div className="lg:col-span-8 p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
            {/* Header / Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  PAPER INSPECTION
                </span>
                <h2 className="text-lg font-bold text-white">{selectedDocument.filename}</h2>
                <p className="text-xs text-slate-400">
                  Uploaded {new Date(selectedDocument.uploadedDate).toLocaleString()} • Size: {(selectedDocument.fileSize / 1024).toFixed(1)} KB
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onStartChatWithDoc(selectedDocument.id)}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Chat with Paper
                </button>
                <button
                  onClick={() => onGenerateReportFromDoc(selectedDocument.id)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition"
                >
                  <FileCheck className="h-3.5 w-3.5 text-indigo-400" />
                  Generate Report
                </button>
              </div>
            </div>

            {/* Analysis Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-800 pb-2 custom-scrollbar">
              <button
                onClick={() => setActiveTab('summary')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition flex items-center gap-1.5 ${
                  activeTab === 'summary' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Summary
              </button>
              <button
                onClick={() => setActiveTab('objectives')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition flex items-center gap-1.5 ${
                  activeTab === 'objectives' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Target className="h-3.5 w-3.5" />
                Objectives
              </button>
              <button
                onClick={() => setActiveTab('methodology')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition flex items-center gap-1.5 ${
                  activeTab === 'methodology' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                Methodology
              </button>
              <button
                onClick={() => setActiveTab('findings')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition flex items-center gap-1.5 ${
                  activeTab === 'findings' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Key Findings
              </button>
              <button
                onClick={() => setActiveTab('limitations')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition flex items-center gap-1.5 ${
                  activeTab === 'limitations' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Limitations
              </button>
            </div>

            {/* Tab Content Box */}
            <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs leading-relaxed space-y-4">
              {activeTab === 'summary' && (
                <div className="space-y-2">
                  <h4 className="font-bold text-white text-sm">Peer Review Executive Summary</h4>
                  <p className="text-slate-300">{selectedDocument.analysis.summary}</p>
                </div>
              )}

              {activeTab === 'objectives' && (
                <div className="space-y-2">
                  <h4 className="font-bold text-white text-sm">Core Research Objectives</h4>
                  <ul className="space-y-2">
                    {selectedDocument.analysis.objectives.map((obj, i) => (
                      <li key={i} className="flex items-start gap-2 text-slate-300">
                        <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === 'methodology' && (
                <div className="space-y-2">
                  <h4 className="font-bold text-white text-sm">Architectural & Experimental Methodology</h4>
                  <p className="text-slate-300">{selectedDocument.analysis.methodology}</p>
                </div>
              )}

              {activeTab === 'findings' && (
                <div className="space-y-2">
                  <h4 className="font-bold text-white text-sm">Important Empirical Findings</h4>
                  <ul className="space-y-2">
                    {selectedDocument.analysis.importantFindings.map((find, i) => (
                      <li key={i} className="flex items-start gap-2 text-slate-300">
                        <Sparkles className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{find}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === 'limitations' && (
                <div className="space-y-3">
                  <div>
                    <h4 className="font-bold text-white text-sm">Acknowledged Limitations & Gaps</h4>
                    <ul className="space-y-1.5 mt-2">
                      {selectedDocument.analysis.limitations.map((lim, i) => (
                        <li key={i} className="flex items-start gap-2 text-amber-300">
                          <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                          <span>{lim}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-800">
                    <h4 className="font-bold text-white text-sm">Future Directions</h4>
                    <ul className="space-y-1.5 mt-2">
                      {selectedDocument.analysis.futureImprovements.map((fut, i) => (
                        <li key={i} className="flex items-start gap-2 text-indigo-300">
                          <Lightbulb className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                          <span>{fut}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
