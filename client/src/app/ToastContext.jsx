import { createContext, useContext, useState } from 'react';
import { CheckCircle2, XCircle, X } from 'lucide-react';

const Context = createContext(null);
export const useToast = () => useContext(Context);
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const show = (message, type = 'success') => { setToast({ message, type }); setTimeout(() => setToast(null), 4500); };
  return <Context.Provider value={show}>{children}{toast && <div className={`toast ${toast.type}`} role="status">{toast.type === 'success' ? <CheckCircle2 size={18}/> : <XCircle size={18}/>}<span>{toast.message}</span><button aria-label="Dismiss notification" onClick={() => setToast(null)}><X size={16}/></button></div>}</Context.Provider>;
}
