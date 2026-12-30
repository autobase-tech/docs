import React from 'react';
import OriginalFooter from '@theme-original/Footer';
import PageFooter from '@site/src/components/Site/PageFooter';
import useIsSitePage from '@site/src/components/Site/useIsSitePage';

export default function Footer(props) {
  return useIsSitePage() ? <PageFooter /> : <OriginalFooter {...props} />;
}
