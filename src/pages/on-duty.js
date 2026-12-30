import React from 'react';
import Head from '@docusaurus/Head';
import { Redirect, useLocation } from '@docusaurus/router';

// The homepage was first published here as a prototype.
export default function OnDutyPage() {
  const { search, hash } = useLocation();
  return (
    <>
      <Head><meta name="robots" content="noindex" /></Head>
      <Redirect to={{ pathname: '/', search, hash }} />
    </>
  );
}
