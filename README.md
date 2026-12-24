**[English](README.md) · [Português](README.pt-BR.md)**

<div align="center">

# MP Fitness

**Full-stack fitness e-commerce platform with storefront, checkout, post-purchase tracking, and admin management.**

[![CI](https://github.com/Thomasramos02/MpFitness/actions/workflows/ci.yml/badge.svg)](https://github.com/Thomasramos02/MpFitness/actions/workflows/ci.yml)
![Java](https://img.shields.io/badge/Java-23-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5-6DB33F?logo=springboot&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111111)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%2B-4169E1?logo=postgresql&logoColor=white)

[Live App](https://mpfitness-web-thomasramos02.onrender.com) · [API Health](https://mpfitnessback-1.onrender.com/actuator/health) · [Architecture](docs/ARCHITECTURE.md) · [Security](SECURITY.md)

</div>

## About

MP Fitness brings together the full customer shopping journey and back-office operations in a single monorepo. Customers can browse the catalog, compare and favorite products, manage carts, calculate shipping, complete checkout, and track orders. Admins manage products, customers, inventory, orders, and conversion metrics.

Frontend and backend stay isolated at build time while sharing versioning, code review, CI, and deployment configuration.

## Features

| Area | Capabilities |
| --- | --- |
| Storefront | catalog, search & filters, product details, offers, bundles, and buying guide |
| Customer | registration, JWT login, Google OAuth2, account, wishlist, cart, and password reset |
| Checkout | shipping calculation, orders, Mercado Pago integration, and email confirmation |
| Post-purchase | order history, details, tracking, notes, cancellation, and reorder |
| Admin | products, inventory, customers, orders, revenue, repeat rate, stockouts, and cart abandonment |
| Platform | PostgreSQL, Cloudinary, SMTP, health checks, automated tests, and Render deployment |

## Architecture

```mermaid
flowchart LR
    U[Customer or Admin] --> W[Next.js 16]
    W -->|REST / JWT| A[Spring Boot 3.5]
    A --> P[(PostgreSQL)]
    A --> C[Cloudinary]
    A --> M[Mercado Pago]
    A --> E[SMTP]
    A --> O[Google OAuth2]
```

```text
mpfitness/
├── frontend/             # Next.js, React, TypeScript & Tailwind CSS
├── backend/              # Spring Boot, Spring Security, JPA & integrations
├── docs/                 # architecture decisions and overview
├── .github/workflows/    # continuous integration
├── compose.yaml          # full local stack
└── render.yaml           # Render Infrastructure as Code
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for module responsibilities, flows, and invariants.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Radix UI, Chart.js, Jest |
| Backend | Java 23, Spring Boot 3.5, Spring Security, Spring Data JPA, JWT, Maven |
| Database | PostgreSQL (H2 in automated tests only) |
| Integrations | Mercado Pago, Cloudinary, Google OAuth2, SMTP |
| Infrastructure | Docker, Docker Compose, Render Blueprint, GitHub Actions |

## Running Locally

### Option 1 — Docker Compose

Prerequisites: Docker Desktop with Compose v2.

```bash
git clone https://github.com/Thomasramos02/MpFitness.git
cd MpFitness
docker compose up --build
```

- Storefront: `http://localhost:3000`
- API: `http://localhost:8080`
- Health check: `http://localhost:8080/actuator/health`

Compose uses local-only credentials. External integrations remain disabled until their environment variables are set.

### Option 2 — Manual Setup

Prerequisites: Java 23, Maven 3.9+, Node.js 22+, and PostgreSQL 16+.

```bash
# terminal 1
cd backend
cp .env.example .env
mvn spring-boot:run

# terminal 2
cd frontend
cp .env.example .env.local
npm ci
npm run dev
```

Spring Boot does not load `.env` files automatically; export the variables in your shell or configure them in your IDE before starting the backend.

## Configuration

Never commit real secrets. Use [backend/.env.example](backend/.env.example) and [frontend/.env.example](frontend/.env.example) as templates.

### Backend

| Variable | Required | Purpose |
| --- | :---: | --- |
| `SPRING_DATASOURCE_URL` | yes | PostgreSQL JDBC URL |
| `SPRING_DATASOURCE_USERNAME` | yes | database username |
| `SPRING_DATASOURCE_PASSWORD` | yes | database password |
| `JWT_SECRET` | yes | JWT signing secret |
| `FRONTEND_URL` | yes | redirects and primary CORS origin |
| `CORS_ALLOWED_ORIGINS` | yes | extra comma-separated allowed origins |
| `CLOUDINARY_*` | no | image storage |
| `MERCADO_PAGO_*` | no | payments & webhook validation |
| `SPRING_MAIL_*` | no | transactional emails |
| `GOOGLE_CLIENT_*` | no | social login |
| `ADMIN_INITIAL_*` | no | controlled bootstrap for admin account |

### Frontend

| Variable | Required | Purpose |
| --- | :---: | --- |
| `NEXT_PUBLIC_API_URL` | yes | public API base URL |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | no | public Cloudinary cloud name |
| `KEEP_ALIVE_API_KEY` | no | internal keep-alive route protection |

> Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser and must never contain secrets.

## Tests & Quality

```bash
cd backend
mvn verify

cd ../frontend
npm test -- --runInBand
npm run build
```

The [CI workflow](.github/workflows/ci.yml) runs these checks on every push and Pull Request targeting `main`.

## Deployment on Render

[render.yaml](render.yaml) defines two services from this monorepo:

- `backend/`: Docker web service with health check at `/actuator/health`;
- `frontend/`: Node web service running `npm ci`, `next build`, and `next start`.

Sensitive variables use `sync: false` or auto-generation. Configure real values only inside Render's **Environment** panel, then verify URLs, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, OAuth2 callback, Mercado Pago webhook, and `/actuator/health`.

## Roadmap

- [ ] Finish end-to-end social login flow;
- [ ] Expand automated tests for critical checkout and admin flows;
- [ ] Complete order tracking, support, and delivery preferences;
- [ ] Strengthen idempotency and tests for Mercado Pago webhooks;
- [ ] Run security and accessibility audits before launch.

## Security

See [SECURITY.md](SECURITY.md). Do not open public issues containing tokens, credentials, customer data, or exploitable details. `.env` files are gitignored across the monorepo.

## Author

Built by [Thomás Ramos](https://github.com/Thomasramos02).
