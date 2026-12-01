import { useState } from 'react';
import { TEN_CODE_MANAGERS, TEN_CODE_POSITION } from '../config/constants';
import { useApp } from '../context/AppContext';
import { isAppsScriptConfigured, saveAccessCode } from '../services/storage';

export function MyCodeView() {
  const { user, setUser, setView, showToast } = useApp();
  const [meNew, setMeNew] = useState('');
  const [meAgain, setMeAgain] = useState('');
  const [tenNew, setTenNew] = useState('');
  const [tenAgain, setTenAgain] = useState('');
  const [busy, setBusy] = useState(false);

  const canTen = TEN_CODE_MANAGERS.includes(user.position);
  const dflt = user.codeIsDefault;

  const handleSave = async (which: 'me' | 'ten') => {
    if (busy) return;
    const target = which === 'me' ? user.position : TEN_CODE_POSITION;
    const a = (which === 'me' ? meNew : tenNew).trim().toUpperCase();
    const b = (which === 'me' ? meAgain : tenAgain).trim().toUpperCase();

    if (!/^[A-Z0-9]{4,12}$/.test(a)) {
      showToast('Use 4 to 12 letters or numbers.', 'error');
      return;
    }
    if (a !== b) {
      showToast('The two codes are not the same.', 'error');
      return;
    }
    if (!isAppsScriptConfigured()) {
      showToast('Connect your Apps Script URL first — codes are stored in your Google Sheet.', 'error');
      return;
    }

    setBusy(true);
    try {
      const r = await saveAccessCode({
        branch: user.branch,
        requesterPosition: user.position,
        requesterCode: user.code,
        position: target,
        newCode: a,
        by: `${user.name} (${user.position})`,
      });
      if (!r || r.status !== 'success') {
        showToast(
          (r && r.message) || 'Could not save the code — make sure the latest Code.gs is deployed.',
          'error'
        );
      } else if (which === 'me') {
        setUser((prev) => ({ ...prev, code: a, codeIsDefault: false }));
        showToast('Your new code is saved ✓', 'success');
        setBusy(false);
        setView('home');
        return;
      } else {
        setTenNew('');
        setTenAgain('');
        showToast('TEN leaders’ code saved ✓', 'success');
      }
    } catch {
      showToast('Could not save the code — check your connection and try again.', 'error');
    }
    setBusy(false);
  };

  return (
    <div className="main-narrow">
      <h2 className="section-title">My access code</h2>
      <p className="section-sub">
        {user.position} · {user.branch}
      </p>

      {dflt && (
        <div className="banner-warn">
          You signed in with the default code, which other people may know. Please set your own
          code now.
        </div>
      )}

      <div className="card !p-4 !mb-3">
        <div className="font-bold text-[#0B1E3D]">Set a new code for {user.position}</div>
        <p className="mt-1 mb-3 text-[0.8rem] text-[#5C7092]">
          {user.position === 'FFM Representative'
            ? `All FFM Representatives in ${user.branch} sign in with this one code, so tell the other Representatives when you change it. The old code stops working straight away.`
            : 'Use this code the next time you sign in. The old code stops working straight away.'}
        </p>
        <div className="field">
          <label htmlFor="mc_new_me">New code</label>
          <input
            type="text"
            id="mc_new_me"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            placeholder="4 to 12 letters or numbers"
            className="tracking-[0.12em] uppercase"
            value={meNew}
            onChange={(e) => setMeNew(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="mc_again_me">Type it again</label>
          <input
            type="text"
            id="mc_again_me"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            className="tracking-[0.12em] uppercase"
            value={meAgain}
            onChange={(e) => setMeAgain(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy}
          onClick={() => handleSave('me')}
        >
          Save my code
        </button>
      </div>

      {canTen && (
        <div className="card !p-4 !mb-3">
          <div className="font-bold text-[#0B1E3D]">Code for the TEN leaders of {user.branch}</div>
          <p className="mt-1 mb-3 text-[0.8rem] text-[#5C7092]">
            All TEN leaders in {user.branch} sign in with this code (and choose their own TEN).
            Share the new code with them.
          </p>
          <div className="field">
            <label htmlFor="mc_new_ten">New code</label>
            <input
              type="text"
              id="mc_new_ten"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={12}
              placeholder="4 to 12 letters or numbers"
              className="tracking-[0.12em] uppercase"
              value={tenNew}
              onChange={(e) => setTenNew(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="mc_again_ten">Type it again</label>
            <input
              type="text"
              id="mc_again_ten"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={12}
              className="tracking-[0.12em] uppercase"
              value={tenAgain}
              onChange={(e) => setTenAgain(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={() => handleSave('ten')}
          >
            Save TEN leaders&apos; code
          </button>
        </div>
      )}

      {dflt && (
        <button type="button" className="btn btn-outline" onClick={() => setView('home')}>
          Not now
        </button>
      )}
    </div>
  );
}
