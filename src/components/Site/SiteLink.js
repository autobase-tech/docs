import React from 'react';
import Link from '@docusaurus/Link';
import ExternalArrow from './ExternalArrow';

// A link from links.js: `to` is a page of this site, `href` anything else. Other sites
// open in a new tab.
export default function SiteLink({ link: { label, to, href }, ...props }) {
  if (to) return <Link to={to} {...props}>{label}</Link>;
  const isExternal = href.startsWith('http');
  return (
    <a href={href} {...props} {...(isExternal && { target: '_blank', rel: 'noopener noreferrer' })}>
      {label}{isExternal && <ExternalArrow />}
    </a>
  );
}
