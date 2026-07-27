import React from 'react';
import { ChatThread, DocumentItem, User } from '../types';
import { Plus, MessageSquare, Trash2, FileText, BookOpen, User as UserIcon, LogOut, Compass, Library } from 'lucide-react';

interface SidebarProps {
  user: User | null;
  chats: ChatThread[];
  activeChatId: string | null;
  documents: DocumentItem[];
  activeTab: 'dashboard' | 'chat' | 'documents' | 'reports';
  setActiveTab: (tab: 'dashboard' | 'chat' | 'documents' | 'reports') => void;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => void;
  onLogout: () => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  chats,
  activeChatId,
  documents,
  activeTab,
  setActiveTab,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onLogout,
  isCollapsed,
}) => {
  if (isCollapsed) return null;

  return (
    <aside className="w-56 bg-slate-950 border-r border-slate-900 flex flex-col h-[calc(100vh-52px)] sticky top-[52px] text-slate-300 select-none z-20 shrink-0">
      {/* New Query Button */}
      <div className="p-3">
        <button
          onClick={() => {
            onNewChat();
            setActiveTab('chat');
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md shadow-blue-600/15 transition"
        >
          <Plus className="h-4 w-4" />
          <span>New Thread</span>
        </button>
      </div>

      {/* Primary Links */}
      <div className="px-2 py-1 space-y-0.5">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
            activeTab === 'dashboard' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <Compass className="h-4 w-4 text-blue-400" />
          Ask
        </button>
        <button
          onClick={() => setActiveTab('documents')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
            activeTab === 'documents' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Library className="h-4 w-4 text-emerald-400" />
            Library
          </span>
          <span className="text-[10px] text-slate-500">{documents.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
            activeTab === 'reports' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <FileText className="h-4 w-4 text-indigo-400" />
          Reports
        </button>
      </div>

      {/* Conversation Thread History */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-3 custom-scrollbar border-t border-slate-900/80 mt-2">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2">
          <span>Recent Threads</span>
        </div>

        {chats.length === 0 ? (
          <p className="text-[11px] text-slate-600 px-2">No threads yet</p>
        ) : (
          <div className="space-y-0.5">
            {chats.map((chat) => {
              const isActive = activeTab === 'chat' && activeChatId === chat.id;
              return (
                <div
                  key={chat.id}
                  onClick={() => {
                    onSelectChat(chat.id);
                    setActiveTab('chat');
                  }}
                  className={`group relative flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition ${
                    isActive
                      ? 'bg-slate-800 text-white font-semibold'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate pr-4">
                    <MessageSquare className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                    <span className="truncate text-[11px]">{chat.title}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(chat.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition"
                    title="Delete thread"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Minimal Footer */}
      {user && (
        <div className="p-3 border-t border-slate-900">
          <div className="flex items-center justify-between text-xs">
            <div className="truncate pr-2">
              <p className="font-semibold text-slate-200 truncate">{user.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
            </div>
            <button
              onClick={onLogout}
              className="p-1 text-slate-500 hover:text-rose-400 transition"
              title="Logout"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};

