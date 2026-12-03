
<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0F071C,35:581C87,70:A855F7,100:EC4899&height=240&section=header&text=CreatorOS&fontSize=75&fontColor=FFFFFF&animation=fadeIn&fontAlignY=38&desc=Create.%20Intelligence.%20Impact.&descAlignY=60&descSize=20"/>

### ✦ Your creativity. Supercharged by intelligence. ✦

**An AI-powered operating system for the next generation of digital creators.**

<br/>

![Status](https://img.shields.io/badge/STATUS-IN_DEVELOPMENT-EC4899?style=for-the-badge)
![Architecture](https://img.shields.io/badge/ARCHITECTURE-MODULAR-A855F7?style=for-the-badge)
![AI](https://img.shields.io/badge/AI-POWERED-7C3AED?style=for-the-badge)

<br/>

[Overview](#-overview) •
[Features](#-the-creator-toolkit) •
[Architecture](#-system-architecture) •
[Installation](#-getting-started) •
[Documentation](#-engineering-documentation)

</div>

---

## ✦ Overview

> Creativity deserves better infrastructure.

CreatorOS is an intelligent creator workspace designed to unify content creation, media processing, AI-powered insights, social media management, and intelligent automation within a single platform.

Instead of switching between multiple applications, creators will be able to manage their entire creative workflow through one intelligent ecosystem.

**One workspace. Endless creative possibilities.**

---

## ♡ The Creator Toolkit

<table>
<tr>
<td width="50%" valign="top">

### 🎙️ Media Studio

- Video-to-audio extraction
- Audio amplification
- Background noise reduction
- AI-powered transcription
- Automatic captions
- Subtitle generation

</td>
<td width="50%" valign="top">

### ✍️ Content Intelligence

- AI script generation
- Hook generation and analysis
- Caption generation
- Bio optimization
- SEO recommendations
- Reel analysis

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📊 Creator Dashboard

- Content performance tracking
- Social media analytics
- Content planning calendar
- Audience insights
- Social account integrations

</td>
<td width="50%" valign="top">

### 🧠 Intelligence Engine

- Retrieval-Augmented Generation
- Personalized creator memory
- AI-powered recommendations
- Agentic workflows
- Intelligent automation

</td>
</tr>
</table>

> The creator toolkit represents the planned product capabilities. The engineering foundation and authentication backend are currently implemented.

---

## ⚡ Technology Stack

<div align="center">

### Frontend

![React](https://img.shields.io/badge/React_19-0F172A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-0891B2?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7C3AED?style=for-the-badge&logo=vite&logoColor=white)
![Figma](https://img.shields.io/badge/Figma-EC4899?style=for-the-badge&logo=figma&logoColor=white)

### Backend

![Python](https://img.shields.io/badge/Python_3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-059669?style=for-the-badge&logo=fastapi&logoColor=white)
![Pydantic](https://img.shields.io/badge/Pydantic-E92063?style=for-the-badge&logo=pydantic&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-B91C1C?style=for-the-badge&logo=sqlalchemy&logoColor=white)

### Database & Infrastructure

![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Alembic](https://img.shields.io/badge/Alembic-A855F7?style=for-the-badge)
![Docker Compose](https://img.shields.io/badge/Docker_Compose-2563EB?style=for-the-badge&logo=docker&logoColor=white)

### Security & Development

![Argon2id](https://img.shields.io/badge/Argon2id-DB2777?style=for-the-badge)
![Sessions](https://img.shields.io/badge/Server_Side_Sessions-9333EA?style=for-the-badge)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white)

### Planned AI & Media Technologies

![Whisper](https://img.shields.io/badge/Faster_Whisper-8B5CF6?style=for-the-badge)
![FFmpeg](https://img.shields.io/badge/FFmpeg-16A34A?style=for-the-badge&logo=ffmpeg&logoColor=white)
![RAG](https://img.shields.io/badge/RAG-DB2777?style=for-the-badge)
![AI Agents](https://img.shields.io/badge/AI_Agents-6366F1?style=for-the-badge)

</div>

---

## ◈ System Architecture

CreatorOS follows a modular, layered architecture designed to separate presentation, business logic, security, and data persistence.

```mermaid
flowchart TD
    U["✦ Creator"] --> F["React + TypeScript"]

    F -. "Integration in progress" .-> A["FastAPI Gateway"]

    A --> R["API Routers"]
    R --> S["Service Layer"]

    S --> SEC["Authentication & Security"]
    S --> ORM["SQLAlchemy ORM"]

    ORM --> DB[("PostgreSQL")]
    M["Alembic Migrations"] --> DB

    S -.-> AI["AI Intelligence Engine"]
    S -.-> MP["Media Processing Engine"]

    classDef creator fill:#EC4899,stroke:#F9A8D4,color:#FFFFFF
    classDef frontend fill:#7C3AED,stroke:#C4B5FD,color:#FFFFFF
    classDef backend fill:#4C1D95,stroke:#A78BFA,color:#FFFFFF
    classDef security fill:#BE185D,stroke:#F472B6,color:#FFFFFF
    classDef database fill:#1E3A8A,stroke:#93C5FD,color:#FFFFFF
    classDef planned fill:#312E81,stroke:#A5B4FC,color:#FFFFFF,stroke-dasharray:5 5

    class U creator
    class F frontend
    class A,R,S backend
    class SEC security
    class ORM,DB,M database
    class AI,MP planned
```

Dashed connections represent planned or incomplete integrations.

### Architectural Principles

| Principle | Implementation |
|---|---|
| Modularity | Independent backend modules |
| Separation of concerns | Routers, services, schemas and models |
| Security | Argon2id and server-side sessions |
| Reproducibility | Docker-based infrastructure |
| Schema versioning | Alembic migrations |
| Maintainability | Incremental development and documentation |

---

## 🔐 Authentication & Security

CreatorOS implements database-backed authentication sessions rather than JWT-based authentication.

```mermaid
sequenceDiagram
    participant U as Creator
    participant A as FastAPI
    participant S as Auth Service
    participant D as PostgreSQL

    rect rgb(88, 28, 135)
        U->>A: Email and password
        A->>S: Authenticate credentials
        S->>D: Retrieve user
        D-->>S: User record
        S->>S: Verify Argon2id hash
    end

    rect rgb(157, 23, 77)
        S-->>A: Authenticated user
        A->>A: Generate secure random token
        A->>D: Store SHA-256 token hash
        A-->>U: HTTP-only session cookie
    end
```

### Security Features

| Security mechanism | Status |
|---|---|
| Argon2id password hashing | Implemented |
| Cryptographically secure session tokens | Implemented |
| SHA-256 session token hashing | Implemented |
| HTTP-only cookies | Implemented |
| Session expiration | Implemented |
| Session revocation | Implemented |
| Protected API endpoints | Implemented |
| Environment-based configuration | Partial |
| CORS middleware | Planned |
| CSRF protection | Planned |
| Email verification | Planned |
| Rate limiting | Planned |
| Password recovery | Planned |

Production security hardening is in progress.

---

## 💎 Database Design

```mermaid
erDiagram
    USERS ||--o{ USER_SESSIONS : owns

    USERS {
        uuid id PK
        string full_name
        string email UK
        string password_hash
        string avatar_url
        boolean is_active
        boolean is_verified
        datetime created_at
        datetime updated_at
    }

    USER_SESSIONS {
        uuid id PK
        uuid user_id FK
        string token_hash UK
        datetime created_at
        datetime expires_at
        datetime revoked_at
    }
```

A user can maintain multiple independent authentication sessions.

Session tokens are never stored in plaintext in the database.

---

## 📁 Project Structure

```text
CreatorOS/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── security.py
│   │   │   └── dependencies.py
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   └── session.py
│   │   ├── schemas/
│   │   │   └── user.py
│   │   ├── services/
│   │   │   ├── auth_service.py
│   │   │   └── session_service.py
│   │   ├── routers/
│   │   │   └── auth.py
│   │   ├── config.py
│   │   └── database.py
│   ├── alembic/
│   ├── alembic.ini
│   ├── main.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── docs/
│   ├── ERROR_LOG.md
│   ├── ARCHITECTURE.md
│   ├── LEARNING_LOG.md
│   ├── API_DOCUMENTATION.md
│   └── DEVELOPMENT_LOG.md
│
├── public/
├── .figma/
├── compose.yaml
├── .env.example
├── .gitignore
├── .gitattributes
├── package.json
├── pnpm-lock.yaml
├── vite.config.ts
└── README.md
```

The documentation directory is being populated incrementally.

---

## 🚀 Getting Started

### Prerequisites

- Git
- Node.js 22
- pnpm 10.34.3
- Docker Desktop
- Docker Compose

### 01 — Clone

```powershell
git clone https://github.com/stutikatiyar/CreatorOS.git
cd CreatorOS
```

### 02 — Configure

```powershell
Copy-Item .env.example .env
```

Configure your local PostgreSQL credentials.

Ensure these development settings are present:

```dotenv
SESSION_EXPIRY_DAYS=7
SESSION_COOKIE_NAME=creatoros_session
SESSION_COOKIE_SECURE=false
```

Centralized session configuration is being integrated.

Never commit your actual `.env` file.

### 03 — Launch Backend

```powershell
docker compose up -d --build
docker compose ps
```

### 04 — Apply Migrations

```powershell
docker compose exec backend python -m alembic upgrade head
```

### 05 — Verify Database

```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/health/db"
```

Expected response:

```json
{
  "status": "healthy",
  "database": "PostgreSQL",
  "connection": "successful"
}
```

### 06 — Launch Frontend

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

### Local Services

| Service | Address |
|---|---|
| Frontend | http://localhost:8443 |
| Backend | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |
| PostgreSQL | localhost:5433 |

Check the Vite terminal output for the actual frontend port.

Fresh-clone installation verification is pending.

### Stop Services

```powershell
docker compose down
```

Database records persist through Docker volumes.

---

## 🌐 API Reference

| Method | Endpoint | Description |
|---|---|---|
| ![GET](https://img.shields.io/badge/GET-059669) | `/` | Application information |
| ![GET](https://img.shields.io/badge/GET-059669) | `/api/health` | Application health |
| ![GET](https://img.shields.io/badge/GET-059669) | `/api/health/db` | Database connectivity |
| ![POST](https://img.shields.io/badge/POST-7C3AED) | `/api/auth/register` | Create an account |
| ![POST](https://img.shields.io/badge/POST-7C3AED) | `/api/auth/login` | Authenticate user |
| ![GET](https://img.shields.io/badge/GET-059669) | `/api/auth/me` | Retrieve current user |
| ![POST](https://img.shields.io/badge/POST-7C3AED) | `/api/auth/logout` | Revoke session |

Interactive API documentation is available through FastAPI Swagger UI.

---

## 📈 Development Build Snapshot

<div align="center">

![Build](https://img.shields.io/badge/BUILD-PASSED-16A34A?style=for-the-badge)
![Database](https://img.shields.io/badge/DATABASE-HEALTHY-16A34A?style=for-the-badge)
![Docker](https://img.shields.io/badge/CONTAINERS-RUNNING-2563EB?style=for-the-badge)

<table>
<tr>
<td align="center" width="25%">

### 1.07s

Build time

</td>
<td align="center" width="25%">

### 2,200

Modules transformed

</td>
<td align="center" width="25%">

### 88.58 KB

Gzipped JavaScript

</td>
<td align="center" width="25%">

### 12.32 KB

Gzipped CSS

</td>
</tr>
</table>

</div>

Recorded during the local development build on December 3, 2026.

These are historical measurements, not live CI metrics or production performance benchmarks.

---

## 🧪 Development Verification

- [x] Frontend production build
- [x] Docker container startup
- [x] PostgreSQL connectivity
- [x] Database migrations
- [x] User registration
- [x] Duplicate email rejection
- [x] Invalid input validation
- [x] Password hashing and verification
- [x] Successful login
- [x] Invalid credentials rejection
- [x] Protected endpoint authentication
- [x] Invalid session rejection
- [x] Logout and session revocation
- [x] Revoked token rejection
- [ ] Comprehensive automated test suite
- [ ] Fresh-clone reproducibility test
- [ ] Production security audit

---

## 🗺️ Product Roadmap

```mermaid
flowchart TD
    P1["01 · Engineering Foundation"]
    P2["02 · Authentication Integration"]
    P3["03 · Media Processing"]
    P4["04 · AI Content Intelligence"]
    P5["05 · Creator Ecosystem"]
    P6["06 · Production & Scaling"]

    P1 --> P2 --> P3 --> P4 --> P5 --> P6

    style P1 fill:#059669,stroke:#6EE7B7,color:#FFFFFF
    style P2 fill:#BE185D,stroke:#F9A8D4,color:#FFFFFF
    style P3 fill:#7C3AED,stroke:#C4B5FD,color:#FFFFFF
    style P4 fill:#6D28D9,stroke:#C4B5FD,color:#FFFFFF
    style P5 fill:#4C1D95,stroke:#A78BFA,color:#FFFFFF
    style P6 fill:#312E81,stroke:#A5B4FC,color:#FFFFFF
```

<details>
<summary><b>Phase 01 — Engineering Foundation</b></summary>

- [x] React frontend
- [x] FastAPI backend
- [x] Docker infrastructure
- [x] PostgreSQL database
- [x] SQLAlchemy models
- [x] Alembic migrations
- [x] Authentication services
- [x] Session management
- [x] GitHub repository

</details>

<details>
<summary><b>Phase 02 — Authentication Integration</b></summary>

- [ ] Centralized authentication configuration
- [ ] CORS middleware
- [ ] CSRF protection
- [ ] Frontend authentication integration
- [ ] Persistent authentication state
- [ ] Email verification
- [ ] Password recovery
- [ ] Rate limiting

</details>

<details>
<summary><b>Phase 03 — Media Processing</b></summary>

- [ ] Media upload infrastructure
- [ ] FFmpeg integration
- [ ] Video-to-audio extraction
- [ ] Audio amplification
- [ ] Noise reduction
- [ ] Faster Whisper transcription
- [ ] Automatic caption generation
- [ ] Background processing

</details>

<details>
<summary><b>Phase 04 — AI Content Intelligence</b></summary>

- [ ] AI script generation
- [ ] Hook analysis
- [ ] Bio optimization
- [ ] SEO recommendations
- [ ] Reel analysis
- [ ] Personalized content recommendations

</details>

<details>
<summary><b>Phase 05 — Creator Ecosystem</b></summary>

- [ ] Social account integrations
- [ ] Content calendar
- [ ] Creator analytics
- [ ] Creator memory
- [ ] Retrieval-Augmented Generation
- [ ] AI agents

</details>

<details>
<summary><b>Phase 06 — Production & Scaling</b></summary>

- [ ] Automated testing
- [ ] CI/CD pipelines
- [ ] Cloud deployment
- [ ] Monitoring and observability
- [ ] Performance optimization
- [ ] Production security hardening

</details>

---

## 📚 Engineering Documentation

CreatorOS maintains detailed engineering documentation covering technical decisions, implementation history, debugging, and system design.

| Document | Description |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | System design and architectural decisions |
| [Error Log](docs/ERROR_LOG.md) | Errors, root causes and verified solutions |
| [Learning Log](docs/LEARNING_LOG.md) | Engineering concepts and technical knowledge |
| [API Documentation](docs/API_DOCUMENTATION.md) | API contracts and authentication |
| [Development Log](docs/DEVELOPMENT_LOG.md) | Implementation history and milestones |

Documentation is being added incrementally.

---

## ✦ Engineering Philosophy

<div align="center">

**Build intentionally. Learn deeply. Create intelligently.**

</div>

CreatorOS is being developed as a hands-on software engineering and AI/ML project with an emphasis on modular architecture, security, maintainability, reproducibility, and meaningful technical learning.

The initial frontend interface was scaffolded using Figma Make.

The backend, infrastructure, and application integrations are being developed incrementally.

---

## 👩🏻‍💻 Developer

<div align="center">

### Stuti Katiyar

**AI & ML Engineering · Software Development · Artificial Intelligence**

[![GitHub](https://img.shields.io/badge/GitHub-stutikatiyar-181717?style=for-the-badge&logo=github)](https://github.com/stutikatiyar)

![Built with](https://img.shields.io/badge/Built_with-Curiosity_%26_Creativity-EC4899?style=for-the-badge)

</div>

---

## License

A license has not yet been selected.

<div align="center">

### ✦ The future of creativity is intelligent. ✦

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0F071C,35:581C87,70:A855F7,100:EC4899&height=120&section=footer"/>

</div>
