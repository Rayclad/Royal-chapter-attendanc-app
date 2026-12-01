import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { normalizePhone } from '../utils/followup';
import { EmptyClockIcon } from './Icons';

export function HistoryView() {
  const { user, liveData, refreshLiveData, inUserScope, openProfile } = useApp();
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(!liveData);

  useEffect(() => {
    refreshLiveData(false)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshLiveData]);

  const combined = useMemo(() => {
    if (!liveData) return [];
    return [
      ...(liveData.firstTimers || [])
        .filter((r) => !user.tenKey || inUserScope(r))
        .map((r) => ({
          kind: 'First Timer' as const,
          fullName: r.fullName,
          phone: r.phone,
          branch: r.branch,
          savedAt: r.savedAt || 0,
          subtitle: `Visited ${r.visitDate || ''}`,
        })),
      ...(liveData.attendance || [])
        .filter((r) => !user.tenKey || inUserScope(r))
        .map((r) => ({
          kind: 'Attendance' as const,
          fullName: r.fullName,
          phone: r.phone,
          branch: r.branch,
          savedAt: r.savedAt || 0,
          subtitle: r.meetingType || '',
        })),
    ]
      .sort((a, b) => b.savedAt - a.savedAt)
      .slice(0, 60);
  }, [liveData, user.tenKey, inUserScope]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return combined;
    const qPhone = normalizePhone(q);
    return combined.filter(
      (r) =>
        (r.fullName || '').toLowerCase().includes(q) ||
        (qPhone && normalizePhone(r.phone || '').includes(qPhone))
    );
  }, [combined, search]);

  return (
    <div className="main-narrow">
      <h2 className="section-title">Recent Activity</h2>
      <p className="section-sub">Tap a name to view their profile and leave a leader note</p>

      <div className="field mb-4">
        <input
          type="text"
          placeholder="Search by name or phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && !liveData ? (
        <p className="text-[#5C7092] text-[0.85rem]">Loading…</p>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <EmptyClockIcon />
          <div>No submissions match yet.</div>
        </div>
      ) : (
        <div>
          {filtered.map((r, idx) => (
            <button
              key={`${r.kind}-${r.phone}-${r.savedAt}-${idx}`}
              type="button"
              onClick={() => {
                if (r.phone) openProfile(r.phone);
              }}
              className="history-item clickable w-full text-left border-0"
            >
              <div className="min-w-0 flex-1">
                <div className="who">{r.fullName || 'Unnamed'}</div>
                <div className="meta">
                  {r.branch || ''} · {r.subtitle}
                </div>
              </div>
              <span className="pill">{r.kind}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
