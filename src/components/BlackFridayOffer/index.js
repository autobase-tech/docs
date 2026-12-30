import React, { useState } from 'react';
import { blackFridayOffer } from '@site/src/blackFridayOffer';
import styles from './styles.module.css';

export function BlackFridayPromoCode() {
  const [copyStatus, setCopyStatus] = useState('');

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(blackFridayOffer.code);
      setCopyStatus('Copied');
    } catch {
      setCopyStatus('Select and copy the code manually.');
    }
  }

  return (
    <div className={styles.offerRedemption}>
      <p>Use this code at checkout</p>
      <div className={styles.offerCode}>
        <code>{blackFridayOffer.code}</code>
        <button type="button" onClick={copyCode} aria-label="Copy promo code">
          {copyStatus === 'Copied' ? 'Copied' : 'Copy'}
        </button>
      </div>
      <p className={copyStatus === 'Copied' || !copyStatus ? 'landing-sr-only' : undefined} role="status">
        {copyStatus === 'Copied' ? 'Promo code copied.' : copyStatus}
      </p>
    </div>
  );
}

export function BlackFridayDeadline() {
  return <time dateTime={blackFridayOffer.endsAt}>{blackFridayOffer.deadline}</time>;
}
