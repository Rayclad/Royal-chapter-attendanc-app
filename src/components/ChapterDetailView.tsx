import { useEffect, useMemo } from 'react';
import { WEEK_CONFIG } from '../config/constants';
import { useApp } from '../context/AppContext';
import { computeTenStats, tenKey } from '../utils/followup';
import { BackArrowIcon, EmptyClockIcon } from './Icons';

export function ChapterDetailView() {
  const {
    selectedChapterBranch,
    chapterTenFilter,
    setChapterTenFilter,
    liveData,
    refreshLiveData,
    setView,
    openProfile,
  } = useApp();

  useEffect(() => {
    refreshLiveData(false).catch(() => {});
  }, [refreshLiveData]);

  const branch = selectedChapterBranch || '';

  const chapterFirstTimers = useMemo(
    () =>
      (liveData?.firstTimers || [])
        .filter((f) => f.branch === branch)
        .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0)),
    [liveData?.firstTimers, branch]
  );

  const chapterAttendance = useMemo(
    () => (liveData?.attendance || []).filter((a) => a.branch === branch),
    [liveData?.attendance, branch]
  );

  const tens = useMemo(
    () => computeTenStats(chapterFirstTimers, liveData?.comments || []),
    [chapterFirstTimers, liveData?.comments]
  );

  const filteredList = useMemo(() => {
    if (chapterTenFilter === null) return chapterFirstTimers;
    return chapterFirstTimers.filter((f) => tenKey(f.ten) === chapterTenFilter);
  }, [chapterFirstTimers, chapterTenFilter]);

  return (
    <div>
      <button type="button" className="back-link" onClick={() => setView('chapters')}>
        <BackArrowIcon size={16} /> Back to Royal Chapters
      </button>

      <h2 className="section-title">{branch}</h2>
      <p className="section-sub">
        First timers registered here, by TEN, and who entered each record
      </p>

      {!branch ? null : !liveData ? (
        <p className="text-[#5C7092] text-[0.85rem]">Loading…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5 mb-4.5">
            <div className="stat">
              <div className="num">{chapterFirstTimers.length}</div>
              <div className="lbl">First Timers</div>
            </div>
            <div className="stat">
              <div className="num">{chapterAttendance.length}</div>
              <div className="lbl">Attendance Records</div>
            </div>
          </div>

          {chapterFirstTimers.length > 0 && (
            <div className="mb-4">
              <h3 className="m-0 mb-1 text-[1rem] text-[#0B1E3D]">Converts by TEN</h3>
              <p className="m-0 mb-2.5 text-[0.74rem] text-[#5C7092]">
                Brought = registered under that TEN. Kept = completed all {WEEK_CONFIG.length}{' '}
                stages and integrated into the workforce. Tap a TEN to see just its converts.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {tens.map((t) => {
                  const selected = chapterTenFilter === t.key;
                  const pct = t.brought ? Math.round((t.kept / t.brought) * 100) : 0;
                  return (
                    <button
                      key={`${t.branch}|${t.key}`}
                      type="button"
                      onClick={() => setChapterTenFilter(selected ? null : t.key)}
                      className="history-item clickable !mb-0 w-full text-left border-0"
                      style={selected ? { background: 'var(--sky)' } : undefined}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="who">{t.label}</div>
                        <div className="meta">
                          {t.brought} brought · {t.kept} kept
                        </div>
                      </div>
                      <span className="pill">{pct}% kept</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredList.length === 0 ? (
            <div className="empty-state">
              <EmptyClockIcon />
              <div>No first timers registered here yet.</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredList.map((f, idx) => (
                <button
                  key={`${f.phone}-${f.savedAt || idx}`}
                  type="button"
                  onClick={() => {
                    if (f.phone) openProfile(f.phone);
                  }}
                  className="history-item clickable !mb-0 w-full text-left border-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="who">{f.fullName || 'Unnamed'}</div>
                    <div className="meta">
                      {f.ten ? `${f.ten} · ` : ''}Visited {f.visitDate || ''} · Entered by{' '}
                      {f.loggedBy || 'Unknown'}
                    </div>
                  </div>
                  <span className="pill">{f.phone || ''}</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
