import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { ChatThread, DocumentItem, ChatMessage, Citation } from '../types';
import { Send, Bot, BookOpen, FileText, Sparkles, CornerDownRight, Check, ChevronRight, Copy, Share2, Layers } from 'lucide-react';

interface ChatViewProps {
  chat: ChatThread | null;
  documents: DocumentItem[];
  onSendMessage: (text: string, selectedDocIds: string[]) => Promise<void>;
  isLoading: boolean;
  onNewChat: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  chat,
  documents,
  onSendMessage,
  isLoading,
  onNewChat,
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>(chat?.documentIds || []);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chat?.documentIds) {
      setSelectedDocIds(chat.documentIds);
    }
  }, [chat?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat?.messages.length, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const textToSend = inputText;
    setInputText('');
    await onSendMessage(textToSend, selectedDocIds);
  };

  const handlePromptClick = (promptText: string) => {
    setInputText(promptText);
  };

  const toggleDocSelection = (docId: string) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!chat) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-950">
        <div className="h-12 w-12 rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center mb-4">
          <Sparkles className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-white mb-2">No active thread</h2>
        <p className="text-xs text-slate-400 max-w-sm mb-6">
          Start a new search or select a document to begin an AI research inquiry.
        </p>
        <button
          onClick={onNewChat}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md shadow-blue-600/20 transition"
        >
          Start New Query
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-52px)] bg-slate-950 text-slate-100 relative">
      {/* Perplexity Scope Selector Bar */}
      <div className="bg-slate-900/80 border-b border-slate-800/80 px-4 py-2 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 overflow-hidden">
          <Layers className="h-3.5 w-3.5 text-blue-400 shrink-0" />
          <span className="text-[11px] font-medium text-slate-400 shrink-0">Focus:</span>
          <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar py-0.5">
            <button
              onClick={() => setSelectedDocIds([])}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition shrink-0 ${
                selectedDocIds.length === 0
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              All Papers ({documents.length})
            </button>
            {documents.map((doc) => {
              const isSelected = selectedDocIds.includes(doc.id);
              return (
                <button
                  key={doc.id}
                  onClick={() => toggleDocSelection(doc.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition shrink-0 flex items-center gap-1 ${
                    isSelected
                      ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                      : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileText className="h-3 w-3 text-blue-400" />
                  <span className="truncate max-w-[110px]">{doc.filename}</span>
                </button>
              );
            })}
          </div>
        </div>

        <span className="text-[10px] text-slate-500 font-medium shrink-0">
          Grounded RAG Mode
        </span>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8 custom-scrollbar max-w-3xl w-full mx-auto">
        {chat.messages.length === 0 ? (
          <div className="my-12 text-center space-y-6 animate-fade-in">
            <div className="h-10 w-10 rounded-2xl bg-blue-600/10 text-blue-400 border border-blue-500/20 mx-auto flex items-center justify-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Ask your research question</h2>
              <p className="text-xs text-slate-400 mt-1">
                AI will inspect indexed papers, cite sources, and synthesize an answer.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-2 text-left pt-2">
              <button
                onClick={() => handlePromptClick('Summarize key findings and methodology.')}
                className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 transition flex items-center justify-between"
              >
                <span>Summarize key findings & methodology</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
              </button>
              <button
                onClick={() => handlePromptClick('Extract datasets, metrics, and empirical performance.')}
                className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 transition flex items-center justify-between"
              >
                <span>Extract datasets & performance metrics</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {chat.messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div key={msg.id} className="space-y-3 animate-fade-in">
                  {/* User Query Heading */}
                  {isUser ? (
                    <div className="pt-2">
                      <h2 className="text-lg font-bold text-white tracking-tight flex items-start gap-2">
                        <span className="text-blue-400 font-mono text-sm">Q.</span>
                        {msg.text}
                      </h2>
                    </div>
                  ) : (
                    /* AI Answer Block */
                    <div className="space-y-4 pt-1 border-t border-slate-900">
                      {/* Perplexity Sources Strip */}
                      {msg.citations && msg.citations.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                            <BookOpen className="h-3 w-3 text-blue-400" />
                            Sources ({msg.citations.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {msg.citations.map((cit, idx) => (
                              <button
                                key={idx}
                                onClick={() => setActiveCitation(cit)}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-blue-500/50 text-slate-300 hover:text-white text-[11px] font-medium flex items-center gap-1.5 transition"
                              >
                                <span className="h-4 w-4 rounded bg-blue-600/20 text-blue-400 text-[10px] font-bold flex items-center justify-center">
                                  {idx + 1}
                                </span>
                                <span className="truncate max-w-[140px]">{cit.filename}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Main Markdown Text */}
                      <div className="prose prose-invert max-w-none text-xs sm:text-sm text-slate-200 leading-relaxed space-y-3">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>

                      {/* Action Bar */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-900 text-[11px] text-slate-500">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => copyToClipboard(msg.text, msg.id)}
                            className="hover:text-slate-300 flex items-center gap-1 transition"
                          >
                            {copiedId === msg.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                            <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <span>Grounded by Gemini RAG</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-blue-500 animate-ping" />
                <span>Searching literature chunks & generating response...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Citation Chunk Preview Modal */}
      {activeCitation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-blue-400" />
                Citation Source Excerpt
              </h3>
              <span className="text-[10px] font-semibold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                {activeCitation.filename}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed font-mono whitespace-pre-wrap max-h-60 overflow-y-auto">
              "{activeCitation.chunkText}"
            </div>

            <div className="text-right">
              <button
                onClick={() => setActiveCitation(null)}
                className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Search Bar */}
      <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-900 shrink-0">
        <form onSubmit={handleSend} className="max-w-3xl mx-auto relative flex items-center">
          <textarea
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask a follow-up or research query..."
            className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-2xl py-3 pl-4 pr-12 text-xs text-white placeholder-slate-500 focus:outline-none resize-none"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="absolute right-2 p-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-30 text-white transition"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};

