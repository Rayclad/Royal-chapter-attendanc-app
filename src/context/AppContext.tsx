import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ALL_CHAPTERS,
  BANK_MANAGER_POSITIONS,
  CABINET,
  CONFIG,
  MESSAGING_POSITIONS,
  MSG_POLL_MS,
} from '../config/constants';
import {
  fetchLiveData,
  getCachedLiveData,
  invalidateLiveDataCache,
  sessionLocalMsgs,
} from '../services/storage';
import type {
  AppView,
  LiveData,
  MessageRecord,
  MsgAlertState,
  NavSnapshot,
  ToastState,
  UserState,
} from '../types';
import { buildSchedule, dedupeMessages, inScope, tenKey } from '../utils/followup';

const BASE_TITLE = 'FFM Attendance';

const INITIAL_USER: UserState = {
  name: '',
  branch: '',
  position: '',
  adminPin: '',
  ten: '',
  tenKey: '',
  isAdmin: false,
  code: '',
  codeIsDefault: false,
};

const memSeen: Record<string, Record<string, number>> = {};
const memNotified: Record<string, number> = {};

function seenKeyFor(user: UserState): string {
  return 'rc_msg_seen_' + (user.isAdmin ? 'cabinet' : user.branch);
}

function notifKeyFor(user: UserState): string {
  return 'rc_msg_notified_' + (user.isAdmin ? 'cabinet' : user.branch);
}

export function getSeenMap(user: UserState): Record<string, number> {
  const k = seenKeyFor(user);
  let s: Record<string, number> = {};
  try {
    s = JSON.parse(localStorage.getItem(k) || '{}') || {};
  } catch {
    /* ignore */
  }
  const m = memSeen[k] || {};
  Object.keys(m).forEach((t) => {
    s[t] = Math.max(s[t] || 0, m[t]);
  });
  return s;
}

export function saveSeenTs(user: UserState, threadKey: string, ts: number): void {
  const k = seenKeyFor(user);
  memSeen[k] = memSeen[k] || {};
  memSeen[k][threadKey] = Math.max(memSeen[k][threadKey] || 0, ts);
  try {
    const merged = getSeenMap(user);
    merged[threadKey] = memSeen[k][threadKey];
    localStorage.setItem(k, JSON.stringify(merged));
  } catch {
    /* ignore */
  }
}

function getNotifiedTs(user: UserState): number {
  const k = notifKeyFor(user);
  let v = 0;
  try {
    v = Number(localStorage.getItem(k)) || 0;
  } catch {
    /* ignore */
  }
  return Math.max(v, memNotified[k] || 0);
}

function setNotifiedTs(user: UserState, ts: number): void {
  const k = notifKeyFor(user);
  memNotified[k] = Math.max(memNotified[k] || 0, ts);
  try {
    localStorage.setItem(k, String(memNotified[k]));
  } catch {
    /* ignore */
  }
}

export function threadOfMessage(m: MessageRecord): string {
  return m.from === CABINET ? m.to : m.from;
}

export function isIncomingMessage(m: MessageRecord, isAdmin: boolean): boolean {
  return isAdmin ? m.from !== CABINET : m.from === CABINET;
}

export function messagesForThread(msgs: MessageRecord[], key: string, user: UserState): MessageRecord[] {
  if (user.isAdmin) return msgs.filter((m) => threadOfMessage(m) === key);
  return msgs.filter(
    (m) =>
      (m.from === user.branch && m.to === CABINET) ||
      (m.from === CABINET && (m.to === user.branch || m.to === ALL_CHAPTERS))
  );
}

export function getUnreadCountForThread(
  msgs: MessageRecord[],
  key: string,
  user: UserState
): number {
  const seen = getSeenMap(user)[key] || 0;
  return messagesForThread(msgs, key, user).filter(
    (m) => isIncomingMessage(m, user.isAdmin) && m.savedAt > seen
  ).length;
}

export function getTotalUnreadCount(msgs: MessageRecord[], user: UserState): number {
  if (!user.isAdmin) return getUnreadCountForThread(msgs, 'cabinet', user);
  const keys = new Set(msgs.filter((m) => m.from !== CABINET).map((m) => m.from));
  let n = 0;
  keys.forEach((k) => {
    n += getUnreadCountForThread(msgs, k, user);
  });
  return n;
}

