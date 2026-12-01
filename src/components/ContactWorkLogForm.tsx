import { useState } from 'react';
import { CALL_OUTCOMES, VISIT_OUTCOMES } from '../config/constants';
import { ymd } from '../utils/followup';

interface ContactWorkLogFormProps {
  kind: 'Call' | 'Visit';
  defaultFirstOutcome?: boolean;
  onSave: (payload: {
    kind: 'Call' | 'Visit';
    outcome: string;
    doneOn: string;
    note: string;
  }) => void;
  onCancel: () => void;
}

export function ContactWorkLogForm({
  kind,
  defaultFirstOutcome = false,
  onSave,
  onCancel,
}: ContactWorkLogFormProps) {
  const opts = kind === 'Call' ? CALL_OUTCOMES : VISIT_OUTCOMES;
  const today = ymd(new Date());
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = ymd(yesterdayDate);

  const [outcome, setOutcome] = useState(defaultFirstOutcome ? opts[0] : '');
  const [doneOn, setDoneOn] = useState(today);
  const [note, setNote] = useState('');

  const handlePickRelative = (daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    setDoneOn(ymd(d));
  };

  return (
    <div
      className="mt-3 bg-[#F4F8FD] rounded-xl p-3"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="font-bold text-[#0B1E3D] text-[0.88rem] mb-2">
        Log a {kind.toLowerCase()}
      </div>

      <div className="radio-group mb-2.5">
        {opts.map((o) => (
          <button
            key={o}
            type="button"
            className={`radio-opt chip-sm${outcome === o ? ' selected' : ''}`}
            onClick={() => setOutcome(o)}
          >
            {o}
          </button>
        ))}
      </div>

      <div className="text-[0.74rem] text-[#5C7092] mt-0.5 mb-1.5">
        When did it happen?
      </div>
      <div className="flex gap-2 items-center flex-wrap mb-2.5">
        <button
          type="button"
          className={`radio-opt chip-sm${doneOn === today ? ' selected' : ''}`}
          onClick={() => handlePickRelative(0)}
        >
          Today
        </button>
        <button
          type="button"
          className={`radio-opt chip-sm${doneOn === yesterday ? ' selected' : ''}`}
          onClick={() => handlePickRelative(1)}
        >
          Yesterday
        </button>
        <input
          type="date"
          max={today}
          value={doneOn}
          onChange={(e) => {
            const v = e.target.value;
            setDoneOn(/^\d{4}-\d{2}-\d{2}$/.test(v) && v <= today ? v : today);
          }}
          className="!w-auto !min-h-[38px] !py-1.5 !px-2.5 !text-[0.88rem]"
        />
      </div>

      <textarea
        rows={2}
        placeholder={kind === 'Call' || defaultFirstOutcome ? 'Note (optional)' : 'What happened? (optional)'}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="!min-h-[68px]"
      />

      <div className="flex gap-2 mt-2.5">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onSave({ kind, outcome, doneOn, note: note.trim() })}
        >
          Save
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
