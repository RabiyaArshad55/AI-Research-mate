import express from 'express';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import * as pdfParseModule from 'pdf-parse';

async function parsePdfBuffer(buffer: Buffer): Promise<{ text: string }> {
  let fn: any;
  try {
    fn = require('pdf-parse');
  } catch {
    fn = pdfParseModule;
  }

  if (typeof fn !== 'function') {
    if (typeof fn?.default === 'function') {
      fn = fn.default;
    } else if (typeof fn?.default?.default === 'function') {
      fn = fn.default.default;
    }
  }

  if (typeof fn === 'function') {
    return await fn(buffer);
  }

  // Fallback text extraction if pdf-parse fails to load as a function
  const rawStr = buffer.toString('binary');
  const textMatches = rawStr.match(/\(([^)]+)\)/g);
  if (textMatches && textMatches.length > 0) {
    const extracted = textMatches.map(m => m.slice(1, -1)).join(' ').replace(/\\/g, '');
    if (extracted.trim().length > 10) {
      return { text: extracted };
    }
  }

  throw new Error('Could not initialize PDF parser function.');
}
import mammoth from 'mammoth';
import { createServer as createViteServer } from 'vite';

import { db } from './src/server/db.js';
import { aiService, chunkText, rankChunksByRelevance } from './src/server/aiService.js';
import { generateReportPdf } from './src/server/pdfGenerator.js';
import { User, DocumentItem, ChatThread, ResearchReport, ChatMessage } from './src/types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'ai-research-mate-secret-key-2026';
const PORT = process.env.PORT || 3000;

// Setup Multer for upload handling
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max
});

// Middleware to authenticate JWT token
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  let token = authHeader && authHeader.split(' ')[1];

  if (!token && req.query && req.query.token) {
    token = req.query.token as string;
  }

  if (!token) {
    return res.status(401).json({ error: 'Authentication token required' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = decoded;
    next();
  });
};

