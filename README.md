# Spring + React starter

A Dockerized full-stack starter:

- Java 21, Spring Boot 4.1.4, Maven
- React 19, TypeScript, Vite
- PostgreSQL 17
- Docker Compose
- Nginx serves the frontend and reverse-proxies `/api` to Spring Boot

## Run

```bash
cp .env.example .env
docker compose up --build
```

Open:

- Frontend: http://localhost:3000
- API health: http://localhost:3000/api/health
- Spring Actuator: available internally at `http://backend:8080/actuator/health`
- PostgreSQL: `localhost:5432`

Stop:

```bash
docker compose down
```

Remove the database volume as well (destructive):

```bash
docker compose down -v
```

## Local development (without Docker for app services)

Start PostgreSQL:

```bash
docker compose up -d db
```

Run the backend from `backend/`:

```bash
mvn spring-boot:run
```

Run the frontend from `frontend/`:

```bash
npm install
npm run dev
```

Vite proxies `/api` to `http://localhost:8080`.

## Configuration

Copy `.env.example` to `.env` and change the credentials for your environment. The defaults are for local development only.

The backend uses `ddl-auto: update` as a convenient development default. For a production application, replace this with Flyway or Liquibase migrations and set Hibernate DDL mode to `validate`.

## Project layout

```text
.
├── backend/       # Spring Boot REST API
├── frontend/      # React + TypeScript SPA
├── compose.yaml
└── .env.example
```
