# 🧪 Testing Standards & Quality Verification

> **System:** Virtual Karaoke World (VKW)  
> **Approach:** Spec-First / Test-Driven Development (TDD)

---

## 1. Testing Philosophy & Test Pyramid

- **Spec-First (TDD):** In every Phase, the `/test` step writes the test suite verifying the Phase's Definition of Done (DoD) before feature code is written in `/build`.
- **Target Coverage:**
  - Critical Backend Services (Queue, Priority Calculator, Rate Limiter): **100% logic coverage**.
  - Zod Schemas & API Contracts: **100% schema validation coverage**.
  - Frontend Zustand Stores & Audio Utilities: **90%+ unit coverage**.

---

## 2. Test Suite Categories

### 2.1. Contract & Validation Tests (`tests/contracts/`)
- Verifies every incoming Socket.IO and REST payload against Zod schemas.
- Rejects malformed JSON, excessive string lengths, and malicious payloads.

### 2.2. Unit & Service Tests (`tests/unit/`)
- **Queue Priority Engine**: Verifies that Tier 4 (>500 coins) jumps to position 0, Tier 3 (100-499) jumps to next, and Tier 2 (10-99) moves ahead of free requests.
- **Rate Limiting**: Verifies user cooldown (30s) and queue item limit (1 active song per user).
- **Profanity Blacklist**: Verifies Vietnamese and English banned words filtering.

### 2.3. Integration Tests (`tests/integration/`)
- Supertest with Express HTTP endpoints.
- Socket.IO client-server roundtrip test (emitting `simulate:event` and asserting `queue:updated`).

---

## 3. Test File Naming & Organization

- Unit tests: `[module].test.ts` placed in `tests/unit/` or co-located in `src/`.
- Integration tests: `tests/integration/[service].spec.ts`.
- Mocks: `tests/mocks/` for Redis, Prisma, and TikTok Live Connector mocks.

---

## 4. Execution Commands

```bash
# Run unit test suite
npm run test

# Run tests with coverage
npx vitest run --coverage

# Unified quality gate (Mandatory in /review step)
npm run check
```
