---
title: NZC-Assist overview
type: overview
sources:
  - CLAUDE.md
  - JOURNEY_MAP.md
updated: 2026-12-22
---

# NZC-Assist overview

Claude Code plugin with skills, `/nzc:` commands, agents and an MCP server for Salesforce Net Zero Cloud. The canonical order of work is in `JOURNEY_MAP.md`; plugin components are listed in `CLAUDE.md`.

This wiki was started during the Emissions Forecasting work and covers only what that task touched. See [Emissions Forecasting](features/emissions-forecasting.md).

Durable lessons so far:
- Org flag and object names must be read from a live org; AF1 is production-type and never written to, AF9 is the read-only verification org.
- Scratch orgs built from the plugin's scratch definition lack the TCRM PSLs; AF9 has them.
