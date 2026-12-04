# fashion-storefront-perf-lab

A local headless-commerce storefront (SDK packages + Nuxt app + mock backend) built as a
**Core Web Vitals performance lab** (INP and CLS). It mirrors the architecture of a headless
commerce SDK: a framework-agnostic core, a Nuxt module with keyed composables and server-side
RPC methods, and a mock commerce API.

> Status: work in progress. Step 1 of 8 (monorepo + tooling) is done.

## Quick start

```bash
corepack enable pnpm
pnpm install
pnpm check   # format, lint, typecheck, test
```

Requires Node 22+. Independent project; no affiliation with any commerce vendor, no vendor
branding or credentials are used.
