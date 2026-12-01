import { useApp } from '../context/AppContext';
import { BackArrowIcon, Crest, ForwardArrowIcon, KeyIcon, LogoutIcon } from './Icons';

export function TopBar() {
  const { user, canNavBack, canNavForward, navBack, navForward, setView, logout } = useApp();
  const branchLabel = user.isAdmin ? 'Cabinet (Admin)' : user.branch + (user.ten ? ` · ${user.ten}` : '');

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Crest />
        <div className="topbar-titles">
          <div className="name">Hi, {user.name}</div>
          <div className="branch">{branchLabel}</div>
        </div>
        <button
          type="button"
          className="icon-btn"
          disabled={!canNavBack}
          onClick={navBack}
          title="Back"
          aria-label="Back"
        >
          <BackArrowIcon />
        </button>
        <button
          type="button"
          className="icon-btn"
          disabled={!canNavForward}
          onClick={navForward}
          title="Forward"
          aria-label="Forward"
        >
          <ForwardArrowIcon />
        </button>
        {!user.isAdmin && user.code && (
          <button
            type="button"
            className="icon-btn"
            onClick={() => setView('mycode')}
            title="My access code"
            aria-label="My access code"
          >
            <KeyIcon />
          </button>
        )}
        <button
          type="button"
          className="icon-btn"
          onClick={logout}
          title="Switch chapter / sign out"
          aria-label="Sign out"
        >
          <LogoutIcon />
        </button>
      </div>
    </header>
  );
}
