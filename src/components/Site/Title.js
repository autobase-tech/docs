import React from 'react';
import styles from './Title.module.css';

// A pair of sentences. The second one is in the accent color: AB-1's side of the deal.
// A plain name has no second one.
// `isStacked` puts each on a line of its own.
export default function Title({ as: Heading = 'h2', first, second, isStacked, ...props }) {
  return (
    <Heading className={styles.title} data-stacked={isStacked || undefined} {...props}>
      {first}{second && <> <span>{second}</span></>}
    </Heading>
  );
}

// The line under the title of a page. A <span> in it has the accent color.
export function Lead({ children }) {
  return <p className={styles.lead}>{children}</p>;
}
