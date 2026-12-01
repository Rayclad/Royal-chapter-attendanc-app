import { CONFIG, LIVE_DATA_TTL_MS, MEETING_DEFAULTS } from '../config/constants';
import type {
  AttendanceRecord,
  BankMessage,
  CommentRecord,
  ContactLogRecord,
  FirstTimerRecord,
  LiveData,
  MeetingConfig,
  MessageRecord,
  ProfileEditRecord,
  SendLogRecord,
  SettingRecord,
} from '../types';
import {
  dedupeMessages,
  dedupeSendLog,
  latestById,
  normalizePhone,
} from '../utils/followup';

interface WindowWithStorage extends Window {
  storage?: {
    set: (key: string, value: string, shared: boolean) => Promise<void>;
    get: (key: string, shared: boolean) => Promise<{ value: string } | null>;
    list: (prefix: string, shared: boolean) => Promise<{ keys: string[] } | null>;
  };
  [key: string]: unknown;
}

const win = window as unknown as WindowWithStorage;
const LS_PREFIX = 'rc_store_';
const MEETINGS_LS_KEY = 'rc_meetings_v1';

let liveDataCache: LiveData | null = null;
let liveDataInFlight: Promise<LiveData> | null = null;
let meetingsAt = 0;

export const sessionBank = new Map<string, BankMessage>();
export const sessionSent = new Map<string, SendLogRecord>();
export const sessionContacts = new Map<string, ContactLogRecord>();
export const sessionLocalMsgs: MessageRecord[] = [];

export function getCachedLiveData(): LiveData | null {
  return liveDataCache;
}

export function updateCachedLiveData(updater: (prev: LiveData) => LiveData): void {
  if (liveDataCache) {
    liveDataCache = updater(liveDataCache);
  }
}

export function invalidateLiveDataCache(): void {
  liveDataCache = null;
}

export async function saveRecord<T>(prefix: string, record: T): Promise<boolean> {
  const id = prefix + ':' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
  const raw = JSON.stringify(record);
  if (win.storage) {
    try {
      await win.storage.set(id, raw, true);
      return true;
    } catch (e) {
      console.error('storage error', e);
    }
  }
  try {
    localStorage.setItem(LS_PREFIX + id, raw);
    return true;
  } catch (e) {
    console.error('localStorage error', e);
    return false;
  }
}

export async function listRecords<T = Record<string, unknown>>(prefix: string): Promise<T[]> {
  if (win.storage) {
    try {
      const res = await win.storage.list(prefix, true);
      if (res && res.keys && res.keys.length > 0) {
        const items: T[] = [];
        for (const key of res.keys) {
          try {
            const r = await win.storage.get(key, true);
            if (r && r.value) items.push(JSON.parse(r.value) as T);
          } catch {
            /* skip unreadable key */
          }
        }
        items.sort((a, b) => {
          const sa = (a as { savedAt?: number }).savedAt || 0;
          const sb = (b as { savedAt?: number }).savedAt || 0;
          return sb - sa;
        });
        return items;
      }
    } catch (e) {
      console.error('list error', e);
    }
  }

  const items: T[] = [];
  const fullPrefix = LS_PREFIX + prefix + ':';
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith(fullPrefix)) continue;
      const val = localStorage.getItem(k);
      if (!val) continue;
      try {
        items.push(JSON.parse(val) as T);
      } catch {
        /* ignore malformed */
      }
    }
    items.sort((a, b) => {
      const sa = (a as { savedAt?: number }).savedAt || 0;
      const sb = (b as { savedAt?: number }).savedAt || 0;
      return sb - sa;
    });
  } catch (e) {
    console.error('localStorage list error', e);
  }
  return items;
}

export function isAppsScriptConfigured(): boolean {
  return Boolean(CONFIG.appsScriptUrl && !CONFIG.appsScriptUrl.startsWith('PASTE_'));
}

export function submitToAppsScript(formType: string, dataObj: object): boolean {
  if (!isAppsScriptConfigured()) return false;
  fetch(CONFIG.appsScriptUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ formType, ...dataObj }),
  }).catch(() => {});
  return true;
}

export function fetchViaJsonp<T = Record<string, unknown>>(
  url: string,
  timeoutMs = 15000
): Promise<T> {
  return new Promise((resolve, reject) => {
    const callbackName =
      '__rc_jsonp_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    let settled = false;

    const cleanup = () => {
      clearTimeout(timer);
      delete win[callbackName];
      if (script.parentNode) script.parentNode.removeChild(script);
    };

    win[callbackName] = (data: T) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(data);
    };

    const script = document.createElement('script');
    script.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('JSONP request failed to load'));
    };

    const separator = url.includes('?') ? '&' : '?';
    script.src = url + separator + 'callback=' + encodeURIComponent(callbackName);

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('JSONP request timed out'));
    }, timeoutMs);

    document.head.appendChild(script);
  });
}

