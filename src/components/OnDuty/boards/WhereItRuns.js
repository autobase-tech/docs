import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import ThemedImage from '@theme/ThemedImage';
import Machine from './Machine';
import shared from './shared.module.css';
import styles from './WhereItRuns.module.css';

const OWN_SERVERS = {
  entry: 'HAProxy or a virtual IP',
  backups: 'Your S3 storage or a backup server',
  guide: '/docs/deployment/your-own-machines',
};

// What Autobase sets up in each place, as listed in the deployment guides.
const DESTINATIONS = [
  {
    name: 'AWS',
    icon: 'aws',
    nightIcon: 'aws.dark',
    place: 'Your AWS account',
    entry: 'Network Load Balancer',
    machines: 'EC2 instances',
    backups: 'S3 bucket',
    guide: '/docs/deployment/aws',
  },
  {
    name: 'Google Cloud',
    icon: 'gcp',
    place: 'Your Google Cloud account',
    entry: 'Proxy Network Load Balancer',
    machines: 'VM instances',
    backups: 'Cloud Storage bucket',
    guide: '/docs/deployment/gcp',
  },
  {
    name: 'Microsoft Azure',
    icon: 'azure',
    place: 'Your Azure account',
    entry: 'Azure Load Balancer',
    machines: 'Azure Virtual Machines',
    backups: 'Azure Blob Storage',
    guide: '/docs/deployment/azure',
  },
  {
    name: 'Hetzner Cloud',
    icon: 'hetzner',
    place: 'Your Hetzner Cloud account',
    entry: 'Hetzner Load Balancer',
    machines: 'Hetzner servers',
    backups: 'Hetzner Object Storage',
    guide: '/docs/deployment/hetzner',
  },
  {
    name: 'DigitalOcean',
    icon: 'digitalocean',
    place: 'Your DigitalOcean account',
    entry: 'DigitalOcean Load Balancer',
    machines: 'Droplets',
    backups: 'Spaces Object Storage',
    guide: '/docs/deployment/digitalocean',
  },
  { ...OWN_SERVERS, name: 'Virtual machines', place: 'Your own network', machines: 'Linux virtual machines' },
  { ...OWN_SERVERS, name: 'Bare metal', place: 'Your own data center', machines: 'Physical Linux servers' },
];

const ownIcons = {
  'Virtual machines': 'M3 3h13v13H3zM8 19v2h13V8h-2',
  'Bare metal': 'M3 4h18v7H3zM3 13h18v7H3zM7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6',
};

function Icon({ destination: { name, icon, nightIcon = icon } }) {
  if (icon) {
    const sources = { light: `/img/icons/${icon}.svg`, dark: `/img/icons/${nightIcon}.svg` };
    return <ThemedImage sources={sources} alt="" width={24} height={24} />;
  }
  return <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true" focusable="false"><path d={ownIcons[name]} /></svg>;
}

export default function WhereItRuns() {
  const [selected, setSelected] = useState(DESTINATIONS[0].name);
  const { name, place, entry, machines, backups, guide } = DESTINATIONS.find((destination) => destination.name === selected);

  return (
    <>
      <p className={shared.lead}>Pick a place. The cluster stays the same, and so does its owner: you.</p>

      <div className={styles.layout}>
        <div className={styles.destinations} role="group" aria-label="Where to run the cluster">
          {DESTINATIONS.map((destination) => (
            <button
              key={destination.name}
              type="button"
              aria-pressed={destination.name === selected}
              onClick={() => setSelected(destination.name)}
            >
              <Icon destination={destination} />
              {destination.name}
            </button>
          ))}
        </div>

        <div className={styles.perimeter} aria-live="polite">
          <h3 className={styles.place}><span key={place}>{place}</span></h3>
          <dl>
            <div>
              <dt>Entry point</dt>
              <dd key={entry}>{entry}</dd>
            </div>
            <div className={styles.cluster}>
              <dt>Cluster</dt>
              <dd key={machines}>
                {machines}
                <small>One primary, two replicas</small>
              </dd>
              <dd className={styles.machines} aria-hidden="true">
                <Machine state="primary" /><Machine /><Machine />
              </dd>
            </div>
            <div>
              <dt>Backups</dt>
              <dd key={backups}>{backups}</dd>
            </div>
          </dl>
        </div>
      </div>

      <p className={shared.note}>
        The Autobase Console that runs all this is hosted by you too, with Docker Compose.{' '}
        <Link to={guide}>Deploy on {guide === OWN_SERVERS.guide ? 'your own machines' : name}</Link>
      </p>
    </>
  );
}
