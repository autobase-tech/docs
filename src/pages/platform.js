import React from 'react';
import Layout from '@theme/Layout';
import HeroSection from '@site/src/components/HeroSection';
import AudienceSection from '@site/src/components/AudienceSection';
import PlatformOverviewSection from '@site/src/components/PlatformOverviewSection';
import ArchDiagramSection from '@site/src/components/ArchDiagramSection';
import ValuePropsSection from '@site/src/components/ValuePropsSection';
import BusinessValueSection from '@site/src/components/BusinessValueSection';
import CLISection from '@site/src/components/CLISection';

export default function PlatformPage() {
  return (
    <Layout
      wrapperClassName="landingPage"
      title="Autobase platform overview"
      description="A tour of the Autobase platform: create PostgreSQL clusters, edit parameters, restore backups, upgrade, scale and monitor them from one console on your own infrastructure.">
      <main>
        <HeroSection />
        <AudienceSection />
        <ValuePropsSection />
        <BusinessValueSection />
        <PlatformOverviewSection />
        <ArchDiagramSection />
        <CLISection />
      </main>
    </Layout>
  );
}