export function cleanTime(t?: string): string | null {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(t || ''));
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  return String(m[1]).padStart(2, '0') + ':' + m[2];
}

interface MeetingsPayload {
  at?: number;
  meetings?: Partial<MeetingConfig>[];
}

export function applyMeetings(obj: MeetingsPayload | null): void {
  if (!obj || !Array.isArray(obj.meetings) || !(Number(obj.at) > meetingsAt)) return;
  const byKey: Record<string, Partial<MeetingConfig>> = {};
  obj.meetings.forEach((x) => {
    if (x && x.key) byKey[x.key] = x;
  });
  CONFIG.followup.meetings = MEETING_DEFAULTS.map((d) => {
    const x = byKey[d.key];
    const o = { ...d };
    if (!x) return o;
    const wd = Number(x.weekday);
    if (x.weekday !== undefined && x.weekday !== null && wd >= 0 && wd <= 6) o.weekday = wd;
    (['time', 'eveAt', 'dayAt'] as const).forEach((k) => {
      const t = cleanTime(x[k]);
      if (t) o[k] = t;
    });
    if (typeof x.remind === 'boolean') o.remind = x.remind;
    return o;
  });
  meetingsAt = Number(obj.at);
}

export function applySheetSettings(list: SettingRecord[]): void {
  const rec = (list || [])
    .filter((r) => r && r.id === 'meetings')
    .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))[0];
  if (!rec) return;
  try {
    applyMeetings(JSON.parse(rec.value) as MeetingsPayload);
  } catch (e) {
    console.error('bad meetings setting', e);
  }
}

try {
  const savedMeetings = localStorage.getItem(MEETINGS_LS_KEY);
  if (savedMeetings) applyMeetings(JSON.parse(savedMeetings) as MeetingsPayload);
} catch {
  /* ignore */
}

export function saveMeetings(
  list: Pick<MeetingConfig, 'key' | 'weekday' | 'time' | 'eveAt' | 'dayAt' | 'remind'>[],
  updatedBy = ''
): void {
  const obj = { at: Date.now(), meetings: list };
  applyMeetings(obj);
  try {
    localStorage.setItem(MEETINGS_LS_KEY, JSON.stringify(obj));
  } catch {
    /* ignore */
  }
  submitToAppsScript('setting', {
    id: 'meetings',
    value: JSON.stringify(obj),
    updatedBy,
    savedAt: Date.now(),
  });
}

async function applyProfileEdits(result: {
  firstTimers: FirstTimerRecord[];
  attendance: AttendanceRecord[];
  comments: CommentRecord[];
}): Promise<void> {
  const edits = (await listRecords<ProfileEditRecord>('ftedit')).sort(
    (a, b) => (a.savedAt || 0) - (b.savedAt || 0)
  );
  edits.forEach((ed) => {
    const oldKey = normalizePhone(ed.originalPhone);
    if (!oldKey || !ed.fields) return;
    result.firstTimers = (result.firstTimers || []).map((f) =>
      normalizePhone(f.phone) === oldKey ? { ...f, ...ed.fields } : f
    );
    const newPhone = ed.fields.phone;
    const newName = ed.fields.fullName;
    const relink = <T extends { phone: string; fullName?: string }>(r: T): T =>
      normalizePhone(r.phone) === oldKey
        ? { ...r, phone: newPhone || r.phone, fullName: newName || r.fullName }
        : r;
    result.attendance = (result.attendance || []).map(relink);
    result.comments = (result.comments || []).map(relink);
  });
}

interface AppsScriptGetDataResponse {
  status?: string;
  message?: string;
  firstTimers?: FirstTimerRecord[];
  attendance?: AttendanceRecord[];
  comments?: CommentRecord[];
  messages?: MessageRecord[];
  bankMessages?: BankMessage[];
  sendLog?: SendLogRecord[];
  contactLog?: ContactLogRecord[];
  settings?: SettingRecord[];
}

