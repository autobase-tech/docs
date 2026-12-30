import React from 'react';
import Link from '@docusaurus/Link';

// Links to a section of a docs page need a full page load: with in-app navigation the
// page scrolls before its images load and misses the section.
export default function DocsLink({ to, ...props }) {
  return <Link to={to} target={to.includes('#') ? '_top' : undefined} {...props} />;
}
