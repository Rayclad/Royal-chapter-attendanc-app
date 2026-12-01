import React, { useState } from 'react';
import { CONFIG, MEETING_TYPES } from '../config/constants';
import { useApp } from '../context/AppContext';
import {
  invalidateLiveDataCache,
  saveRecord,
  submitToAppsScript,
} from '../services/storage';

export function FirstTimerForm() {
  const { user, formatLoggedBy, showToast, setView, getTenSuggestions } = useApp();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('');
  const [dob, setDob] = useState('');
  const [address, setAddress] = useState('');
  const [invitedBy, setInvitedBy] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [meetingType, setMeetingType] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [branch, setBranch] = useState(
    CONFIG.branches.includes(user.branch) ? user.branch : CONFIG.branches[0] || ''
  );
  const [ten, setTen] = useState(user.ten || '');
  const [occupation, setOccupation] = useState('');
  const [bornAgain, setBornAgain] = useState('');
  const [filledHolySpirit, setFilledHolySpirit] = useState('');
  const [saving, setSaving] = useState(false);

  const tenOptions = getTenSuggestions();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const data = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      gender,
      dob,
      address: address.trim(),
      invitedBy: invitedBy.trim(),
      visitDate,
      meetingType,
      meetingDate,
      branch,
      ten: ten.trim(),
      occupation: occupation.trim(),
      bornAgain,
      filledHolySpirit,
    };

    if (!data.fullName || !data.phone || !data.branch || !data.occupation) {
      showToast('Please fill in at least name, phone, occupation, and Royal Chapter.', 'error');
      return;
    }

    setSaving(true);
    const loggedBy = formatLoggedBy();
    const sentToScript = submitToAppsScript('firstTimer', { ...data, loggedBy });
    await saveRecord('firsttimer', { ...data, savedAt: Date.now(), loggedBy });

    const firstMeetingDate = data.meetingDate || data.visitDate;
    let autoAttendance = false;
    if (data.meetingType && firstMeetingDate) {
      const attData = {
        fullName: data.fullName,
        phone: data.phone,
        branch: data.branch,
        ten: data.ten,
        meetingDate: firstMeetingDate,
        meetingType: data.meetingType,
        attended: 'Yes',
        remarks: 'Auto-logged on registration',
      };
      submitToAppsScript('attendance', { ...attData, loggedBy });
      await saveRecord('attendance', { ...attData, savedAt: Date.now(), loggedBy });
      autoAttendance = true;
    }

    invalidateLiveDataCache();
    setSaving(false);
    showToast(
      (sentToScript
        ? 'Saved and sent to your Google Sheet ✓'
        : 'Saved locally — connect your Apps Script URL in CONFIG to sync to Sheets') +
        (autoAttendance ? ' · Attendance logged automatically' : ''),
      'success'
    );
    setView('home');
  };

  return (
    <form className="main-narrow" onSubmit={handleSubmit} noValidate>
      <h2 className="section-title">Register / Integrate</h2>
      <p className="section-sub">Welcome a new visitor into {user.branch}</p>

      <div className="card">
        <div className="form-grid">
          <div className="field !mb-0">
            <label htmlFor="ft_fullName">Full Name</label>
            <input
              type="text"
              id="ft_fullName"
              placeholder="e.g. John Okafor"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="row-2">
            <div className="field !mb-0">
              <label htmlFor="ft_phone">Phone Number</label>
              <input
                type="tel"
                id="ft_phone"
                placeholder="080..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="field !mb-0">
              <label htmlFor="ft_email">Email</label>
              <input
                type="email"
                id="ft_email"
                placeholder="name@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                  className={`radio-opt${gender === g ? ' selected' : ''}`}
                  onClick={() => setGender(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="field !mb-0">
            <label htmlFor="ft_dob">Date of Birth (DOB)</label>
            <input
              type="date"
              id="ft_dob"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />
          </div>

          <div className="field !mb-0">
            <label htmlFor="ft_address">Address</label>
            <textarea
              id="ft_address"
              placeholder="House address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="row-2">
            <div className="field !mb-0">
              <label htmlFor="ft_invitedBy">Invited By</label>
              <input
                type="text"
                id="ft_invitedBy"
                placeholder="Name of inviter"
                value={invitedBy}
                onChange={(e) => setInvitedBy(e.target.value)}
              />
            </div>
            <div className="field !mb-0">
              <label htmlFor="ft_visitDate">Date of First Visit</label>
              <input
                type="date"
                id="ft_visitDate"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
              />
            </div>
          </div>

          <div className="row-2">
            <div className="field !mb-0">
              <label htmlFor="ft_meetingType">
                Meeting Type{' '}
                <span className="font-normal normal-case tracking-normal text-[#5C7092]">
                  (attendance is logged automatically)
                </span>
              </label>
              <select
                id="ft_meetingType"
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
            <div className="field !mb-0">
              <label htmlFor="ft_meetingDate">Meeting Date</label>
              <input
                type="date"
                id="ft_meetingDate"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
              />
            </div>
          </div>

          <div className="field !mb-0">
            <label htmlFor="ft_branch">Royal Chapter</label>
            <select
              id="ft_branch"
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
            <label htmlFor="ft_ten">TEN (The Expansion Nation)</label>
            <input
              type="text"
              id="ft_ten"
              list="ftTenOptions"
              autoComplete="off"
              placeholder="e.g. God's Grace, God's Delight, TEN 1..."
              value={ten}
              onChange={(e) => setTen(e.target.value)}
            />
            <datalist id="ftTenOptions">
              {tenOptions.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </div>

          <div className="field !mb-0">
            <label htmlFor="ft_occupation">Occupation</label>
            <input
              type="text"
              id="ft_occupation"
              placeholder="e.g. Teacher, Student, Trader"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
            />
          </div>

          <div className="field !mb-0">
            <label>Born Again?</label>
            <div className="toggle-group">
              <button
                type="button"
                className={`toggle-opt${bornAgain === 'Yes' ? ' selected' : ''}`}
                onClick={() => setBornAgain('Yes')}
              >
                Yes
              </button>
              <button
                type="button"
                className={`toggle-opt no${bornAgain === 'No' ? ' selected' : ''}`}
                onClick={() => setBornAgain('No')}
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
                className={`toggle-opt${filledHolySpirit === 'Yes' ? ' selected' : ''}`}
                onClick={() => setFilledHolySpirit('Yes')}
              >
                Yes
              </button>
              <button
                type="button"
                className={`toggle-opt no${filledHolySpirit === 'No' ? ' selected' : ''}`}
                onClick={() => setFilledHolySpirit('No')}
              >
                No
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="submit-bar">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save Registration'}
        </button>
      </div>
    </form>
  );
}
