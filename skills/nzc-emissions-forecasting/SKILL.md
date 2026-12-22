---
name: nzc-emissions-forecasting
description: Net Zero Cloud Emissions Forecasting — enabling, validating and troubleshooting the Carbon Emissions Forecast (Advanced Account Forecasting + Data Processing Engine), forecast formulas, user edits, carbon credits and the Forecasting Grid. Use when the user asks about emissions forecasts, EmissionsForecastFact, the Forecasting Grid, forecast sets/periods, forecast DPE jobs, or why a forecast is empty.
---

# Net Zero Cloud Emissions Forecasting Expert

Projects future emissions per Account x Scope/Activity x Year from last year's actual emissions and business metrics. Journey step **15b** in `JOURNEY_MAP.md`: it sits after footprints and the annual inventory (steps 11-14) and needs both. Setup is a mix of permissions, two one-way settings flags, Setup UI activation and DPE jobs; the plugin documents and validates it but **never claims a DPE job ran** (same convention as `nzc-carbon-footprint-calc`).

Object and field names below were read from a live org on 2026-12-21. Names drift by release, so `describe_sobject` before building any SOQL or CSV.

## Data model

| Object | Role |
|---|---|
| `EmissionsForecastFact` | The forecast table. One row per Account x Activity x Period. |
| `EmissionsActivity` | Activity catalog (Scope 1/2/3 activities plus aggregate rows such as "All Emissions", "Scope 1"). Seeded, not editable. |
| `AdvAccountForecastSet` | The forecast definition. `ForecastFactObjectName` must be `EmissionsForecastFact`; the sample is `DefaultEmissionsForecastSet` ("Sample Emissions Forecast Set"). |
| `AdvAcctForecastPeriodGroup` / `AdvAccountForecastPeriod` | Period group (`StartPeriod` offset) and its periods (`Type`, `DisplayDuration`, `SequenceNumber`). Sample group: `SamplePeriodGroupforEmissionsForecasting`. |
| `AdvAcctForecastSetPartner` | One per account the forecast was initialized for. `Status = Active` opens the Forecasting Grid. |
| `BatchCalcJobDefinition` | The DPE definitions (`ProcessType = 'NetZero'`). |
| `EmssnReductionTarget` / `AnnualEmssnRdctnTarget` / `EmssnRdctnCommitment` | Optional science-based/custom targets picked up by Calculate. |
| `AnnualEmssnInventory` | Source of "actual" emissions. The previous year's inventory must exist. |

Key `EmissionsForecastFact` fields: `AccountId`, `EmissionsActivityId`, `PeriodId`, `AdvAcctForecastSetPartnerId`, `Status`; metrics `Revenue`, `Headcount`, `TotalFloorArea`, `ProcurementSpend`; results `ActualEmissions`, `ActualEmissionsIntensity`, `ForecastedEmissions`, `ForecastedEmissionsIntensity`, `ForecastedEmissionsOverride`, `FinalForecastedEmissions`; energy `ActualEnergyConsumption`, `ActualRenewableEnergyCnsmpPct`, `ForecastedEnergyConsumption`, `ForcstRenewableEnergyCnsmpPct`; reductions `PlnOperationalEmissionsRdctn`, `PlnSupplierEmissionsRdctn`, `ForcstEmssnIntensityRdctnPct`; targets/credits `TargetEmissions`, `TargetCompensatedEmissions`, `RequiredCarbonCredits`, `PlannedCarbonCredits`, `CarbonCreditCost`, `RequiredCarbonCreditsInvst`, `PlannedCarbonCreditsInvst`, `NetEmissionsForecast`.

## How the forecast is computed

- **Intensity** = Actual emissions (previous year) / business metric (previous year).
- **Forecast** (future year) = Intensity x business metric (that year).
- Activity forecasts roll up to Scope, then to All Emissions. Aggregate activities have no metric of their own.
- **Activity-to-metric mapping:** floor area, procurement spend, headcount or revenue per activity (query `EmissionsActivity`, do not assume).
- **Scope 2** also uses energy consumed (kWh), renewable energy % and floor area.
- **User edits:** a reduction % and/or a planned reduction (tCO2e) change the result after the next Calculate. Worked example: forecast 12 x 2.5 = 30; reduce intensity by 20% = 24; subtract a planned 5 tCO2e = 19.
- `ForecastedEmissionsOverride`, when set, drives `FinalForecastedEmissions`.
- **Carbon credits:** required = final forecast - target compensated emissions; investment = required x cost per credit.

## Setup order (what `/nzc:setup-forecasting` walks through)

