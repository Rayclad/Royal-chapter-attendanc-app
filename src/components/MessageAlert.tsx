import { useApp } from '../context/AppContext';

export function MessageAlert() {
  const { msgAlert, openMsgAlert } = useApp();
  if (!msgAlert) return null;

  return (
    <div
      role="alert"
      onClick={() => openMsgAlert(msgAlert.threadKey)}
      className="fixed top-[76px] left-3 right-3 z-60 bg-[#0B1E3D] text-white rounded-[14px] px-3.5 py-3 shadow-[0_10px_30px_rgba(11,30,61,0.35)] cursor-pointer max-w-[520px] mx-auto"
    >
      <div className="font-bold text-[0.86rem]">🔔 {msgAlert.title}</div>
      <div className="text-[0.8rem] opacity-90 mt-[3px] truncate">{msgAlert.body}</div>
    </div>
  );
}
