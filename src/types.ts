export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface DocumentAnalysis {
  summary: string;
  objectives: string[];
  methodology: string;
  importantFindings: string[];
  limitations: string[];
  futureImprovements: string[];
}

export interface Chunk {
  id: string;
  text: string;
  pageNumber?: number;
  embedding?: number[];
}

export interface DocumentItem {
  id: string;
  userId: string;
  filename: string;
  fileType: string;
  fileSize: number;
  uploadedDate: string;
  rawText: string;
  chunkCount: number;
  analysis: DocumentAnalysis;
  chunks?: Chunk[];
}

export interface Citation {
  documentId: string;
  filename: string;
  chunkText: string;
  score?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  citations?: Citation[];
  thoughtProcess?: string;
}

export interface ChatThread {
  id: string;
  userId: string;
  title: string;
  documentIds: string[];
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface ReportSection {
  title: string;
  content: string;
}

export interface ResearchReport {
  id: string;
  userId: string;
  title: string;
  reportType: string;
  topic: string;
  length: 'short' | 'medium' | 'detailed';
  documentIds: string[];
  sections: ReportSection[];
  createdAt: string;
  pdfPath?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