export async function fetchLiveData(opts: { forceRefresh?: boolean } = {}): Promise<LiveData> {
  const forceRefresh = !!opts.forceRefresh;
  const fresh = liveDataCache && Date.now() - liveDataCache.fetchedAt < LIVE_DATA_TTL_MS;

  if (!forceRefresh && fresh && liveDataCache) return liveDataCache;
  if (!forceRefresh && liveDataInFlight) return liveDataInFlight;

  liveDataInFlight = (async () => {
    let result: Omit<LiveData, 'fetchedAt'> | null = null;
    if (isAppsScriptConfigured()) {
      try {
        const json = await fetchViaJsonp<AppsScriptGetDataResponse>(
          CONFIG.appsScriptUrl + '?action=getData'
        );
        if (json && json.status === 'success') {
          result = {
            firstTimers: json.firstTimers || [],
            attendance: json.attendance || [],
            comments: json.comments || [],
            messages: json.messages || [],
            bankMessages: json.bankMessages || [],
            sendLog: json.sendLog || [],
            contactLog: json.contactLog || [],
            settings: json.settings || [],
            source: 'sheet',
          };
        } else {
          console.error('Apps Script returned an error:', json && json.message);
        }
      } catch (e) {
        console.error('fetchLiveData error — falling back to local storage', e);
      }
    }

    if (!result) {
      const [firstTimers, attendance, comments] = await Promise.all([
        listRecords<FirstTimerRecord>('firsttimer'),
        listRecords<AttendanceRecord>('attendance'),
        listRecords<CommentRecord>('comment'),
      ]);
      result = {
        firstTimers,
        attendance,
        comments,
        messages: [],
        bankMessages: [],
        sendLog: [],
        contactLog: [],
        settings: [],
        source: 'local',
      };
    }

    try {
      const localMsgs = await listRecords<MessageRecord>('message');
      result.messages = dedupeMessages(result.messages || [], localMsgs, sessionLocalMsgs);
    } catch {
      result.messages = dedupeMessages(result.messages || [], sessionLocalMsgs);
    }

    try {
      result.bankMessages = latestById([
        result.bankMessages || [],
        await listRecords<BankMessage>('bankmsg'),
        [...sessionBank.values()],
      ]);
      result.sendLog = dedupeSendLog([
        result.sendLog || [],
        await listRecords<SendLogRecord>('sendlog'),
        [...sessionSent.values()],
      ]);
      result.contactLog = latestById([
        result.contactLog || [],
        await listRecords<ContactLogRecord>('contactlog'),
        [...sessionContacts.values()],
      ]);
    } catch {
      result.bankMessages = result.bankMessages || [];
      result.sendLog = result.sendLog || [];
      result.contactLog = result.contactLog || [];
    }

    try {
      applySheetSettings(result.settings || []);
    } catch (e) {
      console.error('settings error', e);
    }
    try {
      await applyProfileEdits(result);
    } catch (e) {
      console.error('applyProfileEdits error', e);
    }

    const fullResult: LiveData = { ...result, fetchedAt: Date.now() };
    liveDataCache = fullResult;
    liveDataInFlight = null;
    return fullResult;
  })();

  return liveDataInFlight;
}

export async function verifyAccessCode(
  branch: string,
  position: string,
  code: string
): Promise<{ configured?: boolean; ok?: boolean; isDefault?: boolean; local?: boolean; error?: boolean }> {
  if (!isAppsScriptConfigured()) {
    return { configured: true, ok: true, local: true, isDefault: false };
  }
  try {
    const u =
      CONFIG.appsScriptUrl +
      '?action=checkCode&branch=' +
      encodeURIComponent(branch) +
      '&position=' +
      encodeURIComponent(position) +
      '&code=' +
      encodeURIComponent(code);
    const r = await fetchViaJsonp<{
      status?: string;
      configured?: boolean;
      ok?: boolean;
      isDefault?: boolean;
    }>(u);
    if (r && r.status === 'success') {
      return { configured: !!r.configured, ok: !!r.ok, isDefault: !!r.isDefault };
    }
    return { error: true };
  } catch {
    return { error: true };
  }
}

export async function saveAccessCode(params: {
  branch: string;
  requesterPosition: string;
  requesterCode: string;
  position: string;
  newCode: string;
  by: string;
}): Promise<{ status?: string; message?: string }> {
  const u =
    CONFIG.appsScriptUrl +
    '?action=setCode&branch=' +
    encodeURIComponent(params.branch) +
    '&requesterPosition=' +
    encodeURIComponent(params.requesterPosition) +
    '&requesterCode=' +
    encodeURIComponent(params.requesterCode) +
    '&position=' +
    encodeURIComponent(params.position) +
    '&newCode=' +
    encodeURIComponent(params.newCode) +
    '&by=' +
    encodeURIComponent(params.by);
  return fetchViaJsonp<{ status?: string; message?: string }>(u);
}
