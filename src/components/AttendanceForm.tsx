import React, { useRef, useState } from 'react';
import { CONFIG, MEETING_TYPES } from '../config/constants';
import { useApp } from '../context/AppContext';
import {
  invalidateLiveDataCache,
  saveRecord,
  submitToAppsScript,
} from '../services/storage';
import type { FirstTimerRecord } from '../types';

export function AttendanceForm() {
  const { user, formatLoggedBy, showToast, setView, refreshLiveData, getTenSuggestions } = useApp();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [branch, setBranch] = useState(
    CONFIG.branches.includes(user.branch) ? user.branch : CONFIG.branches[0] || ''
  );
  const [ten, setTen] = useState(user.ten || '');
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingType, setMeetingType] = useState('');
  const [attended, setAttended] = useState<'Yes' | 'No'>('Yes');
  const [saving, setSaving] = useState(false);

  const [lookupStatus, setLookupStatus] = useState<{
    text: string;
    tone: 'muted' | 'success' | 'warn';
  }>({ text: '', tone: 'muted' });
  const [matches, setMatches] = useState<FirstTimerRecord[]>([]);
  const [selectedMatchIdx, setSelectedMatchIdx] = useState<number>(0);

  const lastLookupRef = useRef<string | null>(null);
  const currentNameRef = useRef(fullName);
  currentNameRef.current = fullName;

  const tenOptions = getTenSuggestions();

  const applyMatch = (match: FirstTimerRecord) => {
    setPhone(match.phone || '');
    if (match.branch) setBranch(match.branch);
    setTen(match.ten || '');
  };

  const lookupName = async (valueToLookup: string) => {
    const nameQuery = valueToLookup.trim().toLowerCase();
    if (!nameQuery || nameQuery.length < 3) {
      setLookupStatus({ text: '', tone: 'muted' });
      setMatches([]);
      lastLookupRef.current = null;
      return;
    }
    if (nameQuery === lastLookupRef.current) return;
    lastLookupRef.current = nameQuery;

    setLookupStatus({ text: 'Checking…', tone: 'muted' });
    setMatches([]);

    const { firstTimers } = await refreshLiveData(false);
    if (currentNameRef.current.trim().toLowerCase() !== nameQuery) return;

    const found = firstTimers
      .filter((f) => (f.fullName || '').trim().toLowerCase() === nameQuery)
      .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));

    if (found.length === 0) {
      setLookupStatus({
        text: 'No existing First Timer record found for this name — fill in their details below.',
        tone: 'muted',
      });
      setMatches([]);
      return;
    }

    applyMatch(found[0]);
    setSelectedMatchIdx(0);

    if (found.length === 1) {
      setLookupStatus({
        text: `✓ Found "${found[0].fullName}" — details auto-filled. Just set the meeting type and date.`,
        tone: 'success',
      });
      setMatches([]);
    } else {
      setLookupStatus({
        text: `⚠ ${found.length} people named "${found[0].fullName}" found — auto-filled from the most recent. Tap the correct one below if this isn't right:`,
        tone: 'warn',
      });
      setMatches(found);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const data = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      branch,
      ten: ten.trim(),
      meetingDate,
      meetingType,
      attended,
    };

    if (!data.fullName || !data.meetingType || !data.meetingDate) {
      showToast('Please fill in name, meeting type, and date.', 'error');
      return;
    }

    setSaving(true);
    const loggedBy = formatLoggedBy();
    const sentToScript = submitToAppsScript('attendance', { ...data, loggedBy });
    await saveRecord('attendance', { ...data, savedAt: Date.now(), loggedBy });
    invalidateLiveDataCache();
    setSaving(false);

    showToast(
      sentToScript
        ? 'Saved and sent to your Google Sheet ✓'
        : 'Saved locally — connect your Apps Script URL in CONFIG to sync to Sheets',
      'success'
    );
    setView('home');
  };

  return (
    <form className="main-narrow" onSubmit={handleSubmit} noValidate>
      <h2 className="section-title">Attendance Form</h2>
      <p className="section-sub">Log attendance for {user.branch}</p>

      <div className="card">
        <div className="form-grid">
          <div className="field !mb-0">
            <label htmlFor="at_fullName">Full Name</label>
            <input
              type="text"
              id="at_fullName"
              placeholder="Start typing — we'll auto-fill if they're already registered"
              autoComplete="off"
              value={fullName}
              onBlur={() => lookupName(fullName)}
              onChange={(e) => {
                const v = e.target.value;
                setFullName(v);
                if (v.trim().length >= 4) {
                  lookupName(v);
                } else if (!v.trim()) {
                  lastLookupRef.current = null;
                  setLookupStatus({ text: '', tone: 'muted' });
                  setMatches([]);
                }
              }}
            />
            {lookupStatus.text && (
              <div
                className="text-[0.76rem] mt-1.5 min-h-[16px]"
                style={{
                  color:
                    lookupStatus.tone === 'success'
                      ? 'var(--success)'
                      : lookupStatus.tone === 'warn'
                        ? '#8A5A11'
                        : 'var(--muted)',
                }}
              >
                {lookupStatus.text}
              </div>
            )}
            {matches.length > 1 && (
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {matches.map((m, idx) => (
                  <button
                    key={`${m.phone}-${m.savedAt || idx}`}
                    type="button"
                    className={`radio-opt chip-sm${selectedMatchIdx === idx ? ' selected' : ''}`}
                    onClick={() => {
                      setSelectedMatchIdx(idx);
                      applyMatch(m);
                    }}
                  >
                    {m.phone || 'no phone'} · {m.branch || ''}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="field !mb-0">
            <label htmlFor="at_phone">Phone Number</label>
            <input
              type="tel"
              id="at_phone"
              placeholder="080..."
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="field !mb-0">
            <label htmlFor="at_branch">Royal Chapter</label>
            <select
              id="at_branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
            >
              {CONFIG.branches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="field !mb-0">
            <label htmlFor="at_ten">TEN (The Expansion Nation)</label>
            <input
              type="text"
              id="at_ten"
              list="atTenOptions"
              autoComplete="off"
              placeholder="e.g. God's Grace, God's Delight, TEN 1... (optional)"
              value={ten}
              onChange={(e) => setTen(e.target.value)}
            />
            <datalist id="atTenOptions">
              {tenOptions.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </div>

          <div className="row-2">
            <div className="field !mb-0">
              <label htmlFor="at_meetingDate">Meeting Date</label>
              <input
                type="date"
                id="at_meetingDate"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
              />
            </div>
            <div className="field !mb-0">
              <label htmlFor="at_meetingType">Meeting Type</label>
              <select
                id="at_meetingType"
                value={meetingType}
                onChange={(e) => setMeetingType(e.target.value)}
              >
                <option value="">Select type</option>
                {MEETING_TYPES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field !mb-0">
            <label>Attended?</label>
            <div className="toggle-group">
              <button
                type="button"
                className={`toggle-opt${attended === 'Yes' ? ' selected' : ''}`}
                onClick={() => setAttended('Yes')}
              >
                Yes
              </button>
              <button
                type="button"
                className={`toggle-opt no${attended === 'No' ? ' selected' : ''}`}
                onClick={() => setAttended('No')}
              >
                No
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="submit-bar">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save Attendance'}
        </button>
      </div>
    </form>
  );
}
