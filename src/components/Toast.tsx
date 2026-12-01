import { useApp } from '../context/AppContext';

export function Toast() {
  const { toast } = useApp();
  return (
    <div
      className={`toast${toast ? ` show${toast.type ? ` ${toast.type}` : ''}` : ''}`}
      role="status"
      aria-live="polite"
    >
      {toast?.msg || ''}
    </div>
  );
}
