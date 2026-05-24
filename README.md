# Lawyer Link

Lawyer Link is a legal services marketplace built with Spring Boot and React + Vite. The scaffold in this repo includes:

- public lawyer discovery
- client registration, booking, and payment initialization
- lawyer onboarding, profile management, and manual availability
- admin approval flow and dashboard
- appointment-scoped chat endpoints and websocket wiring

## Structure

- `backend/`: Spring Boot API with H2/JPA dev setup and JWT auth
- `frontend/`: React + Vite client with role-based dashboards

## Backend run

1. Open `backend/`
2. Run `.\mvnw.cmd spring-boot:run`
3. API starts on `http://localhost:8080`

Seeded admin credentials:

- email: `admin@lawyerlink.com`
- password: `Admin123!`

Seeded demo credentials:

- lawyer: `lawyer@lawyerlink.com` / `Lawyer123!`
- client: `client@lawyerlink.com` / `Client123!`

Demo note:

- a demo lawyer profile is pre-approved with active Monday and Wednesday availability, so the marketplace and booking flow are usable immediately after startup

## Frontend run

1. Open `frontend/`
2. Run `corepack pnpm install`
3. Run `corepack pnpm dev`
4. App starts on `http://localhost:5173`

## Notes

- Payments are stubbed around a Paystack-style initialize/verify flow for MVP development.
- Chat persistence is implemented; websocket publishing is wired for realtime delivery.
- Backend controllers return DTOs rather than raw JPA entities, which reduces recursion and data-leak risks.
- The backend now includes a repo-local Maven wrapper, so a global Maven install is not required.
- Dev persistence uses in-memory H2. Swap to PostgreSQL and environment-driven secrets before production.
