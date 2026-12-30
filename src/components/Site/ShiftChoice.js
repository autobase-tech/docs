import React from 'react';
import { useColorMode } from '@docusaurus/theme-common';
import Choice from './Choice';

const shifts = [
  { label: 'Auto', value: null },
  { label: 'Day', value: 'light' },
  { label: 'Night', value: 'dark' },
];

// The color theme, in AB-1's terms.
export default function ShiftChoice() {
  const { colorModeChoice, setColorMode } = useColorMode();
  return <Choice label="Shift" options={shifts} value={colorModeChoice} onChange={setColorMode} />;
}
