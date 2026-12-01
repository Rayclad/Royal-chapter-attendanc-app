import { useEffect, useMemo, useState } from 'react';
import {
  ABSENCE_GAP_DAYS,
  CONFIG,
  FOLLOWUP_GAP_DAYS,
  WD_FULL,
  WEEK_CONFIG,
} from '../config/constants';
import { useApp } from '../context/AppContext';
import {
  saveRecord,
  sessionContacts,
  submitToAppsScript,
  updateCachedLiveData,
} from '../services/storage';
import type { ContactLogRecord, FirstTimerRecord, FollowupFlag, FollowupSummaryResult } from '../types';
import {
  addDays,
  computeTenStats,
  fmtDueDay,
  followupSummary,
  isDueToday,
  latestById,
  normalizePhone,
  outreachDaysText,
  phoneKey10,
  startOfDay,
  tenKey,
} from '../utils/followup';
import { ContactWorkLogForm } from './ContactWorkLogForm';

type MonitorFilterKey =
  | 'all'
  | 'due'
  | 'missed'
  | 'f_call'
  | 'f_visit'
  | 'f_msg'
  | 'follow'
  | 'absent'
  | 'done';

interface MonitorRow {
  person: FirstTimerRecord;
  done: Set<number>;
  doneCount: number;
  nextStage: (typeof WEEK_CONFIG)[number] | undefined;
  lastNote: number;
  lastAttended: number;
  attendedCount: number;
  complete: boolean;
  needsFollowUp: boolean;
  notAttendingLately: boolean;
  summary: FollowupSummaryResult;
  flags: FollowupFlag[];
}

