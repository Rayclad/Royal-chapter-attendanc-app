import React, { useEffect, useState } from 'react';
import { CODE_POSITIONS, CONFIG, TEN_CODE_POSITION } from '../config/constants';
import { useApp } from '../context/AppContext';
import { verifyAccessCode } from '../services/storage';
import type { LoginMode, UserState } from '../types';
import { tenKey } from '../utils/followup';
import { Crest } from './Icons';

export function LoginScreen() {
  const { showToast, enterApp, refreshLiveData, liveData, getTenSuggestions } = useApp();
  const [mode, setMode] = useState<LoginMode>('branch');
  const [name, setName] = useState('');
  const [branch, setBranch] = useState('');
  const [ten, setTen] = useState('');
  const [position, setPosition] = useState('');
  const [code, setCode] = useState('');
  const [adminPin, setAdminPin] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (mode === 'ten') {
      refreshLiveData(false).catch(() => {});
    }
  }, [mode, refreshLiveData]);

  const tenSuggestions = mode === 'ten' ? getTenSuggestions(branch) : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checking) return;

    const cleanName = name.trim();
    if (mode === 'admin') {
      const cleanPin = adminPin.trim();
      if (!cleanName || !cleanPin) {
        showToast('Please enter your name and the admin PIN.', 'error');
        return;
      }
      if (cleanPin !== CONFIG.adminPin) {
        showToast('Incorrect admin PIN.', 'error');
        return;
      }
      const nextUser: UserState = {
        name: cleanName,
        branch: 'Cabinet',
        position: '',
        adminPin: cleanPin,
        ten: '',
        tenKey: '',
        isAdmin: true,
        code: '',
        codeIsDefault: false,
      };
      enterApp(nextUser, 'admin');
      return;
    }

    if (mode === 'ten') {
      const typedTen = ten.trim();
      if (!cleanName || !branch || !tenKey(typedTen)) {
        showToast('Please enter your name, Royal Chapter and TEN.', 'error');
        return;
      }
      const tenCode = code.trim();
      if (!tenCode) {
        showToast('Please enter your TEN leader access code.', 'error');
        return;
      }
      setChecking(true);
      const res = await verifyAccessCode(branch, TEN_CODE_POSITION, tenCode);
      setChecking(false);
      if (res.error) {
        showToast('Could not check your code — check your connection and try again.', 'error');
        return;
      }
      if (!res.configured) {
        showToast('TEN leader codes have not been set up yet — please ask the Cabinet.', 'error');
        return;
      }
      if (!res.ok) {
        showToast(`That code is not right for TEN leaders at ${branch}.`, 'error');
        return;
      }
      const known = (liveData?.firstTimers || []).find(
        (f) => f.branch === branch && tenKey(f.ten) === tenKey(typedTen)
      );
      const resolvedTen = known ? String(known.ten).trim() : typedTen;
      setCode('');
      enterApp(
        {
          name: cleanName,
          branch,
          position: 'TEN Leader',
          adminPin: '',
          ten: resolvedTen,
          tenKey: tenKey(typedTen),
          isAdmin: false,
          code: '',
          codeIsDefault: false,
        },
        'home'
      );
      return;
    }

    if (!cleanName || !branch) {
      showToast('Please enter your name and select a Royal Chapter.', 'error');
      return;
    }
    if (!CODE_POSITIONS.includes(position)) {
      showToast('Please choose your position.', 'error');
      return;
    }
    const cleanCode = code.trim();
    if (!cleanCode) {
      showToast('Please enter your access code.', 'error');
      return;
    }

    setChecking(true);
    const res = await verifyAccessCode(branch, position, cleanCode);
    setChecking(false);

    if (res.error) {
      showToast('Could not check your code — check your connection and try again.', 'error');
      return;
    }
    if (!res.configured) {
      showToast('Access codes have not been set up yet — please ask the Cabinet.', 'error');
      return;
    }
    if (!res.ok) {
      showToast(`That code is not right for ${position} at ${branch}.`, 'error');
      return;
    }

    const isDefault = !!res.isDefault;
    setCode('');
    enterApp(
      {
        name: cleanName,
        branch,
        position,
        adminPin: '',
        ten: '',
        tenKey: '',
        isAdmin: false,
        code: cleanCode,
        codeIsDefault: isDefault,
      },
      isDefault ? 'mycode' : 'home'
    );
  };

  return (
    <section className="login-screen">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <Crest />
        <h1>The Good-Life Nation</h1>
        <p className="sub">First-Timers &amp; Follow-up Ministry (FFM)</p>

        <div className="field">
          <label htmlFor="loginName">Your Name</label>
          <input
            type="text"
            id="loginName"
            placeholder="e.g. Sis. Grace Okoro"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {mode !== 'admin' && (
          <div className="field">
            <label htmlFor="loginBranch">Royal Chapter</label>
            <select
              id="loginBranch"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
            >
              <option value="">Select your Royal Chapter</option>
              {CONFIG.branches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        )}

        {mode === 'ten' && (
          <div className="field">
            <label htmlFor="loginTen">Your TEN</label>
            <input
              type="text"
              id="loginTen"
              list="loginTenList"
              placeholder="e.g. God's Grace, TEN 1..."
              autoComplete="off"
              value={ten}
              onChange={(e) => setTen(e.target.value)}
            />
            <datalist id="loginTenList">
              {tenSuggestions.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </div>
        )}

        {mode === 'branch' && (
          <div className="field">
            <label htmlFor="loginPosition">Position</label>
            <select
              id="loginPosition"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
            >
              <option value="">Select position</option>
              {CODE_POSITIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        )}

        {mode !== 'admin' && (
          <div className="field">
            <label htmlFor="loginCode">Access Code</label>
            <input
              type="password"
              id="loginCode"
              placeholder="Enter your code"
              autoComplete="off"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <p className="text-[0.72rem] text-[#5C7092] mt-1.5 leading-snug text-left">
              {mode === 'ten'
                ? 'Use the TEN leader code for your Royal Chapter. Your FFM Head, Assistant or Deputy can give it to you.'
                : 'First time signing in? Use the default code you were given. You will then be asked to set your own.'}
            </p>
          </div>
        )}

        {mode === 'admin' && (
          <div className="field">
            <label htmlFor="adminPin">Admin PIN</label>
            <input
              type="password"
              id="adminPin"
              placeholder="Enter Cabinet PIN"
              autoComplete="off"
              value={adminPin}
              onChange={(e) => setAdminPin(e.target.value)}
            />
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          disabled={checking}
        >
          <span>
            {checking
              ? 'Checking '
              : mode === 'admin'
                ? 'Admin Sign In '
                : mode === 'ten'
                  ? 'TEN Sign In '
                  : 'Sign In '}
          </span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 12h14M13 6l6 6-6 6"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className="mt-4 flex flex-wrap justify-between gap-2.5 text-[0.8rem]">
          {mode !== 'ten' && (
            <button
              type="button"
              className="bg-transparent border-none p-1 text-[#1E5AA8] font-semibold cursor-pointer"
              onClick={() => setMode(mode === 'admin' ? 'branch' : 'admin')}
            >
              {mode === 'admin' ? '← Back to Royal Chapter login' : 'Cabinet / Admin login →'}
            </button>
          )}
          {mode !== 'admin' && (
            <button
              type="button"
              className="bg-transparent border-none p-1 text-[#1E5AA8] font-semibold cursor-pointer ml-auto"
              onClick={() => setMode(mode === 'ten' ? 'branch' : 'ten')}
            >
              {mode === 'ten' ? '← Back to Royal Chapter login' : 'TEN leader login →'}
            </button>
          )}
        </div>

        <p className="helper-note">
          Live records sync across all Royal Chapters. Your work is tied to the Chapter you sign into.
        </p>
      </form>
    </section>
  );
}
