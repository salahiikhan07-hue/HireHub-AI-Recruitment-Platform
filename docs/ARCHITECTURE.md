# HireHub – System Architecture

## 1. Introduction

HireHub is an AI-powered recruitment platform designed to connect candidates and recruiters using intelligent resume analysis, skill matching, job recommendations and recruitment management.

The system follows a multi-tier architecture with independent frontend, backend, AI and database services.

## 2. System Architecture Diagram

```mermaid
flowchart TD
    A[Candidate] --> C[React Frontend]
    B[Recruiter] --> C
    C --> D[Nginx Gateway]
    D --> E[Spring Boot REST API]
    E --> F[(PostgreSQL Database)]
    E --> G[Python FastAPI Service]
    G --> H[Sentence Transformer Model]
    G --> I[Resume Parser and OCR]
    G --> J[Skill Matching Engine]
```

## 3. Architecture Components

### Presentation Layer

- React.js
- Vite
- JavaScript
- HTML and CSS

Responsibilities:

- Candidate and recruiter interfaces
- Registration and login
- Resume uploading
- Job searching and applications
- Recruitment dashboards
- Displaying AI-generated results

### Application Layer

- Java
- Spring Boot
- REST API
- JDBC

Responsibilities:

- Authentication and authorization
- Business logic
- Candidate profile management
- Job management
- Application management
- Database communication
- AI service integration

### Artificial Intelligence Layer

- Python
- FastAPI
- Sentence Transformers
- all-MiniLM-L6-v2
- PyMuPDF
- Tesseract OCR

Responsibilities:

- Resume text extraction
- Scanned resume processing
- Technical skill identification
- Semantic matching
- Job recommendations
- Skill gap analysis
- Learning roadmap generation

### Database Layer

- PostgreSQL

Responsibilities:

- User information storage
- Password