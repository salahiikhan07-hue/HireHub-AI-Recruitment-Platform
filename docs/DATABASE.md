# HireHub – Database Documentation

## 1. Database Overview

HireHub uses PostgreSQL as its relational database management system.

The database stores user accounts, candidate skills, job postings, job applications and recruitment statuses.

**Local database name:** hirehub_db

**Cloud database:** Railway PostgreSQL

**Database connectivity:** Spring Boot JDBC

**Total application tables:** 3

## 2. Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ JOBS : posts
    USERS ||--o{ APPLICATIONS : submits
    JOBS ||--o{ APPLICATIONS : receives

    USERS {
        BIGINT id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR password
        VARCHAR role
        TEXT skills
    }

    JOBS {
        BIGINT id PK
        BIGINT recruiter_id FK
        VARCHAR title
        VARCHAR company
        VARCHAR location
        TEXT description
        TEXT skills
    }

    APPLICATIONS {
        BIGINT id PK
        BIGINT job_id FK
        BIGINT candidate_id FK
        VARCHAR status
    }
```

## 3. Users Table

Stores candidate and recruiter account information.

| Column | Data Type | Constraint |
|---|---|---|
| id | BIGSERIAL | Primary Key |
| name | VARCHAR(120) | NOT NULL |
| email | VARCHAR(190) | UNIQUE, NOT NULL |
| password | VARCHAR(100) | NOT NULL |
| role | VARCHAR(20) | NOT NULL |
| skills | TEXT | Optional |

### Responsibilities

- User registration
- Authentication
- Candidate and recruiter role identification
- Candidate profile management
- Technical skills storage
- Password hash storage

Passwords are hashed using BCrypt before storage.

## 4. Jobs Table

Stores job vacancies published by recruiters.

| Column | Data Type | Constraint |
|---|---|---|
| id | BIGSERIAL | Primary Key |
| recruiter_id | BIGINT | Foreign Key, NOT NULL |
| title | VARCHAR(150) | NOT NULL |
| company | VARCHAR(150) | NOT NULL |
| location | VARCHAR(150) | Optional |
| description | TEXT | Optional |
| skills | TEXT | Optional |

### Responsibilities

- Job vacancy storage
- Recruiter identification
- Job requirement management
- Technical skill requirements
- Job recommendation inputs
- Skill compatibility analysis

## 5. Applications Table

Stores candidate applications and recruitment statuses.

| Column | Data Type | Constraint |
|---|---|---|
| id | BIGSERIAL | Primary Key |
| job_id | BIGINT | Foreign Key, NOT NULL |
| candidate_id | BIGINT | Foreign Key, NOT NULL |
| status | VARCHAR(30) | Default: APPLIED |

The combination of job_id and candidate_id is unique to prevent duplicate applications.

### Application Statuses

- APPLIED
- SHORTLISTED
- REJECTED
- HIRED

Recruiters manually update application statuses.

## 6. Table Relationships

| Parent Table | Child Table | Relationship |
|---|---|---|
| users | jobs | One-to-Many |
| users | applications | One-to-Many |
| jobs | applications | One-to-Many |

A recruiter can publish multiple jobs.

A candidate can submit multiple applications.

A job can receive applications from multiple candidates.

## 7. Database Integration Workflow

```mermaid
flowchart TD
    A[React Frontend] --> B[Spring Boot REST API]
    B --> C[JDBC]
    C --> D[(PostgreSQL)]
    D --> C
    C --> B
    B --> A
```

The frontend does not communicate directly with PostgreSQL.

All database operations are managed through the Spring Boot backend.

## 8. Database Security

- BCrypt password hashing
- Parameterized SQL queries
- Role-based authorization
- Environment-based database credentials
- Primary and foreign key constraints
- Duplicate application prevention
- Private cloud service communication
- Persistent Railway database storage

## 9. Database Testing

The following operations have been functionally verified:

| Test | Result |
|---|---|
| User registration | Passed |
| User authentication | Passed |
| Job insertion | Passed |
| Application insertion | Passed |
| Application status updates | Passed |
| Candidate profile retrieval | Passed |
| Manual skills persistence | Passed |
| Resume-extracted skills persistence | Passed |
| Cloud database connectivity | Passed |

## 10. Current Limitations

- Technical skills are stored as comma-separated text.
- Authentication sessions are maintained in backend memory.
- User roles and application statuses are validated through application logic rather than database CHECK constraints.
- A dedicated audit log table is not implemented.
- Database backup and recovery testing remain outstanding.
- Large-scale database performance testing remains outstanding.

## 11. Future Enhancements

- Dedicated skills table
- Normalized candidate skill relationships
- Interview scheduling tables
- Notification tables
- Audit logging
- Database indexing optimization
- Automated backup and recovery
- Database migration management

## 12. Schema Source

The PostgreSQL schema is available at:

`backend/src/main/resources/schema.sql`

This documentation is based on the existing HireHub database schema.
