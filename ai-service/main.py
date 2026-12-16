from fastapi import FastAPI, UploadFile, File, HTTPException, Header, Depends
from pydantic import BaseModel
from model import calculate_match
from resume_parser import extract_resume_text
from typing import List
import traceback
import os
import secrets

app = FastAPI(
    title="HireHub AI Service",
    description="AI-powered job matching, resume analysis and skill gap analysis",
    version="3.0.0"
)

# AI SERVICE AUTHENTICATION

AI_SERVICE_KEY = os.getenv("AI_SERVICE_KEY", "")


def verify_service_key(
    x_api_key: str = Header(default="")
):
    if not AI_SERVICE_KEY:
        raise HTTPException(
            status_code=503,
            detail="AI service authentication is not configured"
        )

    if not secrets.compare_digest(
        x_api_key.encode("utf-8"),
        AI_SERVICE_KEY.encode("utf-8")
    ):
        raise HTTPException(
            status_code=401,
            detail="Unauthorized AI service access"
        )
# ==========================================
# REQUEST MODELS
# ==========================================

class MatchRequest(BaseModel):
    candidate_skills: str
    required_skills: str


class JobDetails(BaseModel):
    id: int
    title: str
    company: str
    location: str
    skills: str


class RecommendationRequest(BaseModel):
    candidate_skills: str
    jobs: List[JobDetails]


class SkillGapRequest(BaseModel):
    candidate_skills: str
    required_skills: str
    job_title: str


# ==========================================
# SKILL LEARNING ROADMAP
# ==========================================

LEARNING_ROADMAP = {

    "java": [
        "Java fundamentals",
        "Object-oriented programming",
        "Collections and exception handling",
        "Multithreading",
        "Build a Java application"
    ],

    "spring boot": [
        "Spring Boot fundamentals",
        "Dependency injection",
        "Spring MVC",
        "Spring Data JPA",
        "Build a backend application"
    ],

    "rest api": [
        "HTTP methods and status codes",
        "JSON request and response",
        "CRUD operations",
        "API testing using Postman",
        "Build and secure REST APIs"
    ],

    "python": [
        "Python fundamentals",
        "Functions and modules",
        "Object-oriented programming",
        "File handling",
        "Build a Python project"
    ],

    "javascript": [
        "JavaScript fundamentals",
        "DOM manipulation",
        "ES6 features",
        "Promises and async-await",
        "API integration"
    ],

    "react": [
        "React components",
        "Props and state",
        "React Hooks",
        "React Router",
        "Frontend API integration"
    ],

    "html": [
        "HTML document structure",
        "Semantic HTML",
        "Forms and validation",
        "Accessibility",
        "Build a webpage"
    ],

    "css": [
        "CSS selectors",
        "Flexbox",
        "CSS Grid",
        "Responsive design",
        "Animations and transitions"
    ],

    "postgresql": [
        "Database fundamentals",
        "SQL queries",
        "Joins and relationships",
        "Indexes and transactions",
        "Connect PostgreSQL to an application"
    ],

    "mysql": [
        "Database design",
        "SQL queries",
        "Joins",
        "Stored procedures",
        "Database integration"
    ],

    "sql": [
        "SELECT statements",
        "CRUD operations",
        "Joins",
        "Subqueries",
        "Query optimization"
    ],

    "git": [
        "Git fundamentals",
        "Commit and push",
        "Branches",
        "Merge conflicts",
        "GitHub collaboration"
    ],

    "aws": [
        "Cloud computing fundamentals",
        "IAM",
        "EC2",
        "S3",
        "Application deployment"
    ],

    "docker": [
        "Container fundamentals",
        "Docker images",
        "Dockerfile",
        "Docker Compose",
        "Containerize an application"
    ],

    "kubernetes": [
        "Container orchestration",
        "Pods",
        "Deployments",
        "Services",
        "Application scaling"
    ],

    "linux": [
        "Linux commands",
        "File permissions",
        "Process management",
        "Shell scripting",
        "Server administration"
    ],

    "jenkins": [
        "CI/CD fundamentals",
        "Jenkins configuration",
        "Build pipelines",
        "Automated testing",
        "Automated deployment"
    ],

    "machine learning": [
        "Python for machine learning",
        "Data preprocessing",
        "Supervised learning",
        "Model evaluation",
        "Build an ML project"
    ],

    "fastapi": [
        "FastAPI fundamentals",
        "Request and response models",
        "Pydantic validation",
        "REST API development",
        "API deployment"
    ]

}


# ==========================================
# HOME API
# ==========================================

