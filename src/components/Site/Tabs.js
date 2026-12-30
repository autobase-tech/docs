import React from 'react';

const KEY_STEPS = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

export const tabId = (id) => `${id}-tab`;

// A row of tabs. The arrow keys, Home and End switch between them, the Tab key goes on to
// the content. `getPanelId` tells which element a tab shows.
export default function Tabs({ tabs, selected, onSelect, getPanelId, listRef, ...props }) {
  const handleKeyDown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const index = tabs.findIndex(({ id }) => id === selected);
    const next = { Home: 0, End: tabs.length - 1 }[event.key] ?? index + KEY_STEPS[event.key];
    if (Number.isNaN(next)) return;

    event.preventDefault();
    const target = (next + tabs.length) % tabs.length;
    onSelect(tabs[target].id);
    event.currentTarget.parentElement.children[target].focus();
  };

  return (
    <div ref={listRef} role="tablist" {...props}>
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          id={tabId(id)}
          type="button"
          role="tab"
          aria-selected={id === selected}
          aria-controls={getPanelId(id)}
          tabIndex={id === selected ? 0 : -1}
          onClick={() => onSelect(id)}
          onKeyDown={handleKeyDown}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
