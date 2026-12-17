# HireHub – Software Testing Report

## 1. Project Information

| Attribute | Details |
|---|---|
| Project Name | HireHub – AI Recruitment Platform |
| Testing Type | Functional, Integration and Deployment Testing |
| Testing Method | Manual Testing |
| Local Environment | Windows |
| Cloud Environment | Railway |
| Database | PostgreSQL |
| Project Status | Deployed and Functionally Tested |

## 2. Testing Objectives

- Verify candidate and recruiter functionality.
- Validate frontend and backend communication.
- Verify database connectivity and persistence.
- Test artificial intelligence features.
- Validate authentication and authorization.
- Verify cloud deployment functionality.
- Identify functional defects and limitations.

## 3. Authentication Testing

| Test ID | Test Scenario | Expected Result | Status |
|---|---|---|---|
| AUTH-01 | Candidate registration | Account created | PASS |
| AUTH-02 | Recruiter registration | Account created | PASS |
| AUTH-03 | Valid login | Dashboard displayed | PASS |
| AUTH-04 | Empty registration fields | Request rejected | PASS |
| AUTH-05 | Weak password | Validation error | PASS |
| AUTH-06 | Invalid authentication token | Access denied | PASS |
| AUTH-07 | Unauthorized role access | Access forbidden | PASS |
| AUTH-08 | Logout | Session invalidated | PASS |
| AUTH-09 | Session expiration | Access denied after expiration | PASS |

## 4. Candidate Module Testing

| Test ID | Test Scenario | Expected Result | Status |
|---|---|---|---|
| CAN-01 | View candidate profile | Profile displayed | PASS |
| CAN-02 | Add technical skills | Skills saved | PASS |
| CAN-03 | View available jobs | Jobs displayed | PASS |
| CAN-04 | Apply for a job | Application submitted | PASS |
| CAN-05 | View applications | Applications displayed | PASS |
| CAN-06 | View updated application status | Latest status displayed | PASS |
| CAN-07 | Manual skills persistence | Skills retained after login | PASS |
| CAN-08 | Resume skills persistence | Extracted skills retained after login | PASS |

## 5. Recruiter Module Testing

| Test ID | Test Scenario | Expected Result | Status |
|---|---|---|---|
| REC-01 | Publish job | Job created successfully | PASS |
| REC-02 | View posted jobs | Job postings displayed | PASS |
| REC-03 | View applications | Candidate applications displayed | PASS |
| REC-04 | Shortlist candidate | Status updated | PASS |
| REC-05 | Reject candidate | Status updated | PASS |
| REC-06 | Mark candidate as hired | Status updated | PASS |
| REC-07 | Recruitment dashboard | Dashboard displayed | PASS |
| REC-08 | Recruitment analytics | Statistics displayed | PASS |

## 6. Artificial Intelligence Testing

| Test ID | Test Scenario | Expected Result | Status |
|---|---|---|---|
| AI-01 | Upload PDF resume | Resume accepted | PASS |
| AI-02 | Extract resume text | Text extracted | PASS |
| AI-03 | Analyze scanned resume | OCR text extracted | PASS |
| AI-04 | Detect technical skills | Skills displayed | PASS |
| AI-05 | Calculate skill compatibility | Match percentage displayed | PASS |
| AI-06 | Recommend jobs | Relevant jobs displayed | PASS |
| AI-07 | Identify missing skills | Skill gaps displayed | PASS |
| AI-08 | Generate learning roadmap | Learning recommendations displayed | PASS |
| AI-09 | Save extracted skills | Skills stored in profile | PASS |
| AI-10 | Invalid file format | Upload rejected | PASS |

## 7. Database Testing

| Test ID | Test Scenario | Expected Result | Status |
|---|---|---|---|
| DB-01 | PostgreSQL connectivity | Connection established | PASS |
| DB-02 | User registration | User record stored | PASS |
| DB-03 | Job posting | Job record stored | PASS |
| DB-04 | Job application | Application record stored | PASS |
| DB-05 | Application status update | Updated status retrieved | PASS |
| DB-06 | Candidate skills update | Skills stored permanently | PASS |
| DB-07 | Profile retrieval after login | Saved profile displayed | PASS |

## 8. Cloud Deployment Testing

| Test ID | Test Scenario | Expected Result | Status |
|---|---|---|---|
| CLD-01 | Public frontend access | Website opens | PASS |
| CLD-02 | Spring Boot deployment | Backend operational | PASS |
| CLD-03 | FastAPI deployment | AI service operational | PASS |
| CLD-04 | PostgreSQL deployment | Database operational | PASS |
| CLD-05 | Frontend-backend integration | API communication successful | PASS |
| CLD-06 | Backend-AI integration | AI requests successful | PASS |
| CLD-07 | Online recruitment workflow | Main workflow operational | PASS |
| CLD-08 | Online data persistence | Data retained after login | PASS |

## 9. Testing Summary

| Module | Documented Test Checks | Passed |
|---|---:|---:|
| Authentication | 9 | 9 |
| Candidate | 8 | 8 |
| Recruiter | 8 | 8 |
| Artificial Intelligence | 10 | 10 |
| Database | 7 | 7 |
| Cloud Deployment | 8 | 8 |
| Total | 50 | 50 |

The documented checks represent manually verified functionality. Some checks overlap across modules. They are not an automated test suite or a measure of complete software coverage.

## 10. Defects Identified During Development

| Defect | Resolution |
|---|---|
| Cloud website connection failure | Corrected frontend target port |
| Registration access denied | Updated CORS configuration |
| Backend gateway 502 error | Configured dynamic DNS resolution |
| AI service unavailable | Corrected AI service authentication configuration |
| Scanned resume extraction failure | Configured Tesseract OCR |
| Suspected candidate skills persistence issue | Controlled logout and login testing confirmed persistence |

## 11. Pending Testing

- Large-scale load testing
- Stress testing
- Comprehensive security testing
- Cross-browser compatibility testing
- Automated unit testing
- Automated regression testing
- Database backup and recovery testing
- AI recommendation accuracy and fairness evaluation
- Long-term cloud stability testing

## 12. Conclusion

HireHub has successfully completed its main manual functional and integration testing workflows.

Candidate management, recruitment management, AI resume analysis, job recommendations, skill gap analysis and database persistence are operational in the deployed application.

The platform is suitable for educational demonstrations and portfolio presentations. Additional security, performance and reliability testing is required before production use.

## 13. Live Application

https://respectful-reprieve-production.up.railway.app
