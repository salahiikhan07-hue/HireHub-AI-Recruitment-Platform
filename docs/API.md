# HireHub – REST API Documentation

## 1. API Overview

HireHub uses REST APIs to establish communication between the React frontend, Spring Boot backend, Python FastAPI service and PostgreSQL database.

- Backend framework: Spring Boot
- AI framework: FastAPI
- Data format: JSON
- Authentication: Bearer token
- Total documented Spring Boot endpoints: 17

## 2. Base URLs

**Local backend:**

`http://localhost:8080/api`

**Cloud API gateway:**

`https://respectful-reprieve-production.up.railway.app/api`

## 3. Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/register | Register a new user |
| POST | /api/login | Authenticate a user |
| POST | /api/logout | Invalidate the current session |

## 4. Candidate Profile APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/profile | Retrieve candidate profile |
| PUT | /api/profile/skills | Update candidate technical skills |

The skills update endpoint merges existing and newly provided skills, removes duplicates and stores the updated skills in PostgreSQL.

## 5. Job Management APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/jobs | Retrieve available jobs |
| POST | /api/jobs | Publish a job vacancy |
| POST | /api/jobs/{id}/apply | Apply for a specific job |
| GET | /api/jobs/{id}/match | Calculate candidate-job compatibility |

The id parameter represents the job identifier.

## 6. Application Management APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/applications | Retrieve applications |
| PUT | /api/applications/{id} | Update application status |

Supported recruitment statuses include:

- APPLIED
- SHORTLISTED
- REJECTED
- HIRED

Final recruitment decisions are controlled by recruiters.

## 7. Artificial Intelligence APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/ai/recommend | Generate personalized job recommendations |
| POST | /api/ai/skill-gap | Identify missing skills and learning recommendations |
| POST | /api/ai/resume | Analyze an uploaded PDF resume |

### AI Capabilities

- Resume text extraction
- OCR for scanned resumes
- Technical skill detection
- Semantic similarity analysis
- Job compatibility calculation
- Missing skill identification
- Personalized learning recommendations

Resume uploads use multipart form data. Other AI requests use JSON.

## 8. Recruiter APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/recruiter/dashboard | Retrieve recruitment dashboard information |
| GET | /api/recruiter/jobs | Retrieve recruiter job postings |
| GET | /api/recruiter/candidates | Retrieve candidate information |
| GET | /api/recruiter/candidates/{id}/match | Retrieve candidate matching information |

## 9. API Summary

| Module | Number of APIs |
|---|---:|
| Authentication | 3 |
| Candidate profile | 2 |
| Job management | 4 |
| Application management | 2 |
| Artificial intelligence | 3 |
| Recruiter management | 4 |
| **Total** | **17** |

## 10. API Authentication

Protected endpoints require an authentication token in the Authorization header.

```http
Authorization: Bearer YOUR_SESSION_TOKEN
```

The backend validates user sessions and role permissions before allowing protected operations.

## 11. Example Request

### Update Candidate Skills

**Method:** PUT

**Endpoint:** /api/profile/skills

**Request body:**

```json
{
  "skills": "Java, Python, Docker, PostgreSQL"
}
```

The backend merges these skills with the candidate's existing skills and saves the result in PostgreSQL.

## 12. API Communication Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Nginx Gateway]
    B --> C[Spring Boot REST API]
    C --> D[(PostgreSQL Database)]
    C --> E[Python FastAPI Service]
    E --> F[AI and Resume Processing]
```

## 13. Security Features

- Bearer token validation
- Role-based authorization
- Session expiration
- Logout token invalidation
- Request validation
- PDF upload validation
- Parameterized SQL queries
- Internal AI service API-key authentication
- Private backend service networking

## 14. HTTP Response Codes

| Status Code | Meaning |
|---|---|
| 200 | Successful request |
| 400 | Invalid request |
| 401 | Authentication required or invalid token |
| 403 | Access forbidden |
| 404 | Resource not found |
| 503 | Service unavailable |

## 15. API Testing

The platform's main authentication, candidate, recruiter, database and AI workflows have been functionally tested locally and through the Railway deployment.

## 16. Source Code Reference

Spring Boot API controller:

`backend/src/main/java/com/hirehub/PortalController.java`

Python AI service:

`ai-service/main.py`

This document provides an endpoint overview. Complete request and response schemas, automated API specifications and comprehensive endpoint-level testing remain future improvements.
