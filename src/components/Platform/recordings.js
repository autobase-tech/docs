// The recordings in static/video/platform-overview, each with a .dark.mp4 twin.
export const RECORDINGS = [
  {
    id: 'clusters',
    label: 'Create clusters',
    file: 'clusters',
    text: 'A production-ready cluster in 10–15 minutes, in your cloud or on your machines.',
    guide: { label: 'Deployment guides', to: '/docs/category/deployment' },
  },
  {
    id: 'parameters',
    label: 'Edit parameters',
    file: 'parameters',
    text: 'Cluster, PostgreSQL and system settings in one place.',
    guide: { label: 'Configuration', to: '/docs/management/configuration' },
  },
  {
    id: 'yaml-editor',
    label: 'YAML editor',
    file: 'yaml-editor',
    text: 'The same configuration as declarative YAML. You can also keep it in Git.',
    guide: { label: 'GitOps', to: '/docs/management/gitops' },
  },
  {
    id: 'sql-editor',
    label: 'SQL editor',
    file: 'sql-editor',
    text: 'Run queries without leaving the console.',
  },
  {
    id: 'backups-restore',
    label: 'Backups & restore',
    file: 'backups-restore',
    text: 'Take a backup, or restore the database to any moment in time.',
    guide: { label: 'Point-in-time recovery', to: '/docs/management/restore#point-in-time' },
  },
  {
    id: 'upgrades',
    label: 'Upgrades',
    file: 'upgrades',
    text: 'You start a minor or major upgrade. Autobase does it, with minimal downtime.',
    guide: { label: 'Upgrades', to: '/docs/management/upgrades' },
  },
  {
    id: 'scaling',
    label: 'Scaling',
    file: 'add-replica',
    text: 'Start with one node and add replicas as load grows.',
    guide: { label: 'Cluster scaling', to: '/docs/management/cluster-scaling' },
  },
  {
    id: 'monitoring',
    label: 'Monitoring',
    file: 'monitoring',
    text: 'Cluster health, plus system and PostgreSQL dashboards.',
    guide: { label: 'Monitoring', to: '/docs/monitoring' },
  },
];
