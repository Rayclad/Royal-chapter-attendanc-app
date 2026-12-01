import { useApp } from '../context/AppContext';
import {
  ChatBubbleIcon,
  CheckBoxIcon,
  ClockIcon,
  DashboardBarIcon,
  HomeIcon,
  ManualBookIcon,
  MonitorIcon,
} from './Icons';

export function BottomNav() {
  const { user, view, setView, canMessage, unreadCount } = useApp();

  const activeNavView =
    view === 'thread' ? 'messages' : view === 'followup' ? 'home' : view;

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      <div className="bottom-nav-inner">
        {user.isAdmin && (
          <button
            type="button"
            className={`nav-btn${activeNavView === 'admin' ? ' active' : ''}`}
            onClick={() => setView('admin')}
          >
            <DashboardBarIcon />
            <span className="nav-label">Dashboard</span>
          </button>
        )}
        <button
          type="button"
          className={`nav-btn${activeNavView === 'home' ? ' active' : ''}`}
          onClick={() => setView('home')}
        >
          <HomeIcon />
          <span className="nav-label">Home</span>
        </button>
        <button
          type="button"
          className={`nav-btn${activeNavView === 'attendance' ? ' active' : ''}`}
          onClick={() => setView('attendance')}
        >
          <CheckBoxIcon />
          <span className="nav-label">Attendance</span>
        </button>
        <button
          type="button"
          className={`nav-btn${activeNavView === 'history' ? ' active' : ''}`}
          onClick={() => setView('history')}
        >
          <ClockIcon />
          <span className="nav-label">History</span>
        </button>
        <button
          type="button"
          className={`nav-btn${activeNavView === 'monitor' ? ' active' : ''}`}
          onClick={() => setView('monitor')}
        >
          <MonitorIcon />
          <span className="nav-label">Monitor</span>
        </button>
        <button
          type="button"
          className={`nav-btn${activeNavView === 'manual' ? ' active' : ''}`}
          onClick={() => setView('manual')}
        >
          <ManualBookIcon />
          <span className="nav-label">Manual</span>
        </button>
        {canMessage && (
          <button
            type="button"
            className={`nav-btn${activeNavView === 'messages' ? ' active' : ''}`}
            onClick={() => setView('messages')}
          >
            <ChatBubbleIcon />
            <span className="nav-label">Messages</span>
            {unreadCount > 0 && (
              <span className="nav-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>
        )}
      </div>
    </nav>
  );
}