interface AppContextValue {
  loggedIn: boolean;
  user: UserState;
  setUser: React.Dispatch<React.SetStateAction<UserState>>;
  view: AppView;
  selectedPhone: string | null;
  setSelectedPhone: (p: string | null) => void;
  selectedChapterBranch: string | null;
  setSelectedChapterBranch: (b: string | null) => void;
  chapterTenFilter: string | null;
  setChapterTenFilter: (t: string | null) => void;
  threadKey: string;
  setThreadKey: (k: string) => void;
  liveData: LiveData | null;
  liveLoading: boolean;
  refreshLiveData: (forceRefresh?: boolean) => Promise<LiveData>;
  canMessage: boolean;
  canManageBank: boolean;
  formatLoggedBy: () => string;
  scopeLabel: () => string;
  inUserScope: (p: { branch?: string; ten?: string }) => boolean;
  getTenSuggestions: (branchOverride?: string) => string[];
  enterApp: (newUser: UserState, initialView: AppView) => void;
  logout: () => void;
  setView: (v: AppView, overrides?: Partial<Omit<NavSnapshot, 'view'>>) => void;
  openProfile: (phone: string) => void;
  openThread: (key: string) => void;
  navBack: () => void;
  navForward: () => void;
  canNavBack: boolean;
  canNavForward: boolean;
  toast: ToastState | null;
  showToast: (msg: string, type?: ToastState['type']) => void;
  msgAlert: MsgAlertState | null;
  hideMsgAlert: () => void;
  openMsgAlert: (key: string) => void;
  unreadCount: number;
  dueFollowupCount: number;
  markThreadSeen: (key: string, ts: number) => void;
  syncBadges: (data?: LiveData | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState<UserState>(INITIAL_USER);
  const [view, setViewState] = useState<AppView>('home');
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
  const [selectedChapterBranch, setSelectedChapterBranch] = useState<string | null>(null);
  const [chapterTenFilter, setChapterTenFilter] = useState<string | null>(null);
  const [threadKey, setThreadKey] = useState('');
  const [liveData, setLiveData] = useState<LiveData | null>(() => getCachedLiveData());
  const [liveLoading, setLiveLoading] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [msgAlert, setMsgAlert] = useState<MsgAlertState | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [dueFollowupCount, setDueFollowupCount] = useState(0);
  const [navFlags, setNavFlags] = useState({ back: false, fwd: false });

  const toastTimerRef = useRef<number | undefined>(undefined);
  const alertTimerRef = useRef<number | undefined>(undefined);
  const navHistRef = useRef<NavSnapshot[]>([]);
  const navIdxRef = useRef(-1);
  const navRestoringRef = useRef(false);
  const navUseHistoryRef = useRef(false);

  const stateRef = useRef({
    loggedIn,
    user,
    view,
    selectedPhone,
    selectedChapterBranch,
    chapterTenFilter,
    threadKey,
  });
  stateRef.current = {
    loggedIn,
    user,
    view,
    selectedPhone,
    selectedChapterBranch,
    chapterTenFilter,
    threadKey,
  };

  const canMessage = user.isAdmin || MESSAGING_POSITIONS.includes(user.position);
  const canManageBank = user.isAdmin || BANK_MANAGER_POSITIONS.includes(user.position);

  const showToast = useCallback((msg: string, type: ToastState['type'] = '') => {
    window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), msg, type });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const hideMsgAlert = useCallback(() => {
    window.clearTimeout(alertTimerRef.current);
    setMsgAlert(null);
  }, []);

  const updateNavFlags = useCallback(() => {
    setNavFlags({
      back: navIdxRef.current > 0,
      fwd: navIdxRef.current < navHistRef.current.length - 1,
    });
  }, []);

