---
description: Wizard — enable and validate Emissions Forecasting (PSLs, permission sets, opt-in settings flags, forecast set, DPE copies, prerequisite data)
---

# Set Up Emissions Forecasting

Walks the Carbon Emissions Forecast setup in dependency order. Read the `nzc-emissions-forecasting` skill first.

$ARGUMENTS

## Steps

1. Confirm the target org is selected and **non-production**. If it is production-type, stop: the settings flags below are one-way.
2. License gate: `describe_sobject StnryAssetEnvrSrc`. If it fails, stop and report; do not attempt settings or data work on an unlicensed org.
3. Resolve names with `list_permission_sets` (do not hardcode). Check **seats** on `SonicEmbeddedStorePsl` (label "Data Pipelines Base User"), `DataProcessingEnginePsl` and `ManufacturingAdvancedAccountForecastPsl`; report any with no free seat and stop for that PSL.
4. Assign the PSLs, then the permission sets (`AnalyticsStoreUser`, `ManufacturingAdvancedAccountForecastPsl`, `DataProcessingEngineUser`, `NetZeroManager`/`NetZeroAdmin`) with `assign_permset_license` / `assign_permset` to the user(s) the user names.
5. Settings: tell the user plainly that `enableSCEmssnsForecasting` and `enableSCTargetSetting` are **one-way** and ask for explicit confirmation. Then `deploy_metadata` with `metadataDir` = `metadata/settings-forecasting` and `dryRun: true` first; deploy for real only after the user confirms the dry run. Never set `confirmProductionWrite` yourself.
6. Read-only checks with `run_soql`:
   - active forecast set where `ForecastFactObjectName = 'EmissionsForecastFact'` (`DefaultEmissionsForecastSet`);
   - period group (`SamplePeriodGroupforEmissionsForecasting`) and its `AdvAccountForecastPeriod` rows;
   - DPE copies: `BatchCalcJobDefinition WHERE ProcessType = 'NetZero' AND IsTemplate = false` with Initialize / Calculate / Reinitialize Emissions Forecast labels.
   If anything is missing, print the Setup UI steps (activate the sample set; copy and activate the three DPE templates).
7. Prerequisite data (dynamic years, so checked here, not in static rules): `AnnualEmssnInventory` for the **previous** year; `EmissionsForecastFact` metrics for the previous year and every future year on non-aggregate activities. If metrics are missing, `describe_sobject EmissionsForecastFact` and offer `bulk_upsert_records` to update the four metric fields on the existing `EmissionsForecastFact` rows (created by Initialize), or the UI path. Never fabricate metric values; ask the user for them.
8. Print the manual steps: run **Initialize** (exactly one account + the forecast set name), then **Calculate**, via Setup > Workflow Services. Warn that jobs take about 30-45 minutes. Do not claim a job ran.
9. Finish with `audit_nzc_config group=forecasting` and report each result, including failures.
