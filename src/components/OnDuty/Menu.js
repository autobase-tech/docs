import React from 'react';
import Link from '@docusaurus/Link';
import { useColorMode } from '@docusaurus/theme-common';
import { talkToUsUrl } from '@site/src/contactLinks';
import { GITHUB_REPO_URL } from '@site/src/githubStars';
import Choice from './Choice';
import ExternalArrow from './ExternalArrow';
import { DEMO_URL, START_PATH } from './content';
import styles from './styles.module.css';

// This page has no footer: contacts and legal text repeat src/theme/Footer.
const groups = [
  {
    title: 'Product',
    links: [
      { label: 'Start free', to: START_PATH },
      { label: 'Live demo', href: DEMO_URL },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Cost calculator', to: '/pricing#infrastructure-heading' },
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
      { label: 'Extensions', to: '/docs/extensions/list' },
    ],
  },
  {
    title: 'People',
    links: [
      { label: 'Talk to us', href: talkToUsUrl },
      { label: 'Support', to: '/docs/support' },
      { label: 'GitHub', href: GITHUB_REPO_URL },
      { label: 'Telegram', href: 'https://t.me/pavel_kovcheg' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/company/autobasetech/' },
      { label: 'YouTube', href: 'https://youtube.com/@autobasetech' },
      { label: 'X', href: 'https://x.com/autobase_tech' },
    ],
  },
];

const shifts = [
  { label: 'Auto', value: null },
  { label: 'Day', value: 'light' },
  { label: 'Night', value: 'dark' },
];
const motions = [
  { label: 'On', value: 'on' },
  { label: 'Off', value: 'off' },
];

function MenuLink({ link, onNavigate }) {
  if (link.to) return <Link to={link.to} onClick={onNavigate}>{link.label}</Link>;
  const isExternal = link.href.startsWith('http');
  return (
    <a href={link.href} onClick={onNavigate} {...(isExternal && { target: '_blank', rel: 'noopener noreferrer' })}>
      {link.label}{isExternal && <ExternalArrow />}
    </a>
  );
}

export default function Menu({ id, isOpen, onClose, motion, onMotionChange }) {
  const { colorModeChoice, setColorMode } = useColorMode();

  return (
    <div id={id} className={styles.menu} hidden={!isOpen}>
      <nav className={styles.menuGroups} aria-label="All pages">
        {groups.map((group) => (
          <div key={group.title}>
            <h2>{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={link.label}><MenuLink link={link} onNavigate={onClose} /></li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className={styles.menuAside}>
        <Choice label="Shift" options={shifts} value={colorModeChoice} onChange={setColorMode} />
        <Choice label="Motion" options={motions} value={motion} onChange={onMotionChange} />
        <p>Copyright © 2019 - 2026. All rights reserved.</p>
        <p>
          Payments are processed by NovaBridge Tech OÜ, which acts as the authorized payment and billing partner for Autobase.
          Reg. nr 17390133 · Võru tn 11, Lasnamäe linnaosa, Tallinn 13612, Harjumaa, Estonia
        </p>
      </div>
    </div>
  );
}
