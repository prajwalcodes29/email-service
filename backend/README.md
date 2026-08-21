# Spring Boot Backend (micro-service/backend)

This is a minimal Spring Boot backend meant to run alongside the React frontend at `micro-service/frontend`.

Quick start

1. Install Java 17 and Maven.
2. From the repository root run:

```bash
cd micro-service/backend
mvn spring-boot:run
```

The backend will start on `http://localhost:8080` and exposes two simple endpoints:

- `GET /api/health` — returns `{ "status": "UP" }`
- `GET /api/message` — returns a sample message

The controller allows CORS from `http://localhost:5173` so the Vite frontend can call it directly during development.
