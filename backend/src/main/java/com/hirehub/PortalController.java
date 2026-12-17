    package com.hirehub;

    import java.util.*;
    import java.util.concurrent.ConcurrentHashMap;

    import org.springframework.jdbc.core.JdbcTemplate;
    import org.springframework.beans.factory.annotation.Value;
    import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
    import org.springframework.web.bind.annotation.*;
    import org.springframework.web.server.ResponseStatusException;
    import org.springframework.http.HttpStatus;
    import org.springframework.web.client.RestTemplate;
    import org.springframework.web.client.RestClientException;
    import org.springframework.http.client.SimpleClientHttpRequestFactory;

        @RestController
            @RequestMapping("/api")
    @CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://respectful-reprieve-production.up.railway.app"
    })
    public class PortalController {

        private final JdbcTemplate db;
        @Value("${hirehub.session.duration-ms:3600000}")
    private long sessionDuration;
    @Value("${hirehub.ai.service-url:http://127.0.0.1:8000}")
    private String aiServiceUrl;
    @Value("${hirehub.ai.service-key:}")
    private String aiServiceKey;

        private final BCryptPasswordEncoder encoder =
            new BCryptPasswordEncoder();

        private record Session(
            long id,
            String role,
            long expires
        ) {}

        private final Map<String, Session> sessions =
            new ConcurrentHashMap<>();

        public PortalController(JdbcTemplate db) {
            this.db = db;
        }

        // ==========================================
        // VALIDATION
        // ==========================================

        private String val(Map<String, String> m, String k) {

            String v = m.getOrDefault(k, "").trim();

            if (v.isEmpty()) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    k + " required"
                );
            }

            return v;
        }

        // ==========================================
        // AUTHENTICATION
        // ==========================================

        private Session auth(String token, String role) {

        // Validate authorization header

        if (token == null ||
            !token.startsWith("Bearer ")) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid authorization header"
            );
        }

        // Extract authentication token

        String actualToken = token.substring(7).trim();

        if (actualToken.isEmpty()) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Authentication token required"
            );
        }

        // Find existing session

        Session s = sessions.get(actualToken);

        if (s == null) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid session"
            );
        }

        // Remove expired session

        if (s.expires() <= System.currentTimeMillis()) {

            sessions.remove(actualToken, s);

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Session expired. Please sign in again."
            );
        }

        // Verify user permissions

        if (role != null && !role.equals(s.role())) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Access denied"
            );
        }

        return s;
    }

        // ==========================================
        // REGISTER
        // ==========================================

        @PostMapping("/register")
        public Map<String, String> register(
            @RequestBody Map<String, String> m
        ) {

            String role = val(m, "role");
            String pw = val(m, "password");

            if (!Set.of("CANDIDATE", "RECRUITER")
                    .contains(role)
                    || pw.length() < 8
                    || pw.length() > 72) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid role or password"
                );
            }

            db.update(
                "insert into users(name,email,password,role,skills) values(?,?,?,?,?)",
                val(m, "name"),
                val(m, "email").toLowerCase(),
                encoder.encode(pw),
                role,
                m.getOrDefault("skills", "")
            );

            return Map.of("message", "Registered");
        }

        // ==========================================
        // LOGIN
        // ==========================================

        @PostMapping("/login")
        public Map<String, Object> login(
            @RequestBody Map<String, String> m
        ) {

            var rows = db.queryForList(
                "select * from users where email=?",
                val(m, "email").toLowerCase()
            );

            if (rows.isEmpty() ||
                !encoder.matches(
                    val(m, "password"),
                    (String) rows.get(0).get("password")
                )) {

                throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED
                );
            }

            var u = rows.get(0);
            // Remove expired authentication sessions

    long currentTime = System.currentTimeMillis();

    sessions.entrySet().removeIf(
        entry -> entry.getValue().expires() <= currentTime
    );

            String token = UUID.randomUUID().toString();

            sessions.put(
                token,
                new Session(
                    ((Number) u.get("id")).longValue(),
                    (String) u.get("role"),
                    System.currentTimeMillis() + sessionDuration
                )
            );

            return Map.of(
                "token", token,
                "role", u.get("role"),
                "name", u.get("name")
            );
        }

        // ==========================================
        // CANDIDATE PROFILE
        // ==========================================
    // Logout and invalidate authentication token

    @PostMapping("/logout")
    public Map<String, String> logout(
        @RequestHeader("Authorization") String t
    ) {

        auth(t, null);

        String token = t.substring(7).trim();

        sessions.remove(token);

        return Map.of(
            "message",
            "Logged out successfully"
        );
    }
        @GetMapping("/profile")
        public Map<String, Object> profile(
            @RequestHeader("Authorization") String t
        ) {

            var s = auth(t, "CANDIDATE");

            var rows = db.queryForList(
                "select id,name,email,role,skills from users where id=?",
                s.id()
            );

            if (rows.isEmpty()) {

                throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Candidate not found"
                );
            }

            return rows.get(0);
        }

        // ==========================================
        // SAVE CANDIDATE SKILLS
        // ==========================================

        @PutMapping("/profile/skills")
        public Map<String, Object> updateSkills(
            @RequestHeader("Authorization") String t,
            @RequestBody Map<String, String> m
        ) {

            var s = auth(t, "CANDIDATE");

            String newSkills = val(m, "skills");

            if (newSkills.length() > 2000) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Skills list is too long"
                );
            }

            String existingSkills = db.queryForObject(
                "select skills from users where id=?",
                String.class,
                s.id()
            );

            Map<String, String> merged =
                new LinkedHashMap<>();

            if (existingSkills != null) {

                for (String skill : existingSkills.split(",")) {

                    String clean = skill.trim();

                    if (!clean.isEmpty()) {

                        merged.put(
                            clean.toLowerCase(Locale.ROOT),
                            clean
                        );
                    }
                }
            }

            for (String skill : newSkills.split(",")) {

                String clean = skill.trim();

                if (!clean.isEmpty()) {

                    merged.putIfAbsent(
                        clean.toLowerCase(Locale.ROOT),
                        clean
                    );
                }
            }

            if (merged.isEmpty()) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No valid skills provided"
                );
            }

            String savedSkills = String.join(
                ", ",
                merged.values()
            );

            if (savedSkills.length() > 2000) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Combined skills list is too long"
                );
            }

            int updated = db.update(
                "update users set skills=? where id=?",
                savedSkills,
                s.id()
            );

            if (updated == 0) {

                throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Candidate not found"
                );
            }

            return Map.of(
                "message", "Skills saved successfully",
                "skills", savedSkills,
                "skill_count", merged.size()
            );
        }

        // ==========================================
        // GET ALL JOBS
        // ==========================================

        @GetMapping("/jobs")
        public List<Map<String, Object>> jobs() {

            return db.queryForList(
                "select * from jobs order by id desc"
            );
        }

        // ==========================================
        // PUBLISH JOB
        // ==========================================

        @PostMapping("/jobs")
        public void post(
            @RequestHeader("Authorization") String t,
            @RequestBody Map<String, String> m
        ) {

            var s = auth(t, "RECRUITER");

            db.update(
                "insert into jobs(recruiter_id,title,company,location,description,skills) values(?,?,?,?,?,?)",
                s.id(),
                val(m, "title"),
                val(m, "company"),
                val(m, "location"),
                val(m, "description"),
                val(m, "skills")
            );
        }

        // ==========================================
        // APPLY FOR JOB
        // ==========================================

        @PostMapping("/jobs/{id}/apply")
        public void apply(
            @RequestHeader("Authorization") String t,
            @PathVariable long id
        ) {

            var s = auth(t, "CANDIDATE");

            db.update(
                "insert into applications(job_id,candidate_id) values(?,?)",
                id,
                s.id()
            );
        }

        // ==========================================
        // VIEW APPLICATIONS
        // ==========================================

        @GetMapping("/applications")
        public List<Map<String, Object>> applications(
            @RequestHeader("Authorization") String t
        ) {

            var s = auth(t, null);

            return db.queryForList(

                "select a.id,a.status,j.title,j.company,u.name " +
                "from applications a " +
                "join jobs j on j.id=a.job_id " +
                "join users u on u.id=a.candidate_id where " +

                (
                    s.role().equals("RECRUITER")
                    ? "j.recruiter_id"
                    : "a.candidate_id"
                ) + "=?",

                s.id()
            );
        }

        // ==========================================
        // UPDATE APPLICATION STATUS
        // ==========================================

        @PutMapping("/applications/{id}")
        public void status(
            @RequestHeader("Authorization") String t,
            @PathVariable long id,
            @RequestBody Map<String, String> m
        ) {

            var s = auth(t, "RECRUITER");

            String status = val(m, "status");

            if (!Set.of(
                "SHORTLISTED",
                "REJECTED",
                "HIRED"
            ).contains(status)) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST
                );
            }

            int updated = db.update(

                "update applications a set status=? " +
                "from jobs j where j.id=a.job_id " +
                "and a.id=? and j.recruiter_id=?",

                status,
                id,
                s.id()
            );

            if (updated == 0) {

                throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND
                );
            }
        }
