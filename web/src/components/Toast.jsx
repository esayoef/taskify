import { createContext, useCallback, useContext, useState } from 'react';

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [msg, setMsg] = useState(null);
  const show = useCallback((text) => {
    setMsg({ text, key: Date.now() });
    setTimeout(() => setMsg((m) => (m?.text === text ? null : m)), 2200);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {msg && <div key={msg.key} className="toast panel" role="status">{msg.text}</div>}
    </ToastCtx.Provider>
  );
}
