import { useEffect, useMemo } from 'react';
import { CONFIG } from '../config/constants';
import { useApp } from '../context/AppContext';
import {
  buildPeople,
  computeAdminStats,
  computeJourneyTrackerStats,
  computeRegistrationSummary,
  computeResponsivenessBreakdown,
  computeReturningPeriodStats,
  monthKey,
} from '../utils/followup';
import { DashboardBarIcon, RefreshIcon } from './Icons';

function BarList({
  data,
  emptyMsg,
}: {
  data: { label: string; value: number }[];
  emptyMsg: string;
}) {
  if (!data.length) {
    return <p className="text-[#5C7092] text-[0.82rem] py-2 m-0">{emptyMsg}</p>;
  }
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div>
      {data.map((d) => (
        <div key={d.label} className="mb-3 last:mb-0">
          <div className="flex justify-between text-[0.8rem] mb-1 gap-2">
            <span className="text-[#0B1E3D] font-semibold break-words">{d.label}</span>
            <span className="text-[#5C7092] shrink-0">{d.value}</span>
          </div>
          <div className="bg-[#E9F1FC] rounded-lg h-2.5 overflow-hidden">
            <div
              className="h-full rounded-lg"
              style={{
                background: 'linear-gradient(90deg, var(--royal-light), var(--royal))',
                width: `${Math.max(4, (d.value / max) * 100)}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminDashboardView() {
  const { liveData, refreshLiveData, setView, showToast } = useApp();

  useEffect(() => {
    refreshLiveData(false).catch(() => {});
  }, [refreshLiveData]);

  const handleRefresh = () => {
    showToast('Refreshing…', 'success');
    refreshLiveData(true).catch(() => {});
  };

  const firstTimers = useMemo(() => liveData?.firstTimers || [], [liveData?.firstTimers]);
  const attendance = useMemo(() => liveData?.attendance || [], [liveData?.attendance]);
  const comments = useMemo(() => liveData?.comments || [], [liveData?.comments]);

  const people = useMemo(
    () => buildPeople(firstTimers, attendance),
    [firstTimers, attendance]
  );
  const stats = useMemo(
    () => computeAdminStats(firstTimers, attendance, people),
    [firstTimers, attendance, people]
  );
  const returningPeriods = useMemo(
    () => computeReturningPeriodStats(firstTimers, attendance),
    [firstTimers, attendance]
  );
  const registrationSummary = useMemo(
    () => computeRegistrationSummary(firstTimers),
    [firstTimers]
  );
  const journeyTracker = useMemo(
    () => computeJourneyTrackerStats(comments),
    [comments]
  );
  const responsivenessBreakdown = useMemo(
    () => computeResponsivenessBreakdown(comments),
    [comments]
  );

  const monthData = useMemo(() => {
    const byMonth: Record<string, number> = {};
    firstTimers.forEach((ft) => {
      const key = monthKey(ft.savedAt);
      if (key) byMonth[key] = (byMonth[key] || 0) + 1;
    });
    return Object.entries(byMonth).map(([label, value]) => ({ label, value }));
  }, [firstTimers]);

  const topChaptersData = useMemo(() => {
    const byChap: Record<string, number> = {};
    firstTimers.forEach((ft) => {
      byChap[ft.branch] = (byChap[ft.branch] || 0) + 1;
    });
    return Object.entries(byChap)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [firstTimers]);

  return (
    <div>
      <div className="flex items-center justify-between gap-2.5 mb-1">
        <h2 className="section-title !m-0">Admin Dashboard</h2>
        <button
          type="button"
          className="icon-btn icon-btn-light"
          onClick={handleRefresh}
          title="Refresh"
          aria-label="Refresh dashboard"
        >
          <RefreshIcon />
        </button>
      </div>
      <p className="section-sub">Cabinet overview across all Royal Chapters</p>

      {liveData && (
        <div className="mb-3.5">
          {liveData.source === 'sheet' ? (
            <span
              className="pill"
              style={{ background: '#E4F6EC', color: 'var(--success)' }}
            >
              🟢 Live from Google Sheet
            </span>
          ) : (
            <span
              className="pill !whitespace-normal"
              style={{ background: '#FFF4E6', color: '#8A5A11' }}
            >
              🟡 Local only — Apps Script not reachable, connect CONFIG.appsScriptUrl
            </span>
          )}
        </div>
      )}

      {!liveData ? (
        <p className="text-[#5C7092] text-[0.85rem] mb-5">Loading stats…</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 mb-5">
          <div className="stat">
            <div className="num">👥 {stats.totalFirstTimers}</div>
            <div className="lbl">Total First Timers</div>
          </div>
          <div className="stat">
            <div className="num">🏛️ {stats.totalChapters}</div>
            <div className="lbl">Total Royal Chapters</div>
          </div>
          <div className="stat">
            <div className="num">📅 {stats.firstTimersThisWeek}</div>
            <div className="lbl">First Timers This Week</div>
          </div>
          <div className="stat">
            <div className="num">📆 {stats.firstTimersThisMonth}</div>
            <div className="lbl">First Timers This Month</div>
          </div>
          <div className="stat">
            <div className="num">✅ {stats.totalAttendance}</div>
            <div className="lbl">Total Attendance Records</div>
          </div>
          <div className="stat">
            <div className="num">🔁 {stats.returning}</div>
            <div className="lbl">Returning First Timers</div>
          </div>
          <div className="stat">
            <div className="num">🔁📅 {returningPeriods.returningThisWeek}</div>
            <div className="lbl">Returning This Week</div>
          </div>
          <div className="stat">
            <div className="num">🔁📆 {returningPeriods.returningThisMonth}</div>
            <div className="lbl">Returning This Month</div>
          </div>
          <div className="stat col-span-2 md:col-span-1">
            <div className="num">📊 {stats.attendanceRate}%</div>
            <div className="lbl">Attendance Rate</div>
          </div>
        </div>
      )}

      <button
        type="button"
        className="tile w-full mb-5"
        onClick={() => setView('chapters')}
      >
        <div className="tile-icon">
          <DashboardBarIcon />
        </div>
        <h3>View by Royal Chapter</h3>
        <p>See first-timer and attendance counts for all {CONFIG.branches.length} Royal Chapters →</p>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card !mb-0">
          <h3 className="m-0 mb-1 text-[1rem] text-[#0B1E3D]">Registration Summary</h3>
          <p className="m-0 mb-3.5 text-[0.78rem] text-[#5C7092]">
            First timers who signed up within each window (cumulative)
          </p>
          {!liveData ? (
            <p className="text-[#5C7092] text-[0.82rem]">Loading…</p>
          ) : (
            <BarList data={registrationSummary} emptyMsg="No first timers recorded yet." />
          )}
        </div>

        <div className="card !mb-0">
          <h3 className="m-0 mb-1 text-[1rem] text-[#0B1E3D]">Follow-up Journey Tracker</h3>
          <p className="m-0 mb-3.5 text-[0.78rem] text-[#5C7092]">
            First timers with at least one logged note at each stage of the pathway
          </p>
          {!liveData ? (
            <p className="text-[#5C7092] text-[0.82rem]">Loading…</p>
          ) : (
            <BarList data={journeyTracker} emptyMsg="No follow-up notes logged yet." />
          )}
        </div>

        <div className="card !mb-0">
          <h3 className="m-0 mb-1 text-[1rem] text-[#0B1E3D]">Responsiveness Breakdown</h3>
          <p className="m-0 mb-3.5 text-[0.78rem] text-[#5C7092]">
            Across all logged follow-up notes
          </p>
          {!liveData ? (
            <p className="text-[#5C7092] text-[0.82rem]">Loading…</p>
          ) : (
            <BarList data={responsivenessBreakdown} emptyMsg="No follow-up notes logged yet." />
          )}
        </div>

        <div className="card !mb-0">
          <h3 className="m-0 mb-3.5 text-[1rem] text-[#0B1E3D]">New First Timers Per Month</h3>
          {!liveData ? (
            <p className="text-[#5C7092] text-[0.82rem]">Loading…</p>
          ) : (
            <BarList data={monthData} emptyMsg="No first timers recorded yet." />
          )}
        </div>

        <div className="card !mb-0 md:col-span-2">
          <h3 className="m-0 mb-1 text-[1rem] text-[#0B1E3D]">
            Top Chapters Bringing In First Timers
          </h3>
          <p className="m-0 mb-3.5 text-[0.78rem] text-[#5C7092]">
            Ranked by number of registered first timers
          </p>
          {!liveData ? (
            <p className="text-[#5C7092] text-[0.82rem]">Loading…</p>
          ) : (
            <BarList data={topChaptersData} emptyMsg="No first timers recorded yet." />
          )}
        </div>
      </div>
    </div>
  );
}
