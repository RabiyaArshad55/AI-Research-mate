import React, { useState, useEffect } from 'react';
import { User, DocumentItem, ChatThread, ResearchReport } from './types';
import { api } from './services/api';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { DashboardView } from './components/DashboardView';
import { ChatView } from './components/ChatView';
import { DocumentsView } from './components/DocumentsView';
import { ReportsView } from './components/ReportsView';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'documents' | 'reports'>('dashboard');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // App Data
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [chats, setChats] = useState<ChatThread[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [reports, setReports] = useState<ResearchReport[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<DocumentItem | null>(null);
  const [chatLoading, setChatLoading] = useState(false);

  // Initial Auth Verification
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.getMe()
        .then((u) => {
          setUser(u);
          loadUserData();
        })
        .catch(() => {
          localStorage.removeItem('token');
          setUser(null);
        });
    }
  }, []);

  const loadUserData = async () => {
    try {
      const [docsData, chatsData, reportsData] = await Promise.all([
        api.getDocuments(),
        api.getChats(),
        api.getReports(),
      ]);
      setDocuments(docsData);
      setChats(chatsData);
      setReports(reportsData);

      if (docsData.length > 0 && !selectedDocument) {
        setSelectedDocument(docsData[0]);
      }
      if (chatsData.length > 0 && !activeChatId) {
        setActiveChatId(chatsData[0].id);
      }
    } catch (err) {
      console.error('Error loading user data:', err);
    }
  };

  const handleAuthSuccess = (u: User, token: string) => {
    localStorage.setItem('token', token);
    setUser(u);
    loadUserData();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setDocuments([]);
    setChats([]);
    setReports([]);
    setActiveChatId(null);
    setSelectedDocument(null);
    setActiveTab('dashboard');
  };

  const handleNewChat = async () => {
    try {
      const newChat = await api.createChat('New Research Thread', []);
      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(newChat.id);
      setActiveTab('chat');
    } catch (err) {
      console.error('Error creating new chat:', err);
    }
  };

  const handleSendMessage = async (text: string, selectedDocIds: string[]) => {
    if (!activeChatId) {
      const newChat = await api.createChat(text.slice(0, 30) + '...', selectedDocIds);
      setActiveChatId(newChat.id);
      setChats((prev) => [newChat, ...prev]);

      setChatLoading(true);
      try {
        const res = await api.sendMessage(newChat.id, text, selectedDocIds);
        setChats((prev) => prev.map((c) => (c.id === newChat.id ? res.chat : c)));
      } finally {
        setChatLoading(false);
      }
      return;
    }

    setChatLoading(true);
    try {
      const res = await api.sendMessage(activeChatId, text, selectedDocIds);
      setChats((prev) => prev.map((c) => (c.id === activeChatId ? res.chat : c)));
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setChatLoading(false);
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    try {
      await api.deleteChat(chatId);
      setChats((prev) => prev.filter((c) => c.id !== chatId));
      if (activeChatId === chatId) {
        const remaining = chats.filter((c) => c.id !== chatId);
        setActiveChatId(remaining.length > 0 ? remaining[0].id : null);
      }
    } catch (err) {
      console.error('Error deleting chat:', err);
    }
  };

  const handleUploadFile = async (file: File) => {
    const doc = await api.uploadDocument(file);
    setDocuments((prev) => [doc, ...prev]);
    setSelectedDocument(doc);
  };

  const handlePasteText = async (title: string, text: string) => {
    const doc = await api.pasteTextDocument(title, text);
    setDocuments((prev) => [doc, ...prev]);
    setSelectedDocument(doc);
  };

  const handleDeleteDocument = async (id: string) => {
    await api.deleteDocument(id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (selectedDocument?.id === id) {
      setSelectedDocument(null);
    }
  };

  const handleStartChatWithDoc = async (docId: string) => {
    const doc = documents.find((d) => d.id === docId);
    const title = doc ? `Questions: ${doc.filename}` : 'Document Discussion';
    const newChat = await api.createChat(title, [docId]);
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setActiveTab('chat');
  };

  const handleGenerateReportFromDoc = (docId: string) => {
    setActiveTab('reports');
  };

  const handleGenerateReport = async (
    reportType: string,
    topic: string,
    length: 'short' | 'medium' | 'detailed',
    docIds: string[]
  ) => {
    const report = await api.generateReport(reportType, topic, length, docIds);
    setReports((prev) => [report, ...prev]);
    return report;
  };

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  if (!user) {
    return (
      <>
        <Navbar
          user={null}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenAuth={() => setIsAuthOpen(true)}
          onLogout={handleLogout}
          onNewChat={handleNewChat}
        />
        <LandingPage
          onOpenAuth={() => setIsAuthOpen(true)}
          onQuickDemo={() => setIsAuthOpen(true)}
        />
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      <Navbar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onNewChat={handleNewChat}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          user={user}
          chats={chats}
          activeChatId={activeChatId}
          documents={documents}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onSelectChat={setActiveChatId}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
          onLogout={handleLogout}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />

        <main className="flex-1 overflow-y-auto max-w-7xl mx-auto p-4 sm:p-6 w-full custom-scrollbar">
          {activeTab === 'dashboard' && (
            <DashboardView
              user={user}
              documents={documents}
              chats={chats}
              reports={reports}
              onUploadFile={handleUploadFile}
              onPasteText={handlePasteText}
              onSelectDocument={(doc) => {
                setSelectedDocument(doc);
                setActiveTab('documents');
              }}
              onStartChatWithDoc={handleStartChatWithDoc}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'chat' && (
            <ChatView
              chat={activeChat}
              documents={documents}
              onSendMessage={handleSendMessage}
              isLoading={chatLoading}
              onNewChat={handleNewChat}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentsView
              documents={documents}
              selectedDocument={selectedDocument}
              onSelectDocument={setSelectedDocument}
              onDeleteDocument={handleDeleteDocument}
              onStartChatWithDoc={handleStartChatWithDoc}
              onGenerateReportFromDoc={handleGenerateReportFromDoc}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              reports={reports}
              documents={documents}
              onGenerateReport={handleGenerateReport}
            />
          )}
        </main>
      </div>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
