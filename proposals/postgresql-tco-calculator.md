# PostgreSQL TCO calculator

The demo will compare a customer's current PostgreSQL operating costs with the cost of running the same workload with Autobase. Both scenarios will use the same availability, backup retention, and recovery targets.

## Inputs

| Area | Inputs |
| --- | --- |
| Current deployment | Self-managed PostgreSQL or a managed service, billing region, currency, and current monthly bill or an itemized estimate. |
| Cluster topology | Cluster count by environment, primary and replicas, compute, storage, backups, and network traffic. |
| Reliability | Availability target, recovery point objective, recovery time objective, and support coverage. |
| DBA and SRE work | Staff or contractor cost per hour, operation frequency, and team time spent on maintenance, upgrades, restore drills, scaling, and incidents. |
| Autobase scenario | Applicable plan and limits, infrastructure, support, recurring work handled by the team, and one-time migration costs. |

## Results

- Show monthly and annual costs for both scenarios, with a breakdown by infrastructure, software, support, and labor.
- Report changes in cash spending and team hours. Include a payback period when recurring cash savings can cover one-time transition costs.
- Make market estimates editable and show their source, region, currency, and effective date. Customers can use their own bills and team rates.