// Seed sample user & document if empty
function seedSampleDataIfNeeded() {
  const users = db.getUsers();
  if (users.length === 0) {
    const demoPasswordHash = bcrypt.hashSync('demo1234', 10);
    const demoUser: User & { passwordHash: string } = {
      id: 'usr_demo_1',
      name: 'Dr. Sarah Jenkins',
      email: 'sarah.jenkins@stanford.edu',
      createdAt: new Date().toISOString(),
      passwordHash: demoPasswordHash,
    };
    db.addUser(demoUser);

    // Sample paper content
    const samplePaperText = `Transformer Architecture and Deep Attention Mechanisms in Modern Neural Models
Authors: Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Lukasz Kaiser, Illia Polosukhin

Abstract:
The dominant sequence transduction models are based on complex recurrent or convolutional neural networks that include an encoder and a decoder. The best performing models also connect the encoder and decoder through an attention mechanism. We propose the Transformer, a model architecture eschewing recurrence and instead relying entirely on an attention mechanism to draw global dependencies between input and output. The Transformer allows for significantly more parallelization and can reach a new state of the art in translation quality after being trained for as little as twelve hours on eight P100 GPUs.

1. Introduction
Recurrent neural networks, particularly long short-term memory (LSTM) and gated recurrent neural networks, have been firmly established as state of the art approaches in sequence modeling and transduction problems such as language modeling and machine translation. However, recurrent models inherently factor computation along the symbol positions of the input and output sequences. Aligning the positions to steps in computation time, they generate a sequence of hidden states h_t, as a function of the previous hidden state h_{t-1} and the input for position t. This inherently sequential nature precludes parallelization within training examples, which becomes critical at longer sequence lengths.

2. Model Architecture
The Transformer follows an encoder-decoder structure using stacked self-attention and point-wise, fully connected layers for both the encoder and decoder.
- Encoder: The encoder is composed of a stack of N = 6 identical layers. Each layer has two sub-layers. The first is a multi-head self-attention mechanism, and the second is a simple, position-wise fully connected feed-forward network. We employ a residual connection around each of the two sub-layers, followed by layer normalization.
- Decoder: The decoder is also composed of a stack of N = 6 identical layers. In addition to the two sub-layers in each encoder layer, the decoder inserts a third sub-layer, which performs multi-head attention over the output of the encoder stack.
- Multi-Head Attention: An attention function can be described as mapping a query and a set of key-value pairs to an output. In multi-head attention, instead of performing a single attention function with d_model-dimensional keys, values and queries, we found it beneficial to linearly project the queries, keys and values h times with different, learned linear projections.

3. Results & Evaluation
On the WMT 2014 English-to-German translation task, the big transformer model achieves 28.4 BLEU, improving over the existing best models, including ensembles, by over 2.0 BLEU. On the WMT 2014 English-to-French translation task, our model establishes a new single-model state-of-the-art BLEU score of 41.8 after training for 3.5 days on 8 GPUs.

4. Limitations & Future Work
While the Transformer achieves state-of-the-art performance, quadratic memory and computational complexity with respect to sequence length O(N^2) remains a key bottleneck for ultra-long context documents. Future research focuses on linear attention approximations, sparse attention matrices, and flash-attention kernel optimizations.`;

    const sampleChunks = chunkText(samplePaperText, 400, 80);
    const sampleDoc: DocumentItem = {
      id: 'doc_sample_1',
      userId: demoUser.id,
      filename: 'Transformer_Architecture_Attention_Is_All_You_Need.pdf',
      fileType: 'pdf',
      fileSize: 1420500,
      uploadedDate: new Date().toISOString(),
      rawText: samplePaperText,
      chunkCount: sampleChunks.length,
      chunks: sampleChunks,
      analysis: {
        summary: 'Proposes the Transformer architecture, replacing recurrent layers entirely with multi-head self-attention mechanisms to achieve unprecedented parallelization and state-of-the-art BLEU translation performance.',
        objectives: [
          'Eliminate sequential recurrence bottlenecks in sequence modeling',
          'Achieve state-of-the-art translation accuracy on WMT 2014 benchmark',
          'Enable parallelized multi-GPU training at significantly lower compute budgets'
        ],
        methodology: 'Stacked encoder-decoder network featuring 6 identical layers with multi-head self-attention, positional encodings, and position-wise feedforward networks.',
        importantFindings: [
          'Achieved 28.4 BLEU on WMT 2014 English-to-German, outperforming prior ensemble state-of-the-art by 2.0 BLEU.',
          'Established 41.8 BLEU on English-to-French translation within 3.5 training days on 8 P100 GPUs.',
          'Demonstrated that self-attention layers exhibit significantly shorter path lengths for long-range dependencies.'
        ],
        limitations: [
          'Quadratic O(N^2) computational complexity with respect to input sequence length',
          'Lacks explicit sequential inductive bias, requiring synthetic positional encodings'
        ],
        futureImprovements: [
          'Linear complexity attention approximations (e.g. Linformer, Performers)',
          'Hardware-aware FlashAttention GPU implementations for extended context windows'
        ]
      }
    };
    db.addDocument(sampleDoc);

    // Initial Chat Thread
    const sampleChat: ChatThread = {
      id: 'chat_sample_1',
      userId: demoUser.id,
      title: 'Transformer Architecture Q&A',
      documentIds: [sampleDoc.id],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [
        {
          id: 'msg_1',
          sender: 'user',
          text: 'What dataset was used to evaluate the Transformer model, and what BLEU score did it achieve?',
          timestamp: new Date(Date.now() - 3600000).toISOString()
        },
        {
          id: 'msg_2',
          sender: 'ai',
          text: 'According to the uploaded paper **"Transformer Architecture and Deep Attention Mechanisms"**, the model was evaluated on two key benchmarks:\n\n1. **WMT 2014 English-to-German translation task**: The big Transformer model achieved **28.4 BLEU**, outperforming existing state-of-the-art models (including ensembles) by over 2.0 BLEU points.\n2. **WMT 2014 English-to-French translation task**: It established a new single-model state-of-the-art BLEU score of **41.8** after training for 3.5 days on 8 P100 GPUs.\n\nWould you like me to detail the training hyperparameters or self-attention calculations?',
          timestamp: new Date(Date.now() - 3500000).toISOString(),
          citations: [
            {
              documentId: sampleDoc.id,
              filename: sampleDoc.filename,
              chunkText: 'On the WMT 2014 English-to-German translation task, the big transformer model achieves 28.4 BLEU... On WMT 2014 English-to-French, 41.8 BLEU.'
            }
          ]
        }
      ]
    };
    db.addChat(sampleChat);
  }
}

