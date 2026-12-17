# HireHub – AI Recruitment Platform

An AI-powered full-stack recruitment platform that connects candidates and recruiters through intelligent resume analysis, job recommendations, skill matching, and recruitment management.

## Live Demonstration

[Launch HireHub](https://respectful-reprieve-production.up.railway.app)

## Project Overview

HireHub simplifies recruitment by helping candidates discover suitable job opportunities, identify missing technical skills, and receive personalized learning recommendations. Recruiters can publish vacancies, manage applications, monitor recruitment analytics, and update candidate application statuses.

## Key Features

### Candidate Portal

- Candidate registration and secure login
- Personal profile management
- Technical skills management
- AI-powered resume analysis
- PDF resume text extraction
- OCR support for scanned resumes
- Automatic technical skill detection
- Personalized job recommendations
- Job compatibility scoring
- Skill gap analysis
- Personalized learning roadmap
- Job applications and status tracking

### Recruiter Portal

- Recruiter registration and secure login
- Job posting and management
- Candidate application management
- Shortlisting, rejection, and hiring status updates
- Recruitment dashboard
- Recruitment analytics

### Artificial Intelligence

- Natural language processing
- Sentence Transformer model: all-MiniLM-L6-v2
- Resume skill extraction
- Semantic matching
- Technical skill compatibility calculation
- Personalized learning recommendations

AI assists recruitment decisions. Final hiring decisions remain under recruiter control.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, HTML, CSS |
| Backend | Java, Spring Boot, REST API, JDBC |
| AI Service | Python, FastAPI, Sentence Transformers |
| Resume Processing | PyMuPDF, Tesseract OCR |
| Database | PostgreSQL |
| Authentication | BCrypt, Bearer Sessions, Role-Based Access |
| Deployment | Docker, Nginx, Railway |
| Version Control | Git, GitHub |

## System Architecture

```text
Candidate / Recruiter
          |
          v
    React Frontend
          |
          v
    Nginx Gateway
          |
          v
 Spring Boot REST API
       /       \
      v         v
 PostgreSQL   Python FastAPI
 Database      AI Service
                   |
                   v
          NLP and Resume Analysis
```

## Project Structure

```text
HireHub/
├── frontend/
├── backend/
├── ai-service/
├── README.md
├── .gitignore
├── start-backend.cmd
└── start-frontend.cmd
```

## Security Features

- BCrypt password hashing
- Session-based authentication
- Role-based authorization
- Environment variable configuration
- Internal AI service API-key authentication
- Resume file validation
- Private backend and database networking
- Session expiration and logout invalidation

## Testing and Verification

The following workflows have been functionally tested:

- Candidate and recruiter authentication
- PostgreSQL database connectivity
- Resume parsing and OCR
- AI job recommendations
- Technical skill matching
- Skill gap analysis
- Learning roadmap generation
- Job posting and applications
- Recruitment analytics
- Application status synchronization
- Candidate skills persistence
- Cloud deployment

## Cloud Deployment

HireHub is deployed on Railway using four services:

1. React frontend with Nginx
2. Spring Boot backend
3. Python FastAPI AI service
4. PostgreSQL database

The frontend is publicly accessible, while backend services communicate through private networking.

## Future Enhancements

- Email notifications
- Interview scheduling
- Recruiter identity verification
- Advanced recommendation algorithms
- Administrative dashboard
- Production security hardening
- Performance and scalability testing

## Project Status

Deployed and functionally tested for portfolio and educational demonstrations. Full production readiness, security auditing, and large-scale performance testing remain future work.

## Developed By

**Salahi Khan**

AI Recruitment Platform | Full-Stack Development | Artificial Intelligence | Cloud Deployment
