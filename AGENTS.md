# 🧭 AGENTS.md — Control Tower & Context Router

> **Project:** Virtual Karaoke World (VKW)  
> **Role:** Tech Lead & AI Architect  
> **Ecosystem:** Vibe Coding Workflow & Local Context System

---

## 1. Context File System Map (`context/`)

All project context is maintained in `context/`. Each file serves a single responsibility:

| File Path | Description |
| :--- | :--- |
| `context/core/project-overview.md` | Core context, MVP goals, user personas, problem statement, and scope boundaries. |
| `context/core/architecture.md` | System topology, data flow, state machines, and Architectural Decision Records (ADR). |
| `context/core/code-standards.md` | Strict TypeScript rules, zero `any`, 3-layer backend, feature-based frontend. |
| `context/core/testing-standards.md` | Spec-First (TDD) rules, Vitest setup, security, validation, and idempotency tests. |
| `context/core/build-plan.md` | Vertical Slices (Phase 0 to Phase 5) with concrete Definition of Done (DoD). |
| `context/core/progress-tracker.md` | Real-time progress tracker, session changelog, and ADR registry. |
| `context/frontend/ui-tokens.md` | Cyber Neon design tokens, color palette, typography, spacing, and 9:16 vertical grid. |
| `context/frontend/ui-rules.md` | Stream HUD UX rules, safe zones (anti-TikTok overlay), loading, and error states. |
| `context/frontend/ui-registry.md` | Catalog of UI and 3D components, props interface, and state subscriptions. |
| `context/backend/database-schema.md` | PostgreSQL relational schema, Prisma entities, indexes, and relations. |
| `context/backend/api-contracts.md` | REST API routes, Socket.IO bidirectional event specs, and Zod payload schemas. |
| `context/backend/security-auth.md` | Stream protection, rate limiting, profanity filters, and input sanitization. |
| `context/backend/service-patterns.md` | 3-tier architecture: Controller, Service, Repository, BullMQ priority queue patterns. |

---

## 2. Context Lookup Matrix

To optimize LLM context window, read **ONLY** the relevant files for each command:

| Command / Task | Required Context Files |
| :--- | :--- |
| `/recover` | `context/core/progress-tracker.md`, `context/core/build-plan.md` |
| `/architect` | `context/core/build-plan.md`, `context/core/architecture.md`, `context/backend/api-contracts.md`, `context/frontend/ui-registry.md` |
| `/test` | `context/core/testing-standards.md`, `context/backend/api-contracts.md`, `context/core/build-plan.md` |
| `/build` (BE) | `context/core/code-standards.md`, `context/backend/service-patterns.md`, `context/backend/database-schema.md` |
| `/build` (FE/3D) | `context/core/code-standards.md`, `context/frontend/ui-tokens.md`, `context/frontend/ui-rules.md`, `context/frontend/ui-registry.md` |
| `/review` | `context/core/code-standards.md`, `context/core/testing-standards.md`, `context/backend/security-auth.md` |
| `/remember` | `context/core/progress-tracker.md` |
| `/imprint` | Target architectural files modified during the phase |
| `/fix` | Relevant feature files + `context/core/code-standards.md` |
| `/change` | `context/core/build-plan.md`, `context/core/architecture.md` |

---

## 3. Technology Stack Declaration

- **Frontend & 3D Stage**:
  - Framework: Next.js 15 (App Router) / React 19 / TypeScript (Strict)
  - 3D Graphics: Three.js 0.174+, React Three Fiber (@react-three/fiber v9), Drei (@react-three/drei v10)
  - Avatar & Rigging: @pixiv/three-vrm 2.1+
  - Styling & HUD: Tailwind CSS, Lucide Icons, clsx, tailwind-merge
  - Client State: Zustand (Decoupled selectors to avoid canvas re-renders)
- **Audio & Visualizer**:
  - Web Audio API (`AudioContext`, `AnalyserNode` FFT 512)
  - Edge-TTS (Vietnamese AI Host voice generation)
- **Backend & Realtime**:
  - Runtime: Node.js 22+, Express 4.21+, TypeScript via `tsx`
  - Realtime Gateway: Socket.IO 4.8+
  - Live Ingestion: `tiktok-live-connector` (with Mock Event Engine for offline dev)
  - Queue & In-Memory: Redis 7+, BullMQ (Priority Queue)
- **Database & ORM**:
  - Database: PostgreSQL 15+
  - ORM: Prisma 6.4+
- **Testing & Quality Assurance**:
  - Runner: Vitest 3.0+
  - Integration: Supertest 7.0+
  - DOM/React: Testing Library React 16+
  - Validation: Zod 3.24+
  - Unified Check Script: `npm run check` (`typecheck && lint && test`)

---

## 4. Hard Constraints

1. **Strict Type-Safety:** Zero `any`. No type assertions without validation (`as unknown as ...`). Strict TypeScript compiler settings.
2. **Phase Isolation:** Strictly follow the cycle `/architect` ➔ `/test` ➔ `/build` ➔ `/review` ➔ `/remember`. Never write code across multiple phases.
3. **Mandatory Stop for Approval:** Stop after `/architect` step of each phase to obtain user sign-off unless explicitly given *"Approve all Phase X-Y"*.
4. **Code as Source of Truth:** `.md` files explain concepts and refer to code paths; never paste duplicated full code blocks into markdown files.
5. **Security & Secrets:** All credentials through `.env`. Provide complete `.env.example`. Input validation at the edge with Zod schemas.

---

## 5. Slash Commands Quick Reference

- `/recover`: Inspect progress, run checks, identify current phase.
- `/architect`: Detailed blueprint of the target phase (FE, BE, tests, contracts). Stop for approval.
- `/test`: Write failing test suite (TDD / Spec-First).
- `/build`: Implement minimal code required to pass the tests.
- `/review`: Audit code quality, security, performance, and run `npm run check`.
- `/remember`: Update progress tracker, log ADRs, commit changes.
- `/imprint`: Synchronize architecture and contracts with code changes.
- `/fix`: Minimal diff bugfix without touching out-of-scope logic.
- `/change`: Modify requirement specifications and build plan before touching code.