// ==========================================
// SECURE AI REQUEST FORWARDING
// ==========================================

private Map<String, Object> forwardAIRequest(
    String endpoint,
    Map<String, Object> request
) {
    try {
        SimpleClientHttpRequestFactory factory =
            new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(5000);
        factory.setReadTimeout(120000);

        RestTemplate restTemplate =
            new RestTemplate(factory);

        org.springframework.http.HttpHeaders headers =
            new org.springframework.http.HttpHeaders();

        headers.setContentType(
            org.springframework.http.MediaType.APPLICATION_JSON
        );

        headers.set("X-API-Key", aiServiceKey);

        org.springframework.http.HttpEntity<Object> entity =
            new org.springframework.http.HttpEntity<>(
                request,
                headers
            );

        @SuppressWarnings("unchecked")
        Map<String, Object> result =
            restTemplate.postForObject(
                aiServiceUrl + endpoint,
                entity,
                Map.class
            );

        if (result == null) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Empty AI response"
            );
        }

        return result;

    } catch (RestClientException e) {
        throw new ResponseStatusException(
            HttpStatus.SERVICE_UNAVAILABLE,
            "AI service is unavailable",
            e
        );
    }
}

// AI JOB RECOMMENDATIONS

@PostMapping("/ai/recommend")
public Map<String, Object> aiRecommend(
    @RequestHeader(value = "Authorization", required = false) String t,
    @RequestBody Map<String, Object> request
) {
    auth(t, "CANDIDATE");

    return forwardAIRequest("/recommend", request);
}

