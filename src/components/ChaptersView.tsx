import { useEffect, useMemo, useState } from 'react';
import { CONFIG, WEEK_CONFIG } from '../config/constants';
import { useApp } from '../context/AppContext';
import { computeTenStats } from '../utils/followup';
import { BackArrowIcon } from './Icons';

export function ChaptersView() {
  const { liveData, refreshLiveData, setView } = useApp();
  const [mode, setMode] = useState<'rc' | 'ten'>('rc');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(!liveData);

  useEffect(() => {
    refreshLiveData(false)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshLiveData]);

  const chaptersData = useMemo(() => {
    const firstTimers = liveData?.firstTimers || [];
    const attendance = liveData?.attendance || [];
    const ftByChapter: Record<string, number> = {};
    const attByChapter: Record<string, number> = {};
    firstTimers.forEach((f) => {
      ftByChapter[f.branch] = (ftByChapter[f.branch] || 0) + 1;
    });
    attendance.forEach((a) => {
      attByChapter[a.branch] = (attByChapter[a.branch] || 0) + 1;
    });

    return CONFIG.branches
      .map((branch) => ({
        branch,
        firstTimers: ftByChapter[branch] || 0,
        attendance: attByChapter[branch] || 0,
      }))
      .sort((a, b) => b.firstTimers - a.firstTimers);
  }, [liveData]);

  const tenData = useMemo(
    () => computeTenStats(liveData?.firstTimers || [], liveData?.comments || []),
    [liveData]
  );

  const q = search.trim().toLowerCase();

  const filteredChapters = useMemo(
    () => chaptersData.filter((r) => r.branch.toLowerCase().includes(q)),
    [chaptersData, q]
  );

  const filteredTens = useMemo(
    () =>
      tenData.filter(
        (t) =>
          !q ||
          t.label.toLowerCase().includes(q) ||
          t.branch.toLowerCase().includes(q)
      ),
    [tenData, q]
  );

  return (
    <div>
      <button type="button" className="back-link" onClick={() => setView('admin')}>
        <BackArrowIcon size={16} /> Back to Dashboard
      </button>

      <h2 className="section-title">Royal Chapters</h2>
      <p className="section-sub">
        First timers and attendance by chapter, all {CONFIG.branches.length} chapters
      </p>

      <div className="flex gap-2 mb-3">
        {(
          [
            ['rc', 'Royal Chapters'],
            ['ten', 'TENs'],
          ] as const
        ).map(([k, l]) => (
          <button
            key={k}
            type="button"
            className={`radio-opt chip-sm${mode === k ? ' selected' : ''}`}
            onClick={() => {
              setMode(k);
              setSearch('');
            }}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="field mb-4">
        <input
          type="text"
          placeholder={
            mode === 'ten' ? 'Search TENs or Royal Chapters…' : 'Search Royal Chapters…'
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && !liveData ? (
        <p className="text-[#5C7092] text-[0.85rem]">Loading…</p>
      ) : mode === 'rc' ? (
        filteredChapters.length === 0 ? (
          <p className="text-[#5C7092] text-[0.85rem]">
            No Royal Chapters match your search.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {filteredChapters.map((r) => (
              <button
                key={r.branch}
                type="button"
                onClick={() =>
                  setView('chapterDetail', { branch: r.branch, tenFilter: null })
                }
                className="history-item clickable !mb-0 w-full text-left border-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="who">{r.branch}</div>
                  <div className="meta">
                    {r.attendance} attendance record{r.attendance === 1 ? '' : 's'}
                  </div>
                </div>
                <span className="pill">
                  {r.firstTimers} first timer{r.firstTimers === 1 ? '' : 's'}
                </span>
              </button>
            ))}
          </div>
        )
      ) : filteredTens.length === 0 ? (
        <p className="text-[#5C7092] text-[0.85rem]">No TENs match your search.</p>
      ) : (
        <div>
          <p className="mt-0 mb-2.5 text-[0.74rem] text-[#5C7092]">
            Brought = registered under that TEN. Kept = completed all {WEEK_CONFIG.length} stages
            and integrated into the workforce.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {filteredTens.map((t) => {
              const pct = t.brought ? Math.round((t.kept / t.brought) * 100) : 0;
              return (
                <button
                  key={`${t.branch}|${t.key}`}
                  type="button"
                  onClick={() =>
                    setView('chapterDetail', { branch: t.branch, tenFilter: t.key })
                  }
                  className="history-item clickable !mb-0 w-full text-left border-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="who">{t.label}</div>
                    <div className="meta">
                      {t.branch} · {t.brought} brought · {t.kept} kept
                    </div>
                  </div>
                  <span className="pill">{pct}% kept</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