1. NZC license gate, then PSLs, then permission sets (see PSL table below).
2. Settings flags `enableSCEmssnsForecasting` ("Manage Carbon Emissions Forecast") and `enableSCTargetSetting` ("Manage Emissions Target"), deployed from `metadata/settings-forecasting/` only after an explicit confirm. **One-way**; assume no clean off path. The Metadata API reference for `IndustriesSettings` (API 54.0+) describes these fields as "Manage Carbon Emissions Forecast" and "Manage Emissions Target". Carbon credit allocation is a third flag, `enableSCCarbonCreditAlloc` (API 56.0+), not in the opt-in manifest: add it only if the user wants carbon credits.
3. Setup > Advanced Account Forecasting: activate the sample forecast set and review the period group (Type, Display Duration, Start Period are on `AdvAccountForecastPeriod` / `AdvAcctForecastPeriodGroup`).
4. Copy and activate the three DPE templates: Initialize, Calculate, Reinitialize. Only copies are visible to SOQL (`IsTemplate = false`); the managed templates return no rows, so their presence cannot be checked by query.
5. Prerequisite data: an `AnnualEmssnInventory` for the **previous** year, and business metrics in `EmissionsForecastFact` for the previous year and every future year, non-aggregate activities only.
6. Run Initialize for exactly **one** account and the forecast set name, then Calculate. This creates the `AdvAcctForecastSetPartner` (`Status = Active`) that opens the Forecasting Grid.
7. Optional: science-based targets, carbon credits, the CRM Analytics Climate Action dashboard (manual check: CRM Analytics "Allow null measure handling in datasets" is unconfirmed).

## Licensing and permissions

Verified on AF9; resolve names per org with `list_permission_sets`, never hardcode.

| Need | Name | Note |
|---|---|---|
| PSL | `SonicEmbeddedStorePsl` | Label is "Data Pipelines Base User"; DeveloperName differs from label. Seat-limited, check seats first. |
| PSL | `DataProcessingEnginePsl` | |
| PSL | `ManufacturingAdvancedAccountForecastPsl` | Advanced Account Forecasting |
| PSL (dashboards) | `TCRMforSustainabilityPsl`, `SustainabilityAnalyticsBase5Psl` | TCRM PSLs exist on AF9 but not on scratch orgs built from this plugin's scratch definition. |
| Permission sets | `AnalyticsStoreUser`, `ManufacturingAdvancedAccountForecastPsl`, `DataProcessingEngineUser`, `NetZeroManager` / `NetZeroAdmin` | Permission set labels differ from the Help text. |

## Gotchas

- **Never hardcode the activity list.** AF9 has 39 seeded activities; the training deck says 54. Always query `EmissionsActivity`.
- Seeded activities cannot be edited. Do not enter business metrics on aggregate activities.
- Initialize takes one account at a time. Run Calculate after every Initialize or Reinitialize.
- Jobs take roughly 30-45 minutes. Do not re-trigger while one is running.
- "Recipe failed" on a DPE job: clone the job definition and run the clone.
- A copy of the forecast set must keep `ForecastFactObjectName = EmissionsForecastFact`, or the TCRM dashboards break. The org also ships `DefaultForecastSet` on `AdvAccountForecastFact`; filter on the fact object when checking.
- `AdvAcctForecastSetPartner` rows can be Inactive from older runs; only an Active one opens the grid.

## Business metrics

`Revenue`, `Headcount`, `TotalFloorArea` and `ProcurementSpend` are createable/updateable fields on `EmissionsForecastFact` itself; there is no separate metrics object. Creating a row requires `Name`, `AccountId` and `PeriodId`. On AF9 the 1,452 existing rows were created per Account x Activity x Period with an `AdvAcctForecastSetPartnerId` and had all four metric fields empty, so the Initialize job creates the rows and metrics are then populated on them. Whether metrics may be loaded before Initialize is unconfirmed; the safe order is Initialize, load metrics, Calculate. Never invent metric values.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Forecasting Grid is empty / no partner | Initialize failed or was never run, or the partner is Inactive. Check the DPE job and `AdvAcctForecastSetPartner`. |
| Grid opens but forecast values are empty/zero | Previous-year `AnnualEmssnInventory` missing, or no metrics for the previous/future years. |
| Metrics ignored | They were entered on an aggregate activity. |
| Job status "Recipe failed" | Clone the job and rerun. |
| Edits not reflected | Calculate was not re-run after the edit. |

## Tools to use

`describe_sobject` · `run_soql` · `list_permission_sets` · `assign_permset_license` · `assign_permset` · `deploy_metadata` (dry run first) · `bulk_upsert_records` on `EmissionsForecastFact` (see Business metrics below) · `audit_nzc_config group=forecasting`

No plugin tool runs the DPE jobs; use Setup > Workflow Services. The org does expose standard invocable actions `calculateAdvancedAccountForecast` (inputs `forecastSetId`, optional `accountId`), `updateAdvancedAccountForecastSetPartner`, `recalculateForecast` and `massUpdateAdvAccountForecast`. They are Advanced Account Forecasting actions; it is **not confirmed** that they replace the Net Zero Initialize/Calculate jobs, and none has been executed, so do not substitute them.

## See also

`JOURNEY_MAP.md` step 15b · `knowledge/modules/forecasting/README.md` · `knowledge/validation-rules/forecasting.yaml` · `commands/setup-forecasting.md` · `nzc-annual-inventory` · `nzc-carbon-footprint-calc` · `nzc-foundation-licensing`.
