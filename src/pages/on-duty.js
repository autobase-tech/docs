import React from 'react';
import Head from '@docusaurus/Head';
import { PageMetadata, SkipToContentFallbackId } from '@docusaurus/theme-common';
import AnnouncementBar from '@theme/AnnouncementBar';
import LayoutProvider from '@theme/Layout/Provider';
import SkipToContent from '@theme/SkipToContent';
import OnDuty from '@site/src/components/OnDuty';

// Experimental homepage. It brings its own header and has no footer, so it uses
// the pieces of @theme/Layout instead of the whole layout.
export default function OnDutyPage() {
  return (
    <LayoutProvider>
      <PageMetadata
        title="Autobase"
        description="Self-hosted PostgreSQL with automated failover, backups, upgrades and scaling on your own cloud account or servers. Start free with up to two clusters."
      />
      <Head>
        {/* Remove when this page replaces the homepage. */}
        <meta name="robots" content="noindex" />
      </Head>
      <SkipToContent />
      <AnnouncementBar />
      <div id={SkipToContentFallbackId} className="main-wrapper landingPage">
        <OnDuty />
      </div>
    </LayoutProvider>
  );
}
