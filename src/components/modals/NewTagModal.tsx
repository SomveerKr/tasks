import React, { useState } from 'react';
import { useTagStore } from '../../store';

export default function NewTagModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const { addTag } = useTagStore();

  const confirm = () => {
    if (!name.trim()) return;
    addTag(name.trim());
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2 className="modal-title">New Tag</h2>
        <input
          className="modal-input"
          placeholder="Tag name…"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') confirm(); if (e.key === 'Escape') onClose(); }}
          autoFocus
          maxLength={40}
        />
        <div className="modal-actions">
          <button className="modal-btn cancel" onClick={onClose}>Cancel</button>
          <button className="modal-btn confirm" onClick={confirm} disabled={!name.trim()}>Create</button>
        </div>
      </div>
    </div>
  );
}
