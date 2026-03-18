# ADR 001: Technology Stack

**Status:** Accepted
**Date:** 2026-03-18

## Context

This is a mini SaaS example project for learning the Claude Code project structure. The goals are:
- Real working code (not stubs)
- Minimal infrastructure setup — run with `npm install && npm start`
- Deploy to Vercel with minimal configuration
- Easy to read and study

## Decision

Use **Node.js + Express + better-sqlite3 + plain HTML/CSS/JS**.

## Options Considered

### Option A: Node.js + Express + better-sqlite3 (chosen)
- **Pros:** Zero infrastructure, synchronous DB API fits serverless, no connection pooling, schema bootstraps itself, no build step for frontend
- **Cons:** Ephemeral data on Vercel (resets on cold start), not suitable for production multi-user SaaS

### Option B: Node.js + Express + PostgreSQL (pg)
- **Pros:** Real persistent relational DB, production-grade
- **Cons:** Requires a managed DB service (Supabase, Neon, Railway), adds cost and setup complexity for a learning project

### Option C: Next.js + Prisma + PostgreSQL
- **Pros:** Full-stack framework, API routes built-in, great Vercel support
- **Cons:** Heavier setup, framework magic obscures the project structure being studied, overkill for this scope

## Rationale

Option A wins because the primary goal is studying project structure, not building production infrastructure. SQLite with better-sqlite3:
- Is synchronous — no async/await complexity in model functions
- Requires no external services — `npm install` is the entire setup
- Works in Vercel serverless via `/tmp` filesystem (ephemeral, acceptable for demo)
- Can be swapped to Turso (SQLite-compatible) with minimal code changes when productionizing

## Consequences

- Data on Vercel is ephemeral — documented in runbook and README
- If this project were to become a real SaaS, `src/persistence/db.js` would be the only file requiring significant changes (swap SQLite for a cloud DB)
- CommonJS (`require`) is used throughout to avoid ESM/CJS interop issues with better-sqlite3 native bindings
