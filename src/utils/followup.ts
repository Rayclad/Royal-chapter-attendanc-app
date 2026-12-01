import {
  BANK_TYPES,
  CONFIG,
  WEEKDAYS,
  WD_FULL,
  WEEK_CONFIG,
} from '../config/constants';
import type {
  AttendanceRecord,
  BankMessage,
  CommentRecord,
  ContactLogRecord,
  FirstTimerRecord,
  FollowupFlag,
  FollowupStatusItem,
  FollowupSummaryResult,
  MeetingConfig,
  MessageRecord,
  ScheduledMessageItem,
  SendLogRecord,
  TenStat,
  UserState,
} from '../types';

export function normalizePhone(p?: string): string {
  return (p || '').replace(/\D/g, '');
}

export function phoneKey10(p?: string): string {
  return normalizePhone(p).slice(-10);
}

export function waNumber(phone?: string): string {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('234')) return d;
  if (d.startsWith('0')) return '234' + d.slice(1);
  if (d.length === 10) return '234' + d;
  return d;
}

export function firstNameOf(p?: { fullName?: string } | null): string {
  return ((p?.fullName || '').trim().split(/\s+/)[0]) || 'friend';
}

export function fmtLongDate(d: Date | number | string): string {
  return new Date(d).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function fmtTime(ts: number | Date): string {
  return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function fmtDayTime(ts: number | Date): string {
  return (
    new Date(ts).toLocaleDateString([], {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }) +
    ', ' +
    fmtTime(ts)
  );
}

export function fmtSpan(ms: number): string {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h >= 24
    ? Math.floor(h / 24) + 'd ' + (h % 24) + 'h'
    : h > 0
      ? h + 'h ' + m + 'm'
      : Math.max(m, 1) + 'm';
}

export function startOfDay(d: Date | number): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function ymd(d: Date): string {
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
}

export function hm(str?: string): { h: number; m: number } {
  const a = String(str || '0:0').split(':');
  return { h: Number(a[0]) || 0, m: Number(a[1]) || 0 };
}

export function atTime(date: Date | number, str?: string): Date {
  const t = hm(str);
  const d = new Date(date);
  d.setHours(t.h, t.m, 0, 0);
  return d;
}

export function fmt12(str?: string): string {
  return atTime(new Date(), str).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function addDays(d: Date | number, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function meetingList(): MeetingConfig[] {
  return (CONFIG.followup && CONFIG.followup.meetings) || [];
}

export function primaryMeeting(): MeetingConfig | null {
  const ms = meetingList();
  return ms.find((m) => m.remind) || ms[0] || null;
}

export function nextOccurrence(m: MeetingConfig | null, now: Date | number): Date | null {
  if (!m) return null;
  const n = new Date(now);
  for (let i = 0; i < 8; i++) {
    const d = startOfDay(n);
    d.setDate(d.getDate() + i);
    if (d.getDay() !== Number(m.weekday)) continue;
    if (i === 0 && n.getTime() > atTime(d, m.time).getTime()) continue;
    return d;
  }
  return null;
}

export function nextMeetingDate(now: Date | number): Date | null {
  return nextOccurrence(primaryMeeting(), now);
}

export function tenKey(s?: string): string {
  return String(s || '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && w !== 'ten' && w !== 'tens')
    .join(' ');
}

export function inScope(
  p: { branch?: string; ten?: string },
  user: Pick<UserState, 'isAdmin' | 'branch' | 'tenKey'>
): boolean {
  if (user.isAdmin) return true;
  if ((p.branch || '') !== user.branch) return false;
  return !user.tenKey || tenKey(p.ten) === user.tenKey;
}

const TOKEN_RE = /\{\s*([A-Za-z][A-Za-z _]*?)\s*\}|\[\s*([A-Za-z][A-Za-z _]*?)\s*\]/g;
const VENUE_PHRASE_RE = /\s+(?:at|in)\s+(?:\[\s*(?:location|venue)\s*\]|\{\s*(?:location|venue)\s*\})/gi;
const VENUE_TOKEN_RE = /\[\s*(?:location|venue)\s*\]|\{\s*(?:location|venue)\s*\}/gi;

export interface TemplateContext {
  meeting?: MeetingConfig | null;
  meetingDate?: Date | null;
}

export function tokenMap(
  person: Partial<FirstTimerRecord> | null | undefined,
  workerName: string,
  ctx: TemplateContext = {}
): Record<string, string> {
  const m = ctx.meeting || primaryMeeting();
  const md = ctx.meetingDate || nextOccurrence(m, new Date());
  const full = ((person && person.fullName) || '').trim();
  const worker = workerName || '';
  return {
    name: firstNameOf(person || {}),
    first_name: firstNameOf(person || {}),
    fullname: full || 'friend',
    full_name: full || 'friend',
    worker_name: worker,
    worker,
    sender: worker,
    chapter: (person && person.branch) || '',
    ten: (person && person.ten) || '',
    meeting_day: md ? new Date(md).toLocaleDateString('en-GB', { weekday: 'long' }) : '',
    meeting_date: md ? fmtLongDate(md) : '',
    time: m && m.time ? fmt12(m.time) : '',
    service_time: m && m.time ? fmt12(m.time) : '',
  };
}

export function fillTemplate(
  text: string,
  person: Partial<FirstTimerRecord> | null | undefined,
  workerName: string,
  ctx: TemplateContext = {}
): string {
  const map = tokenMap(person, workerName, ctx);
  return String(text)
    .replace(VENUE_PHRASE_RE, '')
    .replace(VENUE_TOKEN_RE, '')
    .replace(TOKEN_RE, (m, a, b) => {
      const k = (a || b).trim().toLowerCase().replace(/\s+/g, '_');
      return Object.prototype.hasOwnProperty.call(map, k) && map[k] !== '' ? map[k] : m;
    });
}

export function unresolvedTokens(text: string): string[] {
  const map = tokenMap({}, '', {});
  const out: string[] = [];
  String(text).replace(TOKEN_RE, (m, a, b) => {
    const k = (a || b).trim().toLowerCase().replace(/\s+/g, '_');
    if (Object.prototype.hasOwnProperty.call(map, k) && out.indexOf(m) < 0) out.push(m);
    return m;
  });
  return out;
}

export function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function normBody(s?: string): string {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export function bankTypeLabel(k?: string): string {
  const t = BANK_TYPES.find((x) => x.key === k);
  return t ? t.label : k || 'Other';
}

export function isBankActive(m: { active?: string }): boolean {
  return String(m.active == null || m.active === '' ? 'Yes' : m.active).toLowerCase() !== 'no';
}

export function bankByType(bankMessages: BankMessage[], type: string): BankMessage[] {
  return (bankMessages || [])
    .filter((m) => m.type === type && isBankActive(m) && m.body)
    .sort((a, b) => (a.savedAt || 0) - (b.savedAt || 0) || String(a.id).localeCompare(String(b.id)));
}

export function latestById<T extends { id?: string; savedAt?: number }>(lists: T[][]): T[] {
  const m = new Map<string, T>();
  lists.forEach((l) =>
    (l || []).forEach((r) => {
      if (!r || !r.id) return;
      const o = m.get(r.id);
      if (!o || (r.savedAt || 0) >= (o.savedAt || 0)) m.set(r.id, r);
    })
  );
  return [...m.values()];
}

export function sendKey(phone?: string, type?: string, occ?: string): string {
  return phoneKey10(phone) + '|' + (type || '') + '|' + (occ || '');
}

export function dedupeSendLog(lists: SendLogRecord[][]): SendLogRecord[] {
  const m = new Map<string, SendLogRecord>();
  lists.forEach((l) =>
    (l || []).forEach((r) => {
      if (!r || !r.phone) return;
      const k = sendKey(r.phone, r.type, r.occurrence);
      const o = m.get(k);
      if (!o || (r.savedAt || 0) >= (o.savedAt || 0)) m.set(k, r);
    })
  );
  return [...m.values()];
}

export function dedupeMessages(...lists: MessageRecord[][]): MessageRecord[] {
  const map = new Map<string, MessageRecord>();
  lists.forEach((list) =>
    (list || []).forEach((m) => {
      if (!m || !m.body) return;
      const key =
        m.id ||
        'legacy-' +
          (m.savedAt || 0) +
          '-' +
          (m.from || '') +
          '-' +
          (m.to || '') +
          '-' +
          String(m.body).slice(0, 24);
      map.set(key, { ...m, savedAt: Number(m.savedAt) || 0 });
    })
  );
  return [...map.values()].sort((a, b) => a.savedAt - b.savedAt);
}

export function buildSchedule(
  firstTimers: FirstTimerRecord[],
  sendLog: SendLogRecord[],
  now: number,
  user: Pick<UserState, 'isAdmin' | 'branch' | 'tenKey'>
): ScheduledMessageItem[] {
  const cfg = CONFIG.followup;
  const day = 86400000;
  const items: ScheduledMessageItem[] = [];
  const sent = new Set(
    (sendLog || [])
      .filter((s) => s.status !== 'Cancelled')
      .map((s) => sendKey(s.phone, s.type, s.occurrence))
  );
  const prim = primaryMeeting();
  const primDate = nextOccurrence(prim, now);
  const remindMeetings = meetingList().filter((m) => m.remind);

  (firstTimers || []).forEach((p) => {
    if (!inScope(p, user)) return;
    const phone = normalizePhone(p.phone);
    const reg = p.savedAt || 0;
    if (!phone || !reg) return;
    const push = (
      type: string,
      occ: string,
      at: number,
      deadline: number,
      meeting: MeetingConfig | null,
      meetingDate: Date | null
    ) => {
      const key = sendKey(phone, type, occ);
      const isSent = sent.has(key);
      if (!isSent && !(type === 'appreciation' && occ === 'first') && now > deadline) return;
      const status: ScheduledMessageItem['status'] = isSent
        ? 'sent'
        : now < at
          ? 'upcoming'
          : now > deadline
            ? 'overdue'
            : 'due';
      items.push({
        key,
        person: p,
        type,
        occurrence: occ,
        at,
        deadline,
        status,
        meeting,
        meetingDate,
      });
    };

    if (now - reg <= cfg.ackWindowDays * day) {
      push('appreciation', 'first', reg, reg + cfg.ackWithinHours * 3600000, prim, primDate);
    }
    if (now - reg <= cfg.convertWindowDays * day) {
      remindMeetings.forEach((m) => {
        if (m.key === 'TEN' && !String(p.ten || '').trim()) return;
        const md = nextOccurrence(m, now);
        if (!md) return;
        const start = atTime(md, m.time).getTime();
        const eve = atTime(addDays(md, -1), m.eveAt).getTime();
        const dayAt = atTime(md, m.dayAt).getTime();
        const occ = m.key + ':' + ymd(md);
        if (reg <= eve) push('reminder_eve', occ, eve, Math.min(dayAt, start), m, md);
        if (reg <= dayAt) push('reminder_day', occ, dayAt, start, m, md);
      });
    }
  });

  return items;
}

export function outreachDueDay(regTs: number, nth: number): Date | null {
  const o = CONFIG.followup.outreach;
  let d = startOfDay(new Date(regTs));
  let n = 0;
  for (let i = 0; i < 31; i++) {
    d = addDays(d, 1);
    if (o.main.indexOf(d.getDay()) > -1 && ++n === Number(nth)) return d;
  }
  return null;
}

export function fmtDueDay(d: Date): string {
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
}

export function dueWord(d: Date, now: number): string {
  const diff = Math.round((startOfDay(d).getTime() - startOfDay(new Date(now)).getTime()) / 86400000);
  return diff <= 0 ? 'today' : diff === 1 ? 'tomorrow (' + WD_FULL[d.getDay()] + ')' : fmtDueDay(d);
}

export function outreachDaysText(): string {
  const o = CONFIG.followup.outreach;
  const nm = (a: number[]) => a.map((d) => WD_FULL[d].slice(0, 3)).join(' & ');
  return 'Main outreach days: ' + nm(o.main) + ' · optional: ' + nm(o.optional);
}

export function logTime(l?: { doneOn?: string; savedAt?: number }): number {
  if (l && l.doneOn) {
    const t = new Date(l.doneOn + 'T12:00:00').getTime();
    if (!isNaN(t)) return t;
  }
  return (l && l.savedAt) || 0;
}

export function logWhen(l?: { doneOn?: string; savedAt?: number }): string {
  if (l && l.doneOn) {
    const d = new Date(l.doneOn + 'T12:00:00');
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
    }
  }
  return fmtDayTime((l && l.savedAt) || Date.now());
}

export function buildMissedReminders(
  persons: FirstTimerRecord[],
  sendLog: SendLogRecord[],
  now: number
): { person: FirstTimerRecord; meeting: Date; meetingKey: string; missed: string[] }[] {
  const cfg = CONFIG.followup;
  const out: { person: FirstTimerRecord; meeting: Date; meetingKey: string; missed: string[] }[] = [];
  const day = 86400000;
  const sent = new Set(
    (sendLog || [])
      .filter((s) => s.status !== 'Cancelled')
      .map((s) => sendKey(s.phone, s.type, s.occurrence))
  );
  meetingList()
    .filter((m) => m.remind)
    .forEach((m) => {
      for (let i = 0; i <= cfg.missedLookbackDays; i++) {
        const md = startOfDay(new Date(now));
        md.setDate(md.getDate() - i);
        if (md.getDay() !== Number(m.weekday)) continue;
        const start = atTime(md, m.time).getTime();
        const eve = atTime(addDays(md, -1), m.eveAt).getTime();
        const dayAt = atTime(md, m.dayAt).getTime();
        const occ = m.key + ':' + ymd(md);
        (persons || []).forEach((p) => {
          const reg = p.savedAt || 0;
          if (!reg || !normalizePhone(p.phone) || now - reg > cfg.convertWindowDays * day) return;
          if (m.key === 'TEN' && !String(p.ten || '').trim()) return;
          const missed: string[] = [];
          if (reg <= eve && now > Math.min(dayAt, start) && !sent.has(sendKey(p.phone, 'reminder_eve', occ))) {
            missed.push('day before');
          }
          if (reg <= dayAt && now > start && !sent.has(sendKey(p.phone, 'reminder_day', occ))) {
            missed.push('day of');
          }
          if (missed.length) out.push({ person: p, meeting: md, meetingKey: m.key, missed });
        });
      }
    });
  return out;
}

export function followupSummary(
  person: FirstTimerRecord,
  ctx: {
    comments?: CommentRecord[];
    sendLog?: SendLogRecord[];
    contactLog?: ContactLogRecord[];
    complete?: boolean;
    now?: number;
  }
): FollowupSummaryResult {
  const cfg = CONFIG.followup;
  const hr = 3600000;
  const day = 86400000;
  const now = ctx.now || Date.now();
  const reg = person.savedAt || 0;
  const key = phoneKey10(person.phone);
  const notes = (ctx.comments || []).filter((c) => phoneKey10(c.phone) === key);
  const logs = (ctx.contactLog || [])
    .filter((c) => phoneKey10(c.phone) === key)
    .sort((a, b) => logTime(b) - logTime(a));
  const inWindow = !!reg && now - reg <= cfg.flagWindowDays * day && !ctx.complete;
  const age = reg ? now - reg : 0;

  const sentAck = (ctx.sendLog || []).find(
    (s) =>
      s.status !== 'Cancelled' &&
      (s.type === 'appreciation' || s.type === 'acknowledgment') &&
      phoneKey10(s.phone) === key
  );
  const ackNote = notes.find((c) => Number(c.week || 1) === 2);

  let message: FollowupStatusItem;
  if (sentAck || ackNote) {
    message = {
      state: 'ok',
      text: 'First message sent' + (sentAck && sentAck.savedAt ? ' · ' + fmtDayTime(sentAck.savedAt) : ''),
    };
  } else if (inWindow && age > cfg.ackWithinHours * hr) {
    message = {
      state: 'late',
      text: `First message not sent — ${fmtSpan(age - cfg.ackWithinHours * hr)} overdue`,
    };
  } else if (reg && age <= cfg.ackWithinHours * hr) {
    message = {
      state: 'pending',
      text: `First message due — send within ${fmtSpan(cfg.ackWithinHours * hr - age)}`,
    };
  } else {
    message = { state: 'none', text: 'First message not logged' };
  }

  const callDue = reg ? outreachDueDay(reg, cfg.outreach.callOnMainDay) : null;
  const visitDue = reg ? outreachDueDay(reg, cfg.outreach.visitOnMainDay) : null;
  const calls = logs.filter((c) => c.kind === 'Call');
  const journeyCall = notes.find((c) => /Follow-Up Call/i.test(c.comment || ''));

  let call: FollowupStatusItem;
  if (calls.length || journeyCall) {
    const reached = calls.some((c) => c.outcome === 'Reached') || (!calls.length && !!journeyCall);
    const last = calls[0];
    call = reached
      ? {
          state: 'ok',
          text: 'Called' + (last ? ' · ' + last.outcome + ' · ' + logWhen(last) : ' (recorded in journey)'),
        }
      : {
          state: 'warn',
          text: `Called, not reached yet (${last.outcome}) · ${logWhen(last)}`,
        };
  } else if (inWindow && callDue && now >= callDue.getTime() + day) {
    call = {
      state: 'late',
      text: `Not called — missed the ${fmtDueDay(callDue)} outreach`,
      due: callDue,
    };
  } else if (callDue && now < callDue.getTime() + day) {
    call = {
      state: 'pending',
      text: `Call due ${dueWord(callDue, now)}`,
      due: callDue,
    };
  } else {
    call = { state: 'none', text: 'No call logged' };
  }

  const visits = logs.filter((c) => c.kind === 'Visit');
  let visit: FollowupStatusItem;
  if (visits.length) {
    const done = visits.find((v) => v.outcome === 'Visited');
    visit = done
      ? { state: 'ok', text: 'Visited · ' + logWhen(done) }
      : {
          state: 'warn',
          text: `Visit attempted (${visits[0].outcome}) · ${logWhen(visits[0])}`,
        };
  } else if (inWindow && visitDue && now >= visitDue.getTime() + day) {
    visit = {
      state: 'late',
      text: `Not visited — missed the ${fmtDueDay(visitDue)} outreach`,
      due: visitDue,
    };
  } else if (visitDue && now < visitDue.getTime() + day) {
    visit = {
      state: 'pending',
      text: `Visit due ${dueWord(visitDue, now)}`,
      due: visitDue,
    };
  } else {
    visit = { state: 'none', text: 'No visit logged' };
  }

  const flags: FollowupFlag[] = [];
  if (message.state === 'late') flags.push({ kind: 'message', label: 'Message not sent', detail: message.text });
  if (call.state === 'late') flags.push({ kind: 'call', label: 'Not called', detail: call.text });
  if (visit.state === 'late') flags.push({ kind: 'visit', label: 'Not visited', detail: visit.text });
  if (!ctx.complete) {
    buildMissedReminders([person], ctx.sendLog || [], now).forEach((m) =>
      flags.push({
        kind: 'message',
        label: 'Reminder not sent',
        detail: `${m.meetingKey} ${fmtLongDate(m.meeting)} reminder (${m.missed.join(' & ')}) was never sent`,
      })
    );
  }

  return { message, call, visit, flags, logs };
}

export function isDueToday(summary: FollowupSummaryResult): boolean {
  const t = startOfDay(new Date()).getTime();
  return [summary.call, summary.visit].some(
    (x) => x.state === 'pending' && x.due && startOfDay(x.due).getTime() === t
  );
}

export function computeTenStats(firstTimers: FirstTimerRecord[], comments: CommentRecord[]): TenStat[] {
  const stages: Record<string, Set<number>> = {};
  (comments || []).forEach((c) => {
    const k = phoneKey10(c.phone);
    if (!k) return;
    (stages[k] = stages[k] || new Set()).add(Number(c.week || 1));
  });
  const groups = new Map<
    string,
    { branch: string; key: string; names: Record<string, number>; brought: number; kept: number }
  >();
  (firstTimers || []).forEach((f) => {
    const key = tenKey(f.ten);
    const id = (f.branch || '') + '|' + key;
    let g = groups.get(id);
    if (!g) {
      g = { branch: f.branch || '', key, names: {}, brought: 0, kept: 0 };
      groups.set(id, g);
    }
    g.brought++;
    const raw = String(f.ten || '').trim();
    if (raw && key) g.names[raw] = (g.names[raw] || 0) + 1;
    const done = stages[phoneKey10(f.phone)];
    if (done && WEEK_CONFIG.every((w) => done.has(w.week))) g.kept++;
  });
  return [...groups.values()]
    .map((g) => {
      const best = Object.keys(g.names).sort((a, b) => g.names[b] - g.names[a])[0];
      return {
        branch: g.branch,
        key: g.key,
        label: g.key ? best : 'No TEN recorded',
        brought: g.brought,
        kept: g.kept,
      };
    })
    .sort((a, b) => b.brought - a.brought || a.label.localeCompare(b.label));
}

export interface PersonWithStatus extends FirstTimerRecord {
  attendanceCount: number;
  status: 'First Timer' | 'Returning' | 'Member';
}

export function buildPeople(
  firstTimers: FirstTimerRecord[],
  attendance: AttendanceRecord[]
): PersonWithStatus[] {
  return firstTimers.map((ft) => {
    const phoneKey = normalizePhone(ft.phone);
    const theirAttendance = phoneKey
      ? attendance.filter((a) => normalizePhone(a.phone) === phoneKey && a.attended === 'Yes')
      : [];
    let status: PersonWithStatus['status'] = 'First Timer';
    if (theirAttendance.length >= 3) status = 'Member';
    else if (theirAttendance.length >= 1) status = 'Returning';
    return { ...ft, attendanceCount: theirAttendance.length, status };
  });
}

export function computeAdminStats(
  firstTimers: FirstTimerRecord[],
  attendance: AttendanceRecord[],
  people: PersonWithStatus[]
) {
  const now = Date.now();
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const firstTimersThisWeek = firstTimers.filter((r) => (r.savedAt || 0) >= weekAgo).length;
  const firstTimersThisMonth = firstTimers.filter((r) => (r.savedAt || 0) >= monthStart.getTime()).length;
  const attendedYes = attendance.filter((a) => a.attended === 'Yes').length;
  const attendanceRate = attendance.length ? Math.round((attendedYes / attendance.length) * 100) : 0;
  const returning = people.filter((p) => p.status === 'Returning' || p.status === 'Member').length;
  return {
    totalFirstTimers: firstTimers.length,
    totalChapters: CONFIG.branches.length,
    firstTimersThisWeek,
    firstTimersThisMonth,
    totalAttendance: attendance.length,
    returning,
    attendanceRate,
  };
}

export function parseLocalDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const d = new Date(dateStr + 'T00:00:00');
  return isNaN(d.getTime()) ? null : d;
}

export function computeReturningPeriodStats(
  firstTimers: FirstTimerRecord[],
  attendance: AttendanceRecord[]
) {
  const weekAgoTs = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const firstTimerPhones = new Set(firstTimers.map((ft) => normalizePhone(ft.phone)).filter(Boolean));
  const weekSet = new Set<string>();
  const monthSet = new Set<string>();
  attendance.forEach((a) => {
    if (a.attended !== 'Yes') return;
    const phoneKey = normalizePhone(a.phone);
    if (!phoneKey || !firstTimerPhones.has(phoneKey)) return;
    const d = parseLocalDate(a.meetingDate);
    if (!d) return;
    if (d.getTime() >= weekAgoTs) weekSet.add(phoneKey);
    if (d.getTime() >= monthStart.getTime()) monthSet.add(phoneKey);
  });
  return { returningThisWeek: weekSet.size, returningThisMonth: monthSet.size };
}

export function computeRegistrationSummary(firstTimers: FirstTimerRecord[]) {
  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  const windows = [
    { label: 'Last 7 Days', ms: 7 * DAY },
    { label: 'Last 30 Days', ms: 30 * DAY },
    { label: 'Last 2 Months', ms: 60 * DAY },
    { label: 'Last 6 Months', ms: 182 * DAY },
    { label: 'Last 12 Months', ms: 365 * DAY },
  ];
  const data = windows.map((w) => ({
    label: w.label,
    value: firstTimers.filter((ft) => now - (ft.savedAt || 0) <= w.ms).length,
  }));
  data.push({ label: 'All Time', value: firstTimers.length });
  return data;
}

export function monthKey(ts?: number): string | null {
  if (!ts) return null;
  const d = new Date(ts);
  return d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
}

export function computeJourneyTrackerStats(comments: CommentRecord[]) {
  return WEEK_CONFIG.map((wk) => {
    const phones = new Set(
      (comments || [])
        .filter((c) => Number(c.week || 1) === wk.week && normalizePhone(c.phone))
        .map((c) => normalizePhone(c.phone))
    );
    return { label: `${wk.week}. ${wk.title}`, value: phones.size };
  });
}

export function computeResponsivenessBreakdown(comments: CommentRecord[]) {
  const counts: Record<string, number> = {};
  (comments || []).forEach((c) => {
    const r = c.responsiveness;
    if (!r) return;
    counts[r] = (counts[r] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

/* ---------------- Bulk Import & Messaging Helpers ---------------- */
const TYPE_SYNONYMS: Record<string, string[]> = {
  acknowledgment: ['acknowledgment', 'acknowledgement', 'firstcontact', 'firstmessage'],
  appreciation: ['appreciation'],
  encouragement: ['encouragement'],
  reminder_eve: [
    'meetingreminder',
    'reminder',
    'invitation',
    'invitationmeetingreminder',
    'meetingreminderdaybefore',
    'reminderdaybefore',
    'daybeforereminder',
    'daybefore',
    'eveningreminder',
    'reminderevening',
  ],
  reminder_day: [
    'meetingreminderdayof',
    'reminderdayof',
    'dayofreminder',
    'dayof',
    'morningreminder',
    'samedayreminder',
    'meetingreminderdaymeetingday',
    'meetingday',
  ],
  commitment: ['commitment'],
  growth: ['growth'],
};

function letters(s?: string): string {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
}

function exactType(s: string): string | null {
  const n = letters(s);
  if (!n) return null;
  for (const k in TYPE_SYNONYMS) {
    if (TYPE_SYNONYMS[k].includes(n)) return k;
  }
  const byLabel = BANK_TYPES.find((t) => letters(t.label) === n);
  return byLabel ? byLabel.key : null;
}

function matchBankType(s: string): string | null {
  const n = letters(s);
  if (!n) return null;
  const ex = exactType(s);
  if (ex) return ex;
  if (n.includes('acknowledg') || n.includes('firstcontact')) return 'acknowledgment';
  if (n.includes('apprec')) return 'appreciation';
  if (n.includes('encourag')) return 'encouragement';
  if (n.includes('commit')) return 'commitment';
  if (n.includes('growth')) return 'growth';
  if (n.includes('remind') || n.includes('invitation')) {
    return /dayof|sameday|morning|today/.test(n) ? 'reminder_day' : 'reminder_eve';
  }
  return null;
}

function headerType(line: string): string | null {
  const t = String(line || '').trim();
  if (!t || t.length > 70) return null;
  const sm = t.match(/^stage\s*\d+\s*[:.\-–—]\s*(.+)$/i);
  if (sm) {
    const inner = sm[1];
    const a = inner.split(':')[0].trim();
    const rest = inner.indexOf(':') >= 0 ? inner.slice(inner.indexOf(':') + 1) : '';
    let ty = matchBankType(a);
    if (ty === 'reminder_eve' || ty === 'reminder_day') {
      const full = (a + ' ' + rest).toLowerCase();
      if (/meeting day|day of|same day|morning/.test(full)) ty = 'reminder_day';
      else if (/day before|evening|tomorrow/.test(full)) ty = 'reminder_eve';
    }
    return ty || '__default__';
  }
  const marked = /^#+\s*/.test(t) || /^\[.+\]$/.test(t) || /:$/.test(t) || /^\*\*.+\*\*:?$/.test(t);
  const clean = t
    .replace(/^#+\s*/, '')
    .replace(/^\[(.+)\]$/, '$1')
    .replace(/^\*\*(.+?)\*\*:?$/, '$1')
    .replace(/:$/, '')
    .trim();
  return marked ? matchBankType(clean) : exactType(clean);
}

const SEP_RE = /^(-{3,}|_{3,}|={3,})$/;

export function parseBulkMessages(
  text: string,
  defaultType: string,
  mode: 'blank' | 'line'
): { type: string; body: string }[] {
  const out: { type: string; body: string }[] = [];
  let type = defaultType;
  let buf: string[] = [];

  const flush = () => {
    let body = buf.join('\n').trim();
    buf = [];
    if (!body) return;
    body = body.replace(/^\s*(?:[-•*]|\d+[.)])\s+/, '');
    body = body.replace(/^[“"]\s*([\s\S]*?)\s*[”"]$/, '$1');
    if (body) out.push({ type, body });
  };

  String(text || '')
    .replace(/\r/g, '')
    .split('\n')
    .forEach((raw) => {
      const line = raw.trim();
      if (SEP_RE.test(line)) {
        flush();
        return;
      }
      const h = headerType(line);
      if (h) {
        flush();
        type = h === '__default__' ? defaultType : h;
        return;
      }
      if (!line) {
        if (mode === 'blank') flush();
        return;
      }
      if (mode === 'line') {
        flush();
        buf.push(line);
        flush();
        return;
      }
      buf.push(line);
    });
  flush();
  return out;
}

export function detectMode(text: string): 'blank' | 'line' {
  const lines = String(text || '')
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trim());
  const plain = (l: string) => Boolean(l && !headerType(l) && !SEP_RE.test(l));
  for (let i = 1; i < lines.length - 1; i++) {
    if (lines[i]) continue;
    let p = i - 1;
    while (p >= 0 && !lines[p]) p--;
    let n = i + 1;
    while (n < lines.length && !lines[n]) n++;
    if (p >= 0 && n < lines.length && plain(lines[p]) && plain(lines[n])) return 'blank';
  }
  return 'line';
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let q = false;
  const s = String(text || '').replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          q = false;
        }
      } else {
        cur += c;
      }
    } else if (c === '"') {
      q = true;
    } else if (c === ',') {
      row.push(cur);
      cur = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(cur);
      rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += c;
    }
  }
  if (cur !== '' || row.length) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

export function csvToBlocks(text: string): string {
  const rows = parseCsv(text).filter((r) => r.some((c) => String(c).trim()));
  if (!rows.length) return '';
  const head = rows[0].map(letters);
  const TC = ['type', 'stage', 'category', 'messagetype'];
  const MC = ['message', 'body', 'text', 'messagetext'];
  let start = 0;
  let tCol = -1;
  let mCol = 0;
  if (head.some((h) => TC.includes(h) || MC.includes(h))) {
    start = 1;
    tCol = head.findIndex((h) => TC.includes(h));
    mCol = head.findIndex((h) => MC.includes(h));
    if (mCol < 0) mCol = head.findIndex((_, i) => i !== tCol);
  } else if (rows[0].length >= 2 && matchBankType(rows[0][0])) {
    tCol = 0;
    mCol = 1;
  }
  return rows
    .slice(start)
    .map((r) => {
      const m = String(r[mCol] || '')
        .trim()
        .replace(/\n\s*\n/g, '\n');
      if (!m) return '';
      const t = tCol >= 0 ? matchBankType(r[tCol]) : null;
      return (t ? '[' + bankTypeLabel(t) + ']\n' : '') + m;
    })
    .filter(Boolean)
    .join('\n\n');
}

function decodeXml(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function docxXmlToText(xml: string): string {
  return xml
    .split('</w:p>')
    .map((par) => {
      let t = '';
      par.replace(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:br\s*\/?>|<w:tab\s*\/?>/g, (m, txt) => {
        t += txt !== undefined ? decodeXml(txt) : m.startsWith('<w:tab') ? '\t' : '\n';
        return '';
      });
      return t;
    })
    .join('\n')
    .replace(/\n+$/, '');
}

export async function readDocxText(file: File): Promise<string> {
  const buf = new Uint8Array(await file.arrayBuffer());
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0 && i >= buf.length - 65557; i--) {
    if (dv.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('This does not look like a .docx file.');
  const total = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  for (let n = 0; n < total; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true);
    const csize = dv.getUint32(p + 20, true);
    const nlen = dv.getUint16(p + 28, true);
    const elen = dv.getUint16(p + 30, true);
    const clen = dv.getUint16(p + 32, true);
    const lho = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + nlen));
    if (name === 'word/document.xml') {
      const start = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true);
      const data = buf.subarray(start, start + csize);
      let xmlBytes: Uint8Array;
      if (method === 0) {
        xmlBytes = data;
      } else if (method === 8) {
        if (typeof DecompressionStream === 'undefined') {
          throw new Error('This browser cannot open .docx files — paste the text instead.');
        }
        const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        xmlBytes = new Uint8Array(await new Response(stream).arrayBuffer());
      } else {
        throw new Error('Unsupported .docx compression.');
      }
      return docxXmlToText(new TextDecoder().decode(xmlBytes));
    }
    p += 46 + nlen + elen + clen;
  }
  throw new Error('Could not find any text in this .docx file.');
}

export function fmtMsgTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return d.toDateString() === now.toDateString()
    ? time
    : d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ', ' + time;
}

export function fmtDayLabel(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const y = new Date();
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === now.toDateString()) return 'Today';
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
}

export { WEEKDAYS };
