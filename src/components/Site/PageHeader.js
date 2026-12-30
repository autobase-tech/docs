import React, { useState } from 'react';
import Header from './Header';

// The header of every site page but the homepage, where the menu is part of the scene.
export default function PageHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  return <Header isFloating hasStart isMenuOpen={isMenuOpen} onMenuChange={setIsMenuOpen} />;
}
