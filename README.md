# 🧠 AI Research Mate

**An AI-powered research assistant that helps you read less and understand more.**

AI Research Mate lets students, researchers, and professionals upload research papers and documents, then chat with an AI that actually understands the content — powered by a Retrieval-Augmented Generation (RAG) pipeline that grounds every answer in your source material.

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white&style=for-the-badge" alt="React" />
  <img src="https://img.shields.io/badge/Vite-Frontend-646CFF?logo=vite&logoColor=white&style=for-the-badge" alt="Vite" />
  <img src="https://img.shields.io/badge/TailwindCSS-3-38B2AC?logo=tailwindcss&logoColor=white&style=for-the-badge" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white&style=for-the-badge" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white&style=for-the-badge" alt="Python" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/LangChain-RAG-1C3C3C?style=for-the-badge" alt="LangChain" />
  <img src="https://img.shields.io/badge/ChromaDB-VectorStore-FF6B6B?style=for-the-badge" alt="ChromaDB" />
  <img src="https://img.shields.io/badge/Gemini-AI%20Studio-4285F4?logo=googlegemini&logoColor=white&style=for-the-badge" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License" />
</p>

---

## 📖 Overview

**AI Research Mate** is a full-stack AI SaaS application designed to accelerate research workflows. Instead of manually skimming through dozens of pages, users can:

- 📤 Upload research papers (PDF, DOCX, TXT) or paste raw research text
- 💬 Chat with an AI assistant that answers questions **based strictly on the uploaded content**
- 📚 Get concept explanations, summaries, and key insights extracted automatically
- 📄 Generate structured, professional research reports and export them as PDFs

Under the hood, the system uses a **Retrieval-Augmented Generation (RAG)** pipeline — combining vector search with LLM reasoning — so answers stay accurate, contextual, and grounded in the actual document rather than the model's general knowledge alone.

---

## ✨ Key Features

### 🔐 User Authentication
- Secure user registration and login
- Session/token-based authentication
- User profile display
- Personalized, isolated workspace per user

### 💬 AI Chat Assistant
- ChatGPT-style conversational interface
- Ask direct questions about any uploaded document
- Context-aware, multi-turn conversations
- Breaks down complex research concepts into simple explanations

### 📂 Document Processing
Supports multiple input formats:
- 📄 PDF files
- 📝 Word documents (DOCX)
- 🧾 Plain text (TXT) files
- ⌨️ Direct research text input

Processing pipeline:
```
Upload → Text Extraction → Text Cleaning → Chunking → Embedding Generation → Vector Storage → Retrieval-Based Answering
```

### 🔎 Retrieval-Augmented Generation (RAG)
- Retrieves only the most relevant chunks of a document before answering
- Significantly reduces hallucination compared to standalone LLM responses
- Enables precise, source-grounded question answering

### 📑 Research Report Generation
Generates structured academic-style reports including:
- Title
- Abstract
- Introduction
- Literature Review
- Methodology
- Analysis
- Findings
- Conclusion
- Future Work

Reports can be downloaded as clean, formatted **PDF files**.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[👤 User] -->|Login / Register| B[Frontend - React + Vite + Tailwind]
    B -->|REST API Calls| C[Backend - FastAPI]

    C --> D[Auth Service]
    C --> E[Document Processing Service]
    C --> F[Chat / RAG Service]
    C --> G[Report Generation Service]

    E --> H[Text Extraction - PyPDF / python-docx]
    H --> I[Text Cleaning & Chunking]
    I --> J[Embedding Generation - Sentence Transformers]
    J --> K[(ChromaDB Vector Store)]

    F --> K
    F --> L[LangChain Retriever]
    L --> M[Google Gemini API - LLM]
    M --> F
    F --> B

    G --> M
    G --> N[ReportLab PDF Generator]
    N --> B

    D --> O[(SQLite / PostgreSQL)]
    C --> O
```

---

## ⚙️ How It Works

1. **Sign up / Log in** to access your personalized research workspace.
2. **Upload a document** (PDF, DOCX, TXT) or paste text directly.
3. The system **extracts, cleans, and chunks** the text into manageable segments.
4. Each chunk is converted into a **vector embedding** and stored in ChromaDB.
5. When you ask a question, the system **retrieves the most relevant chunks** and passes them as context to the LLM.
6. The AI generates an **accurate, document-grounded answer** in the chat interface.
7. Optionally, request a **full research report**, generated section-by-section and exported as a PDF.

---

## 🔬 RAG Pipeline Explanation

Retrieval-Augmented Generation (RAG) is the core technique that makes AI Research Mate reliable for document-based Q&A, rather than relying purely on the LLM's internal knowledge.

```
User Query
   │
   ▼
Query Processing
   │
   ▼
Retrieve Relevant Document Chunks (via ChromaDB vector similarity search)
   │
   ▼
Provide Retrieved Context to the LLM
   │
   ▼
