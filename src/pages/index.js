import React from 'react';
import { PageMetadata, SkipToContentFallbackId } from '@docusaurus/theme-common';
import AnnouncementBar from '@theme/AnnouncementBar';
import LayoutProvider from '@theme/Layout/Provider';
import SkipToContent from '@theme/SkipToContent';
import OnDuty from '@site/src/components/OnDuty';

// The homepage brings its own header and has no footer, so it uses the pieces of
// @theme/Layout instead of the whole layout.
export default function Home() {
  return (
    <LayoutProvider>
      <PageMetadata
        title="Autobase"
        description="Automate self-hosted PostgreSQL failover, backups, and upgrades on Linux VMs and bare metal without Kubernetes. Start free with up to two clusters."
      />
      <SkipToContent />
      <AnnouncementBar />
      <div id={SkipToContentFallbackId} className="main-wrapper landingPage">
        <OnDuty />
      </div>
    </LayoutProvider>
  );
}
