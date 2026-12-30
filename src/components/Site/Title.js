import React from 'react';
import styles from './Title.module.css';

// A pair of sentences. The second one is in the accent color: AB-1's side of the deal.
// `isStacked` puts each on a line of its own.
export default function Title({ as: Heading = 'h2', first, second, isStacked, ...props }) {
  return (
    <Heading className={styles.title} data-stacked={isStacked || undefined} {...props}>
      {first} <span>{second}</span>
    </Heading>
  );
}
