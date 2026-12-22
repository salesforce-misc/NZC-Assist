---
title: Emissions Forecasting
type: feature
sources:
  - skills/nzc-emissions-forecasting/SKILL.md
  - commands/setup-forecasting.md
  - knowledge/validation-rules/forecasting.yaml
  - metadata/settings-forecasting/settings/Industries.settings
updated: 2026-12-22
---

# Emissions Forecasting

Journey step 15b. Docs, a wizard and validation rules only: no new TypeScript beyond audit description strings in `src/index.ts`. DPE jobs (Initialize, Calculate) are run from Setup; the plugin never claims a job ran.

Learned while building it (read-only on AF9, 2026-12-21):
- Settings flags `enableSCEmssnsForecasting` and `enableSCTargetSetting` are real `Industries.settings` fields, one-way, kept in a separate opt-in manifest so `/nzc:enable-net-zero` is unchanged. Dry-run deploy to AF9 succeeded. The UI-label mapping is inferred from the names.
- `SonicEmbeddedStorePsl` is labelled "Data Pipelines Base User"; seats are limited.
- AF9 has 39 seeded `EmissionsActivity` rows (the training deck says 54): always query.
- `AdvAccountForecastSet` also has `DefaultForecastSet` on `AdvAccountForecastFact`; rules must filter on `EmissionsForecastFact`.
- Period `Type` and `DisplayDuration` live on `AdvAccountForecastPeriod`; `AdvAcctForecastPeriodGroup` only has `StartPeriod`.
- An Inactive `AdvAcctForecastSetPartner` can coexist with the Active one.
