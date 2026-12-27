<<<<<<< HEAD
# AlumniConnect AI — Spring Boot Backend

REST API for AlumniConnect AI (Phases 2–4 core foundation).

## Requirements

- Java 25 (JDK 25)
- Maven 3.9+ (or bundled Maven in IntelliJ IDEA)
- MySQL 8.0 running on `localhost:3306`

## Running locally

Option A — prompt securely for the MySQL password:

```bat
run-dev.bat
```

Option B — set environment variables and run Maven directly:

```bash
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
mvn spring-boot:run
```

The JDBC URL uses `createDatabaseIfNotExist=true`, so the `alumniconnect` database is created automatically on first start. Hibernate creates/updates tables (`ddl-auto=update`), and `DataSeeder` populates departments plus demo accounts once when the `users` table is empty.

Option C — run against an in-memory H2 database (no MySQL setup needed, for local demos/tests):

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=local-h2
```

Then run the automated API smoke test:

```bash
node smoke-test.mjs
```

It verifies auth, JWT, RBAC, verification workflow, directory search/filter, profile updates, and password reset (21 checks).

## Configuration (`application.properties`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `DB_URL` | `jdbc:mysql://localhost:3306/alumniconnect?...` | MySQL connection URL |
| `DB_USERNAME` | `root` | Database user |
| `DB_PASSWORD` | *(empty)* | Database password |
| `JWT_SECRET` | dev default | Signing key (override in production, >= 32 chars) |
| `JWT_EXPIRATION_MS` | `86400000` | Token validity (24h) |
| `CORS_ORIGINS` | `http://localhost:5173,http://localhost:3000` | Allowed frontend origins |
| `DEV_MODE` | `true` | Exposes password-reset token in response for local testing; set `false` in production |

## Demo accounts (password for all: `Alumni@123`)

| Role | Email | Notes |
| --- | --- | --- |
| Admin | `admin@alumniconnect.edu` | Review pending verifications, view analytics |
| Student | `student@alumniconnect.edu` | Career goal: Java Backend Developer |
| Verified Alumni | `aarav.sharma@alumniconnect.edu` | Microsoft, Java/Spring Boot |
| Pending Alumni | `meera.nair@alumniconnect.edu` | Appears in admin verification queue |

## API endpoints (`/api/v1`)

### Public

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | Service health check |
| GET | `/departments` | Department list for forms/filters |
| POST | `/auth/register` | Register Student or Alumni (alumni start as `PENDING`) |
| POST | `/auth/login` | Authenticate and receive JWT + user |
| POST | `/auth/forgot-password` | Generate reset token |
| POST | `/auth/reset-password` | Reset password using token |
| GET | `/alumni/directory` | Verified alumni with `search`, `department`, `graduationYear`, `location`, `company`, `industry`, `designation`, `skill`, `page`, `size` |
| GET | `/alumni/{id}` | Public verified alumni profile |

### Authenticated

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/auth/me` | Current user |
| POST | `/auth/logout` | Stateless logout confirmation |
| GET/PUT | `/alumni/me/profile` | Alumni own profile |
| GET/PUT | `/student/me/profile` | Student career profile |

### Admin only

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/admin/verification/pending` | Pending alumni verification requests |
| PUT | `/admin/verification/{userId}` | Body: `{"status": "VERIFIED" \| "REJECTED"}` |
| GET | `/admin/stats` | Counts and department/batch/industry distributions |

## Package structure

```
com.alumniconnect
├── config        # SecurityConfig, CorsConfig, DataSeeder
├── controller    # Auth, Alumni, Student, Department, Admin, Health
├── dto           # Java records for requests/responses
├── entity        # User, Department, AlumniProfile, StudentProfile, enums
├── exception     # GlobalExceptionHandler
├── repository    # Spring Data JPA repositories
├── security      # JwtService, JwtAuthenticationFilter, CurrentUser
└── service       # Business logic
```
=======
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
>>>>>>> f6d8b8ae5a6ca335037c1b640cfd1caa3d518f3d
