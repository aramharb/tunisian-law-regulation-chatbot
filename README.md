<div align="center">

# Legal Platform - Tunisian Legal Assistant

### An AI-Powered Platform for Tunisian Law

[![Angular](https://img.shields.io/badge/Angular-20-dd0031?style=flat-square&logo=angular)](https://angular.dev/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776ab?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-2.3+-000000?style=flat-square&logo=flask)](https://flask.palletsprojects.com/)
[![License](https://img.shields.io/badge/License-Academic-blue?style=flat-square)]()

*A full-stack web application that brings Tunisian law to the fingertips of legal professionals through semantic search and AI-powered assistance.*

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Usage](#usage)
- [API Reference](#api-reference)
- [Dataset](#dataset)
- [Roadmap](#roadmap)
- [Contributing](#contributing)

---

## Overview

The **Tunisian Legal Assistant** is an end-of-year project (PFA) that provides a centralized platform for legal professionals to navigate the **Tunisian Code of Military Proceedings** (*Majallat al-Murafa'at al-'Askariyya* / مجلة المرافعات العسكرية).

The platform combines a modern Angular frontend with a Python-based RAG (Retrieval-Augmented Generation) backend that uses multilingual sentence embeddings to perform semantic search across 140 law articles, then generates context-aware legal responses using a large language model.

The entire interface is designed in **Arabic (RTL)** with a clean, professional light theme suited for legal professionals.

---

## Features

### AI-Powered Legal Chatbot
- Ask legal questions in Arabic and receive context-aware answers grounded in actual law articles
- Uses **RAG (Retrieval-Augmented Generation)** to retrieve the most relevant articles before generating a response
- Quick-topic sidebar with predefined legal questions for common inquiries
- Dual response strategy: local rule-based matching for common queries + remote LLM for complex questions

### Law Browser
- Browse all **140 articles** of the Tunisian Code of Military Proceedings
- Filter by chapter (*bab*) across 14 unique chapters
- Full-text search across article numbers, legal text, and chapter/section explanations
- Card-based display with chapter and section badges

### Team Management
- View team members with titles, roles, and departments
- Filter by status: Available, Busy, On Leave, On Assignment
- Search by name, title, ID, or role

### Dashboard
- Overview of case statistics (active, pending, resolved)
- Feature navigation tiles with quick access to all modules
- Alert feed with severity-based notifications (critical, warning, info)

### Authentication System
- Login and signup modals with professional fields (job title, department)
- Reactive state management using Angular Signals

---

## Architecture

```
+---------------------------------------------------+
|              Browser (Angular 20 SPA)              |
|                                                    |
|  +-------------+  +--------+  +-----------+       |
|  |  Dashboard   |  |  Laws  |  |   Team    |       |
|  +-------------+  +--------+  +-----------+       |
|  +--------------------------------------------+   |
|  |            Chatbot Component                |   |
|  |  [Rule-Based Matching] --> instant response |   |
|  |  [LlmService]          --> Flask backend    |   |
|  +--------------------------------------------+   |
+---------------------------|------------------------+
                            | HTTP (port 3000)
+---------------------------|------------------------+
|              Flask Backend (Python)                 |
|                                                    |
|  1. Load sentence-transformers model               |
|  2. Pre-compute embeddings for 140 articles        |
|  3. Weighted cosine similarity search              |
|     - Legal text:          60% weight              |
|     - Chapter explanation: 25% weight              |
|     - Section explanation: 15% weight              |
|  4. Build RAG prompt with top-5 retrieved articles |
|  5. Send augmented prompt to LLM                   |
+---------------------------|------------------------+
                            | HTTPS
+---------------------------|------------------------+
|         OpenRouter API (External LLM)              |
|    Model: nvidia/nemotron-3-nano-30b-a3b           |
+---------------------------------------------------+
```

---

## Tech Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| Angular | 20.3 | SPA framework with standalone components |
| TypeScript | 5.9 | Type-safe language |
| SCSS | - | Professional light theme styling |
| RxJS | 7.8 | Reactive programming & HTTP handling |
| Zone.js | 0.15 | Angular change detection |

### Backend

| Technology | Version | Purpose |
|---|---|---|
| Python | 3.10+ | Backend runtime |
| Flask | >= 2.3 | REST API server |
| Flask-CORS | >= 4.0 | Cross-origin request handling |
| Sentence-Transformers | >= 2.2 | Multilingual semantic embeddings |
| NumPy | >= 1.24 | Vector math for cosine similarity |
| PyTorch | >= 2.0 | ML model runtime |
| Requests | >= 2.31 | HTTP client for OpenRouter API |

### Embedding Model

| Model | Purpose |
|---|---|
| `paraphrase-multilingual-mpnet-base-v2` | Arabic-capable sentence embeddings for semantic search |

### LLM

| Model | Provider | Purpose |
|---|---|---|
| `nvidia/nemotron-3-nano-30b-a3b:free` | OpenRouter | Arabic legal response generation |

### Testing

| Tool | Purpose |
|---|---|
| Karma | Test runner |
| Jasmine | Testing framework |
| Chrome Launcher | Browser-based test execution |

---

## Project Structure

```
my-app/
|-- backend/
|   |-- requirements.txt          # Python dependencies
|   |-- server.py                 # Flask RAG backend server
|
|-- public/
|   |-- favicon.ico
|   |-- laws.json                 # Law articles (served as static asset)
|
|-- src/
|   |-- app/
|   |   |-- app.ts                # Root component
|   |   |-- app.html              # Root template (header + router-outlet)
|   |   |-- app.scss              # Root styles
|   |   |-- app.config.ts         # Angular providers configuration
|   |   |-- app.routes.ts         # Route definitions
|   |   |
|   |   |-- components/
|   |   |   |-- chatbot/          # AI legal chatbot interface
|   |   |   |-- dashboard/        # Main dashboard with stats & alerts
|   |   |   |-- header/           # Navigation bar with auth controls
|   |   |   |-- laws/             # Law article browser
|   |   |   |-- login/            # Login modal
|   |   |   |-- personnel/        # Team management
|   |   |   |-- signup/           # Signup modal
|   |   |
|   |   |-- services/
|   |       |-- auth.service.ts   # Authentication state management
|   |       |-- llm.service.ts    # Backend API client for RAG
|   |       |-- rag.ipynb         # RAG pipeline development notebook
|   |
|   |-- laws.json                 # Source law dataset (140 articles)
|   |-- index.html                # HTML entry point (Arabic RTL)
|   |-- main.ts                   # Angular bootstrap
|   |-- styles.scss               # Global styles (light professional theme)
|
|-- angular.json                  # Angular CLI configuration
|-- package.json                  # Node.js dependencies
|-- tsconfig.json                 # TypeScript configuration
```

---

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 18.x ([Download](https://nodejs.org/))
- **npm** >= 9.x (comes with Node.js)
- **Angular CLI** >= 20.x
- **Python** >= 3.10 ([Download](https://python.org/))
- **pip** (Python package manager)
- **Git** ([Download](https://git-scm.com/))
- An **OpenRouter API key** ([Get one here](https://openrouter.ai/))

---

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd my-app
```

### 2. Frontend Setup

```bash
# Install Node.js dependencies
npm install

# Install Angular CLI globally (if not already installed)
npm install -g @angular/cli
```

### 3. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create a Python virtual environment (recommended)
python -m venv venv

# Activate the virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
```

### 4. Environment Configuration

Set your OpenRouter API key as an environment variable:

```bash
# On Windows (PowerShell):
$env:OPENROUTER_API_KEY = "your-api-key-here"

# On macOS/Linux:
export OPENROUTER_API_KEY="your-api-key-here"
```

> **Note:** The first time you start the backend, it will download the `paraphrase-multilingual-mpnet-base-v2` model (~1 GB). This only happens once.

---

## Usage

### Start the Backend Server

```bash
cd backend
python server.py
```

The Flask server will start on `http://localhost:3000` and will:
1. Load the sentence-transformers model
2. Load all 140 law articles from `laws.json`
3. Pre-compute embeddings for all articles
4. Start listening for API requests

### Start the Frontend Development Server

In a separate terminal:

```bash
cd my-app
ng serve
```

Open your browser and navigate to `http://localhost:4200/`.

### Running Tests

```bash
ng test
```

### Building for Production

```bash
ng build
```

Build artifacts will be stored in the `dist/` directory.

---

## API Reference

The Flask backend exposes the following REST endpoints:

### `POST /api/chat`

Send a legal question and receive an AI-generated response grounded in law articles.

**Request:**
```json
{
  "message": "ما هي عقوبة الفرار من الجيش؟"
}
```

**Response:**
```json
{
  "response": "بناءً على الفصل 85 من مجلة المرافعات العسكرية...",
  "relevant_laws": [
    {
      "article": "85",
      "text": "...",
      "similarity": 0.87
    }
  ]
}
```

### `POST /api/search`

Perform a semantic similarity search across law articles without LLM generation.

**Request:**
```json
{
  "query": "حقوق المتهم",
  "top_k": 5
}
```

**Response:**
```json
{
  "results": [
    {
      "article": "...",
      "text": "...",
      "similarity": 0.82
    }
  ]
}
```

### `GET /api/health`

Check the health status of the backend services.

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "data_loaded": true,
  "embeddings_ready": true
}
```

---

## Dataset

The application uses **140 articles** from the Tunisian Code of Military Proceedings (*مجلة المرافعات العسكرية*), organized into:

- **14 Chapters** (*Bab* / باب) covering topics such as:
  - Court organization and jurisdiction
  - Court procedures
  - Rights of the accused
  - Offenses and penalties
  - Appeals and reviews

- **12 Sections** (*Qism* / قسم) providing sub-categorization within chapters

Each article includes:
| Field | Arabic | Description |
|---|---|---|
| Chapter | باب | The chapter the article belongs to |
| Section | قسم | The sub-section within the chapter |
| Article Number | فصل | The article number |
| Legal Text | النص القانوني | The full legal text of the article |
| Chapter Explanation | تفسير_الباب | AI-enriched explanation of the chapter |
| Section Explanation | تفسير_القسم | AI-enriched explanation of the section |

---

## Roadmap

The following features are planned for future development:

- [ ] **Case Management** - Track and manage legal cases
- [ ] **Document Generation** - Auto-generate legal documents from templates
- [ ] **Analytics & Reports** - Visual dashboards with case trends and statistics
- [ ] **Notifications System** - Real-time alerts for case updates and deadlines
- [ ] **Real Authentication** - JWT-based authentication with a persistent backend
- [ ] **Database Integration** - Replace JSON files with a proper database (PostgreSQL/MongoDB)
- [ ] **Multi-language Support** - Add French and English translations
- [ ] **PDF Export** - Export law articles and chat transcripts as PDF

---

## Contributing

This is an academic project (PFA - Projet de Fin d'Annee). Contributions, suggestions, and feedback are welcome.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -m 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request

---

<div align="center">

**Built with Angular, Python, and AI for Legal Professionals**

*Projet de Fin d'Annee (PFA) - 2026*

</div>