Generate Accurate, Grounded Answer
```

**Why RAG matters here:**
- ✅ Reduces hallucination by grounding responses in actual retrieved text
- ✅ Improves answer accuracy for domain-specific and document-specific questions
- ✅ Allows the AI to reference content beyond its training data or context window limits
- ✅ Makes long research papers searchable in a conversational way

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React.js, Vite, Tailwind CSS, JavaScript |
| **Backend** | Python, FastAPI, REST API |
| **AI / LLM** | Google Gemini API (Google AI Studio), Prompt Engineering |
| **RAG Layer** | LangChain, ChromaDB, Sentence Transformers, Vector Embeddings |
| **Document Processing** | PyPDF, python-docx |
| **Database** | SQLite / PostgreSQL |
| **PDF Generation** | ReportLab |

---

## 📁 Project Structure

```
AI-Research-Mate/
│
├── frontend/                   # React + Vite client application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── App.jsx
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── backend/                    # FastAPI server application
│   ├── api/                    # Route definitions / endpoints
│   ├── models/                 # Pydantic & DB models
│   ├── services/                # Core business logic
│   │   ├── auth_service.py
│   │   ├── document_service.py
│   │   ├── rag_service.py
│   │   └── report_service.py
│   ├── database/               # DB connection & migrations
│   ├── utils/                  # Helper functions
│   ├── requirements.txt
│   └── main.py                 # FastAPI entry point
│
├── .env.example
├── README.md
└── LICENSE
```

---

## 🚀 Installation Guide

### Prerequisites
- Node.js `>=18.x`
- Python `>=3.10`
- npm or yarn
- A Google Gemini API key (from Google AI Studio)

### Clone the Repository
```bash
git clone https://github.com/your-username/ai-research-mate.git
cd ai-research-mate
```

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate      # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Frontend Setup
```bash
cd frontend
npm install
```

---

## 🔑 Environment Variables

Create a `.env` file inside the `backend/` directory:

```env
# Server
PORT=8000
ENVIRONMENT=development

# Database
DATABASE_URL=sqlite:///./research_mate.db
# For PostgreSQL:
# DATABASE_URL=postgresql://user:password@localhost:5432/research_mate

# Authentication
SECRET_KEY=your_secret_key_here
ACCESS_TOKEN_EXPIRE_MINUTES=60

# AI / Gemini
GOOGLE_API_KEY=your_google_gemini_api_key

# Vector Store
CHROMA_DB_PATH=./chroma_store
```

And in `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:8000
```

---

## 💻 Running Locally

### Start Backend
```bash
cd backend
uvicorn main:app --reload --port 8000
```

### Start Frontend
```bash
cd frontend
npm run dev
```

The app will be available at:
- Frontend → `http://localhost:5173`
- Backend API docs (Swagger) → `http://localhost:8000/docs`

---

## ☁️ Deployment Guide

### Frontend Deployment (Netlify / Vercel)
1. Push your code to GitHub.
2. Connect your repository to **Netlify** or **Vercel**.
3. Set the build command: `npm run build`
4. Set the output directory: `dist`
5. Add environment variable `VITE_API_BASE_URL` pointing to your deployed backend URL.

### Backend Deployment Options
The FastAPI backend can be deployed using:
- **Render** — simple Python web service deployment with build/start commands
- **Railway** — quick deployment with managed PostgreSQL support
- **AWS EC2 / Azure App Service** — full control over server environment
- **Docker** — containerize the backend for portable deployment across platforms

Example start command for most platforms:
```bash
uvicorn main:app --host 0.0.0.0 --port $PORT
```

---

## 📸 Screenshots

> _Add screenshots or GIFs of the application here to showcase the UI._

| Login / Dashboard | Chat Interface | Report Generation |
|---|---|---|
| _placeholder_ | _placeholder_ | _placeholder_ |

---

## 🔮 Future Improvements

- 🌐 Multi-language document support
- 🔊 Voice-based query input
- 👥 Collaborative research workspaces
- 📊 Citation and reference graph visualization
- 🔗 Integration with academic databases (arXiv, Semantic Scholar)
- 🧩 Support for additional LLM providers

---

## 🎯 Use Cases

- 🎓 **Students** summarizing and understanding academic papers for coursework
- 🔬 **Researchers** extracting findings and methodology from multiple papers quickly
- 🏢 **Professionals** analyzing technical or industry reports
- 📝 **Authors** drafting structured research reports from raw notes or data
- 📚 **Literature reviewers** comparing concepts across multiple documents

---

## 🤝 Contribution Guidelines

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. Commit your changes
   ```bash
   git commit -m "Add: your feature description"
   ```
4. Push to your branch
   ```bash
   git push origin feature/your-feature-name
   ```
5. Open a Pull Request

Please ensure your code follows existing style conventions and includes relevant documentation/comments.

---

## 📄 License

This project is licensed under the **MIT License**. See the [LICENSE](./LICENSE) file for details.

---

## 👤 Author

**Your Name**
Full-Stack Developer | AI Engineer

- 🌐 Portfolio: [yourportfolio.com](https://yourportfolio.com)
- 💼 LinkedIn: [linkedin.com/in/yourprofile](https://linkedin.com/in/yourprofile)
- 🐙 GitHub: [@your-username](https://github.com/your-username)
- 📧 Email: your.email@example.com

---

<p align="center">Made with ❤️ and a lot of ☕ — combining AI, RAG, and full-stack engineering to make research easier for everyone.</p>