// AI SKILL GAP ANALYSIS

@PostMapping("/ai/skill-gap")
public Map<String, Object> aiSkillGap(
    @RequestHeader(value = "Authorization", required = false) String t,
    @RequestBody Map<String, Object> request
) {
    auth(t, "CANDIDATE");

    return forwardAIRequest("/skill-gap", request);
}
// ==========================================
// SECURE AI RESUME ANALYSIS
// ==========================================

@PostMapping("/ai/resume")
public Map<String, Object> aiResume(
    @RequestHeader(
        value = "Authorization",
        required = false
    ) String t,

    @RequestParam("file")
    org.springframework.web.multipart.MultipartFile file
) {

    auth(t, "CANDIDATE");

    if (file.isEmpty()) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Please upload a PDF resume"
        );
    }

    if (file.getSize() > 5 * 1024 * 1024) {
        throw new ResponseStatusException(
            HttpStatus.PAYLOAD_TOO_LARGE,
            "Maximum file size is 5 MB"
        );
    }

    String filename = file.getOriginalFilename();

    if (filename == null ||
        !filename.toLowerCase(Locale.ROOT).endsWith(".pdf")) {

        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Only PDF files are supported"
        );
    }

    try {

        SimpleClientHttpRequestFactory factory =
            new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(5000);
        factory.setReadTimeout(120000);

        RestTemplate restTemplate =
            new RestTemplate(factory);

        org.springframework.http.HttpHeaders headers =
            new org.springframework.http.HttpHeaders();

        headers.setContentType(
            org.springframework.http.MediaType.MULTIPART_FORM_DATA
        );

        headers.set("X-API-Key", aiServiceKey);

        org.springframework.util.MultiValueMap<String, Object> body =
            new org.springframework.util.LinkedMultiValueMap<>();

        body.add(
            "file",
            new org.springframework.core.io.ByteArrayResource(
                file.getBytes()
            ) {
                @Override
                public String getFilename() {
                    return "resume.pdf";
                }
            }
        );

        org.springframework.http.HttpEntity<Object> entity =
            new org.springframework.http.HttpEntity<>(
                body,
                headers
            );

        @SuppressWarnings("unchecked")
        Map<String, Object> result =
            restTemplate.postForObject(
                aiServiceUrl + "/resume",
                entity,
                Map.class
            );

        if (result == null) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Empty AI response"
            );
        }

        result.put("filename", filename);

        return result;

    } catch (
        org.springframework.web.client.HttpClientErrorException e
    ) {

        if (e.getStatusCode().value() == 400) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Unable to analyze PDF"
            );
        }

        throw new ResponseStatusException(
            HttpStatus.SERVICE_UNAVAILABLE,
            "AI service request failed"
        );

    } catch (
        java.io.IOException | RestClientException e
    ) {

        throw new ResponseStatusException(
            HttpStatus.SERVICE_UNAVAILABLE,
            "Resume analysis service unavailable"
        );
    }
}
        // ==========================================
        // REUSABLE AI MATCHING FUNCTION
        // ==========================================

        private Map<String, Object> requestAIMatch(
            String candidateSkills,
            String requiredSkills
        ) {

            Map<String, String> request = Map.of(

                "candidate_skills",
                candidateSkills == null
                    ? "" : candidateSkills,

                "required_skills",
                requiredSkills == null
                    ? "" : requiredSkills
            );

            try {

                SimpleClientHttpRequestFactory factory =
                    new SimpleClientHttpRequestFactory();

                factory.setConnectTimeout(5000);
                factory.setReadTimeout(60000);

                RestTemplate restTemplate =
        new RestTemplate(factory);

    // AI service authentication headers
    org.springframework.http.HttpHeaders headers =
        new org.springframework.http.HttpHeaders();

    headers.setContentType(
        org.springframework.http.MediaType.APPLICATION_JSON
    );

    headers.set("X-API-Key", aiServiceKey);

    org.springframework.http.HttpEntity<Object> entity =
        new org.springframework.http.HttpEntity<>(
            request,
            headers
        );

    @SuppressWarnings("unchecked")
    Map<String, Object> result =
        restTemplate.postForObject(
            aiServiceUrl + "/match",
            entity,
            Map.class
        );

                if (result == null) {

                    throw new ResponseStatusException(
                        HttpStatus.SERVICE_UNAVAILABLE,
                        "Empty AI response"
                    );
                }

                return result;

            } catch (RestClientException e) {

                throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "AI service is unavailable",
                    e
                );
            }
        }

        // ==========================================
        // CANDIDATE AI JOB MATCHING
        // ==========================================

        @GetMapping("/jobs/{id}/match")
        public Map<String, Object> match(
            @RequestHeader("Authorization") String t,
            @PathVariable long id
        ) {

            var s = auth(t, "CANDIDATE");

            String candidateSkills = db.queryForObject(

                "select skills from users where id=?",

                String.class,
                s.id()
            );

            var jobRows = db.queryForList(

                "select skills from jobs where id=?",

                id
            );

            if (jobRows.isEmpty()) {

                throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Job not found"
                );
            }

            String requiredSkills =
                (String) jobRows.get(0).get("skills");

            return requestAIMatch(
                candidateSkills,
                requiredSkills
            );
        }

        // ==========================================
        // NEW: RECRUITER DASHBOARD
        // ==========================================

        @GetMapping("/recruiter/dashboard")
        public Map<String, Object> recruiterDashboard(
            @RequestHeader("Authorization") String t
        ) {

            var s = auth(t, "RECRUITER");

            Long totalJobs = db.queryForObject(

                "select count(*) from jobs where recruiter_id=?",

                Long.class,
                s.id()
            );

            Map<String, Object> statistics =
                db.queryForMap(

                    "select " +
                    "count(*) as total_applications, " +
                    "count(distinct a.candidate_id) as total_candidates, " +
                    "count(*) filter (where a.status='APPLIED') as applied, " +
                    "count(*) filter (where a.status='SHORTLISTED') as shortlisted, " +
                    "count(*) filter (where a.status='REJECTED') as rejected, " +
                    "count(*) filter (where a.status='HIRED') as hired " +

                    "from applications a " +

                    "join jobs j on j.id=a.job_id " +

                    "where j.recruiter_id=?",

                    s.id()
                );

            Map<String, Object> dashboard =
                new LinkedHashMap<>();

            dashboard.put("total_jobs", totalJobs);
            dashboard.putAll(statistics);

            long totalApplications =
                ((Number) statistics.get(
                    "total_applications"
                )).longValue();

            long hired =
                ((Number) statistics.get(
                    "hired"
                )).longValue();

            double hiringRate = totalApplications == 0

                ? 0

                : Math.round(
                    (hired * 100.0 / totalApplications)
                    * 100
                ) / 100.0;

            dashboard.put(
                "hiring_rate",
                hiringRate
            );

            return dashboard;
        }

        // ==========================================
        // NEW: RECRUITER'S POSTED JOBS
        // ==========================================

        @GetMapping("/recruiter/jobs")
        public List<Map<String, Object>> recruiterJobs(
            @RequestHeader("Authorization") String t
        ) {

            var s = auth(t, "RECRUITER");

            return db.queryForList(

                "select j.*, " +

                "(select count(*) " +
                "from applications a " +
                "where a.job_id=j.id) as applicant_count " +

                "from jobs j " +

                "where j.recruiter_id=? " +

                "order by j.id desc",

                s.id()
            );
        }

        // ==========================================
        // NEW: RECRUITER CANDIDATE DETAILS
        // ==========================================

        @GetMapping("/recruiter/candidates")
        public List<Map<String, Object>> recruiterCandidates(
            @RequestHeader("Authorization") String t
        ) {

            var s = auth(t, "RECRUITER");

            return db.queryForList(

                "select " +

                "a.id as application_id, " +
                "a.status, " +

                "u.id as candidate_id, " +
                "u.name as candidate_name, " +
                "u.email as candidate_email, " +
                "u.skills as candidate_skills, " +

                "j.id as job_id, " +
                "j.title as job_title, " +
                "j.company, " +
                "j.location, " +
                "j.skills as required_skills " +

                "from applications a " +

                "join users u on u.id=a.candidate_id " +

                "join jobs j on j.id=a.job_id " +

                "where j.recruiter_id=? " +

                "order by a.id desc",

                s.id()
            );
        }

        // ==========================================
        // NEW: RECRUITER AI CANDIDATE COMPARISON
        // ==========================================

        @GetMapping("/recruiter/candidates/{id}/match")
        public Map<String, Object> recruiterCandidateMatch(
            @RequestHeader("Authorization") String t,
            @PathVariable long id
        ) {

            var s = auth(t, "RECRUITER");

            var rows = db.queryForList(

                "select " +

                "a.id as application_id, " +
                "a.status, " +

                "u.id as candidate_id, " +
                "u.name as candidate_name, " +
                "u.skills as candidate_skills, " +

                "j.id as job_id, " +
                "j.title as job_title, " +
                "j.skills as required_skills " +

                "from applications a " +

                "join users u on u.id=a.candidate_id " +

                "join jobs j on j.id=a.job_id " +

                "where a.id=? and j.recruiter_id=?",

                id,
                s.id()
            );

            if (rows.isEmpty()) {

                throw new ResponseStatusException(

                    HttpStatus.NOT_FOUND,

                    "Application not found"
                );
            }

            var candidate = rows.get(0);

            String candidateSkills =
                (String) candidate.get(
                    "candidate_skills"
                );

            String requiredSkills =
                (String) candidate.get(
                    "required_skills"
                );

            Map<String, Object> aiResult =
                requestAIMatch(

                    candidateSkills,

                    requiredSkills
                );

            Map<String, Object> result =
                new LinkedHashMap<>();

            result.putAll(candidate);
            result.putAll(aiResult);

            result.put(

                "note",

                "AI compatibility is based on listed technical skills. " +
                "Recruiters must independently review candidate qualifications."
            );

            return result;
        }

        // ==========================================
        // HANDLE DATABASE CONFLICTS
        // ==========================================

        @ExceptionHandler(
            org.springframework.dao
                .DataIntegrityViolationException.class
        )
        @ResponseStatus(HttpStatus.CONFLICT)
        public Map<String, String> conflict() {

            return Map.of(

                "message",

                "Duplicate or invalid record"
            );
        }
    }