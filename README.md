# HireHub — PostgreSQL starter

## Windows setup
1. Extract into a NEW folder, preferably C:\Projects (outside OneDrive). Do not overwrite your old project.
2. Requires running PostgreSQL server, pgAdmin, JDK 21 (recommended), Maven and Node.js 22. Java 26 is not verified. Maven and npm need internet to download dependencies.
3. In pgAdmin connect to the server, right-click Databases > Create > Database, name it `hirehub_db`, owner `postgres` (or your actual database user). No need to manually run the schema: Spring Boot initializes the three tables on startup. If an incompatible schema already exists, use a fresh database rather than deleting data.
4. Double-click start-backend.cmd, enter database username and password locally. If Maven is only available in the VS Code Java terminal, open that terminal, cd backend, run `set DB_USER=postgres`, `set "DB_PASSWORD=your actual password"`, then `mvn spring-boot:run` (CMD syntax). Wait for Tomcat port 8080. No clean command needed.
5. Double-click start-frontend.cmd. Open http://localhost:5173. Keep both terminals running.
6. Test: register recruiter, sign in, post a job; sign out, register candidate with comma-separated skills, sign in, apply and check skill match; sign in as recruiter and update status.

## Scope
Working-source starter design: React UI, Spring Boot JDBC REST endpoints, PostgreSQL schema, BCrypt password hashing, in-memory bearer sessions, role checks, job search/posting, applications and deterministic skill matching. Sessions expire on backend restart. Not JWT, not a trained AI model. Admin, resume parsing, notifications, advanced dashboards and production security are not implemented. Local development only. Spring Boot 3.5.16 selected from the IDE suggestion; the 3.5 line is outside OSS support according to the IDE. Upgrade and test before deployment.

## Verification
Archive integrity and XML syntax checked. Maven/npm dependencies and live PostgreSQL integration were not tested in the packaging environment.
