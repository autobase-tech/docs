import React, { useState } from 'react';
import { useLocation } from '@docusaurus/router';
import Header from './Header';

// The header of every site page but the homepage, where the menu is part of the scene.
// The plans on /pricing have a button of their own, so there "Start free" comes with the menu,
// which covers them.
export default function PageHeader() {
  const hasOwnStart = /^\/pricing\/?$/.test(useLocation().pathname);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  return <Header isFloating hasStart={!hasOwnStart || isMenuOpen} isMenuOpen={isMenuOpen} onMenuChange={setIsMenuOpen} />;
}
