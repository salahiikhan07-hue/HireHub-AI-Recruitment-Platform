import React, { useEffect, useState } from "react";
import {
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";
export default function RecruiterDashboard({ api, user }) {

    const [stats, setStats] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [candidates, setCandidates] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedJob, setSelectedJob] = useState("ALL");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [updating, setUpdating] = useState(null);

    // Load recruiter dashboard data

    async function loadDashboard() {

        setLoading(true);
        setError("");

        try {

            const [
                dashboardData,
                jobData,
                candidateData
            ] = await Promise.all([

                api("/recruiter/dashboard"),

                api("/recruiter/jobs"),

                api("/recruiter/candidates")

            ]);

            setStats(dashboardData);
            setJobs(jobData);
            setCandidates(candidateData);

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);

        }
    }

    useEffect(() => {

        loadDashboard();

    }, []);

    // Update candidate application status

    async function updateStatus(id, status) {

        setUpdating(id);
        setError("");

        try {

            await api(
                "/applications/" + id,
                "PUT",
                { status }
            );

            await loadDashboard();

        } catch (err) {

            setError(err.message);

        } finally {

            setUpdating(null);

        }
    }
    // Compare candidate skills with job requirements

function compareTechnicalSkills(candidateSkills, requiredSkills) {

    const candidate = new Set(

        (candidateSkills || "")
            .split(",")
            .map(skill => skill.trim().toLowerCase())
            .filter(Boolean)

    );

    const required = [

        ...new Set(

            (requiredSkills || "")
                .split(",")
                .map(skill => skill.trim().toLowerCase())
                .filter(Boolean)

        )

    ];

    return required.map(skill => ({

        skill: skill,

        listed: candidate.has(skill)

    }));

}

    // Filter applications

    const filteredCandidates = candidates.filter(candidate => {

        const jobMatches =
            selectedJob === "ALL" ||
            String(candidate.job_id) === selectedJob;

        const statusMatches =
            selectedStatus === "ALL" ||
            candidate.status === selectedStatus;

        return jobMatches && statusMatches;

    });

    // Application analytics

    const analytics = [

        {
            label: "Applied",
            count: stats?.applied || 0,
            color: "#2563eb"
        },

        {
            label: "Shortlisted",
            count: stats?.shortlisted || 0,
            color: "#f59e0b"
        },

        {
            label: "Rejected",
            count: stats?.rejected || 0,
            color: "#dc2626"
        },

        {
            label: "Hired",
            count: stats?.hired || 0,
            color: "#16a34a"
        }

    ];

    const maximum = Math.max(
        1,
        ...analytics.map(item => item.count)
    );

    return (

        <>

            <section className="resume-hero">

                <small>
                    HIREHUB RECRUITMENT MANAGEMENT
                </small>

                <h1>Recruiter Dashboard</h1>

                <p>
                    Welcome, {user.name}. Manage your jobs,
                    applicants and recruitment performance.
                </p>

                <button
                    onClick={loadDashboard}
                    disabled={loading || updating !== null}
                >
                    Refresh Dashboard
                </button>

            </section>

            {error && (

                <aside role="alert">
                    {error}
                </aside>

            )}

            {loading && (

                <article>
                    <h2>Loading recruiter dashboard...</h2>
                </article>

            )}

            {!loading && stats && (

                <>

                    <h2>Recruitment Overview</h2>

                    <div className="resume-stats">

                        <article>
                            <small>Posted Jobs</small>
                            <h2>{stats.total_jobs}</h2>
                        </article>

                        <article>
                            <small>Total Applications</small>
                            <h2>{stats.total_applications}</h2>
                        </article>

                        <article>
                            <small>Unique Candidates</small>
                            <h2>{stats.total_candidates}</h2>
                        </article>

                        <article>
                            <small>Pending Applications</small>
                            <h2>{stats.applied}</h2>
                        </article>

                        <article>
                            <small>Shortlisted</small>
                            <h2 style={{ color: "#f59e0b" }}>
                                {stats.shortlisted}
                            </h2>
                        </article>

                        <article>
                            <small>Rejected</small>
                            <h2 style={{ color: "#dc2626" }}>
                                {stats.rejected}
                            </h2>
                        </article>

                        <article>
                            <small>Hired</small>
                            <h2 style={{ color: "#16a34a" }}>
                                {stats.hired}
                            </h2>
                        </article>

                        <article>
                            <small>Hiring Rate</small>
                            <h2>{stats.hiring_rate}%</h2>
                        </article>

                    </div>

                    <article>

                        <h2>Recruitment Analytics</h2>
                        <div className="resume-stats">

    {[
        {
            label: "Pending Review Rate",
            count: stats.applied,
            color: "#2563eb"
        },
        {
            label: "Shortlisting Rate",
            count: stats.shortlisted,
            color: "#f59e0b"
        },
        {
            label: "Rejection Rate",
            count: stats.rejected,
            color: "#dc2626"
        },
        {
            label: "Hiring Rate",
            count: stats.hired,
            color: "#16a34a"
        }

    ].map(item => {

        const percentage = stats.total_applications > 0

            ? (
                item.count /
                stats.total_applications *
                100
            ).toFixed(2)

            : "0.00";

        return (

            <article key={item.label}>

                <small>{item.label}</small>

                <h2 style={{ color: item.color }}>
                    {percentage}%
                </h2>

                <div className="match-progress">

                    <div style={{
                        width: percentage + "%",
                        background: item.color
                    }} />

                </div>

                <p>
                    {item.count} of {stats.total_applications}
                    {" "}applications
                </p>

            </article>

        );

    })}

</div>
                        <div style={{
    width: "100%",
    marginTop: "20px",
    marginBottom: "25px",
    padding: "20px",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    background: "#ffffff",
    boxSizing: "border-box"
}}>

    <h3>Application Status Distribution</h3>

    <p>
        Live distribution of candidate applications
        based on recruitment status.
    </p>

    {stats.total_applications > 0 ? (

        <ResponsiveContainer width="100%" height={320}>

            <PieChart>

                <Pie
                    data={analytics.filter(
                        item => item.count > 0
                    )}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={3}
                    label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                >

                    {analytics
                        .filter(item => item.count > 0)
                        .map(item => (

                            <Cell
                                key={item.label}
                                fill={item.color}
                            />

                        ))}

                </Pie>

                <Tooltip />

                <Legend />

            </PieChart>

        </ResponsiveContainer>

    ) : (

        <p>No application data available yet.</p>

    )}

</div>

                        <p>
                            Application distribution by status
                        </p>

                        {analytics.map(item => (

                            <div
                                key={item.label}
                                style={{ marginBottom: "22px" }}
                            >

                                <div style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    marginBottom: "8px"
                                }}>

                                    <strong>{item.label}</strong>

                                    <strong>{item.count}</strong>

                                </div>

                                <div
                                    className="match-progress"
                                >

                                    <div style={{

                                        width:
                                            (item.count / maximum * 100) + "%",

                                        background: item.color

                                    }} />

                                </div>

                            </div>

                        ))}

                    </article>
                    <article style={{
    marginTop: "25px",
    marginBottom: "25px"
}}>

    <h2>Applications per Job</h2>

    <p>
        Compare the number of applications
        received for each published job.
    </p>

    {jobs.length > 0 ? (

        <ResponsiveContainer width="100%" height={350}>

            <BarChart
                data={jobs.map(job => ({
                    name: job.title,
                    applications: Number(
                        job.applicant_count || 0
                    )
                }))}
                margin={{
                    top: 20,
                    right: 20,
                    left: 0,
                    bottom: 30
                }}
            >

                <CartesianGrid strokeDasharray="3 3" />

                <XAxis
                    dataKey="name"
                    interval={0}
                    tick={{ fontSize: 12 }}
                />

                <YAxis allowDecimals={false} />

                <Tooltip />

                <Legend />

                <Bar
                    dataKey="applications"
                    name="Total Applications"
                    fill="#2563eb"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={70}
                />

            </BarChart>

        </ResponsiveContainer>

    ) : (

        <p>No published jobs available yet.</p>

    )}

</article>

                    <h2>My Posted Jobs</h2>

                    <div className="grid">

                        {jobs.map(job => (

                            <article key={job.id}>

                                <small>{job.company}</small>

                                <h3>{job.title}</h3>

                                <p>{job.location}</p>

                                <p>{job.description}</p>

                                <p className="skills">
                                    {job.skills}
                                </p>

                                <h3>
                                    {job.applicant_count} Applications
                                </h3>

                                <button onClick={() =>
                                    setSelectedJob(String(job.id))
                                }>
                                    View Applicants
                                </button>

                            </article>

                        ))}

                    </div>

                    {!jobs.length && (

                        <article>
                            <p>No jobs published yet.</p>
                        </article>

                    )}

                    <h2>Candidate Applications</h2>

                    <article>

                        <label>

                            Filter by Job

                            <select
                                value={selectedJob}
                                onChange={e =>
                                    setSelectedJob(e.target.value)
                                }
                            >

                                <option value="ALL">
                                    All Jobs
                                </option>

                                {jobs.map(job => (

                                    <option
                                        key={job.id}
                                        value={String(job.id)}
                                    >
                                        {job.title}
                                    </option>

                                ))}

                            </select>

                        </label>

                        <label>

                            Filter by Status

                            <select
                                value={selectedStatus}
                                onChange={e =>
                                    setSelectedStatus(e.target.value)
                                }
                            >

                                {[
                                    "ALL",
                                    "APPLIED",
                                    "SHORTLISTED",
                                    "REJECTED",
                                    "HIRED"
                                ].map(status => (

                                    <option
                                        key={status}
                                        value={status}
                                    >
                                        {status}
                                    </option>

                                ))}

                            </select>

                        </label>

                        <p>
                            Showing {filteredCandidates.length}
                            {" "}applications
                        </p>

                    </article>

                    {filteredCandidates.map(candidate => (

                        <article
                            key={candidate.application_id}
                            className="recommendation-card"
                        >

                            <small>
                                APPLICATION #{candidate.application_id}
                            </small>

                            <h2>{candidate.candidate_name}</h2>

                            <p>
                                <strong>Email: </strong>
                                {candidate.candidate_email}
                            </p>

                            <p>
                                <strong>Applied Job: </strong>
                                {candidate.job_title}
                            </p>

                            <p>
                                <strong>Location: </strong>
                                {candidate.location}
                            </p>

                            <h4>Candidate's Listed Technical Skills</h4>

                            <div className="skill-tags">

                                {(candidate.candidate_skills || "")
                                    .split(",")
                                    .map(skill => skill.trim())
                                    .filter(Boolean)
                                    .map((skill, index) => (

                                        <span
                                            key={index}
                                            className="skill-tag"
                                        >
                                            {skill}
                                        </span>

                                    ))}

                                {!candidate.candidate_skills?.trim() && (

                                    <p>No saved skills provided.</p>

                                )}

                            </div>
                            <section style={{
    marginTop: "20px",
    marginBottom: "20px",
    padding: "20px",
    background: "#f8fafc",
    border: "1px solid #dbeafe",
    borderRadius: "12px"
}}>

    <h3>Technical Skills Comparison</h3>

    <p>
        Compare the candidate's listed skills
        with the job requirements.
    </p>

    <div style={{ overflowX: "auto" }}>

        <table style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left"
        }}>

            <thead>

                <tr style={{
                    background: "#e2e8f0"
                }}>

                    <th style={{ padding: "12px" }}>
                        Required Skill
                    </th>

                    <th style={{ padding: "12px" }}>
                        Profile Evidence
                    </th>

                </tr>

            </thead>

            <tbody>

                {compareTechnicalSkills(
                    candidate.candidate_skills,
                    candidate.required_skills
                ).map(item => (

                    <tr
                        key={item.skill}
                        style={{
                            borderBottom: "1px solid #e2e8f0"
                        }}
                    >

                        <td style={{
                            padding: "12px",
                            textTransform: "capitalize"
                        }}>
                            {item.skill}
                        </td>

                        <td style={{
                            padding: "12px",
                            fontWeight: "600",
                            color: item.listed
                                ? "#16a34a"
                                : "#64748b"
                        }}>

                            {item.listed
                                ? "✓ Listed in profile"
                                : "Not listed"}

                        </td>

                    </tr>

                ))}

            </tbody>

        </table>

    </div>

    <p style={{
        fontSize: "13px",
        color: "#64748b",
        marginTop: "15px"
    }}>

        Skills are self-reported.
        A skill not listed does not necessarily
        mean the candidate lacks that skill.
        Independent verification is required.

    </p>

</section>

                            <h4>Job Required Skills</h4>

                            <div className="skill-tags">

                                {(candidate.required_skills || "")
                                    .split(",")
                                    .map(skill => skill.trim())
                                    .filter(Boolean)
                                    .map((skill, index) => (

                                        <span
                                            key={index}
                                            className="skill-tag"
                                        >
                                            {skill}
                                        </span>

                                    ))}

                            </div>

                            <p>
                                <small>
                                    Review the candidate's qualifications
                                    independently. Listed skills are
                                    self-reported and may be incomplete.
                                </small>
                            </p>

                            <p>
                                <strong>Current Status: </strong>
                                {candidate.status}
                            </p>

                            <label>

                                Update Application Status

                                <select

                                    value={candidate.status}

                                    disabled={updating !== null}

                                    onChange={e =>

                                        updateStatus(
                                            candidate.application_id,
                                            e.target.value
                                        )

                                    }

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
                                            disabled={status === "APPLIED"}
                                        >
                                            {status}
                                        </option>

                                    ))}

                                </select>

                            </label>

                        </article>

                    ))}

                    {!filteredCandidates.length && (

                        <article>
                            <h3>No applications found.</h3>
                            <p>
                                Applications matching your filters
                                will appear here.
                            </p>
                        </article>

                    )}

                </>

            )}

        </>

    );

}