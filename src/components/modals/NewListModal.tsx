import React, { useState } from 'react';
import { useListStore } from '../../store';

const COLORS = ['#FD5553','#FF9500','#FFCC00','#34C759','#0091FF','#5856D6','#FF2D55','#aeaeae'];

export default function NewListModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#FD5553');
  const { addList } = useListStore();

  const confirm = () => {
    if (!name.trim()) return;
    addList({ name: name.trim(), color });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2 className="modal-title">New List</h2>
        <div className="color-picker">
          {COLORS.map((c) => (
            <button
              key={c}
              className={`color-swatch ${color === c ? 'selected' : ''}`}
              style={{ background: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
        <input
          className="modal-input"
          placeholder="List name…"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') confirm(); if (e.key === 'Escape') onClose(); }}
          autoFocus
          maxLength={60}
        />
        <div className="modal-actions">
          <button className="modal-btn cancel" onClick={onClose}>Cancel</button>
          <button className="modal-btn confirm" onClick={confirm} disabled={!name.trim()}>Create</button>
        </div>
      </div>
    </div>
  );
}
