import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import NightShift from '@site/src/components/Platform/NightShift';
import Tour from '@site/src/components/Platform/Tour';
import actions from '@site/src/components/Site/actions.module.css';
import DeskScene from '@site/src/components/Site/DeskScene';
import ExternalArrow from '@site/src/components/Site/ExternalArrow';
import { DEMO_URL, START_PATH } from '@site/src/components/Site/links';

export default function PlatformPage() {
  return (
    <Layout
      wrapperClassName="landingPage sitePage"
      title="Autobase platform overview"
      description="A tour of the Autobase platform: create PostgreSQL clusters, edit parameters, restore backups, upgrade, scale and monitor them from one console on your own infrastructure.">
      <main>
        <Tour />
        <NightShift />
        <DeskScene id="next-title" title={{ first: 'That’s the tour.', second: 'Your turn.', isStacked: true }} line="Click around. I’ll be here.">
          <Link to={START_PATH} className={actions.primary}>Start free</Link>
          <a href={DEMO_URL} className={actions.secondary} target="_blank" rel="noopener noreferrer">
            Open live demo<ExternalArrow />
          </a>
        </DeskScene>
      </main>
    </Layout>
  );
}
