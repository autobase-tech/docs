import React from 'react';
import Legal from './Legal';
import ShiftChoice from './ShiftChoice';
import SiteLink from './SiteLink';
import { CONTACTS, DEMO_URL } from './links';
import styles from './Header.module.css';

const groups = [
  {
    title: 'Product',
    links: [
      { label: 'Platform', to: '/platform' },
      { label: 'Live demo', href: DEMO_URL },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Cost calculator', to: '/pricing#infrastructure-heading' },
      { label: 'Support', to: '/docs/support' },
    ],
  },
  {
    title: 'Documentation',
    links: [
      { label: 'Introduction', to: '/docs' },
      { label: 'Architecture', to: '/docs/overview/architecture' },
      { label: 'Deployment', to: '/docs/category/deployment' },
      { label: 'Management', to: '/docs/category/management' },
      { label: 'Monitoring', to: '/docs/monitoring' },
    ],
  },
  { title: 'Contact', links: CONTACTS },
];

export default function Menu({ id, isOpen, onClose }) {
  return (
    <div id={id} className={styles.menu} hidden={!isOpen}>
      <nav className={styles.menuGroups} aria-label="All pages">
        {groups.map((group) => (
          <div key={group.title}>
            <h2>{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={link.label}><SiteLink link={link} onClick={onClose} /></li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {/* No page has a footer with small print, so it is here. */}
      <div className={styles.menuAside}>
        <ShiftChoice />
        <Legal />
      </div>
    </div>
  );
}
