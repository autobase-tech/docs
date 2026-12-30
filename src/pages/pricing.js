import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import PostgresCostCalculator from '@site/src/components/PostgresCostCalculator';
import PricingSection from '@site/src/components/PricingSection';
import actions from '@site/src/components/Site/actions.module.css';
import { talkToUsUrl } from '@site/src/contactLinks';
import DeskScene from '@site/src/components/Site/DeskScene';
import { START_PATH } from '@site/src/components/Site/links';

export default function PricingPage() {
  return (
    <Layout
      wrapperClassName="landingPage sitePage"
      title="Pricing"
      description="Autobase pricing plans — Starter, Standard, Professional, Premium">
      <main>
        <PricingSection />
        <PostgresCostCalculator />
        <DeskScene
          id="next-title"
          title={{ first: 'Start free.', second: 'Upgrade as you grow.', isStacked: true }}
          line="The first two clusters are on me."
        >
          <Link to={START_PATH} className={actions.primary}>Start free</Link>
          <a href={talkToUsUrl} className={actions.secondary}>Talk to us</a>
        </DeskScene>
      </main>
    </Layout>
  );
}
