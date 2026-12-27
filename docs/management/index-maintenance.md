---
sidebar_position: 65
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import ThemedImage from '@theme/ThemedImage';

# Index Maintenance

Frequent updates and deletes leave unused space inside PostgreSQL indexes. This is known as index bloat: indexes take up more disk space and memory than they need, and reads become slower.

Autobase finds bloated indexes and rebuilds them automatically. Index maintenance is enabled by default and runs every night on the primary.

## How it works

At the start of the maintenance window, a cron job runs [pg_auto_reindexer](https://github.com/vitabaks/pg_auto_reindexer), which checks every database for B-tree indexes with estimated bloat at or above the threshold (30% by default).

- **Smaller indexes** (up to 1024 MB) are processed Monday through Friday.
- **Larger indexes** (1024 MB and above) are processed on Saturday and Sunday.

Indexes are rebuilt one at a time, from smallest to largest, using [`REINDEX INDEX CONCURRENTLY`](https://www.postgresql.org/docs/current/sql-reindex.html#SQL-REINDEX-CONCURRENTLY). Tables remain available for reads and writes during the rebuild.

:::info
The maintenance window is checked before each index. A rebuild that has already started is not interrupted, so it may finish after the window closes.
:::

### Disk space

PostgreSQL builds a new copy of the index before removing the old one. Before each rebuild, Autobase checks that the disk has enough free space for the new copy plus a 5 GB reserve. If it does not, the remaining indexes in that database are skipped until the next run.

## Configure

<Tabs defaultValue="console-ui">
  <TabItem value="console-ui" label="Console (UI)">

Click the name of your cluster on the **Clusters** page, open the **Parameters** tab, and find **Database index maintenance** in the **Cluster** section.

<ThemedImage
  alt="Database index maintenance settings"
  sources={{
    light: '/img/index-maintenance.png',
    dark: '/img/index-maintenance.dark.png',
  }}
  style={{ width: '80%' }}
/>

| Setting | Description | Default |
|---------|-------------|--------:|
| **Enabled** | Turns automatic index maintenance on or off. | On |
| **Maintenance window** | Time range in which rebuilds can start, in the server time zone. | 00:00–06:00 |
| **Index bloat threshold** | Minimum estimated bloat, in percent, for an index to be rebuilt. | 30 |
| **Index size threshold** | Index size, in MB, that separates weekday and weekend maintenance. | 1024 |
| **Parallel jobs** | Number of parallel processes used to rebuild an index. Higher values can shorten the rebuild but increase the load on the server. | 1 |

  </TabItem>
  <TabItem value="command-line" label="Command line">

1. Set the `postgresql_index_maintenance` variable. Example with a later maintenance window:

```yaml
postgresql_index_maintenance:
  enabled: true
  start: "0100"
  stop: "0500"
  bloat_threshold: 30
  size_threshold: 1024
  jobs: 1
```

:::note
Specify all the options, even if you change only one of them: the variable replaces the default value as a whole.
:::

2. Run the `config_pgcluster.yml` playbook to apply the changes. See [Configuration](configuration.md) for an example.

| Option | Description | Default |
|--------|-------------|--------:|
| `enabled` | Turns automatic index maintenance on or off. | `true` |
| `start` | Start of the maintenance window in `HHMM` format, in the server time zone. | `"0000"` |
| `stop` | End of the maintenance window in `HHMM` format, in the server time zone. | `"0600"` |
| `bloat_threshold` | Minimum estimated bloat, in percent, for an index to be rebuilt. | `30` |
| `size_threshold` | Index size, in MB, that separates weekday and weekend maintenance. | `1024` |
| `jobs` | Number of parallel processes used to rebuild an index. Do not exceed `max_parallel_workers`. | `1` |

  </TabItem>
</Tabs>

## Check the results

To see which indexes were rebuilt and how much space was released, run the following command on the primary:

```
sudo journalctl -t pg_auto_reindexer -n 100
```

Example output:

```
Started index maintenance for database: app
2 indexes have been found for reindexing
[1/2] reindex index public.orders_status_idx (current size: 180 MB)
[1/2] completed reindex public.orders_status_idx (new size: 26 MB, reduced: 85%)
[2/2] reindex index public.orders_pkey (current size: 209 MB)
[2/2] completed reindex public.orders_pkey (new size: 113 MB, reduced: 45%)
Completed index maintenance for database: app (released: 250 MB)
```

Replicas log only that the server is in recovery mode and maintenance was not performed. If the primary has changed since the last run, check the logs on the previous primary.

To track index size and estimated bloat over time, use the [Indexes](../monitoring/dashboards.md#indexes) dashboard.