  const notifyIncoming = useCallback(
    (msgs: MessageRecord[], currentUser: UserState, currentView: AppView, curThread: string) => {
      const userCanMsg = currentUser.isAdmin || MESSAGING_POSITIONS.includes(currentUser.position);
      if (!userCanMsg || !stateRef.current.loggedIn) return;
      const inc = currentUser.isAdmin
        ? msgs.filter((m) => isIncomingMessage(m, true))
        : messagesForThread(msgs, 'cabinet', currentUser).filter((m) => isIncomingMessage(m, false));
      if (!inc.length) return;
      const last = getNotifiedTs(currentUser);
      const fresh = inc.filter((m) => m.savedAt > last);
      if (!fresh.length) return;
      setNotifiedTs(
        currentUser,
        Math.max(...inc.map((m) => m.savedAt))
      );

      const sameThread = fresh.every((m) => threadOfMessage(m) === threadOfMessage(fresh[0]));
      const key = currentUser.isAdmin && sameThread ? threadOfMessage(fresh[0]) : '*';

      if (
        !document.hidden &&
        currentView === 'thread' &&
        (!currentUser.isAdmin || (sameThread && curThread === key))
      ) {
        return;
      }

      let title: string;
      let body: string;
      if (last === 0) {
        const n = getTotalUnreadCount(msgs, currentUser);
        if (!n) return;
        title = 'You have ' + n + ' unread message' + (n === 1 ? '' : 's');
        body = 'Tap to open Messages';
      } else if (fresh.length === 1) {
        const m = fresh[0];
        title = currentUser.isAdmin
          ? 'New message from ' + (m.sender || m.from)
          : m.to === ALL_CHAPTERS
            ? '📢 Announcement from the Cabinet'
            : 'New message from the Cabinet';
        body = String(m.body).replace(/\s+/g, ' ');
      } else {
        title = fresh.length + ' new messages';
        body = currentUser.isAdmin ? 'Tap to open Messages' : 'From the Cabinet';
      }

      window.clearTimeout(alertTimerRef.current);
      setMsgAlert({ title, body, threadKey: key });
      alertTimerRef.current = window.setTimeout(() => setMsgAlert(null), 9000);

      try {
        if ('Notification' in window && Notification.permission === 'granted') {
          const n = new Notification(title, { body, tag: 'rc-msg' });
          n.onclick = () => {
            try {
              window.focus();
            } catch {
              /* ignore */
            }
            window.dispatchEvent(new CustomEvent('rc-open-msg-alert', { detail: key }));
            n.close();
          };
        }
      } catch {
        /* ignore */
      }
    },
    []
  );

  const syncBadges = useCallback(
    (data?: LiveData | null) => {
      const cur = stateRef.current;
      const d = data || getCachedLiveData();
      if (!cur.loggedIn || !d) return;

      const userCanMsg = cur.user.isAdmin || MESSAGING_POSITIONS.includes(cur.user.position);
      if (userCanMsg) {
        const merged = dedupeMessages(d.messages || [], sessionLocalMsgs);
        const n = getTotalUnreadCount(merged, cur.user);
        setUnreadCount(n);
        document.title = (n ? `(${n}) ` : '') + BASE_TITLE;
        notifyIncoming(merged, cur.user, cur.view, cur.threadKey);
      } else {
        setUnreadCount(0);
        document.title = BASE_TITLE;
      }

      const dueCount = buildSchedule(
        d.firstTimers || [],
        d.sendLog || [],
        Date.now(),
        cur.user
      ).filter((i) => i.status === 'due' || i.status === 'overdue').length;
      setDueFollowupCount(dueCount);
    },
    [notifyIncoming]
  );

  const refreshLiveData = useCallback(
    async (forceRefresh = false): Promise<LiveData> => {
      setLiveLoading(true);
      try {
        const data = await fetchLiveData({ forceRefresh });
        setLiveData(data);
        syncBadges(data);
        return data;
      } finally {
        setLiveLoading(false);
      }
    },
    [syncBadges]
  );

