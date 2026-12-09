import React from 'react';

const KeyboardShortcutBar = ({ shortcuts }) => {
  return (
    <div className="keyboard-shortcut-bar glass-panel">
      {shortcuts.map((shortcut, index) => (
        <div key={index} className="shortcut-item">
          <span className="shortcut-key badge">{shortcut.key}</span>
          <span className="shortcut-label">{shortcut.label}</span>
        </div>
      ))}
    </div>
  );
};

export default KeyboardShortcutBar;
