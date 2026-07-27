import { User, DocumentItem, ChatThread, ResearchReport, ChatMessage } from '../types.js';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // Auth
  register: async (name: string, email: string, password: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');
    return data as { user: User; token: string };
  },

  login: async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    return data as { user: User; token: string };
  },

  getMe: async () => {
    const res = await fetch('/api/auth/me', {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Session expired');
    return data.user as User;
  },

  // Documents
  getDocuments: async () => {
    const res = await fetch('/api/documents', {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch documents');
    return data.documents as DocumentItem[];
  },

  uploadDocument: async (file: File) => {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/documents/upload', {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to upload document');
    return data.document as DocumentItem;
  },

  pasteTextDocument: async (title: string, text: string) => {
    const res = await fetch('/api/documents/text', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ title, text }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to process text');
    return data.document as DocumentItem;
  },

  deleteDocument: async (id: string) => {
    const res = await fetch(`/api/documents/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete document');
    return true;
  },

  // Chats
  getChats: async () => {
    const res = await fetch('/api/chats', {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch chats');
    return data.chats as ChatThread[];
  },

  createChat: async (title?: string, documentIds?: string[]) => {
    const res = await fetch('/api/chats', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ title, documentIds }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create chat');
    return data.chat as ChatThread;
  },

  sendMessage: async (chatId: string, text: string, documentIds?: string[]) => {
    const res = await fetch(`/api/chats/${chatId}/messages`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ text, documentIds }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to send message');
    return data as { message: ChatMessage; chat: ChatThread };
  },

  deleteChat: async (id: string) => {
    const res = await fetch(`/api/chats/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete chat');
    return true;
  },

  // Reports
  getReports: async () => {
    const res = await fetch('/api/reports', {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch reports');
    return data.reports as ResearchReport[];
  },

  generateReport: async (reportType: string, topic: string, length: 'short' | 'medium' | 'detailed', documentIds: string[]) => {
    const res = await fetch('/api/reports/generate', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ reportType, topic, length, documentIds }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to generate report');
    return data.report as ResearchReport;
  },

  downloadReportPdfUrl: (reportId: string) => {
    const token = localStorage.getItem('token');
    return `/api/reports/${reportId}/pdf?token=${token}`;
  },
};
