import { useLocation } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';

// Pages in the style of the homepage. Everything else gets the header and the footer
// of the documentation. The homepage itself has no Layout, so it is not listed.
export default function useIsSitePage() {
  const { pathname } = useLocation();
  const pages = [useBaseUrl('/platform'), useBaseUrl('/pricing'), useBaseUrl('/black-friday')];
  return pages.includes(pathname.replace(/(.)\/$/, '$1'));
}
