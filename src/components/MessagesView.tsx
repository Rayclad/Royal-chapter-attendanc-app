import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ALL_CHAPTERS, CABINET, CONFIG } from '../config/constants';
import {
  getUnreadCountForThread,
  isIncomingMessage,
  messagesForThread,
  threadOfMessage,
  useApp,
} from '../context/AppContext';
import { saveRecord, sessionLocalMsgs, submitToAppsScript } from '../services/storage';
import type { MessageRecord } from '../types';
import { dedupeMessages, fmtDayLabel, fmtMsgTime } from '../utils/followup';
import { BackArrowIcon, RefreshIcon, SendRightArrowIcon } from './Icons';

function threadLabel(key: string): string {
  return key === ALL_CHAPTERS ? '📢 All Royal Chapters' : key;
}

export function MessagesView() {
  const {
    user,
    view,
    threadKey,
    openThread,
    setView,
    liveData,
    refreshLiveData,
    formatLoggedBy,
    showToast,
    markThreadSeen,
  } = useApp();

  const [newTarget, setNewTarget] = useState<string>(ALL_CHAPTERS);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    'Notification' in window ? Notification.permission : 'unsupported'
  );
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const prevThreadCountRef = useRef(0);
  const activeKeyRef = useRef('');

  const effectiveKey = user.isAdmin ? threadKey : 'cabinet';
  const showConvoList = user.isAdmin && view === 'messages';

  useEffect(() => {
    refreshLiveData(false).catch(() => {});
  }, [refreshLiveData]);

  const allMessages = useMemo(
    () => dedupeMessages(liveData?.messages || [], sessionLocalMsgs),
    [liveData?.messages]
  );

  const convoRows = useMemo(() => {
    if (!showConvoList) return [];
    const byThread: Record<string, MessageRecord[]> = {};
    allMessages.forEach((m) => {
      const tk = threadOfMessage(m);
      (byThread[tk] = byThread[tk] || []).push(m);
    });
    return Object.keys(byThread)
      .map((key) => {
        const list = byThread[key];
        return {
          key,
          last: list[list.length - 1],
          unread: getUnreadCountForThread(allMessages, key, user),
        };
      })
      .sort((a, b) => b.last.savedAt - a.last.savedAt);
  }, [showConvoList, allMessages, user]);

  const threadMessages = useMemo(() => {
    if (showConvoList) return [];
    return messagesForThread(allMessages, effectiveKey, user);
  }, [showConvoList, allMessages, effectiveKey, user]);

  useEffect(() => {
    if (showConvoList) {
      prevThreadCountRef.current = 0;
      activeKeyRef.current = '';
      return;
    }

    const firstLoad = activeKeyRef.current !== effectiveKey;
    activeKeyRef.current = effectiveKey;

    const nearBottom =
      window.innerHeight + window.scrollY >= document.body.scrollHeight - 220;
    if (firstLoad || (threadMessages.length > prevThreadCountRef.current && nearBottom)) {
      window.setTimeout(() => {
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: firstLoad ? 'auto' : 'smooth',
        });
      }, 30);
    }
    prevThreadCountRef.current = threadMessages.length;

    const lastIncoming = threadMessages
      .filter((m) => isIncomingMessage(m, user.isAdmin))
      .reduce((mx, m) => Math.max(mx, m.savedAt), 0);
    if (lastIncoming) {
      markThreadSeen(user.isAdmin ? effectiveKey : 'cabinet', lastIncoming);
    }
  }, [showConvoList, effectiveKey, threadMessages, user.isAdmin, markThreadSeen]);

  const handleRefresh = () => {
    showToast('Refreshing…', 'success');
    refreshLiveData(true).catch(() => {});
  };

  const handleEnableNotifications = async () => {
    try {
      const r = await Notification.requestPermission();
      setNotifPerm(r);
      showToast(
        r === 'granted' ? 'Alerts turned on ✓' : 'Alerts are blocked in your browser settings.',
        r === 'granted' ? 'success' : 'error'
      );
    } catch {
      /* ignore */
    }
  };

  const handleSend = async () => {
    if (sending) return;
    const body = draft.trim();
    if (!body) {
      showToast('Type a message first.', 'error');
      return;
    }

    setSending(true);
    const rec: MessageRecord = {
      id: 'm' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      from: user.isAdmin ? CABINET : user.branch,
      sender: formatLoggedBy(),
      to: user.isAdmin ? effectiveKey : CABINET,
      body,
      savedAt: Date.now(),
    };
    sessionLocalMsgs.push(rec);
    const sentToScript = submitToAppsScript('message', rec);
    const saved = await saveRecord('message', rec);

    setDraft('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
    await refreshLiveData(false).catch(() => {});
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    setSending(false);

    if (!sentToScript && !saved) {
      showToast(
        'Sent on this device only — connect Apps Script or shared storage to deliver it.',
        'error'
      );
    } else {
      showToast('Message sent ✓', 'success');
    }
  };

  const notifBanner =
    notifPerm === 'default' ? (
      <div className="banner-warn flex items-center gap-2.5 mb-3">
        <span className="flex-1">Get an alert on this device when a new message arrives.</span>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={handleEnableNotifications}
        >
          Turn on
        </button>
      </div>
    ) : null;

  if (showConvoList) {
    return (
      <div className="main-narrow">
        <div className="flex items-center justify-between gap-2.5 mb-1">
          <h2 className="section-title !m-0">Messages</h2>
          <button
            type="button"
            className="icon-btn icon-btn-light"
            onClick={handleRefresh}
            title="Refresh"
            aria-label="Refresh messages"
          >
            <RefreshIcon />
          </button>
        </div>
        <p className="section-sub">Conversations with Royal Chapter heads</p>

        {notifBanner}

        <div className="card !p-4">
          <div className="field !mb-3">
            <label htmlFor="newThreadTarget">New message to</label>
            <select
              id="newThreadTarget"
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
            >
              <option value={ALL_CHAPTERS}>📢 All Royal Chapters (announcement)</option>
              {CONFIG.branches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => openThread(newTarget)}
          >
            Open conversation
          </button>
        </div>

        {!liveData ? (
          <p className="text-[#5C7092] text-[0.85rem]">Loading…</p>
        ) : convoRows.length === 0 ? (
          <div className="empty-state">
            <div>
              No conversations yet.
              <br />
              Pick a Royal Chapter above to send the first message.
            </div>
          </div>
        ) : (
          <div>
            {convoRows.map((r) => {
              const mine = r.last.from === CABINET;
              const preview =
                (mine ? 'You: ' : r.last.sender ? `${r.last.sender}: ` : '') +
                r.last.body.replace(/\s+/g, ' ');
              return (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => openThread(r.key)}
                  className="card !p-3.5 !mb-2.5 w-full text-left cursor-pointer border-0"
                >
                  <div className="flex justify-between items-start gap-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-[#0B1E3D]">{threadLabel(r.key)}</div>
                      <div className="text-[0.78rem] text-[#5C7092] mt-0.5 truncate">
                        {preview}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[0.68rem] text-[#5C7092]">
                        {fmtMsgTime(r.last.savedAt)}
                      </div>
                      {r.unread > 0 && (
                        <span className="msg-count mt-1.5 inline-flex">{r.unread}</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const isAnn = effectiveKey === ALL_CHAPTERS;
  const title = user.isAdmin ? threadLabel(effectiveKey) : 'Cabinet';
  const sub = user.isAdmin
    ? isAnn
      ? 'Announcement · every Royal Chapter will see this'
      : 'Conversation with the leaders of this Royal Chapter'
    : `Messages between ${user.branch} and the Cabinet`;
  const placeholder = user.isAdmin
    ? isAnn
      ? 'Write an announcement to all Royal Chapters…'
      : `Write a message to ${effectiveKey}…`
    : 'Write a message to the Cabinet…';

  let lastDay = '';

  return (
    <div className="main-narrow">
      {user.isAdmin && (
        <button
          type="button"
          className="back-link"
          onClick={() => setView('messages')}
        >
          <BackArrowIcon size={16} /> All conversations
        </button>
      )}

      <div className="flex items-center justify-between gap-2.5 mb-1">
        <h2 className="section-title !m-0 break-words">{title}</h2>
        <button
          type="button"
          className="icon-btn icon-btn-light"
          onClick={handleRefresh}
          title="Refresh"
          aria-label="Refresh thread"
        >
          <RefreshIcon />
        </button>
      </div>
      <p className="section-sub">{sub}</p>

      {notifBanner}

      <div className="thread">
        {!liveData ? (
          <p className="text-[#5C7092] text-[0.85rem]">Loading…</p>
        ) : threadMessages.length === 0 ? (
          <div className="empty-state">
            <div>
              {isAnn ? 'No announcements yet.' : 'No messages yet — start the conversation below.'}
            </div>
          </div>
        ) : (
          threadMessages.map((m, idx) => {
            const day = new Date(m.savedAt).toDateString();
            const showSep = day !== lastDay;
            lastDay = day;
            const mine = !isIncomingMessage(m, user.isAdmin);
            const announce = m.to === ALL_CHAPTERS && !user.isAdmin;

            return (
              <React.Fragment key={m.id || `${m.savedAt}-${idx}`}>
                {showSep && <div className="day-sep">{fmtDayLabel(m.savedAt)}</div>}
                <div className={`bubble-row ${mine ? 'mine' : 'theirs'}`}>
                  <div className={`bubble${announce ? ' announce' : ''}`}>
                    {announce && <div className="b-tag">📢 Announcement</div>}
                    <div className="b-who">{m.sender || m.from}</div>
                    <div className="b-text">{m.body}</div>
                    <div className="b-time">{fmtMsgTime(m.savedAt)}</div>
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}
      </div>

      <div className="composer">
        <textarea
          ref={inputRef}
          rows={1}
          placeholder={placeholder}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (inputRef.current) {
              inputRef.current.style.height = 'auto';
              inputRef.current.style.height =
                Math.min(inputRef.current.scrollHeight, 140) + 'px';
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <button
          type="button"
          className="send-btn"
          disabled={sending}
          onClick={handleSend}
          title="Send"
          aria-label="Send message"
        >
          <SendRightArrowIcon />
        </button>
      </div>
    </div>
  );
}
