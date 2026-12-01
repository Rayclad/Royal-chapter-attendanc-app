import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  ChatBubbleIcon,
  CheckBoxIcon,
  SendPlaneIcon,
  UserPlusIcon,
} from './Icons';

export function HomeView() {
  const {
    user,
    setView,
    canMessage,
    unreadCount,
    dueFollowupCount,
    liveData,
    refreshLiveData,
    inUserScope,
  } = useApp();

  useEffect(() => {
    refreshLiveData(false).catch(() => {});
  }, [refreshLiveData]);

  const firstTimers = liveData?.firstTimers || [];
  const attendance = liveData?.attendance || [];
  const mine =
    liveData === null
      ? null
      : firstTimers.filter((r) => !user.isAdmin && inUserScope(r)).length +
        attendance.filter((r) => !user.isAdmin && inUserScope(r)).length;

  return (
    <div className="main-narrow">
      <h2 className="section-title">Welcome back</h2>
      <p className="section-sub">{user.branch} · what would you like to record today?</p>

      <div className="tiles">
        <button type="button" className="tile" onClick={() => setView('firstTimer')}>
          <div className="tile-icon">
            <UserPlusIcon />
          </div>
          <h3>Register / Integrate</h3>
          <p>Capture a new visitor&apos;s details</p>
        </button>

        <button type="button" className="tile" onClick={() => setView('attendance')}>
          <div className="tile-icon">
            <CheckBoxIcon />
          </div>
          <h3>Take Attendance</h3>
          <p>Log who attended a meeting</p>
        </button>
      </div>

      {canMessage && (
        <div className="tiles -mt-1">
          <button
            type="button"
            className="tile col-span-full !flex-row items-center !gap-3.5"
            onClick={() => setView('messages')}
          >
            <div className="tile-icon">
              <ChatBubbleIcon />
            </div>
            <div className="flex-1 min-w-0">
              <h3>Messages</h3>
              <p>
                {user.isAdmin
                  ? 'Message Royal Chapter heads or send an announcement'
                  : 'Send a message to the Cabinet and read their replies'}
              </p>
            </div>
            {unreadCount > 0 && (
              <span className="msg-count">{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>
        </div>
      )}

      <div className="tiles -mt-1">
        <button
          type="button"
          className="tile col-span-full !flex-row items-center !gap-3.5"
          onClick={() => setView('followup')}
        >
          <div className="tile-icon">
            <SendPlaneIcon />
          </div>
          <div className="flex-1 min-w-0">
            <h3>Follow-up Messages</h3>
            <p>Scheduled messages and the Message Bank</p>
          </div>
          {dueFollowupCount > 0 && <span className="msg-count">{dueFollowupCount}</span>}
        </button>
      </div>

      <div className="stats-strip">
        <div className="stat">
          <div className="num">{liveData ? firstTimers.length : '…'}</div>
          <div className="lbl">First Timers</div>
        </div>
        <div className="stat">
          <div className="num">{liveData ? attendance.length : '…'}</div>
          <div className="lbl">Attendance</div>
        </div>
        <div className="stat">
          <div className="num">{mine !== null ? mine : '…'}</div>
          <div className="lbl">{user.tenKey ? 'Your TEN' : 'Your Royal Chapter'}</div>
        </div>
      </div>

      {liveData?.source === 'local' && (
        <div className="banner-warn">
          <strong>Heads up:</strong> couldn&apos;t reach your Google Sheet just now, so these
          numbers are from this device&apos;s local backup instead. Check your internet connection
          and that <code>appsScriptUrl</code> in <code>CONFIG</code> is correct — refresh once
          that&apos;s sorted.
        </div>
      )}
    </div>
  );
}