seedSampleDataIfNeeded();

async function startServer() {
  const app = express();

  // Allow CORS from any origin (e.g. Netlify deployment)
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // ==================== AUTH ROUTES ====================

  app.post('/api/auth/register', (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
      }

      const existingUser = db.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'User with this email already exists' });
      }

      const passwordHash = bcrypt.hashSync(password, 10);
      const newUser: User & { passwordHash: string } = {
        id: `usr_${Date.now()}`,
        name,
        email,
        createdAt: new Date().toISOString(),
        passwordHash,
      };

      db.addUser(newUser);

      const token = jwt.sign({ id: newUser.id, email: newUser.email, name: newUser.name }, JWT_SECRET, {
        expiresIn: '7d',
      });

      const { passwordHash: _, ...userWithoutPassword } = newUser;
      res.json({ user: userWithoutPassword, token });
    } catch (err: any) {
      console.error('Registration error:', err);
      res.status(500).json({ error: 'Failed to register user' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const user = db.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const isMatch = bcrypt.compareSync(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, {
        expiresIn: '7d',
      });

      const { passwordHash: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (err: any) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Failed to authenticate user' });
    }
  });

  app.get('/api/auth/me', authenticateToken, (req: any, res: any) => {
    const user = db.getUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const { passwordHash: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  });

  // ==================== DOCUMENT ROUTES ====================

  app.get('/api/documents', authenticateToken, (req: any, res: any) => {
    const documents = db.getDocuments(req.user.id);
    res.json({ documents });
  });

  app.get('/api/documents/:id', authenticateToken, (req: any, res: any) => {
    const doc = db.getDocumentById(req.params.id);
    if (!doc || doc.userId !== req.user.id) {
      return res.status(404).json({ error: 'Document not found' });
    }
    res.json({ document: doc });
  });

  app.delete('/api/documents/:id', authenticateToken, (req: any, res: any) => {
    db.deleteDocument(req.params.id, req.user.id);
    res.json({ success: true });
  });

  app.post('/api/documents/upload', authenticateToken, upload.single('file'), async (req: any, res: any) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const filename = req.file.originalname;
      const buffer = req.file.buffer;
      const mime = req.file.mimetype;
      let rawText = '';

      if (mime === 'application/pdf' || filename.toLowerCase().endsWith('.pdf')) {
        const parsed = await parsePdfBuffer(buffer);
        rawText = parsed.text;
      } else if (
        mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        filename.toLowerCase().endsWith('.docx')
      ) {
        const parsed = await mammoth.extractRawText({ buffer });
        rawText = parsed.value;
      } else {
        rawText = buffer.toString('utf-8');
      }

      if (!rawText.trim()) {
        return res.status(400).json({ error: 'Could not extract readable text from document.' });
      }

      const chunks = chunkText(rawText);
      const analysis = await aiService.analyzeDocument(rawText, filename);

      const newDoc: DocumentItem = {
        id: `doc_${Date.now()}`,
        userId: req.user.id,
        filename,
        fileType: filename.split('.').pop() || 'txt',
        fileSize: req.file.size,
        uploadedDate: new Date().toISOString(),
        rawText,
        chunkCount: chunks.length,
        chunks,
        analysis,
      };

      db.addDocument(newDoc);
      res.json({ document: newDoc });
    } catch (err: any) {
      console.error('Error processing document upload:', err);
      res.status(500).json({ error: err.message || 'Failed to process document' });
    }
  });

  app.post('/api/documents/text', authenticateToken, async (req: any, res: any) => {
    try {
      const { title, text } = req.body;
      if (!text || !text.trim()) {
        return res.status(400).json({ error: 'Text content is required' });
      }

      const filename = title ? `${title.replace(/[^a-zA-Z0-9_\- ]/g, '')}.txt` : `Research_Notes_${Date.now()}.txt`;
      const chunks = chunkText(text);
      const analysis = await aiService.analyzeDocument(text, filename);

      const newDoc: DocumentItem = {
        id: `doc_${Date.now()}`,
        userId: req.user.id,
        filename,
        fileType: 'txt',
        fileSize: Buffer.byteLength(text, 'utf-8'),
        uploadedDate: new Date().toISOString(),
        rawText: text,
        chunkCount: chunks.length,
        chunks,
        analysis,
      };

      db.addDocument(newDoc);
      res.json({ document: newDoc });
    } catch (err: any) {
      console.error('Error creating text document:', err);
      res.status(500).json({ error: 'Failed to create text document' });
    }
  });

  // ==================== CHAT & RAG ROUTES ====================

  app.get('/api/chats', authenticateToken, (req: any, res: any) => {
    const chats = db.getChats(req.user.id);
    res.json({ chats });
  });

  app.get('/api/chats/:id', authenticateToken, (req: any, res: any) => {
    const chat = db.getChatById(req.params.id);
    if (!chat || chat.userId !== req.user.id) {
      return res.status(404).json({ error: 'Chat thread not found' });
    }
    res.json({ chat });
  });

  app.post('/api/chats', authenticateToken, (req: any, res: any) => {
    try {
      const { title, documentIds } = req.body;
      const userDocs = db.getDocuments(req.user.id);
      const validDocIds = (documentIds || []).filter((id: string) => userDocs.some((d) => d.id === id));

      const newChat: ChatThread = {
        id: `chat_${Date.now()}`,
        userId: req.user.id,
        title: title || 'New Research Discussion',
        documentIds: validDocIds,
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      db.addChat(newChat);
      res.json({ chat: newChat });
    } catch (err: any) {
      console.error('Error creating chat:', err);
      res.status(500).json({ error: 'Failed to create chat thread' });
    }
  });

  app.post('/api/chats/:id/messages', authenticateToken, async (req: any, res: any) => {
    try {
      const { text, documentIds } = req.body;
      if (!text || !text.trim()) {
        return res.status(400).json({ error: 'Message text is required' });
      }

      const chat = db.getChatById(req.params.id);
      if (!chat || chat.userId !== req.user.id) {
        return res.status(404).json({ error: 'Chat thread not found' });
      }

      // Append user message
      const userMsg: ChatMessage = {
        id: `msg_usr_${Date.now()}`,
        sender: 'user',
        text,
        timestamp: new Date().toISOString(),
      };

      chat.messages.push(userMsg);

      // Determine target documents
      const targetDocIds = documentIds && documentIds.length > 0 ? documentIds : chat.documentIds;
      const userDocs = db.getDocuments(req.user.id);
      const activeDocs = userDocs.filter((d) => targetDocIds.length === 0 || targetDocIds.includes(d.id));

      // Retrieve all chunks from active docs
      const allChunks: { chunk: any; filename: string; documentId: string }[] = [];
      activeDocs.forEach((doc) => {
        if (doc.chunks) {
          doc.chunks.forEach((chunk) => {
            allChunks.push({ chunk, filename: doc.filename, documentId: doc.id });
          });
        }
      });

      // Rank chunks for RAG
      const ranked = rankChunksByRelevance(
        text,
        allChunks.map((c) => c.chunk),
        5
      );

      const topRelevantChunks = ranked.map((r) => {
        const original = allChunks.find((ac) => ac.chunk.id === r.chunk.id);
        return {
          chunk: r.chunk,
          filename: original ? original.filename : 'Document',
          documentId: original ? original.documentId : '',
        };
      });

      const docSummaries = activeDocs.map((d) => `Document "${d.filename}": ${d.analysis.summary}`);

      // Generate AI response with Gemini
      const aiResponse = await aiService.generateRagResponse(text, chat.messages, topRelevantChunks, docSummaries);

      const aiMsg: ChatMessage = {
        id: `msg_ai_${Date.now()}`,
        sender: 'ai',
        text: aiResponse.text,
        timestamp: new Date().toISOString(),
        citations: aiResponse.citations,
      };

      chat.messages.push(aiMsg);
      db.updateChat(chat.id, chat.messages);

      res.json({ message: aiMsg, chat });
    } catch (err: any) {
      console.error('Error generating chat message:', err);
      res.status(500).json({ error: 'Failed to generate answer' });
    }
  });

  app.delete('/api/chats/:id', authenticateToken, (req: any, res: any) => {
    db.deleteChat(req.params.id, req.user.id);
    res.json({ success: true });
  });

  // ==================== REPORT ROUTES ====================

  app.get('/api/reports', authenticateToken, (req: any, res: any) => {
    const reports = db.getReports(req.user.id);
    res.json({ reports });
  });

  app.get('/api/reports/:id', authenticateToken, (req: any, res: any) => {
    const report = db.getReportById(req.params.id);
    if (!report || report.userId !== req.user.id) {
      return res.status(404).json({ error: 'Report not found' });
    }
    res.json({ report });
  });

  app.get('/api/reports/:id/pdf', authenticateToken, async (req: any, res: any) => {
    try {
      const report = db.getReportById(req.params.id);
      if (!report || report.userId !== req.user.id) {
        return res.status(404).json({ error: 'Report not found' });
      }

      const pdfBuffer = await generateReportPdf(report.title, report.sections, req.user.name);
      const safeFilename = `${report.title.replace(/[^a-zA-Z0-9_\-]/g, '_')}.pdf`;

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
      res.send(pdfBuffer);
    } catch (err: any) {
      console.error('Error generating report PDF:', err);
      res.status(500).json({ error: 'Failed to generate report PDF' });
    }
  });

  app.post('/api/reports/generate', authenticateToken, async (req: any, res: any) => {
    try {
      const { reportType, topic, length, documentIds } = req.body;
      const userDocs = db.getDocuments(req.user.id);
      const selectedDocs = userDocs.filter((d) => (documentIds || []).includes(d.id));

      const docTexts = selectedDocs.map((d) => ({
        filename: d.filename,
        text: d.rawText,
        summary: d.analysis,
      }));

      const generated = await aiService.generateResearchReport(reportType || 'Literature Review', topic || 'Academic Synthesis', length || 'detailed', docTexts);

      const newReport: ResearchReport = {
        id: `rep_${Date.now()}`,
        userId: req.user.id,
        title: generated.title,
        reportType: reportType || 'Literature Review',
        topic: topic || 'Research Synthesis',
        length: length || 'detailed',
        documentIds: selectedDocs.map((d) => d.id),
        sections: generated.sections,
        createdAt: new Date().toISOString(),
      };

      db.addReport(newReport);
      res.json({ report: newReport });
    } catch (err: any) {
      console.error('Error generating report:', err);
      res.status(500).json({ error: 'Failed to generate research report' });
    }
  });

  // ==================== VITE MIDDLEWARE & FALLBACK ====================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Research Mate server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
