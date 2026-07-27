import fs from 'fs';
import path from 'path';
import { User, DocumentItem, ChatThread, ResearchReport } from '../types.js';

interface DatabaseSchema {
  users: (User & { passwordHash: string })[];
  documents: DocumentItem[];
  chats: ChatThread[];
  reports: ResearchReport[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadDB(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    const initialDB: DatabaseSchema = {
      users: [],
      documents: [],
      chats: [],
      reports: []
    };
    saveDB(initialDB);
    return initialDB;
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error loading database file, initializing empty:', err);
    return { users: [], documents: [], chats: [], reports: [] };
  }
}

function saveDB(data: DatabaseSchema): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving database file:', err);
  }
}

export const db = {
  getUsers: () => loadDB().users,
  getUserById: (id: string) => loadDB().users.find((u) => u.id === id),
  getUserByEmail: (email: string) => loadDB().users.find((u) => u.email.toLowerCase() === email.toLowerCase()),
  addUser: (user: User & { passwordHash: string }) => {
    const store = loadDB();
    store.users.push(user);
    saveDB(store);
    return user;
  },

  getDocuments: (userId?: string) => {
    const docs = loadDB().documents;
    if (userId) return docs.filter((d) => d.userId === userId);
    return docs;
  },
  getDocumentById: (id: string) => loadDB().documents.find((d) => d.id === id),
  addDocument: (doc: DocumentItem) => {
    const store = loadDB();
    store.documents.unshift(doc);
    saveDB(store);
    return doc;
  },
  deleteDocument: (id: string, userId: string) => {
    const store = loadDB();
    store.documents = store.documents.filter((d) => !(d.id === id && d.userId === userId));
    saveDB(store);
  },
  updateDocumentAnalysis: (id: string, analysis: DocumentItem['analysis']) => {
    const store = loadDB();
    const doc = store.documents.find((d) => d.id === id);
    if (doc) {
      doc.analysis = analysis;
      saveDB(store);
    }
  },

  getChats: (userId: string) => {
    return loadDB().chats.filter((c) => c.userId === userId).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  },
  getChatById: (id: string) => loadDB().chats.find((c) => c.id === id),
  addChat: (chat: ChatThread) => {
    const store = loadDB();
    store.chats.unshift(chat);
    saveDB(store);
    return chat;
  },
  updateChat: (id: string, messages: ChatThread['messages']) => {
    const store = loadDB();
    const chat = store.chats.find((c) => c.id === id);
    if (chat) {
      chat.messages = messages;
      chat.updatedAt = new Date().toISOString();
      saveDB(store);
    }
    return chat;
  },
  deleteChat: (id: string, userId: string) => {
    const store = loadDB();
    store.chats = store.chats.filter((c) => !(c.id === id && c.userId === userId));
    saveDB(store);
  },

  getReports: (userId: string) => {
    return loadDB().reports.filter((r) => r.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  getReportById: (id: string) => loadDB().reports.find((r) => r.id === id),
  addReport: (report: ResearchReport) => {
    const store = loadDB();
    store.reports.unshift(report);
    saveDB(store);
    return report;
  }
};
