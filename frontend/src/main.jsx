        import React, { useState, useEffect } from "react";
        import { createRoot } from "react-dom/client";
        import "./style.css";
        import RecruiterDashboard from "./RecruiterDashboard";

        const SKILL_LIST = [

            // Programming Languages
            "C", "C++", "C#", "Java", "Python",
            "JavaScript", "TypeScript", "PHP",
            "Ruby", "Go", "Rust", "Kotlin",
            "Swift", "Scala", "MATLAB",

            // Frontend Development
            "HTML", "HTML5", "CSS", "CSS3",
            "React", "Angular", "Vue",
            "Next.js", "Bootstrap", "Tailwind CSS",
            "jQuery", "Redux",

            // Backend Development
            "Spring Boot", "Spring Framework",
            "Spring MVC", "Node.js", "Express.js",
            "FastAPI", "Django", "Flask",
            ".NET", "ASP.NET", "Hibernate",
            "Microservices", "REST API", "GraphQL",

            // Databases
            "PostgreSQL", "MySQL", "MongoDB",
            "SQL", "SQLite", "Oracle",
            "Redis", "Firebase", "DynamoDB",
            "SQL Server",

            // Artificial Intelligence and Machine Learning
            "Artificial Intelligence",
            "Machine Learning",
            "Deep Learning",
            "Natural Language Processing",
            "Computer Vision",
            "Generative AI",
            "TensorFlow", "PyTorch",
            "Scikit-learn", "OpenCV",
            "Keras", "Transformers",
            "Sentence Transformer",
            "LLM", "RAG", "NLP",
            "Random Forest",

            // Data Science and Analytics
            "Data Science", "Data Analysis",
            "Data Visualization",
            "Pandas", "NumPy", "Matplotlib",
            "Seaborn", "Power BI", "Tableau",
            "Excel", "Apache Spark", "Hadoop",

            // Cloud Computing and DevOps
            "Cloud Computing",
            "AWS", "Azure", "GCP",
            "Docker", "Kubernetes",
            "Jenkins", "Terraform", "Ansible",
            "Linux", "CI/CD", "GitHub Actions",

            // Development Tools
            "Git", "GitHub", "GitLab",
            "Postman", "Maven", "Gradle",
            "VS Code", "IntelliJ IDEA",
            "Eclipse",

            // Software Testing
            "Selenium", "JUnit", "Mockito",
            "PyTest", "Jest", "Cypress",
            "Manual Testing", "API Testing",
            "Automation Testing",

            // Mobile Application Development
            "Android", "Flutter", "Dart",
            "React Native", "Android Studio",

            // Networking and Cybersecurity
            "Cybersecurity", "Networking",
            "TCP/IP", "Wireshark",
            "Ethical Hacking",

            // Emerging Technologies
            "IoT", "Arduino", "Raspberry Pi",
            "Blockchain", "Solidity",
            "Robotics", "Embedded Systems",

            // UI/UX Design
            "Figma", "Adobe XD", "UI/UX",
            "Canva",

            // Computer Science Fundamentals
            "Data Structures",
            "Algorithms",
            "OOP", "DBMS",
            "Operating Systems",
            "Computer Networks"

        ];

        function App() {

            // Application states

            const [user, U] = useState(null);
            const [page, P] = useState("jobs");
            const [jobs, J] = useState([]);
            const [apps, A] = useState([]);
            const [msg, M] = useState("");
            const [q, Q] = useState("");
            const [matches, S] = useState({});

            // Candidate profile states

            const [profile, setProfile] = useState(null);
            const [newSkills, setNewSkills] = useState("");
            const [profileLoading, setProfileLoading] = useState(false);
            const [savingSkills, setSavingSkills] = useState(false);

            // Resume analyzer states

                const [resumeFile, setResumeFile] = useState(null);
                const [resumeResult, setResumeResult] = useState(null);
                const [detectedSkills, setDetectedSkills] = useState([]);
                const [analyzing, setAnalyzing] = useState(false);
                const [aiRecommendations, setAiRecommendations] = useState([]);
                const [recommendationLoading, setRecommendationLoading] = useState(false);
                const [skillGapReports, setSkillGapReports] = useState({});
                const [skillGapLoading, setSkillGapLoading] = useState(null);

            // API connection

            async function api(path, method = "GET", body) {

                const response = await fetch("/api" + path, {
                    method,

                    headers: {
                        "Content-Type": "application/json",

                        ...(user
                            ? {
                                Authorization: "Bearer " + user.token
                            }
                            : {})
                    },

                    ...(body
                        ? { body: JSON.stringify(body) }
                        : {})
                });

                const text = await response.text();

                let data = null;

                if (text) {
                    try {
                        data = JSON.parse(text);
                    } catch {
                        data = text;
                    }
                }

                if (!response.ok) {

                    if (response.status === 401) {
                        throw Error(
                            "Invalid credentials or session expired. Please sign in again."
                        );
                    }

                    if (response.status === 403) {
                        throw Error(
                            "You do not have permission to perform this action."
                        );
                    }

                    if (response.status === 409) {
                        throw Error(
                            "Duplicate or invalid record. Please check your details."
                        );
                    }

                    throw Error(
                        data?.message ||
                        data?.error ||
                        "Request failed: " + response.status
                    );
                }

                return data;
            }

            // Common error handler

            async function run(fn) {

                try {

                    M("");
                    await fn();

                } catch (error) {

                    M(error.message);

                }
            }

            // Load available jobs

            function load() {

                return run(async () => {
                    J(await api("/jobs"));
                });

            }

            useEffect(() => {
                load();
            }, []);

            // Load candidate profile

            async function loadProfile() {

                setProfileLoading(true);
                setProfile(null);

                try {

                    const result = await api("/profile");

                    setProfile(result);

                } catch (error) {

                    M(error.message);

                } finally {

                    setProfileLoading(false);

                }
            }

            // Page navigation

            function navigate(p) {

                M("");

                if (
                    ["profile", "resume"].includes(p) &&
                    user?.role !== "CANDIDATE"
                ) {

                    M("Please sign in as a candidate.");
                    P("login");
                    return;

                }

                if (
                    p === "post" &&
                    user?.role !== "RECRUITER"
                ) {

                    M("Only recruiters can publish jobs.");
                    return;

                }

                if (p === "applications" && !user) {

                    P("login");
                    M("Please sign in first.");
                    return;

                }

                P(p);

                if (p === "jobs" || p === "resume") {

                    load();

                }

                if (p === "profile") {

                    setNewSkills("");
                    loadProfile();

                }

                if (p === "applications") {

                    A([]);

                    run(async () => {
                        A(await api("/applications"));
                    });

                }
            }

            // Registration, login and job publishing

            function submit(e) {

                e.preventDefault();

                const data = Object.fromEntries(
                    new FormData(e.target)
                );

                run(async () => {

                    if (page === "register") {

                        await api("/register", "POST", data);

                        P("login");

                        M("Account created. Please sign in.");

                    } else if (page === "login") {

                        const result = await api(
                            "/login",
                            "POST",
                            data
                        );

                        U(result);
                        S({});
                        A([]);
                        setProfile(null);

                        P("jobs");

                        M("Login successful!");

                    } else if (page === "post") {

                        if (user?.role !== "RECRUITER") {

                            M("Only recruiters can publish jobs.");
                            return;

                        }

                        await api("/jobs", "POST", data);

                        P("jobs");

                        await load();

                        M("Job published successfully!");

                    } else {

                        M("Invalid page. Please try again.");

                    }

                });
            }

            // Save skills to PostgreSQL

            async function saveSkills(skills) {

                if (!skills.trim()) {

                    M("Please enter at least one technical skill.");
                    return;

                }

                setSavingSkills(true);

                try {

                    const result = await api(
                        "/profile/skills",
                        "PUT",
                        { skills: skills.trim() }
                    );

                    S({});

                    setProfile(old =>
                        old
                            ? {
                                ...old,
                                skills: result.skills
                            }
                            : old
                    );

                    setNewSkills("");

                    M(
                        result.message ||
                        "Skills saved successfully!"
                    );

                    return true;

                } catch (error) {

                    M(error.message);
                    return false;

                } finally {

                    setSavingSkills(false);

                }
            }

            // Save manually entered profile skills

            function saveProfileSkills(e) {

                e.preventDefault();

                saveSkills(newSkills);

            }

            // Save detected resume skills

            function saveResumeSkills() {

                saveSkills(detectedSkills.join(", "));

            }

            // Extract technical skills

        function extractSkills(text) {

            if (!text || typeof text !== "string") {
                return [];
            }

            const normalizedText = text
                .normalize("NFKC")
                .replace(/\s+/g, " ")
                .trim();

            // Alternative names for technical skills

            const aliases = {

                "JavaScript": ["JavaScript", "JS", "ECMAScript"],

                "TypeScript": ["TypeScript", "TS"],

                "React": ["React", "React.js", "ReactJS"],

                "Node.js": ["Node.js", "NodeJS", "Node JS"],

                "Express.js": ["Express.js", "ExpressJS"],

                "Vue": ["Vue", "Vue.js", "VueJS"],

                "PostgreSQL": ["PostgreSQL", "Postgres"],

                "MongoDB": ["MongoDB", "Mongo DB"],

                "Spring Boot": ["Spring Boot", "SpringBoot"],

                "REST API": [
                    "REST API",
                    "REST APIs",
                    "RESTful API",
                    "RESTful APIs"
                ],

                "AWS": [
                    "AWS",
                    "Amazon Web Services"
                ],

                "GCP": [
                    "GCP",
                    "Google Cloud Platform"
                ],

                "Azure": [
                    "Azure",
                    "Microsoft Azure"
                ],

                "Machine Learning": [
                    "Machine Learning",
                    "ML"
                ],

                "Artificial Intelligence": [
                    "Artificial Intelligence",
                    "AI"
                ],

                "Natural Language Processing": [
                    "Natural Language Processing",
                    "NLP"
                ],

                "IoT": [
                    "IoT",
                    "Internet of Things"
                ],

                "Scikit-learn": [
                    "Scikit-learn",
                    "Sklearn",
                    "Scikit Learn"
                ],

                "Kubernetes": [
                    "Kubernetes",
                    "K8s"
                ],

                "C#": ["C#", "C Sharp"],

                "C++": ["C++", "CPP"],

                "OOP": [
                    "OOP",
                    "Object Oriented Programming",
                    "Object-Oriented Programming"
                ],

                "DBMS": [
                    "DBMS",
                    "Database Management System",
                    "Database Management Systems"
                ]

            };

            const detected = new Set();

            for (const skill of SKILL_LIST) {

                // Prevent incorrect C programming detection

                if (skill === "C") {

                    const cPattern =
                        /\bC\s+programming\b|\bprogramming\s+in\s+C\b|(?:^|[,;|])\s*C\s*(?=[,;|]|$)/;

                    if (cPattern.test(normalizedText)) {
                        detected.add("C");
                    }

                    continue;
                }

                // Prevent ordinary English "go" from matching

                if (skill === "Go") {

                    if (/\bGolang\b|\bGo\s+programming\b/i.test(
                        normalizedText
                    )) {
                        detected.add("Go");
                    }

                    continue;
                }

                const variations = aliases[skill] || [skill];

                for (const variation of variations) {

                    const escaped = variation.replace(
                        /[.*+?^${}()|[\]\\]/g,
                        "\\$&"
                    );

                    const pattern = new RegExp(
                        "(^|[^a-zA-Z0-9_])" +
                        escaped +
                        "(?=$|[^a-zA-Z0-9_])",
                        "i"
                    );

                    if (pattern.test(normalizedText)) {

                        detected.add(skill);
                        break;

                    }

                }

            }

            // Remove duplicate NLP representations

            if (detected.has("Natural Language Processing")) {
                detected.delete("NLP");
            }

            // Return unique detected skills

            return Array.from(detected);

        }
            // Analyze PDF resume
            async function generateAIRecommendations(skills) {

            setAiRecommendations([]);
            setRecommendationLoading(true);

            try {

                if (!skills.length || !jobs.length) {
                    return;
                }

        const response = await fetch("/api/ai/recommend", {

        method: "POST",

        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + user.token
        },

                    body: JSON.stringify({

                        candidate_skills: skills.join(", "),

                        jobs: jobs.map(job => ({
                            id: job.id,
                            title: job.title,
                            company: job.company,
                            location: job.location,
                            skills: job.skills || ""
                        }))

                    })

                });

                const result = await response.json();

                if (!response.ok) {
                    throw Error(
                        typeof result.detail === "string"
                            ? result.detail
                            : "AI recommendation failed."
                    );
                }

                setAiRecommendations(

                    result.recommendations.map(job => ({
                        ...job,
                        id: job.job_id,

                        result: {
                            score: job.score,
                            matched: job.matched,
                            missing: job.missing
                        }

                    }))

                );

            } catch (error) {

                M(error.message);

            } finally {

                setRecommendationLoading(false);

            }
        }
        async function analyzeSkillGap(job) {

            setSkillGapLoading(job.id);
            M("");

            try {

                const response = await fetch("/api/ai/skill-gap", {

    method: "POST",

    headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + user.token
    },

                    body: JSON.stringify({

                        candidate_skills: detectedSkills.join(", "),

                        required_skills:
                            job.required_skills || job.skills || "",

                        job_title: job.title

                    })

                });

                const result = await response.json();

                if (!response.ok) {

                    throw Error(
                        typeof result.detail === "string"
                            ? result.detail
                            : "Skill gap analysis failed."
                    );

                }

                setSkillGapReports(old => ({

                    ...old,

                    [job.id]: result

                }));

                M("Skill gap analysis completed successfully!");

            } catch (error) {

                M(error.message);

            } finally {

                setSkillGapLoading(null);

            }
        }

            async function analyzeResume() {

                if (!resumeFile) {

                    M("Please select a PDF resume.");
                    return;

                }

                if (
                    !resumeFile.name.toLowerCase().endsWith(".pdf")
                ) {

                    M("Only PDF resumes are supported.");
                    return;

                }

            setAnalyzing(true);
            setResumeResult(null);
            setDetectedSkills([]);
            setAiRecommendations([]);
            setSkillGapReports({});
            setSkillGapLoading(null);
            M("");

                try {

                    const formData = new FormData();

                    formData.append("file", resumeFile);

                const response = await fetch("/api/ai/resume", {

            method: "POST",

            headers: {
                Authorization: "Bearer " + user.token
            },

            body: formData

        });

                    const result = await response.json();

                    if (!response.ok) {

                        throw Error(

                            typeof result.detail === "string"
                                ? result.detail
                                : "Resume analysis failed."

                        );

                    }

                    if (
                        result.status !== "success" ||
                        !result.resume_text?.trim()
                    ) {

                        throw Error(
                            "No readable resume text found."
                        );

                    }

                    const skills = extractSkills(
                        result.resume_text
                        );
            setResumeResult(result);
            setDetectedSkills(skills);

            M("Resume analyzed successfully!");

            await generateAIRecommendations(skills);
                } catch (error) {

                    M(error.message);

                } finally {

                    setAnalyzing(false);

                }
            }

            // Calculate resume skill compatibility

            function calculateMatch(jobSkills) {

                const required = [

                    ...new Set(

                        (jobSkills || "")
                            .split(",")
                            .map(s => s.trim().toLowerCase())
                            .filter(Boolean)

                    )

                ];

                const candidate = detectedSkills.map(
                    s => s.toLowerCase()
                );

                const matched = required.filter(
                    skill => candidate.includes(skill)
                );

                const missing = required.filter(
                    skill => !candidate.includes(skill)
                );

                const score = required.length

                    ? Number(

                        (
                            matched.length /
                            required.length *
                            100
                        ).toFixed(2)

                    )

                    : 0;

                return { score, matched, missing };

            }

            // Rank recommended jobs

            const recommendations = aiRecommendations;

            // Saved candidate skills

            const savedSkills = [

                ...new Set(

                    (profile?.skills || "")
                        .split(",")
                        .map(s => s.trim())
                        .filter(Boolean)

                )

            ];

            // Apply for a job

            function applyJob(id) {

                run(async () => {

                    await api(
                        "/jobs/" + id + "/apply",
                        "POST"
                    );

                    M("Application submitted successfully!");

                });

            }

            // Semantic AI skill matching

            function matchJob(id) {

                run(async () => {

                    const result = await api(
                        "/jobs/" + id + "/match"
                    );

                    S(old => ({

                        ...old,

                        [id]: result

                    }));

                });

            }

            // Sign out

            async function signOut() {

            let logoutError = "";

            try {

                if (user?.token) {

                    await api("/logout", "POST");

                }

            } catch (error) {

                logoutError =
                    "Signed out locally. Server logout could not be confirmed.";

            } finally {

                U(null);
                P("jobs");

                S({});
                A([]);
                M(logoutError);

                setProfile(null);
                setNewSkills("");
                setProfileLoading(false);
                setSavingSkills(false);

                setResumeFile(null);
                setResumeResult(null);
                setDetectedSkills([]);
                setAnalyzing(false);

                setAiRecommendations([]);
                setRecommendationLoading(false);

                setSkillGapReports({});
                setSkillGapLoading(null);

            }

        }

            return (

                <>

                    {/* Navigation bar */}

                    <header>

                        <strong>
                            Hire<span>Hub</span>
                        </strong>

                        <nav>

                            <button
                                onClick={() => navigate("jobs")}
                            >
                                Explore jobs
                            </button>

                            {user ? (

                                <>

                                    {user.role === "CANDIDATE" && (

                                        <>

                                            <button
                                                onClick={() =>
                                                    navigate("profile")
                                                }
                                            >
                                                My Profile
                                            </button>

                                            <button
                                                onClick={() =>
                                                    navigate("resume")
                                                }
                                            >
                                                AI Resume Analyzer
                                            </button>

                                        </>

                                    )}

                                    <button
                                        onClick={() =>
                                            navigate("applications")
                                        }
                                    >
                                        Applications
                                    </button>

                                    {user.role === "RECRUITER" && (

            <>

                <button
                    onClick={() =>
                        navigate("dashboard")
                    }
                >
                    Recruiter Dashboard
                </button>

                <button
                    onClick={() =>
                        navigate("post")
                    }
                >
                    Post a job
                </button>

            </>

        )}

                                    <button onClick={signOut}>
                                        Sign out
                                    </button>

                                </>

                            ) : (

                                <>

                                    <button
                                        onClick={() =>
                                            navigate("login")
                                        }
                                    >
                                        Sign in
                                    </button>

                                    <button
                                        onClick={() =>
                                            navigate("register")
                                        }
                                    >
                                        Join now
                                    </button>

                                </>

                            )}

                        </nav>

                    </header>

                    <main>

                        {msg && (
                            <aside role="status">
                                {msg}
                            </aside>
                        )}
                        {/* Recruiter Dashboard page */}

        {page === "dashboard" &&
            user?.role === "RECRUITER" && (

                <RecruiterDashboard
                    api={api}
                    user={user}
                />

        )}

                        {/* Explore jobs page */}

                        {page === "jobs" && (

                            <>

                                <section className="hero">

                                    <small>
                                        YOUR NEXT CHAPTER STARTS HERE
                                    </small>

                                    <h1>
                                        Find work that
                                        <br />
                                        moves you forward.
                                    </h1>

                                    <p>
                                        Discover opportunities and
                                        connect with employers.
                                    </p>

                                    <input

                                        placeholder="Search by title, company or location"

                                        value={q}

                                        onChange={e =>
                                            Q(e.target.value)
                                        }

                                    />

                                </section>

                                <h2>

                                    {user

                                        ? "Welcome, " + user.name

                                        : "Explore opportunities"}

                                </h2>

                                <div className="grid">

                                    {jobs

                                        .filter(job =>

                                            [
                                                job.title,
                                                job.company,
                                                job.location
                                            ]

                                                .join(" ")
                                                .toLowerCase()
                                                .includes(q.toLowerCase())

                                        )

                                        .map(job => (

                                            <article key={job.id}>

                                                <small>
                                                    {job.company}
                                                </small>

                                                <h3>
                                                    {job.title}
                                                </h3>

                                                <p>
                                                    {job.location}
                                                </p>

                                                <p>
                                                    {job.description}
                                                </p>

                                                <p className="skills">
                                                    {job.skills}
                                                </p>

                                                {user?.role === "CANDIDATE" && (

                                                    <>

                                                        <button

                                                            onClick={() =>
                                                                applyJob(job.id)
                                                            }

                                                        >
                                                            Apply now
                                                        </button>

                                                        {" "}

                                                        <button

                                                            onClick={() =>
                                                                matchJob(job.id)
                                                            }

                                                        >
                                                            Skill match
                                                        </button>

                                                        {matches[job.id] && (

                                                            <>

                                                                <h3 className="match-score">

                                                                    {matches[job.id].score}% Match

                                                                </h3>

                                                                <p>

                                                                    <strong>
                                                                        Matched:
                                                                    </strong>

                                                                    {" "}

                                                                    {(matches[job.id].matched || [])
                                                                        .join(", ") || "None"}

                                                                </p>

                                                                <p>

                                                                    <strong>
                                                                        Missing:
                                                                    </strong>

                                                                    {" "}

                                                                    {(matches[job.id].missing || [])
                                                                        .join(", ") || "None"}

                                                                </p>

                                                            </>

                                                        )}

                                                    </>

                                                )}

                                            </article>

                                        ))}

                                </div>

                                {!jobs.length && (

                                    <p>No jobs available yet.</p>

                                )}

                            </>

                        )}

                        {/* Candidate profile page */}

                        {page === "profile" &&
                            user?.role === "CANDIDATE" && (

                            <>

                                <section className="resume-hero">

                                    <small>
                                        CANDIDATE DASHBOARD
                                    </small>

                                    <h1>My Profile</h1>

                                    <p>
                                        Manage your professional profile,
                                        technical skills and career opportunities.
                                    </p>

                                </section>

                                {profileLoading && (

                                    <article>

                                        <h2>Loading your profile...</h2>

                                    </article>

                                )}

                                {!profileLoading && !profile && (

                                    <article>

                                        <h2>
                                            Unable to load your profile
                                        </h2>

                                        <p>
                                            Please check your backend
                                            connection and try again.
                                        </p>

                                        <button onClick={loadProfile}>
                                            Try Again
                                        </button>

                                    </article>

                                )}

                                {profile && (

                                    <>

                                        <div className="resume-stats">

                                            <article>

                                                <small>Full Name</small>

                                                <h2>{profile.name}</h2>

                                            </article>

                                            <article>

                                                <small>Account Role</small>

                                                <h2>{profile.role}</h2>

                                            </article>

                                            <article>

                                                <small>Saved Skills</small>

                                                <h2>{savedSkills.length}</h2>

                                            </article>

                                        </div>

                                        <article>

                                            <h2>
                                                Personal Information
                                            </h2>

                                            <p>

                                                <strong>Full Name: </strong>

                                                {profile.name}

                                            </p>

                                            <p>

                                                <strong>Email: </strong>

                                                {profile.email}

                                            </p>

                                            <p>

                                                <strong>Account Type: </strong>

                                                {profile.role}

                                            </p>

                                            <p>

                                                <strong>Candidate ID: </strong>

                                                {profile.id}

                                            </p>

                                        </article>

                                        <article>

                                            <h2>
                                                My Technical Skills
                                            </h2>

                                            <p>
                                                Your saved professional skills.
                                            </p>

                                            <div className="skill-tags">

                                                {savedSkills.map(skill => (

                                                    <span

                                                        key={skill}

                                                        className="skill-tag"

                                                    >

                                                        ✓ {skill}

                                                    </span>

                                                ))}

                                            </div>

                                            {!savedSkills.length && (

                                                <p>
                                                    No technical skills saved yet.
                                                </p>

                                            )}

                                        </article>

                                        <article>

                                            <h2>
                                                Add Technical Skills
                                            </h2>

                                            <p>
                                                Add more skills to improve your
                                                job matching results.
                                            </p>

                                            <form
                                                onSubmit={saveProfileSkills}
                                            >

                                                <label>

                                                    Technical Skills

                                                    <input

                                                        type="text"

                                                        placeholder="Spring Boot, REST API, AWS"

                                                        value={newSkills}

                                                        onChange={e =>
                                                            setNewSkills(
                                                                e.target.value
                                                            )
                                                        }

                                                        maxLength={2000}

                                                        required

                                                    />

                                                </label>

                                                <button

                                                    type="submit"

                                                    disabled={
                                                        savingSkills ||
                                                        !newSkills.trim()
                                                    }

                                                >

                                                    {savingSkills

                                                        ? "Saving..."

                                                        : "Add Skills"}

                                                </button>

                                            </form>

                                        </article>

                                        <h2>Career Tools</h2>

                                        <div className="grid">

                                            <article>

                                                <h3>
                                                    📄 AI Resume Analyzer
                                                </h3>

                                                <p>
                                                    Upload your resume and
                                                    discover technical skills.
                                                </p>

                                                <button

                                                    onClick={() =>
                                                        navigate("resume")
                                                    }

                                                >
                                                    Analyze Resume
                                                </button>

                                            </article>

                                            <article>

                                                <h3>
                                                    💼 My Applications
                                                </h3>

                                                <p>
                                                    Track your applications
                                                    and recruitment status.
                                                </p>

                                                <button

                                                    onClick={() =>
                                                        navigate("applications")
                                                    }

                                                >
                                                    View Applications
                                                </button>

                                            </article>

                                            <article>

                                                <h3>
                                                    🔍 Explore Jobs
                                                </h3>

                                                <p>
                                                    Discover suitable jobs
                                                    based on your profile.
                                                </p>

                                                <button

                                                    onClick={() =>
                                                        navigate("jobs")
                                                    }

                                                >
                                                    Explore Jobs
                                                </button>

                                            </article>

                                        </div>

                                    </>

                                )}

                            </>

                        )}

                        {/* AI Resume Analyzer page */}

                        {page === "resume" &&
                            user?.role === "CANDIDATE" && (

                            <>

                                <section className="resume-hero">

                                    <small>
                                        SMART CAREER ASSISTANT
                                    </small>

                                    <h1>AI Resume Analyzer</h1>

                                    <p>
                                        Upload your resume, discover your
                                        technical skills and find suitable jobs.
                                    </p>

                                </section>

                                <article className="resume-upload">

                                    <div className="upload-icon">
                                        📄
                                    </div>

                                    <h2>Upload your resume</h2>

                                    <p>
                                        Supported file format: PDF
                                    </p>

                                    <input

                                        type="file"

                                        accept=".pdf,application/pdf"

                                        disabled={analyzing}

                                        onChange={e => {

                                            setResumeFile(
                                                e.target.files[0] || null
                                            );

                                            setResumeResult(null);

                                            setDetectedSkills([]);

                                            M("");

                                        }}

                                    />

                                    {resumeFile && (

                                        <p>{resumeFile.name}</p>

                                    )}

                                    <button

                                        onClick={analyzeResume}

                                        disabled={
                                            analyzing || !resumeFile
                                        }

                                    >

                                        {analyzing

                                            ? "Analyzing resume..."

                                            : "Analyze Resume"}

                                    </button>

                                </article>

                                {resumeResult && (

                                    <>

                                        <div className="resume-stats">

                                            <article>

                                                <small>Resume status</small>

                                                <h2>Analyzed</h2>

                                            </article>

                                            <article>

                                                <small>Words extracted</small>

                                                <h2>
                                                    {resumeResult.word_count}
                                                </h2>

                                            </article>

                                            <article>

                                                <small>Skills detected</small>

                                                <h2>
                                                    {detectedSkills.length}
                                                </h2>

                                            </article>

                                        </div>

                                        <article>

                                            <h2>
                                                Detected Technical Skills
                                            </h2>

                                            <div className="skill-tags">

                                                {detectedSkills.map(skill => (

                                                    <span

                                                        className="skill-tag"

                                                        key={skill}

                                                    >
                                                        ✓ {skill}
                                                    </span>

                                                ))}

                                            </div>

                                            {!detectedSkills.length && (

                                                <p>
                                                    No supported technical
                                                    skills detected.
                                                </p>

                                            )}

                                            <button

                                                disabled={
                                                    savingSkills ||
                                                    !detectedSkills.length
                                                }

                                                onClick={saveResumeSkills}

                                            >

                                                {savingSkills

                                                    ? "Saving skills..."

                                                    : "Save Skills to My Profile"}

                                            </button>

                                        </article>

                                        <article>

                                            <h2>Extracted Resume Text</h2>

                                            <pre className="resume-text">

                                                {resumeResult.resume_text}

                                            </pre>

                                        </article>

                                        <h2>Recommended Jobs</h2>

                                        <p>
                                            Jobs ranked by resume
                                            skill compatibility.
                                        </p>

                                        {recommendations.map(job => (

                                            <article

                                                key={job.id}

                                                className="recommendation-card"

                                            >

                                                <small>
                                                    {job.company}
                                                </small>

                                                <h3>
                                                    {job.title}
                                                </h3>

                                                <p>
                                                    {job.location}
                                                </p>

                                                <h2 className="match-score">

                                                    {job.result.score}% Match

                                                </h2>

                                                <div className="match-progress">

                                                    <div

                                                        style={{

                                                            width:
                                                                job.result.score + "%",

                                                            background:

                                                                job.result.score >= 75

                                                                    ? "#16a34a"

                                                                    : job.result.score >= 50

                                                                    ? "#2563eb"

                                                                    : "#f59e0b"

                                                        }}

                                                    />

                                                </div>

                                                <h4>Matched Skills</h4>

                                                <div className="skill-tags">

                                                    {job.result.matched.map(skill => (

                                                        <span

                                                            key={skill}

                                                            className="skill-tag"

                                                        >

                                                            ✓ {skill}

                                                        </span>

                                                    ))}

                                                    {!job.result.matched.length && (

                                                        <p>No matching skills.</p>

                                                    )}

                                                </div>

                                                <h4>Missing Skills</h4>

                                                <div className="skill-tags">

                                                    {job.result.missing.map(skill => (

                                                        <span

                                                            key={skill}

                                                            className="missing-tag"

                                                        >

                                                            {skill}

                                                        </span>

                                                    ))}

                                                    {!job.result.missing.length && (

                                                        <p>
                                                            All required skills matched!
                                                        </p>

                                                    )}

                                                </div>

                                                {job.result.missing.length > 0 && (

                                                    <p>

                                                        <strong>
                                                            Improvement suggestion:
                                                        </strong>

                                                        {" Learn "}

                                                        {job.result.missing.join(", ")}

                                                        {" to improve your compatibility."}

                                                    </p>

                                                )}
                                                <button
            onClick={() => analyzeSkillGap(job)}
            disabled={skillGapLoading !== null}
        >
            {skillGapLoading === job.id
                ? "Analyzing Skill Gap..."
                : "View Skill Gap Analysis"}
        </button>
        {skillGapReports[job.id] && (

            <section style={{
                marginTop: "20px",
                padding: "20px",
                background: "#f8fafc",
                border: "1px solid #dbeafe",
                borderRadius: "12px"
            }}>

                <h2>Skill Gap Analysis</h2>

                <p>
                    {skillGapReports[job.id].readiness}
                </p>

                <div className="resume-stats">

                    <article>
                        <small>Current Match</small>
                        <h2>
                            {skillGapReports[job.id].current_match}%
                        </h2>
                    </article>

                    <article>
                        <small>Matched Skills</small>
                        <h2 style={{ color: "#16a34a" }}>
                            {skillGapReports[job.id].matched_count}
                        </h2>
                    </article>

                    <article>
                        <small>Missing Skills</small>
                        <h2 style={{ color: "#dc2626" }}>
                            {skillGapReports[job.id].missing_count}
                        </h2>
                    </article>

                </div>

                <h3>Personalized Learning Roadmap</h3>

                {skillGapReports[job.id].learning_roadmap.map(item => (

                    <article key={item.step}>

                        <h3 style={{
                            textTransform: "capitalize"
                        }}>
                            Step {item.step}: {item.skill}
                        </h3>

                        <p>
                            Priority: {item.priority}
                        </p>

                        <h4>Topics to Learn</h4>

                        <ul>
                            {item.learning_topics.map(topic => (
                                <li key={topic}>
                                    {topic}
                                </li>
                            ))}
                        </ul>

                        <p>
                            Potential Skill Coverage:
                            {" "}{item.potential_coverage}%
                        </p>

                        <div className="match-progress">

                            <div style={{
                                width: item.potential_coverage + "%",
                                background: "#16a34a"
                            }} />

                        </div>

                    </article>

                ))}

                {!skillGapReports[job.id].missing_count && (
                    <p>Excellent! All listed required skills are matched.</p>
                )}

                <p>
                    <strong>Potential Skill Coverage: </strong>

                    {skillGapReports[job.id].potential_match}%

                </p>

                <small>
                    {skillGapReports[job.id].note}
                </small>

            </section>

        )}

        {" "}

                                                <button

                                                    onClick={() =>
                                                        applyJob(job.id)
                                                    }

                                                >

                                                    Apply now

                                                </button>

                                            </article>

                                        ))}

                                        {!recommendations.length && (

                                            <p>
                                                No jobs available for comparison.
                                            </p>

                                        )}

                                    </>

                                )}

                            </>

                        )}

                        {/* Applications page */}

                        {page === "applications" && user && (

                            <>

                                <section className="resume-hero">

                                    <small>APPLICATION TRACKING</small>

                                    <h1>

                                        {user.role === "RECRUITER"

                                            ? "Candidate Applications"

                                            : "My Applications"}

                                    </h1>

                                    <p>
                                        Track recruitment progress
                                        and application status.
                                    </p>

                                </section>

                                {apps.map(application => (

                                    <article key={application.id}>

                                        <h3>

                                            {application.title}

                                            {" · "}

                                            {application.company}

                                        </h3>

                                        <p>

                                            <strong>
                                                Candidate:
                                            </strong>

                                            {" "}

                                            {application.name}

                                        </p>

                                        <p>

                                            <strong>Status: </strong>

                                            {application.status}

                                        </p>

                                        {user.role === "RECRUITER" && (

                                            <select

                                                value={application.status}

                                                onChange={e => {

                                                    const status =
                                                        e.target.value;

                                                    run(async () => {

                                                        await api(

                                                            "/applications/" +
                                                            application.id,

                                                            "PUT",

                                                            { status }

                                                        );

                                                        A(
                                                            await api("/applications")
                                                        );

                                                        M(
                                                            "Application status updated."
                                                        );

                                                    });

                                                }}

                                            >

                                                {[

                                                    "APPLIED",
                                                    "SHORTLISTED",
                                                    "REJECTED",
                                                    "HIRED"

                                                ].map(status => (

                                                    <option

                                                        key={status}

                                                        value={status}

                                                        disabled={
                                                            status === "APPLIED"
                                                        }

                                                    >

                                                        {status}

                                                    </option>

                                                ))}

                                            </select>

                                        )}

                                    </article>

                                ))}

                                {!apps.length && (

                                    <article>

                                        <h3>No applications yet.</h3>

                                        <p>
                                            Applications will appear here.
                                        </p>

                                    </article>

                                )}

                            </>

                        )}

                        {/* Login page */}

                        {page === "login" && (

                            <form

                                key="login"

                                onSubmit={submit}

                            >

                                <h1>Welcome back</h1>

                                <p>
                                    Sign in to your HireHub account.
                                </p>

                                <label>

                                    Email

                                    <input

                                        name="email"

                                        type="email"

                                        placeholder="Enter your email"

                                        autoComplete="email"

                                        required

                                    />

                                </label>

                                <label>

                                    Password

                                    <input

                                        name="password"

                                        type="password"

                                        placeholder="Enter your password"

                                        autoComplete="current-password"

                                        required

                                    />

                                </label>

                                <button type="submit">

                                    Sign in

                                </button>

                                <p>
                                    Don't have an account?
                                </p>

                                <button

                                    type="button"

                                    onClick={() =>
                                        navigate("register")
                                    }

                                >

                                    Create account

                                </button>

                            </form>

                        )}

                        {/* Registration page */}

                        {page === "register" && (

                            <form

                                key="register"

                                onSubmit={submit}

                            >

                                <h1>Create your account</h1>

                                <label>

                                    Full Name

                                    <input

                                        name="name"

                                        placeholder="Enter your full name"

                                        required

                                    />

                                </label>

                                <label>

                                    Email

                                    <input

                                        type="email"

                                        name="email"

                                        placeholder="Enter your email"

                                        required

                                    />

                                </label>

                                <label>

                                    Password

                                    <input

                                        type="password"

                                        name="password"

                                        placeholder="Minimum 8 characters"

                                        minLength={8}

                                        maxLength={72}

                                        autoComplete="new-password"

                                        required

                                    />

                                </label>

                                <label>

                                    Technical Skills

                                    <input

                                        name="skills"

                                        placeholder="Java, Python, React, SQL"

                                    />

                                </label>

                                <label>

                                    Role

                                    <select name="role">

                                        <option value="CANDIDATE">

                                            CANDIDATE

                                        </option>

                                        <option value="RECRUITER">

                                            RECRUITER

                                        </option>

                                    </select>

                                </label>

                                <button type="submit">

                                    Register

                                </button>

                                <p>

                                    Already have an account?

                                </p>

                                <button

                                    type="button"

                                    onClick={() =>
                                        navigate("login")
                                    }

                                >

                                    Sign in

                                </button>

                            </form>

                        )}

                        {/* Recruiter job posting page */}

                        {page === "post" &&
                            user?.role === "RECRUITER" && (

                            <form

                                key="post"

                                onSubmit={submit}

                            >

                                <h1>Publish a job</h1>

                                <p>
                                    Find the right candidates
                                    for your organization.
                                </p>

                                <label>

                                    Job Title

                                    <input

                                        name="title"

                                        placeholder="Java Full Stack Developer"

                                        required

                                    />

                                </label>

                                <label>

                                    Company

                                    <input

                                        name="company"

                                        placeholder="Company name"

                                        required

                                    />

                                </label>

                                <label>

                                    Location

                                    <input

                                        name="location"

                                        placeholder="Bangalore, India"

                                        required

                                    />

                                </label>

                                <label>

                                    Job Description

                                    <textarea

                                        name="description"

                                        placeholder="Enter job description"

                                        required

                                    />

                                </label>

                                <label>

                                    Required Skills

                                    <input

                                        name="skills"

                                        placeholder="Java, Spring Boot, React"

                                        required

                                    />

                                </label>

                                <button type="submit">

                                    Publish Job

                                </button>

                            </form>

                        )}

                    </main>

                    <footer>

                        HireHub · Recruitment made simpler

                    </footer>

                </>

            );
        }

        createRoot(
            document.getElementById("root")
        ).render(<App />);