  const navigateInternal = useCallback(
    (
      nextView: AppView,
      overrides?: Partial<Omit<NavSnapshot, 'view'>>,
      targetUser?: UserState
    ) => {
      const cur = stateRef.current;
      const u = targetUser || cur.user;
      const uCanMsg = u.isAdmin || MESSAGING_POSITIONS.includes(u.position);

      let resolvedView = nextView;
      if ((resolvedView === 'messages' || resolvedView === 'thread') && !uCanMsg) {
        resolvedView = 'home';
      }
      if (resolvedView === 'mycode' && (u.isAdmin || !u.code)) {
        resolvedView = 'home';
      }

      const nextPhone = overrides && 'phone' in overrides ? overrides.phone ?? null : cur.selectedPhone;
      const nextBranch =
        overrides && 'branch' in overrides ? overrides.branch ?? null : cur.selectedChapterBranch;
      const nextThread =
        overrides && 'thread' in overrides ? overrides.thread ?? '' : cur.threadKey;
      const nextTen =
        overrides && 'tenFilter' in overrides ? overrides.tenFilter ?? null : cur.chapterTenFilter;

      if (overrides) {
        if ('phone' in overrides) setSelectedPhone(nextPhone);
        if ('branch' in overrides) setSelectedChapterBranch(nextBranch);
        if ('thread' in overrides) setThreadKey(nextThread);
        if ('tenFilter' in overrides) setChapterTenFilter(nextTen);
      }

      if (!navRestoringRef.current) {
        const snap: NavSnapshot = {
          view: resolvedView,
          phone: nextPhone,
          branch: nextBranch,
          thread: nextThread,
          tenFilter: nextTen,
        };
        const currentSnap = navHistRef.current[navIdxRef.current];
        if (!currentSnap || JSON.stringify(currentSnap) !== JSON.stringify(snap)) {
          navHistRef.current = navHistRef.current.slice(0, navIdxRef.current + 1);
          navHistRef.current.push(snap);
          navIdxRef.current = navHistRef.current.length - 1;
          try {
            window.history.pushState({ rcNav: navIdxRef.current }, '');
            navUseHistoryRef.current = true;
          } catch {
            /* ignore */
          }
          updateNavFlags();
        }
      }

      setViewState(resolvedView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (resolvedView !== 'messages' && resolvedView !== 'thread') {
        syncBadges();
      }
    },
    [syncBadges, updateNavFlags]
  );

  const setView = useCallback(
    (v: AppView, overrides?: Partial<Omit<NavSnapshot, 'view'>>) => {
      navigateInternal(v, overrides);
    },
    [navigateInternal]
  );

  const openProfile = useCallback(
    (phone: string) => {
      navigateInternal('profile', { phone });
    },
    [navigateInternal]
  );

  const openThread = useCallback(
    (key: string) => {
      navigateInternal('thread', { thread: key });
    },
    [navigateInternal]
  );

  const openMsgAlert = useCallback(
    (key: string) => {
      hideMsgAlert();
      if (stateRef.current.user.isAdmin && key && key !== '*') {
        openThread(key);
      } else {
        setView('messages');
      }
    },
    [hideMsgAlert, openThread, setView]
  );

  useEffect(() => {
    const handler = (e: Event) => {
      const key = (e as CustomEvent<string>).detail;
      openMsgAlert(key);
    };
    window.addEventListener('rc-open-msg-alert', handler);
    return () => window.removeEventListener('rc-open-msg-alert', handler);
  }, [openMsgAlert]);

  const navGo = useCallback(
    (idx: number) => {
      const snap = navHistRef.current[idx];
      if (!snap) return;
      navIdxRef.current = idx;
      navRestoringRef.current = true;
      try {
        navigateInternal(snap.view, {
          phone: snap.phone,
          branch: snap.branch,
          thread: snap.thread,
          tenFilter: snap.tenFilter,
        });
      } finally {
        navRestoringRef.current = false;
      }
      updateNavFlags();
    },
    [navigateInternal, updateNavFlags]
  );

  const navBack = useCallback(() => {
    if (navIdxRef.current <= 0) return;
    if (navUseHistoryRef.current) {
      try {
        window.history.back();
        return;
      } catch {
        /* fallback */
      }
    }
    navGo(navIdxRef.current - 1);
  }, [navGo]);

  const navForward = useCallback(() => {
    if (navIdxRef.current >= navHistRef.current.length - 1) return;
    if (navUseHistoryRef.current) {
      try {
        window.history.forward();
        return;
      } catch {
        /* fallback */
      }
    }
    navGo(navIdxRef.current + 1);
  }, [navGo]);

  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      if (!stateRef.current.loggedIn) return;
      const i = e.state && typeof e.state.rcNav === 'number' ? e.state.rcNav : undefined;
      if (typeof i === 'number' && navHistRef.current[i]) {
        navGo(i);
      } else {
        try {
          window.history.pushState({ rcNav: navIdxRef.current }, '');
        } catch {
          /* ignore */
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [navGo]);

  const enterApp = useCallback(
    (newUser: UserState, initialView: AppView) => {
      navHistRef.current = [];
      navIdxRef.current = -1;
      navUseHistoryRef.current = false;
      updateNavFlags();
      setUser(newUser);
      setLoggedIn(true);
      stateRef.current.loggedIn = true;
      stateRef.current.user = newUser;
      navigateInternal(initialView, { phone: null, branch: null, thread: '', tenFilter: null }, newUser);
      refreshLiveData(false).catch(() => {});
    },
    [navigateInternal, refreshLiveData, updateNavFlags]
  );

  const logout = useCallback(() => {
    setLoggedIn(false);
    setUser(INITIAL_USER);
    setSelectedPhone(null);
    setSelectedChapterBranch(null);
    setChapterTenFilter(null);
    setThreadKey('');
    navHistRef.current = [];
    navIdxRef.current = -1;
    navUseHistoryRef.current = false;
    updateNavFlags();
    hideMsgAlert();
    setUnreadCount(0);
    setDueFollowupCount(0);
    document.title = BASE_TITLE;
    invalidateLiveDataCache();
  }, [hideMsgAlert, updateNavFlags]);

  const markThreadSeen = useCallback(
    (key: string, ts: number) => {
      const cur = stateRef.current;
      saveSeenTs(cur.user, key, ts);
      const d = getCachedLiveData();
      if (d) {
        const merged = dedupeMessages(d.messages || [], sessionLocalMsgs);
        const n = getTotalUnreadCount(merged, cur.user);
        setUnreadCount(n);
        document.title = (n ? `(${n}) ` : '') + BASE_TITLE;
      }
    },
    []
  );

  useEffect(() => {
    if (!loggedIn || !canMessage) return;
    const timer = window.setInterval(async () => {
      if (document.hidden || !stateRef.current.loggedIn) return;
      try {
        await refreshLiveData(true);
      } catch {
        /* ignore background poll failure */
      }
    }, MSG_POLL_MS);
    return () => window.clearInterval(timer);
  }, [loggedIn, canMessage, refreshLiveData]);

  const formatLoggedBy = useCallback(() => {
    return user.position ? `${user.name} (${user.position})` : user.name;
  }, [user.name, user.position]);

  const scopeLabel = useCallback(() => {
    return user.branch + (user.ten ? ' · ' + user.ten : '');
  }, [user.branch, user.ten]);

  const inUserScope = useCallback(
    (p: { branch?: string; ten?: string }) => inScope(p, user),
    [user]
  );

  const getTenSuggestions = useCallback(
    (branchOverride?: string) => {
      const names: Record<string, string> = {};
      const list = liveData?.firstTimers || getCachedLiveData()?.firstTimers || [];
      list.forEach((f) => {
        if (!f.ten) return;
        if (branchOverride !== undefined) {
          if (branchOverride && f.branch !== branchOverride) return;
        } else if (!inScope(f, user)) {
          return;
        }
        const k = tenKey(f.ten);
        if (k && !names[k]) names[k] = String(f.ten).trim();
      });
      return Object.values(names).sort();
    },
    [liveData, user]
  );

  return (
    <AppContext.Provider
      value={{
        loggedIn,
        user,
        setUser,
        view,
        selectedPhone,
        setSelectedPhone,
        selectedChapterBranch,
        setSelectedChapterBranch,
        chapterTenFilter,
        setChapterTenFilter,
        threadKey,
        setThreadKey,
        liveData,
        liveLoading,
        refreshLiveData,
        canMessage,
        canManageBank,
        formatLoggedBy,
        scopeLabel,
        inUserScope,
        getTenSuggestions,
        enterApp,
        logout,
        setView,
        openProfile,
        openThread,
        navBack,
        navForward,
        canNavBack: navFlags.back,
        canNavForward: navFlags.fwd,
        toast,
        showToast,
        msgAlert,
        hideMsgAlert,
        openMsgAlert,
        unreadCount,
        dueFollowupCount,
        markThreadSeen,
        syncBadges,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export { CONFIG };
