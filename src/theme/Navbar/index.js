import React from 'react';
import OriginalNavbar from '@theme-original/Navbar';
import PageHeader from '@site/src/components/Site/PageHeader';
import useIsSitePage from '@site/src/components/Site/useIsSitePage';
import styles from './styles.module.css';

export default function Navbar(props) {
  if (useIsSitePage()) return <PageHeader />;

  return (
    <div className={styles.docsNavbar}>
      <OriginalNavbar {...props} />
    </div>
  );
}
