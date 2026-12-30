import React from 'react';
import Tabs, { tabId } from '../Site/Tabs';
import { contents } from './boards';
import styles from './styles.module.css';

const panelId = (id) => `${id}-sheet`;
const titleId = (id) => `${id}-title`;

// Where the focus goes when a board opens: to its tabs, or else to its title.
export const getEntryId = ({ sheets }, sheet) => (sheets.length > 1 ? tabId(sheet) : titleId(sheet));

// What AB-1 brings from a drawer: a sheet of paper, or a folder with a tab for every sheet.
// All of them stay in the document, so their content is crawlable and Escape, focus and
// links behave the same for every topic.
export default function Board({ topic, openSheet, isRequested, isShown, isLeaving, onTurn, onClose, onCue }) {
  const { hash, label, sheets } = topic;
  const hasTabs = sheets.length > 1;

  return (
    <section
      id={hash}
      className={styles.board}
      aria-label={hasTabs ? label : undefined}
      aria-labelledby={hasTabs ? undefined : titleId(openSheet)}
      hidden={!isShown}
      data-leaving={isLeaving || undefined}
    >
      {hasTabs && (
        <Tabs
          className={styles.tabs}
          aria-label={label}
          tabs={sheets}
          selected={openSheet}
          onSelect={onTurn}
          getPanelId={panelId}
        />
      )}
      <div className={styles.sheet}>
        {sheets.map(({ id, title }) => {
          const Content = contents[id];
          const isOnTop = id === openSheet;
          return (
            <div
              key={id}
              id={hasTabs ? panelId(id) : undefined}
              className={styles.panel}
              role={hasTabs ? 'tabpanel' : undefined}
              aria-labelledby={hasTabs ? tabId(id) : undefined}
              hidden={!isOnTop}
            >
              <header className={styles.boardHeader}>
                <h2 id={titleId(id)} tabIndex={-1}>{title.first} <span>{title.second}</span></h2>
                <button type="button" className={styles.boardClose} onClick={onClose}>
                  Close <kbd>Esc</kbd>
                </button>
              </header>
              <Content
                id={id}
                isRequested={isRequested}
                isShown={isShown && isOnTop}
                isOpen={isShown && isOnTop && !isLeaving}
                onCue={onCue}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