@app.get("/")
def home():

    return {
        "service": "HireHub AI Service",
        "status": "Running",
        "model": "all-MiniLM-L6-v2",
        "version": "3.0.0"
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health():

    return {
        "status": "healthy",
        "model_loaded": True
    }


# ==========================================
# INDIVIDUAL JOB MATCHING
# ==========================================

@app.post("/match", dependencies=[Depends(verify_service_key)])
def match_skills(request: MatchRequest):

    return calculate_match(
        request.candidate_skills,
        request.required_skills
    )


# ==========================================
# AI JOB RECOMMENDATIONS
# ==========================================

@app.post("/recommend", dependencies=[Depends(verify_service_key)])
def recommend_jobs(request: RecommendationRequest):

    if not request.candidate_skills.strip():

        raise HTTPException(
            status_code=400,
            detail="Candidate skills are required"
        )

    if len(request.jobs) > 100:

        raise HTTPException(
            status_code=400,
            detail="Maximum 100 jobs per request"
        )

    recommendations = []

    try:

        for job in request.jobs:

            result = calculate_match(
                request.candidate_skills,
                job.skills
            )

            score = float(result.get("score", 0))

            matched = result.get("matched", [])
            missing = result.get("missing", [])

            if score >= 85:
                category = "Excellent Match"

            elif score >= 70:
                category = "Strong Match"

            elif score >= 50:
                category = "Moderate Match"

            else:
                category = "Low Match"

            suggestions = [
                f"Develop your skills in {skill}"
                for skill in missing
            ]

            recommendations.append({

                "job_id": job.id,
                "title": job.title,
                "company": job.company,
                "location": job.location,
                "required_skills": job.skills,
                "score": round(score, 2),
                "matched": matched,
                "missing": missing,
                "category": category,
                "suggestions": suggestions

            })

        recommendations.sort(
            key=lambda job: job["score"],
            reverse=True
        )

        for index, job in enumerate(
            recommendations,
            start=1
        ):

            job["rank"] = index

        return {

            "status": "success",
            "algorithm": "Sentence Transformer",
            "model": "all-MiniLM-L6-v2",
            "total_jobs": len(recommendations),
            "recommendations": recommendations

        }

    except Exception:

        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Unable to generate AI recommendations"
        )


# ==========================================
# ADVANCED SKILL GAP ANALYSIS
# ==========================================

@app.post("/skill-gap", dependencies=[Depends(verify_service_key)])
def analyze_skill_gap(request: SkillGapRequest):

    if not request.required_skills.strip():

        raise HTTPException(
            status_code=400,
            detail="Required job skills must be provided"
        )

    try:

        result = calculate_match(
            request.candidate_skills,
            request.required_skills
        )

        matched = result.get("matched", [])
        missing = result.get("missing", [])

        total_skills = len(matched) + len(missing)

        current_score = float(
            result.get("score", 0)
        )

        roadmap = []

        for index, skill in enumerate(
            missing,
            start=1
        ):

            skill_key = skill.strip().lower()

            topics = LEARNING_ROADMAP.get(

                skill_key,

                [
                    f"Learn {skill} fundamentals",
                    f"Practice {skill} concepts",
                    f"Complete practical exercises",
                    f"Build a project using {skill}"
                ]

            )

            potential_score = (

                round(
                    (len(matched) + index)
                    / total_skills * 100,
                    2
                )

                if total_skills else 0

            )

            roadmap.append({

                "step": index,

                "skill": skill,

                "priority": "Required Skill",

                "learning_topics": topics,

                "potential_coverage": potential_score

            })

        if not missing:

            readiness = "All listed skills matched"

        elif current_score >= 75:

            readiness = "Small skill gap"

        elif current_score >= 50:

            readiness = "Moderate skill gap"

        else:

            readiness = "Significant skill gap"

        return {

            "status": "success",

            "job_title": request.job_title,

            "current_match": round(
                current_score,
                2
            ),

            "total_required_skills": total_skills,

            "matched_count": len(matched),

            "missing_count": len(missing),

            "matched_skills": matched,

            "missing_skills": missing,

            "readiness": readiness,

            "potential_match": (
                100 if total_skills else 0
            ),

            "learning_roadmap": roadmap,

            "note": (
                "Potential match represents skill coverage, "
                "not the probability of getting hired."
            )

        }

    except Exception:

        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Unable to generate skill gap analysis"
        )


# ==========================================
# PDF RESUME ANALYSIS
# ==========================================

@app.post("/resume", dependencies=[Depends(verify_service_key)])
async def analyze_resume(
    file: UploadFile = File(...)
):

    try:

        if not (
            file.filename or ""
        ).lower().endswith(".pdf"):

            raise HTTPException(
                status_code=400,
                detail="Only PDF files are supported"
            )

        contents = await file.read(
            5 * 1024 * 1024 + 1
        )

        if len(contents) > 5 * 1024 * 1024:

            raise HTTPException(
                status_code=413,
                detail="Maximum file size is 5 MB"
            )

        text = extract_resume_text(contents)

        if not text or not text.strip():

            raise HTTPException(
                status_code=400,
                detail="No readable text found in PDF"
            )

        return {

            "filename": file.filename,

            "status": "success",

            "resume_text": text,

            "word_count": len(text.split())

        }

    except HTTPException:

        raise

    except Exception:

        traceback.print_exc()

        raise HTTPException(
            status_code=400,
            detail="Unable to extract text from PDF"
        )

    finally:

        await file.close()