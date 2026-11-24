# PARCPILOT Backend (Isolated Workspace)

This folder is intentionally decoupled from `frontend/` so the Backend team can implement the REST API later using any chosen stack (Spring Boot, NestJS, Express, Symfony, .NET, etc.).

## API Contract

All frontend feature services and backend controllers must adhere strictly to:

- `backend/contracts/openapi.yaml`

No public registration endpoint exists by design (`POST /auth/login` only).
