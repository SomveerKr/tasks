import React, { useState } from 'react';
import { FaCheck, FaTimes } from 'react-icons/fa';

interface Toast { id: string; message: string; type?: 'success' | 'error' | 'info'; }
type Listener = (toast: Toast) => void;

const listeners: Listener[] = [];
let toastId = 0;

export function showToast(message: string, type: Toast['type'] = 'info') {
  const toast: Toast = { id: String(++toastId), message, type };
  listeners.forEach((fn) => fn(toast));
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  React.useEffect(() => {
    const handler = (t: Toast) => {
      setToasts((prev) => [...prev, t]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== t.id));
      }, 3000);
    };
    listeners.push(handler);
    return () => { const i = listeners.indexOf(handler); if (i > -1) listeners.splice(i, 1); };
  }, []);

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type ?? ''}`}>
          {t.type === 'success' && <FaCheck size={10} style={{ marginRight: 4, flexShrink: 0 }} />}
          {t.type === 'error' && <FaTimes size={10} style={{ marginRight: 4, flexShrink: 0 }} />}
          {t.message}
        </div>
      ))}
    </div>
  );
}
