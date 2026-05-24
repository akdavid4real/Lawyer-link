# Production Readiness Audit

Last reviewed: 2026-05-24

This file tracks what has been tightened already and what still blocks Lawyer Link from being a standard production-grade deployment.

## Verified Current State

- Backend test suite passes with `.\mvnw.cmd test` in `backend/`.
- Frontend production build passes with `cmd /c corepack pnpm build` in `frontend/`.
- Payment return handling now attempts frontend-side verification when `/dashboard` receives `reference` or `trxref` query params after a gateway redirect.

## Fixed In This Audit

- Auth route protection was narrowed so authenticated-only endpoints are no longer accidentally covered by the public `/api/auth/**` matcher.
- Websocket origin handling now uses the configured allowed origins instead of a hardcoded localhost-only value.
- Default admin bootstrap is now configurable and disabled by default in the production profile.
- `spring.jpa.open-in-view` is explicitly disabled in both default and production config.
- The frontend public shell no longer ships broken mojibake characters or the default Vite favicon reference.
- Public branding was normalized from mixed `Robert` / `Robert Legal` template residue to `Lawyer Link`.

## Remaining Production Blockers

### High Priority

1. Frontend auth tokens are stored in `localStorage`.
   Risk: any XSS issue becomes account takeover.
   Current evidence: `frontend/src/App.tsx`, `frontend/src/api.ts`.

2. Production database migrations are missing.
   Risk: `application-prod.yml` uses schema validation, but the repo has no Flyway or Liquibase setup to create or evolve production schema.
   Current evidence: `backend/src/main/resources/application-prod.yml`, `backend/pom.xml`.

3. Payment callback flow is still basic and needs production verification.
   Risk: the frontend now attempts to verify returned gateway references, but the repo still has no end-to-end browser-tested live payment return flow.
   Current evidence: `frontend/src/App.tsx`, `frontend/src/api.ts`, `backend/src/main/java/com/lawyerlink/payment/PaymentController.java`.

### Medium Priority

1. Monitoring and health visibility are missing.
   Risk: no actuator endpoints, metrics, or structured production observability surface are configured.
   Current evidence: `backend/pom.xml`.

2. Frontend release gates are too thin.
   Risk: the frontend has a production build but no repo-local lint or test command.
   Current evidence: `frontend/package.json`.

3. Backend automated coverage is still narrow.
   Risk: there is one broad integration test, but not enough focused tests around auth, account settings, payment edge cases, and websocket/chat behavior.
   Current evidence: `backend/src/test/java/com/lawyerlink/BackendFlowIntegrationTest.java`.

4. Public content still needs product review.
   Risk: the marketing-style public shell is now cleaner, but legal copy, regulation claims, contact details, and testimonials still need real business verification before live launch.
   Current evidence: `frontend/src/App.tsx`, `frontend/src/AboutPage.tsx`, `frontend/src/PublicPages.tsx`.

### Low Priority

1. SEO is only partially covered.
   Status: basic metadata and favicon are now present, but no sitemap, robots policy, or richer page-level metadata exists.

2. Deployment assets are not checked in.
   Status: there is no Dockerfile, reverse proxy config, or CI workflow in the repo.

3. Platform abuse protection is not present.
   Status: there is no visible rate limiting, captcha, or queueing around auth, contact, or payment-entry surfaces.

## Recommended Next Steps

1. Move frontend auth away from `localStorage` to secure HTTP-only cookie-based auth.
2. Add real PostgreSQL migrations and a documented production bootstrap path.
3. Add frontend lint/test scripts and at least one smoke-level client test.
4. Add backend health and metrics endpoints, then wire logging and error monitoring.
5. Run a product-content verification pass on all public claims and contact details before launch.
