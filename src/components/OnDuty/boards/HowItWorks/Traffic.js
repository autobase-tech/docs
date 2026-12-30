import React from 'react';
import drawing from './drawing.module.css';

// A line and the dots that travel along it. `isMain` is for the one that matters most.
export default function Traffic({ path, isMain, isStopped }) {
  return (
    <g className={drawing.traffic} data-main={isMain || undefined}>
      <path d={path} />
      {!isStopped && <path className={drawing.packets} d={path} />}
    </g>
  );
}