export function MonitorView() {
  const {
    user,
    liveData,
    refreshLiveData,
    inUserScope,
    scopeLabel,
    setView,
    openProfile,
    formatLoggedBy,
    showToast,
  } = useApp();

  const [filter, setFilter] = useState<MonitorFilterKey>('all');
  const [selectedTen, setSelectedTen] = useState<{ branch: string; key: string } | null>(null);
  const [search, setSearch] = useState('');
  const [quickLog, setQuickLog] = useState<{ pk: string; kind: 'Call' | 'Visit' } | null>(null);
  const [loading, setLoading] = useState(!liveData);

  useEffect(() => {
    refreshLiveData(false)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshLiveData]);

  const scopedFirstTimers = useMemo(() => {
    return (liveData?.firstTimers || []).filter((f) => inUserScope(f));
  }, [liveData?.firstTimers, inUserScope]);

  const rows: MonitorRow[] = useMemo(() => {
    if (!liveData) return [];
    const now = Date.now();
    const day = 86400000;
    const total = WEEK_CONFIG.length;
    const attendance = liveData.attendance || [];
    const comments = liveData.comments || [];
    const sendLog = liveData.sendLog || [];
    const contactLog = liveData.contactLog || [];

    const mapped = scopedFirstTimers.map((f) => {
      const key = normalizePhone(f.phone);
      const notes = comments.filter((c) => normalizePhone(c.phone) === key);
      const done = new Set(notes.map((c) => Number(c.week || 1)));
      const lastNote = notes.reduce((m, c) => Math.max(m, c.savedAt || 0), 0);
      const present = attendance.filter(
        (a) => normalizePhone(a.phone) === key && a.attended === 'Yes'
      );
      const lastAttended = present.reduce((m, a) => {
        const t = a.meetingDate ? new Date(a.meetingDate).getTime() : a.savedAt || 0;
        return Math.max(m, isNaN(t) ? 0 : t);
      }, 0);
      const nextStage = WEEK_CONFIG.find((w) => !done.has(w.week));
      const complete = done.size >= total;
      const needsFollowUp =
        done.size < total && (!lastNote || now - lastNote > FOLLOWUP_GAP_DAYS * day);
      const notAttendingLately = !lastAttended || now - lastAttended > ABSENCE_GAP_DAYS * day;
      const summary = followupSummary(f, {
        comments,
        sendLog,
        contactLog,
        complete,
        now,
      });
      return {
        person: f,
        done,
        doneCount: done.size,
        nextStage,
        lastNote,
        lastAttended,
        attendedCount: present.length,
        complete,
        needsFollowUp,
        notAttendingLately,
        summary,
        flags: summary.flags,
      };
    });

    return mapped.sort(
      (a, b) =>
        b.flags.length - a.flags.length ||
        Number(b.needsFollowUp) - Number(a.needsFollowUp) ||
        a.lastNote - b.lastNote
    );
  }, [liveData, scopedFirstTimers]);

  const tenStats = useMemo(() => {
    if (!liveData || user.tenKey) return [];
    return computeTenStats(scopedFirstTimers, liveData.comments || []);
  }, [liveData, scopedFirstTimers, user.tenKey]);

  const pickedTen = useMemo(
    () =>
      selectedTen
        ? tenStats.find((t) => t.branch === selectedTen.branch && t.key === selectedTen.key)
        : null,
    [tenStats, selectedTen]
  );

  const chips: [MonitorFilterKey, string, number][] = useMemo(
    () => [
      ['all', 'All', rows.length],
      ['due', 'Due today', rows.filter((r) => isDueToday(r.summary)).length],
      ['missed', '⚠ Missed follow-up', rows.filter((r) => r.flags.length > 0).length],
      ['f_call', 'Not called', rows.filter((r) => r.flags.some((f) => f.kind === 'call')).length],
      ['f_visit', 'Not visited', rows.filter((r) => r.flags.some((f) => f.kind === 'visit')).length],
      ['f_msg', 'Message not sent', rows.filter((r) => r.flags.some((f) => f.kind === 'message')).length],
      ['follow', 'Needs follow-up', rows.filter((r) => r.needsFollowUp).length],
      ['absent', 'Not attended lately', rows.filter((r) => r.notAttendingLately).length],
      ['done', 'Journey complete', rows.filter((r) => r.complete).length],
    ],
    [rows]
  );

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const qPhone = normalizePhone(q);
    return rows.filter((r) => {
      if (filter === 'due' && !isDueToday(r.summary)) return false;
      if (filter === 'follow' && !r.needsFollowUp) return false;
      if (filter === 'absent' && !r.notAttendingLately) return false;
      if (filter === 'done' && !r.complete) return false;
      if (filter === 'missed' && !r.flags.length) return false;
      if (filter === 'f_call' && !r.flags.some((f) => f.kind === 'call')) return false;
      if (filter === 'f_visit' && !r.flags.some((f) => f.kind === 'visit')) return false;
      if (filter === 'f_msg' && !r.flags.some((f) => f.kind === 'message')) return false;
      if (
        selectedTen &&
        !((r.person.branch || '') === selectedTen.branch && tenKey(r.person.ten) === selectedTen.key)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        (r.person.fullName || '').toLowerCase().includes(q) ||
        Boolean(qPhone && normalizePhone(r.person.phone || '').includes(qPhone))
      );
    });
  }, [rows, filter, selectedTen, search]);

  const outreachBanner = useMemo(() => {
    if (!liveData) return null;
    const o = CONFIG.followup.outreach;
    const todayStart = startOfDay(new Date()).getTime();
    const wd = new Date().getDay();
    const dueCalls = rows.filter(
      (r) =>
        r.summary.call.state === 'pending' &&
        r.summary.call.due &&
        startOfDay(r.summary.call.due).getTime() === todayStart
    ).length;
    const dueVisits = rows.filter(
      (r) =>
        r.summary.visit.state === 'pending' &&
        r.summary.visit.due &&
        startOfDay(r.summary.visit.due).getTime() === todayStart
    ).length;
    const missed = rows.filter((r) =>
      r.flags.some((f) => f.kind === 'call' || f.kind === 'visit')
    ).length;

    if (o.main.includes(wd)) {
      return (
        <>
          <strong>Today is an outreach day ({WD_FULL[wd]}).</strong> {dueCalls} call
          {dueCalls === 1 ? '' : 's'} and {dueVisits} visit{dueVisits === 1 ? '' : 's'} due today.
        </>
      );
    }
    if (o.optional.includes(wd)) {
      return (
        <>
          <strong>{WD_FULL[wd]} is an optional outreach day</strong> — a good day to catch up
          {missed
            ? ` on the ${missed} convert${missed === 1 ? '' : 's'} with a missed call or visit`
            : ''}
          .
        </>
      );
    }
    let d = startOfDay(new Date());
    let next: Date | null = null;
    for (let i = 0; i < 8 && !next; i++) {
      d = addDays(d, 1);
      if (o.main.includes(d.getDay())) next = d;
    }
    return (
      <>
        Next outreach day: <strong>{next ? fmtDueDay(next) : ''}</strong>.
      </>
    );
  }, [liveData, rows]);

  const ago = (t: number) => {
    if (!t) return 'never';
    const d = Math.floor((Date.now() - t) / 86400000);
    return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago';
  };

  const handleSaveQuickLog = (
    person: FirstTimerRecord,
    payload: { kind: 'Call' | 'Visit'; outcome: string; doneOn: string; note: string }
  ) => {
    if (!payload.outcome) {
      showToast('Pick what happened first.', 'error');
      return;
    }
    const rec: ContactLogRecord = {
      id: 'cl-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      phone: person.phone,
      fullName: person.fullName || '',
      branch: person.branch || '',
      ten: person.ten || '',
      kind: payload.kind,
      outcome: payload.outcome,
      note: payload.note,
      doneOn: payload.doneOn,
      loggedBy: formatLoggedBy(),
      savedAt: Date.now(),
    };
    submitToAppsScript('contactLog', rec);
    saveRecord('contactlog', rec);
    sessionContacts.set(rec.id, rec);
    updateCachedLiveData((prev) => ({
      ...prev,
      contactLog: latestById([prev.contactLog || [], [rec]]),
    }));
    setQuickLog(null);
    showToast(
      `${rec.kind === 'Call' ? 'Call' : 'Visit'} logged for ${person.fullName || 'convert'} ✓`,
      'success'
    );
    refreshLiveData(false).catch(() => {});
  };

  return (
    <div>
      <h2 className="section-title">Monitoring</h2>
      <p className="section-sub">
        {user.isAdmin ? 'All Royal Chapters' : scopeLabel()} · follow-up progress and who needs
        attention
      </p>

      <button
        type="button"
        className="btn btn-outline btn-sm -mt-2 mb-3.5"
        onClick={() => setView('followup')}
      >
        Follow-up messages →
      </button>

      {outreachBanner && (
        <div className="bg-[#F4F8FD] rounded-xl px-3 py-2.5 mb-3.5 text-[0.8rem] leading-relaxed text-[#0B1E3D]">
          {outreachBanner}
          <div className="text-[0.72rem] text-[#5C7092] mt-0.5">
            {outreachDaysText()}. A call or visit logged on any day counts.
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3.5">
        <div className="stat">
          <div className="num">{liveData ? rows.length : '…'}</div>
          <div className="lbl">Converts</div>
        </div>
        <div className="stat">
          <div className="num">{liveData ? rows.filter((r) => r.flags.length > 0).length : '…'}</div>
          <div className="lbl">Missed Follow-up</div>
        </div>
        <div className="stat">
          <div className="num">{liveData ? rows.filter((r) => r.needsFollowUp).length : '…'}</div>
          <div className="lbl">Need Follow-up</div>
        </div>
        <div className="stat">
          <div className="num">{liveData ? rows.filter((r) => r.complete).length : '…'}</div>
          <div className="lbl">Journey Complete</div>
        </div>
      </div>

      {tenStats.length > 0 && !user.tenKey && (
        <>
          <details className="card !px-3.5 !py-3 !mb-3.5" open={!!selectedTen}>
            <summary className="cursor-pointer font-bold text-[#0B1E3D] text-[0.9rem]">
              Converts by TEN ({tenStats.length})
            </summary>
            <p className="my-2 text-[0.74rem] text-[#5C7092]">
              Brought = registered under that TEN. Kept = completed all {WEEK_CONFIG.length} stages.
              Tap a TEN to narrow the list below.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mt-2">
              {tenStats.map((t) => {
                const isSel =
                  selectedTen &&
                  selectedTen.branch === t.branch &&
                  selectedTen.key === t.key;
                const pct = t.brought ? Math.round((t.kept / t.brought) * 100) : 0;
                return (
                  <button
                    key={`${t.branch}|${t.key}`}
                    type="button"
                    onClick={() =>
                      setSelectedTen(isSel ? null : { branch: t.branch, key: t.key })
                    }
                    className="history-item clickable !mb-0 w-full text-left border-0"
                    style={isSel ? { background: 'var(--sky)' } : undefined}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="who">{t.label}</div>
                      <div className="meta">
                        {user.isAdmin ? `${t.branch} · ` : ''}
                        {t.brought} brought · {t.kept} kept
                      </div>
                    </div>
                    <span className="pill">{pct}% kept</span>
                  </button>
                );
              })}
            </div>
          </details>
          {pickedTen && (
            <div className="-mt-1.5 mb-3 text-[0.8rem]">
              Showing <strong>{pickedTen.label}</strong> only ·{' '}
              <button
                type="button"
                className="bg-transparent border-0 p-0 text-[#1E5AA8] font-semibold cursor-pointer underline"
                onClick={() => setSelectedTen(null)}
              >
                show everyone
              </button>
            </div>
          )}
        </>
      )}

      <div className="field mb-2.5">
        <input
          type="text"
          placeholder="Search a convert by name or phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap gap-2 mb-3.5">
        {chips.map(([k, label, n]) => (
          <button
            key={k}
            type="button"
            className={`radio-opt chip-sm${filter === k ? ' selected' : ''}`}
            onClick={() => setFilter(k)}
          >
            {label} ({n})
          </button>
        ))}
      </div>

      {loading && !liveData ? (
        <p className="text-[#5C7092] text-[0.85rem]">Loading…</p>
      ) : filteredRows.length === 0 ? (
        <div className="empty-state">
          <div>Nobody matches this view.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredRows.map((r, idx) => {
            const pk = phoneKey10(r.person.phone);
            const workLines = (
              [
                ['📞', r.summary.call],
                ['🏠', r.summary.visit],
              ] as const
            ).filter(([, x]) => x.state !== 'late');

            return (
              <div
                key={`${r.person.phone}-${idx}`}
                onClick={() => openProfile(r.person.phone)}
                className="card !p-3.5 !mb-0 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start gap-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-[#0B1E3D] break-words">
                        {r.person.fullName || 'Unnamed'}
                      </div>
                      <div className="text-[0.76rem] text-[#5C7092] break-words">
                        {r.person.branch || ''}
                        {r.person.ten ? ` · ${r.person.ten}` : ''}
                      </div>
                    </div>
                    {r.complete ? (
                      <span
                        className="pill"
                        style={{ background: '#E6F6EC', color: 'var(--success)' }}
                      >
                        Complete
                      </span>
                    ) : r.needsFollowUp ? (
                      <span
                        className="pill"
                        style={{ background: '#FFF4E6', color: '#8A5A11' }}
                      >
                        Needs follow-up
                      </span>
                    ) : (
                      <span className="pill">On track</span>
                    )}
                  </div>

                  {r.flags.length > 0 && (
                    <div className="bg-[#FDECEE] rounded-[10px] px-2.5 py-2 mt-2.5 mb-1">
                      {r.flags.map((fl, fIdx) => (
                        <div
                          key={fIdx}
                          className="text-[0.76rem] text-[#D6455A] leading-snug"
                        >
                          <strong>⚠ {fl.label}</strong> — {fl.detail}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-1.5 mt-2.5 mb-1.5">
                    {WEEK_CONFIG.map((w) => (
                      <div
                        key={w.week}
                        title={w.title}
                        className="flex-1 h-[7px] rounded"
                        style={{
                          background: r.done.has(w.week) ? 'var(--royal)' : 'var(--line)',
                        }}
                      />
                    ))}
                  </div>

                  <div className="text-[0.76rem] text-[#5C7092] leading-relaxed">
                    {r.complete ? (
                      'All stages logged'
                    ) : (
                      <>
                        Next:{' '}
                        <strong className="text-[#0B1E3D]">
                          {r.nextStage?.title}
                        </strong>
                      </>
                    )}{' '}
                    · {r.doneCount}/{WEEK_CONFIG.length} stages
                    <br />
                    Last note: {ago(r.lastNote)} · Attended {r.attendedCount}× (last:{' '}
                    {r.lastAttended ? ago(r.lastAttended) : 'never'})
                  </div>

                  {workLines.length > 0 && (
                    <div className="text-[0.76rem] leading-relaxed mt-1.5">
                      {workLines.map(([ic, x], lIdx) => (
                        <div
                          key={lIdx}
                          style={{
                            color:
                              x.state === 'ok'
                                ? 'var(--success)'
                                : x.state === 'warn'
                                  ? '#B7791F'
                                  : 'var(--muted)',
                          }}
                        >
                          {ic} {x.text}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div
                    className="flex gap-2 mt-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setQuickLog({ pk, kind: 'Call' })}
                    >
                      📞 Called
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setQuickLog({ pk, kind: 'Visit' })}
                    >
                      🏠 Visited
                    </button>
                  </div>

                  {quickLog && quickLog.pk === pk && (
                    <ContactWorkLogForm
                      kind={quickLog.kind}
                      defaultFirstOutcome
                      onSave={(payload) => handleSaveQuickLog(r.person, payload)}
                      onCancel={() => setQuickLog(null)}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
