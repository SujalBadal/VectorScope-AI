# JS VectorDB & RAG — Full-Stack Document AI

A fully working **Vector Database & RAG Pipeline** built from scratch in Node.js, Express, React, and MongoDB.  
Uses the **Mistral AI Cloud API** for world-class embeddings & generation, paired with a custom **Cosine Similarity Search Algorithm** natively built in JavaScript.

> Built as a complete modern migration of an earlier C++ vector database project to showcase a production-ready JavaScript architecture and Cloud AI Integration.

---

## What This Project Does

| Feature | Description |
|---|---|
| **Vector Search Engine** | Pure JavaScript-based Cosine Similarity Search acting as the underlying vector DB |
| **MongoDB Integration** | Stores embedded text segments, vectors, and metadata reliably |
| **Beautiful Front-End UI** | React + Vite application styled with TailwindCSS (v4) with a clean ChatGPT-like experience |
| **Interactive 2D Matrix** | Raw HTML5 Canvas natively visualizing dynamic embedded queries + web linkages |
| **Cloud Embeddings** | Paste any text → The backend directly calls Mistral AI to embed it via `mistral-embed` |
| **RAG Pipeline** | Ask questions about your documents → custom vector search retrieves context → Mistral's `mistral-large-latest` reads it and answers |
| **Full REST API** | Express backend featuring CRUD endpoints: insert, delete, search, query, and document QA |

---

## How It Works

```text
Your Text
    │
    ▼
Mistral AI API (mistral-embed)     ← converts text to a dense vector (embedding)
    │
    ▼
Database (MongoDB)                 ← stores the raw text and its generated vector array
    │
    ▼
Semantic Search (Node.js)          ← scans the database and finds nearest neighbors using Cosine Similarity
    │
    ▼
Mistral AI (mistral-large)         ← reads the top-K retrieved chunks, generates an augmented answer
    │
    ▼
React Frontend                     ← renders the response beautifully
```

---

## Prerequisites

You need **3 things** to run this project:

1. **Node.js** (v18+ recommended)
2. **MongoDB** (Local database server running on default `27017` port, or MongoDB Compass)
3. **Mistral AI API Key** (Get yours from the [Mistral Console](https://console.mistral.ai))

---

## Step-by-Step Setup

### Step 1 — Setup Environment Configs
Inside the `/backend` folder, you need a `.env` file pointing to your Mistral API key:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/rag_db
MISTRAL_API_KEY=your_actual_api_key_goes_here
EMBED_MODEL=mistral-embed
GENERATION_MODEL=mistral-large-latest
```

### Step 2 — Run the Backend Server
Open **PowerShell or Terminal**, go into the `backend` folder, and start the engine:
```bash
cd backend
npm install
npm start
```
You should see:
```text
MongoDB Connected: 127.0.0.1
Server running on port 5000
```

### Step 3 — Run the Frontend UI
Open a **second terminal window**, go to the `frontend` folder, and start React:
```bash
cd frontend
npm install
npm run dev
```
It will spin up mapping to your Vite port:
```text
  VITE v8.x.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
```

**Open your browser** and go to `http://localhost:5173` to use the application!

---

## Using the Application

### The Sidebar Navigation

1. **Chat Assistant:** The main RAG (Retrieval-Augmented Generation) chat window.
2. **Manage Documents:** The interface to paste or type plain-text documents directly into your vector database.
3. **Vector Search:** A playground to perform direct similarity search against your embeddings without triggering the LLM generation.
4. **Visualize Vectors:** Dynamic 2D HTML Canvas projecting document nodes and relationships with your queries interactively.

### Tab 1: Manage Documents

This tab communicates with Mistral AI to map knowledge to your database vector format.
1. Go to the **Manage Documents** page.
2. Type a title (e.g., `HR Policy 2024`).
3. Paste any text (the bigger the context, the better the embeddings).
4. Click **Save to Vector Database**.
5. Wait for the engine to compute the numbers via Mistral. Once successful, it appears on the right panel.

### Tab 2: Chat Assistant 

1. Head over to the primary chat page.
2. Ask a question regarding the files you just uploaded. Example: `What are the rules regarding overtime?`
3. Click send.

Behind the scenes:
1. Your query is embedded via Mistral.
2. The Node.js application maps the question dynamically against uploaded context using cosine similarity.
3. Relevant text nodes are captured and sent dynamically back to `mistral-large-latest` AI context matrix.
4. It reads the files and types out an educated answer!

### Tab 3: Vector Search

To see exactly what the search finds before talking to the LLM:
1. Type a search query.
2. You'll see the top matching documents directly fetched from the backend alongside their Cosine match scores (e.g., `Score: 82.3% match`).

---

## REST API Reference

The server exposes a full REST Express API tightly bound to the Mistral ecosystem.

| Method | Endpoint | Body | Description |
|---|---|---|---|
| `POST` | `/doc/insert` | `{"title":"...","text":"..."}` | Retrieve an embedding via Mistral and store to MongoDB |
| `GET` | `/doc/list` | — | List all stored documents without full embeddings |
| `DELETE` | `/doc/delete/:id` | — | Delete a specific document chunk via Mongoose ID |
| `POST` | `/doc/ask` | `{"question":"..."}` | RAG endpoint: embeds query, finds contexts, asks Mistral, retrieves Answer |
| `GET` | `/search?q=XYZ` | — | Direct vector similarity search endpoint using cosine distances |
| `GET` | `/api/vectors` | — | Bulk retrieve all embeddings for visualization layer (no text) |
| `POST` | `/api/vectors/query` | `{"question":"..."}` | Computes Top-K cosine linkages specifically for Graphic Context Rendering |

---

## Project Structure

```text
Your-OWN-AI/
├── backend/
│   ├── .env                       # Environment configs
│   ├── server.js                  # Main Express entrypoint
│   ├── db/
│   │   └── config.js              # MongoDB database connection
│   ├── models/
│   │   └── Document.js            # MongoDB Mongoose Schema mapping
│   ├── routes/                    # API route declarations
│   ├── controllers/               # Execution logic mapping logic blocks 
│   └── services/
│       ├── mistral.service.js     # Axios wrapper invoking Mistral Cloud 
│       └── vector.service.js      # Custom JS Cosine Similarity implementation
└── frontend/
    ├── src/
    │   ├── App.jsx                # Router Navigation & Sidebar Setup
    │   ├── components/
    │   │   └── VectorCanvas.jsx   # Custom 2D requestAnimationFrame render matrix
    │   ├── pages/                 # Full React Interface views 
    │   └── api/client.js          # Unified axios bindings to fetch API endpoints
    ├── tailwind.config.js         # CSS configurations
    └── vite.config.js             # Vite configurations
```

---

## Common Issues

| Problem | Fix |
|---|---|
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB isn't running on your system. Boot up your local MongoDB daemon. |
| `MISTRAL_API_KEY is not configured` | You missed defining or substituting your key in `backend/.env`. Check Step 1 setup instructions. |
| Failed to process document. | Check backend logs for 401 Unauthorized API responses (meaning API Key is invalid or expired/depleted) |

---


