import { useEffect, useMemo, useState } from 'react';
import {
  CONFIG,
  JOURNEY_BANK_TYPES,
  MEETING_TYPES,
  RESPONSIVENESS_OPTIONS,
  WEEK_CONFIG,
} from '../config/constants';
import { useApp } from '../context/AppContext';
import {
  invalidateLiveDataCache,
  saveRecord,
  sessionContacts,
  submitToAppsScript,
  updateCachedLiveData,
} from '../services/storage';
import type { ContactLogRecord, FirstTimerRecord } from '../types';
import {
  bankByType,
  fillTemplate,
  followupSummary,
  latestById,
  logWhen,
  nextMeetingDate,
  normalizePhone,
  phoneKey10,
  waNumber,
} from '../utils/followup';
import { ContactWorkLogForm } from './ContactWorkLogForm';
import { BackArrowIcon, ForwardArrowIcon, WhatsAppBubbleIcon } from './Icons';

export function ProfileView() {
  const {
    selectedPhone,
    setSelectedPhone,
    liveData,
    refreshLiveData,
    setView,
    canNavBack,
    navBack,
    formatLoggedBy,
    showToast,
    user,
  } = useApp();

  const [week, setWeek] = useState(1);
  const [editing, setEditing] = useState(false);
  const [draftEdit, setDraftEdit] = useState<FirstTimerRecord>({
    fullName: '',
    phone: '',
    branch: CONFIG.branches[0] || '',
  });
  const [responsiveness, setResponsiveness] = useState('');
  const [sectionTexts, setSectionTexts] = useState<Record<string, string>>({});
  const [logKind, setLogKind] = useState<'Call' | 'Visit' | null>(null);
  const [loading, setLoading] = useState(!liveData);

  useEffect(() => {
    setWeek(1);
    setEditing(false);
    setResponsiveness('');
    setSectionTexts({});
    setLogKind(null);
  }, [selectedPhone]);

  useEffect(() => {
    refreshLiveData(false)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshLiveData]);

  const phoneKey = normalizePhone(selectedPhone || '');

  const person = useMemo(() => {
    if (!liveData || !phoneKey) return null;
    return liveData.firstTimers.find((f) => normalizePhone(f.phone) === phoneKey) || null;
  }, [liveData, phoneKey]);

  const theirAttendance = useMemo(() => {
    if (!liveData || !phoneKey) return [];
    return liveData.attendance
      .filter((a) => normalizePhone(a.phone) === phoneKey)
      .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
  }, [liveData, phoneKey]);

  const comments = useMemo(() => liveData?.comments || [], [liveData?.comments]);

  const startEdit = () => {
    if (!person) return;
    setDraftEdit({
      fullName: person.fullName || '',
      phone: person.phone || '',
      email: person.email || '',
      gender: person.gender || '',
      dob: person.dob || '',
      address: person.address || '',
      invitedBy: person.invitedBy || '',
      visitDate: person.visitDate || '',
      meetingType: person.meetingType || '',
      meetingDate: person.meetingDate || '',
      branch: person.branch || CONFIG.branches[0] || '',
      ten: person.ten || '',
      occupation: person.occupation || '',
      bornAgain: person.bornAgain || '',
      filledHolySpirit: person.filledHolySpirit || '',
    });
    setEditing(true);
  };

  const handleSaveEdit = async () => {
    if (!person) return;
    const fields: FirstTimerRecord = {
      ...draftEdit,
      fullName: (draftEdit.fullName || '').trim(),
      phone: (draftEdit.phone || '').trim(),
      email: (draftEdit.email || '').trim(),
      address: (draftEdit.address || '').trim(),
      invitedBy: (draftEdit.invitedBy || '').trim(),
      ten: (draftEdit.ten || '').trim(),
      occupation: (draftEdit.occupation || '').trim(),
    };
    if (!fields.fullName || !fields.phone || !fields.branch) {
      showToast("Name, phone and Royal Chapter can't be empty.", 'error');
      return;
    }

    const loggedBy = formatLoggedBy();
    const payload = {
      originalPhone: person.phone,
      originalName: person.fullName,
      ...fields,
      loggedBy,
    };
    const sentToScript = submitToAppsScript('firstTimerUpdate', payload);
    await saveRecord('ftedit', {
      originalPhone: person.phone,
      fields,
      savedAt: Date.now(),
      loggedBy,
    });
    invalidateLiveDataCache();
    setSelectedPhone(fields.phone);
    setEditing(false);
    showToast(
      sentToScript
        ? 'Profile updated ✓'
        : 'Profile updated locally — connect your Apps Script URL to sync to Sheets',
      'success'
    );
    await refreshLiveData(true);
  };

  const wk = WEEK_CONFIG[week - 1];

  const weekComments = useMemo(() => {
    return comments
      .filter((c) => normalizePhone(c.phone) === phoneKey && Number(c.week || 1) === wk.week)
      .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
  }, [comments, phoneKey, wk.week]);

  const statusSummary = useMemo(() => {
    if (!person || !liveData) return null;
    const pKey10 = phoneKey10(person.phone);
    const doneWeeks = new Set(
      comments
        .filter((c) => phoneKey10(c.phone) === pKey10)
        .map((c) => Number(c.week || 1))
    );
    const complete = doneWeeks.size >= WEEK_CONFIG.length;
    return followupSummary(person, {
      comments,
      sendLog: liveData.sendLog || [],
      contactLog: liveData.contactLog || [],
      complete,
    });
  }, [person, liveData, comments]);

  const handlePickJourneyMessage = (secKey: string, msgId: string) => {
    if (!msgId || !person) return;
    const m = (liveData?.bankMessages || []).find((x) => x.id === msgId);
    if (!m) return;
    const filled = fillTemplate(m.body, person, user.name, {
      meetingDate: nextMeetingDate(new Date()),
    });
    setSectionTexts((prev) => ({ ...prev, [secKey]: filled }));
  };

  const handleSendWhatsApp = (secKey: string) => {
    if (!person || !person.phone) {
      showToast('No phone number on this profile.', 'error');
      return;
    }
    const text = (sectionTexts[secKey] || '').trim();
    if (!text) {
      showToast('Write a message, or insert one from the Message Bank, first.', 'error');
      return;
    }
    window.open(
      `https://wa.me/${waNumber(person.phone)}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener'
    );
  };

  const handleSaveNote = async () => {
    if (!person) return;
    const parts = wk.sections
      .map((sec) => {
        const text = (sectionTexts[sec.key] || '').trim();
        if (!text) return null;
        return wk.sections.length > 1 ? `${sec.label}: ${text}` : text;
      })
      .filter(Boolean);

    if (wk.showResponsiveness && !responsiveness) {
      showToast('Please pick a responsiveness level.', 'error');
      return;
    }
    if (parts.length === 0) {
      showToast('Please fill in at least one message.', 'error');
      return;
    }

    const comment = parts.join('\n');
    const data = {
      phone: phoneKey,
      fullName: person.fullName || '',
      week: wk.week,
      responsiveness: wk.showResponsiveness ? responsiveness : '',
      comment,
      loggedBy: formatLoggedBy(),
    };

    const sentToScript = submitToAppsScript('comment', data);
    await saveRecord('comment', { ...data, savedAt: Date.now() });
    invalidateLiveDataCache();
    setSectionTexts({});
    setResponsiveness('');
    showToast(
      sentToScript
        ? 'Note saved ✓'
        : 'Saved locally — connect your Apps Script URL to sync to Sheets',
      'success'
    );
    await refreshLiveData(true);
  };

  const handleSaveContactLog = (payload: {
    kind: 'Call' | 'Visit';
    outcome: string;
    doneOn: string;
    note: string;
  }) => {
    if (!person) return;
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
    setLogKind(null);
    showToast(`${rec.kind} logged ✓`, 'success');
    refreshLiveData(false).catch(() => {});
  };

  const handleChangeWeek = (delta: number) => {
    const next = week + delta;
    if (next < 1 || next > WEEK_CONFIG.length) return;
    setWeek(next);
    setResponsiveness('');
    setSectionTexts({});
  };

  const handleBack = () => {
    if (canNavBack) navBack();
    else setView('history');
  };

  if (!selectedPhone) {
    return (
      <div className="main-narrow">
        <button type="button" className="back-link" onClick={handleBack}>
          <BackArrowIcon size={16} /> Back
        </button>
        <p className="text-[#5C7092] text-[0.85rem]">No profile selected.</p>
      </div>
    );
  }

  if (loading && !liveData) {
    return (
      <div className="main-narrow">
        <button type="button" className="back-link" onClick={handleBack}>
          <BackArrowIcon size={16} /> Back
        </button>
        <p className="text-[#5C7092] text-[0.85rem]">Loading…</p>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="main-narrow">
        <button type="button" className="back-link" onClick={handleBack}>
          <BackArrowIcon size={16} /> Back
        </button>
        <p className="text-[#5C7092] text-[0.85rem]">
          No first-timer record found for this phone number.
        </p>
      </div>
    );
  }

  const attendedYesCount = theirAttendance.filter((a) => a.attended === 'Yes').length;
  const status =
    attendedYesCount >= 3 ? 'Member' : attendedYesCount >= 1 ? 'Returning' : 'First Timer';

  const detailRows: [string, string | undefined][] = (
    [
      ['Phone', person.phone],
      ['Email', person.email],
      ['Gender', person.gender],
      ['Date of Birth', person.dob],
      ['Occupation', person.occupation],
      ['Royal Chapter', person.branch],
      ['TEN', person.ten],
      ['Date of First Visit', person.visitDate],
      ['First Meeting Type', person.meetingType],
      ['First Meeting Date', person.meetingDate],
      ['Invited By', person.invitedBy],
      ['Address', person.address],
      ['Born Again?', person.bornAgain],
      ['Filled with the Holy Spirit?', person.filledHolySpirit],
    ] as [string, string | undefined][]
  ).filter(([, v]) => Boolean(v));

  const statusIcon = (st: string) => {
    if (st === 'ok') return <span className="text-[#1F9D6F] font-bold">✓</span>;
    if (st === 'late') return <span className="text-[#D6455A] font-bold">⚠</span>;
    if (st === 'warn') return <span className="text-[#B7791F] font-bold">!</span>;
    return <span className="text-[#5C7092]">○</span>;
  };

  const reminderFlags = (statusSummary?.flags || []).filter(
    (f) => f.label === 'Reminder not sent'
  );

  return (
    <div className="main-narrow">
      <button type="button" className="back-link" onClick={handleBack}>
        <BackArrowIcon size={16} /> Back
      </button>

      {/* Details Card */}
      <div className="card">
        {editing ? (
          <div>
            <h3 className="m-0 mb-3 text-[1rem] text-[#0B1E3D]">Edit Profile</h3>
            <div className="form-grid">
              <div className="field !mb-0">
                <label>Full Name</label>
                <input
                  type="text"
                  value={draftEdit.fullName || ''}
                  onChange={(e) => setDraftEdit((p) => ({ ...p, fullName: e.target.value }))}
                />
              </div>

              <div className="row-2">
                <div className="field !mb-0">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={draftEdit.phone || ''}
                    onChange={(e) => setDraftEdit((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
                <div className="field !mb-0">
                  <label>Email</label>
                  <input
                    type="email"
                    value={draftEdit.email || ''}
                    onChange={(e) => setDraftEdit((p) => ({ ...p, email: e.target.value }))}
                  />
                </div>
              </div>

              <div className="field !mb-0">
                <label>Gender</label>
                <div className="radio-group">
                  {['Male', 'Female'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`radio-opt${draftEdit.gender === g ? ' selected' : ''}`}
                      onClick={() => setDraftEdit((p) => ({ ...p, gender: g }))}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field !mb-0">
                <label>Date of Birth (DOB)</label>
                <input
                  type="date"
                  value={draftEdit.dob || ''}
                  onChange={(e) => setDraftEdit((p) => ({ ...p, dob: e.target.value }))}
                />
              </div>

              <div className="field !mb-0">
                <label>Address</label>
                <textarea
                  value={draftEdit.address || ''}
                  onChange={(e) => setDraftEdit((p) => ({ ...p, address: e.target.value }))}
                />
              </div>

              <div className="row-2">
                <div className="field !mb-0">
                  <label>Invited By</label>
                  <input
                    type="text"
                    value={draftEdit.invitedBy || ''}
                    onChange={(e) => setDraftEdit((p) => ({ ...p, invitedBy: e.target.value }))}
                  />
                </div>
                <div className="field !mb-0">
                  <label>Date of First Visit</label>
                  <input
                    type="date"
                    value={draftEdit.visitDate || ''}
                    onChange={(e) => setDraftEdit((p) => ({ ...p, visitDate: e.target.value }))}
                  />
                </div>
              </div>

              <div className="row-2">
                <div className="field !mb-0">
                  <label>Meeting Type</label>
                  <select
                    value={draftEdit.meetingType || ''}
                    onChange={(e) => setDraftEdit((p) => ({ ...p, meetingType: e.target.value }))}
                  >
                    <option value="">Select type</option>
                    {MEETING_TYPES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field !mb-0">
                  <label>Meeting Date</label>
                  <input
                    type="date"
                    value={draftEdit.meetingDate || ''}
                    onChange={(e) => setDraftEdit((p) => ({ ...p, meetingDate: e.target.value }))}
                  />
                </div>
              </div>

              <div className="field !mb-0">
                <label>Royal Chapter</label>
                <select
                  value={draftEdit.branch || ''}
                  onChange={(e) => setDraftEdit((p) => ({ ...p, branch: e.target.value }))}
                >
                  {CONFIG.branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field !mb-0">
                <label>TEN (The Expansion Nation)</label>
                <input
                  type="text"
                  value={draftEdit.ten || ''}
                  onChange={(e) => setDraftEdit((p) => ({ ...p, ten: e.target.value }))}
                />
              </div>

              <div className="field !mb-0">
                <label>Occupation</label>
                <input
                  type="text"
                  value={draftEdit.occupation || ''}
                  onChange={(e) => setDraftEdit((p) => ({ ...p, occupation: e.target.value }))}
                />
              </div>

              <div className="field !mb-0">
                <label>Born Again?</label>
                <div className="toggle-group">
                  <button
                    type="button"
                    className={`toggle-opt${draftEdit.bornAgain === 'Yes' ? ' selected' : ''}`}
                    onClick={() => setDraftEdit((p) => ({ ...p, bornAgain: 'Yes' }))}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    className={`toggle-opt no${draftEdit.bornAgain === 'No' ? ' selected' : ''}`}
                    onClick={() => setDraftEdit((p) => ({ ...p, bornAgain: 'No' }))}
                  >
                    No
                  </button>
                </div>
              </div>

              <div className="field !mb-0">
                <label>Filled with the Holy Spirit?</label>
                <div className="toggle-group">
                  <button
                    type="button"
                    className={`toggle-opt${draftEdit.filledHolySpirit === 'Yes' ? ' selected' : ''}`}
                    onClick={() => setDraftEdit((p) => ({ ...p, filledHolySpirit: 'Yes' }))}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    className={`toggle-opt no${draftEdit.filledHolySpirit === 'No' ? ' selected' : ''}`}
                    onClick={() => setDraftEdit((p) => ({ ...p, filledHolySpirit: 'No' }))}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-2.5 mt-4">
              <button type="button" className="btn btn-primary flex-1" onClick={handleSaveEdit}>
                Save Changes
              </button>
              <button
                type="button"
                className="btn btn-outline flex-1"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-start gap-2.5 mb-1.5 flex-wrap">
              <h2 className="section-title !m-0 break-words">{person.fullName || 'Unnamed'}</h2>
              <div className="flex items-center gap-2">
                <span className="pill">{status}</span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={startEdit}
                >
                  ✏️ Edit
                </button>
              </div>
            </div>
            <p className="section-sub !mt-0 !mb-4">
              {person.branch || ''}
              {person.ten ? ` · ${person.ten}` : ''}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
              {detailRows.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <div className="text-[0.7rem] text-[#5C7092] uppercase tracking-[0.05em]">
                    {label}
                  </div>
                  <div className="text-[0.88rem] text-[#0B1E3D] font-semibold break-words">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Attendance Participation */}
      <div className="card">
        <h3 className="m-0 mb-3 text-[1rem] text-[#0B1E3D]">
          Attendance Participation ({theirAttendance.length})
        </h3>
        {theirAttendance.length === 0 ? (
          <p className="text-[#5C7092] text-[0.82rem] m-0">No attendance records yet.</p>
        ) : (
          theirAttendance.map((a, idx) => (
            <div key={`${a.meetingDate}-${idx}`} className="history-item">
              <div className="min-w-0 flex-1">
                <div className="who">{a.meetingType || ''}</div>
                <div className="meta">
                  {a.meetingDate || ''}
                  {a.remarks ? ` · ${a.remarks}` : ''}
                </div>
              </div>
              <span
                className="pill"
                style={
                  a.attended === 'Yes'
                    ? undefined
                    : { background: '#FDEBEC', color: 'var(--danger)' }
                }
              >
                {a.attended || ''}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Follow-up Status + Follow-up Journey */}
      <div className="card">
        {statusSummary && (
          <div
            className="rounded-[14px] px-3.5 py-3 mb-4 border-[1.5px]"
            style={{
              borderColor: statusSummary.flags.length ? '#F3C0C7' : 'var(--line)',
            }}
          >
            <div className="text-[0.66rem] text-[#4C8EDA] uppercase tracking-[0.1em] font-bold mb-1">
              Follow-up status
            </div>

            {(
              [
                ['Message', statusSummary.message],
                ['Call', statusSummary.call],
                ['Visit', statusSummary.visit],
              ] as const
            ).map(([label, item]) => (
              <div
                key={label}
                className="flex gap-2 items-start py-1 text-[0.8rem] leading-snug"
              >
                <div className="w-4 text-center shrink-0">{statusIcon(item.state)}</div>
                <div>
                  <span className="font-bold text-[#0B1E3D]">{label}</span>
                  <br />
                  <span
                    style={{
                      color: item.state === 'late' ? 'var(--danger)' : 'var(--muted)',
                    }}
                  >
                    {item.text}
                  </span>
                </div>
              </div>
            ))}

            {reminderFlags.length > 0 && (
              <div className="bg-[#FDECEE] rounded-[10px] px-2.5 py-2 mt-2.5 mb-1">
                {reminderFlags.map((fl, fIdx) => (
                  <div
                    key={fIdx}
                    className="text-[0.76rem] text-[#D6455A] leading-snug"
                  >
                    <strong>⚠ {fl.label}</strong> — {fl.detail}
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2 mt-2.5 flex-wrap">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setLogKind('Call')}
              >
                Log a call
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setLogKind('Visit')}
              >
                Log a visit
              </button>
            </div>

            {logKind && (
              <ContactWorkLogForm
                kind={logKind}
                onSave={handleSaveContactLog}
                onCancel={() => setLogKind(null)}
              />
            )}

            {statusSummary.logs.length > 0 && (
              <div className="mt-2.5 border-t border-[#DCE6F5] pt-1.5">
                {statusSummary.logs.slice(0, 3).map((l) => (
                  <div
                    key={l.id}
                    className="text-[0.74rem] text-[#5C7092] py-1 leading-snug"
                  >
                    {l.kind} · {l.outcome || ''} · {logWhen(l)} · {l.loggedBy || ''}
                    {l.note && (
                      <>
                        <br />
                        <span className="text-[#0B1E3D]">{l.note}</span>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Journey Carousel Header */}
        <div className="flex items-center justify-between gap-2.5 mb-0.5">
          <button
            type="button"
            className="icon-btn icon-btn-light"
            disabled={week <= 1}
            onClick={() => handleChangeWeek(-1)}
            title="Previous"
            aria-label="Previous stage"
          >
            <BackArrowIcon />
          </button>

          <div className="text-center flex-1 min-w-0">
            <div className="text-[0.66rem] text-[#4C8EDA] uppercase tracking-[0.1em] font-bold">
              Follow-up Journey
            </div>
            <div className="font-bold text-[#0B1E3D] text-[1.05rem] mt-0.5">{wk.title}</div>
          </div>

          <button
            type="button"
            className="icon-btn icon-btn-light"
            disabled={week >= WEEK_CONFIG.length}
            onClick={() => handleChangeWeek(1)}
            title="Next"
            aria-label="Next stage"
          >
            <ForwardArrowIcon />
          </button>
        </div>

        <div className="flex justify-center gap-1.5 my-3">
          {WEEK_CONFIG.map((w) => (
            <button
              key={w.week}
              type="button"
              aria-label={`Stage ${w.week}: ${w.title}`}
              onClick={() => {
                setWeek(w.week);
                setResponsiveness('');
                setSectionTexts({});
              }}
              className="h-2 rounded border-0 p-0 cursor-pointer transition-all"
              style={{
                width: w.week === wk.week ? '22px' : '8px',
                background: w.week === wk.week ? 'var(--royal)' : 'var(--line)',
              }}
            />
          ))}
        </div>

        <p className="mt-0 mb-3.5 text-[0.8rem] text-[#5C7092] text-center">
          {wk.description}
        </p>

        {wk.week === 1 && (
          <button
            type="button"
            className="btn btn-primary mb-3.5"
            onClick={() => setView('firstTimer')}
          >
            Register / Integrate a new person
          </button>
        )}

        {wk.showResponsiveness && (
          <div className="field mb-3.5">
            <label>Responsiveness</label>
            <div className="radio-group">
              {RESPONSIVENESS_OPTIONS.map((o) => (
                <button
                  key={o}
                  type="button"
                  className={`radio-opt${responsiveness === o ? ' selected' : ''}`}
                  onClick={() => setResponsiveness(o)}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
        )}

        {wk.sections.map((sec) => {
          const bankTypes = JOURNEY_BANK_TYPES[sec.key];
          const savedList = bankTypes
            ? bankTypes.flatMap((t) => bankByType(liveData?.bankMessages || [], t))
            : [];

          return (
            <div key={sec.key} className="field mb-3.5">
              <label>{sec.label}</label>
              {bankTypes &&
                (savedList.length === 0 ? (
                  <div className="text-[0.74rem] text-[#5C7092] mb-2">
                    No saved messages for this step yet — add some in{' '}
                    <button
                      type="button"
                      className="bg-transparent border-0 p-0 text-[#1E5AA8] font-semibold cursor-pointer underline"
                      onClick={() => setView('followup')}
                    >
                      Follow-up Messages
                    </button>
                    .
                  </div>
                ) : (
                  <select
                    value=""
                    onChange={(e) => handlePickJourneyMessage(sec.key, e.target.value)}
                    className="mb-2"
                  >
                    <option value="">Insert a saved message…</option>
                    {savedList.map((m) => {
                      const prefix =
                        bankTypes.length > 1
                          ? m.type === 'reminder_day'
                            ? '[Day of] '
                            : '[Day before] '
                          : '';
                      const snippet = prefix + m.body.replace(/\s+/g, ' ').slice(0, 60);
                      return (
                        <option key={m.id} value={m.id}>
                          {snippet}
                          {m.body.length > 60 ? '…' : ''}
                        </option>
                      );
                    })}
                  </select>
                ))}

              <textarea
                placeholder={sec.placeholder}
                value={sectionTexts[sec.key] || ''}
                onChange={(e) =>
                  setSectionTexts((prev) => ({ ...prev, [sec.key]: e.target.value }))
                }
              />

              {person.phone && (
                <button
                  type="button"
                  onClick={() => handleSendWhatsApp(sec.key)}
                  className="inline-flex items-center gap-1.5 mt-2 text-[0.8rem] font-semibold text-[#1E5AA8] bg-transparent border-0 p-0 cursor-pointer"
                >
                  <WhatsAppBubbleIcon />
                  Send via WhatsApp
                </button>
              )}
            </div>
          );
        })}

        <button type="button" className="btn btn-primary" onClick={handleSaveNote}>
          Save Note
        </button>

        <div className="mt-5">
          {weekComments.length === 0 ? (
            <p className="text-[#5C7092] text-[0.82rem] m-0">
              No notes yet for {wk.title} — be the first to log one.
            </p>
          ) : (
            weekComments.map((c, cIdx) => (
              <div key={`${c.savedAt}-${cIdx}`} className="history-item items-start">
                <div className="min-w-0 flex-1">
                  <div className="who whitespace-pre-line">{c.comment || ''}</div>
                  <div className="meta">
                    {c.loggedBy || 'Unknown'}
                    {c.savedAt ? ` · ${new Date(c.savedAt).toLocaleDateString()}` : ''}
                  </div>
                </div>
                {c.responsiveness && <span className="pill">{c.responsiveness}</span>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
