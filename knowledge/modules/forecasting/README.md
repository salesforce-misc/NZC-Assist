# Emissions Forecasting

Projects future emissions per Account x Activity x Year from the previous year's actual emissions and business metrics, using Advanced Account Forecasting and Data Processing Engine (DPE) jobs. The plugin documents the UI/Workflow Services path and validates the result; it does not trigger DPE jobs.

## Primary objects

`EmissionsForecastFact`, `EmissionsActivity`, `AdvAccountForecastSet`, `AdvAcctForecastPeriodGroup`, `AdvAccountForecastPeriod`, `AdvAcctForecastSetPartner`, `AdvAcctForecastSetUse`, `BatchCalcJobDefinition`, `EmssnReductionTarget`, `AnnualEmssnRdctnTarget`, `EmssnRdctnCommitment`, `AnnualEmssnInventory`.

## Sources

- Journey step 15b in [`JOURNEY_MAP.md`](../../../JOURNEY_MAP.md)
- Net Zero Cloud Developer Guide: forecasts, see `documentation/README.md`

## Setup-sequence position

Step 15b, after footprints and the annual inventory (steps 11-14). Needs the previous year's `AnnualEmssnInventory` and business metrics in `EmissionsForecastFact`. Settings flags `enableSCEmssnsForecasting` and `enableSCTargetSetting` are deployed only by `/nzc:setup-forecasting` from `metadata/settings-forecasting/`; they are one-way.

## Validation

Rule group `forecasting` in [`knowledge/validation-rules/forecasting.yaml`](../../validation-rules/forecasting.yaml), run with `audit_nzc_config group=forecasting`.

## Related module

[`annual-inventory/`](../annual-inventory/README.md) and [`footprint-calc/`](../footprint-calc/README.md). Full guidance: `nzc-emissions-forecasting` skill.
