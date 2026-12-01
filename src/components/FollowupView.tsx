import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BANK_PLACEHOLDERS,
  BANK_TYPES,
  STARTER_MESSAGES,
  WEEKDAYS,
} from '../config/constants';
import { useApp } from '../context/AppContext';
import {
  cleanTime,
  saveMeetings,
  saveRecord,
  sessionBank,
  sessionSent,
  submitToAppsScript,
  updateCachedLiveData,
} from '../services/storage';
import type { BankMessage, ScheduledMessageItem, SendLogRecord } from '../types';
import {
  bankByType,
  bankTypeLabel,
  buildSchedule,
  csvToBlocks,
  dedupeSendLog,
  detectMode,
  fillTemplate,
  firstNameOf,
  fmtDayTime,
  fmtLongDate,
  fmtSpan,
  hashStr,
  isBankActive,
  latestById,
  meetingList,
  nextMeetingDate,
  normBody,
  parseBulkMessages,
  readDocxText,
  sendKey,
  unresolvedTokens,
  waNumber,
} from '../utils/followup';

type FuTab = 'due' | 'upcoming' | 'sent' | 'bank' | 'schedule';

interface ImportItem {
  type: string;
  body: string;
  dup: boolean;
  include: boolean;
}

interface ImportState {
  text: string;
  items: ImportItem[];
  mode: 'blank' | 'line' | null;
  defaultType: string;
  source: 'text' | 'docx' | 'csv';
  skipped: number;
}

interface FuQueue {
  keys: string[];
  idx: number;
  sent: number;
  skipped: number;
  opened: boolean;
  auto: boolean;
}

interface MeetingDraft {
  key: string;
  name: string;
  weekday: number;
  time: string;
  remind: boolean;
  eveAt: string;
  dayAt: string;
}

function fuGroupKey(it: ScheduledMessageItem): string {
  return it.type + '|' + (it.meeting ? it.meeting.key : '');
}

function fuGroupLabel(it: ScheduledMessageItem): string {
  if (it.type === 'appreciation' || !it.meeting) return bankTypeLabel(it.type);
  const day = it.meetingDate
    ? new Date(it.meetingDate).toLocaleDateString('en-GB', { weekday: 'long' })
    : '';
  return `${bankTypeLabel(it.type)} · ${it.meeting.key}${day ? ` (${day})` : ''}`;
}

export function FollowupView() {
  const {
    user,
    liveData,
    refreshLiveData,
    canManageBank,
    inUserScope,
    scopeLabel,
    formatLoggedBy,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<FuTab>('due');
  const [now, setNow] = useState(() => Date.now());
  const [fuOpened, setFuOpened] = useState<Set<string>>(() => new Set());
  const [fuShift, setFuShift] = useState<Record<string, number>>({});
  const [fuEdits, setFuEdits] = useState<Record<string, string>>({});
  const [fuEditing, setFuEditing] = useState<string | null>(null);
  const [fuEditBoxText, setFuEditBoxText] = useState('');
  const [fuQueue, setFuQueue] = useState<FuQueue | null>(null);

  const [bankFilter, setBankFilter] = useState<string>('all');
  const [bankEditing, setBankEditing] = useState<string | null>(null);
  const [bkType, setBkType] = useState<string>('appreciation');
  const [bkBody, setBkBody] = useState<string>('');
  const bkTextRef = useRef<HTMLTextAreaElement | null>(null);

  const [importState, setImportState] = useState<ImportState | null>(null);
  const [scheduleDraft, setScheduleDraft] = useState<MeetingDraft[]>(() =>
    meetingList().map((m) => ({ ...m }))
  );

  const [loading, setLoading] = useState(!liveData);

  useEffect(() => {
    refreshLiveData(false)
      .then(() => {
        setScheduleDraft(meetingList().map((m) => ({ ...m })));
        setNow(Date.now());
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshLiveData]);

  const bankMessages = useMemo(() => liveData?.bankMessages || [], [liveData?.bankMessages]);
  const sendLog = useMemo(() => liveData?.sendLog || [], [liveData?.sendLog]);

  const fuItems = useMemo(() => {
    if (!liveData) return [];
    return buildSchedule(liveData.firstTimers || [], sendLog, now, user);
  }, [liveData, sendLog, now, user]);

  const dueList = useMemo(
    () =>
      fuItems
        .filter((i) => i.status === 'due' || i.status === 'overdue')
        .sort(
          (a, b) =>
            (a.status === 'overdue' ? 0 : 1) - (b.status === 'overdue' ? 0 : 1) ||
            a.at - b.at
        ),
    [fuItems]
  );

  const upcomingList = useMemo(
    () =>
      fuItems
        .filter((i) => i.status === 'upcoming')
        .sort((a, b) => a.at - b.at),
    [fuItems]
  );

  const scopedSent = useMemo(
    () =>
      sendLog
        .filter((s) => inUserScope(s))
        .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))
        .slice(0, 80),
    [sendLog, inUserScope]
  );

  const fuMessageFor = (
    it: ScheduledMessageItem,
    ignoreEdit = false
  ): { id: string; text: string; count: number; edited: boolean } | null => {
    const list = bankByType(bankMessages, it.type);
    if (!list.length) return null;
    const m = list[(hashStr(it.key) + (fuShift[it.key] || 0)) % list.length];
    const edited = !ignoreEdit && fuEdits[it.key] != null;
    return {
      id: m.id,
      text: edited
        ? fuEdits[it.key]
        : fillTemplate(m.body, it.person, user.name, {
            meeting: it.meeting,
            meetingDate: it.meetingDate,
          }),
      count: list.length,
      edited,
    };
  };

  const fuReady = (it: ScheduledMessageItem) => {
    const msg = fuMessageFor(it);
    return Boolean(
      msg &&
        !unresolvedTokens(msg.text).length &&
        it.person.phone &&
        (it.status === 'due' || it.status === 'overdue')
    );
  };

  const fuGroups = useMemo(() => {
    const order: string[] = [];
    const by: Record<string, { key: string; label: string; items: ScheduledMessageItem[] }> = {};
    dueList.forEach((it) => {
      const k = fuGroupKey(it);
      if (!by[k]) {
        by[k] = { key: k, label: fuGroupLabel(it), items: [] };
        order.push(k);
      }
      by[k].items.push(it);
    });
    return order.map((k) => by[k]);
  }, [dueList]);

  const handleSetTab = (next: FuTab) => {
    setTab(next);
    setBankEditing(null);
    setImportState(null);
    setFuQueue(null);
    setFuEditing(null);
    if (next === 'schedule') {
      setScheduleDraft(meetingList().map((m) => ({ ...m })));
    }
  };

  const fuWhen = (it: ScheduledMessageItem) => {
    if (it.type === 'appreciation') {
      const left = it.deadline - now;
      return left < 0
        ? `Overdue by ${fmtSpan(-left)} · registered ${fmtDayTime(it.at)}`
        : `Registered ${fmtDayTime(it.at)} · send within ${fmtSpan(left)}`;
    }
    return `Scheduled for ${fmtDayTime(it.at)} · ${
      it.meeting ? `${it.meeting.key} meeting` : 'meeting'
    }: ${it.meetingDate ? fmtLongDate(it.meetingDate) : ''}`;
  };

  const markSent = (key: string, quiet = false) => {
    const it = fuItems.find((i) => i.key === key);
    if (!it) return;
    const msg = fuMessageFor(it);
    const rec: SendLogRecord = {
      phone: it.person.phone,
      fullName: it.person.fullName || '',
      branch: it.person.branch || '',
      ten: it.person.ten || '',
      type: it.type,
      occurrence: it.occurrence,
      status: 'Sent',
      sentBy: formatLoggedBy(),
      scheduledFor: String(it.at),
      messageId: msg ? msg.id : '',
      savedAt: Date.now(),
    };
    submitToAppsScript('sendLog', rec);
    saveRecord('sendlog', rec);
    sessionSent.set(sendKey(rec.phone, rec.type, rec.occurrence), rec);
    updateCachedLiveData((prev) => ({
      ...prev,
      sendLog: dedupeSendLog([prev.sendLog || [], [rec]]),
    }));
    setFuOpened((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
    if (!quiet) {
      showToast('Marked as sent ✓', 'success');
      refreshLiveData(false).catch(() => {});
    }
  };

  const openWaForItem = (it: ScheduledMessageItem) => {
    const msg = fuMessageFor(it);
    if (!msg || unresolvedTokens(msg.text).length) return;
    if (!it.person.phone) {
      showToast('No phone number for this person.', 'error');
      return;
    }
    window.open(
      `https://wa.me/${waNumber(it.person.phone)}?text=${encodeURIComponent(msg.text)}`,
      '_blank',
      'noopener'
    );
  };

  const handleFuSendSingle = (key: string) => {
    const it = fuItems.find((i) => i.key === key);
    if (!it) return;
    openWaForItem(it);
    setFuOpened((prev) => new Set(prev).add(key));
  };

  const handleStartQueue = (groupKey: string) => {
    const keys = dueList
      .filter((it) => fuReady(it) && (groupKey === 'all' || fuGroupKey(it) === groupKey))
      .map((it) => it.key);
    if (!keys.length) return;
    setFuQueue({ keys, idx: 0, sent: 0, skipped: 0, opened: false, auto: false });
    setFuEditing(null);
  };

  const handleQueueOpenCurrent = () => {
    if (!fuQueue) return;
    const it = fuItems.find((i) => i.key === fuQueue.keys[fuQueue.idx]);
    if (!it) return;
    openWaForItem(it);
    setFuQueue((prev) => (prev ? { ...prev, opened: true } : null));
    setFuEditing(null);
  };

  const handleQueueNext = (mark: boolean) => {
    if (!fuQueue) return;
    const key = fuQueue.keys[fuQueue.idx];
    if (mark) markSent(key, true);
    const nextIdx = fuQueue.idx + 1;
    const nextKey = fuQueue.keys[nextIdx];
    const nextItem = nextKey ? fuItems.find((i) => i.key === nextKey) : undefined;
    let opened = false;
    if (nextItem && fuQueue.auto) {
      openWaForItem(nextItem);
      opened = true;
    }
    setFuEditing(null);
    setFuQueue({
      keys: fuQueue.keys,
      idx: nextIdx,
      sent: fuQueue.sent + (mark ? 1 : 0),
      skipped: fuQueue.skipped + (mark ? 0 : 1),
      opened,
      auto: fuQueue.auto,
    });
  };

  const handleQueueClose = () => {
    setFuQueue(null);
    refreshLiveData(false).catch(() => {});
  };

  const startInlineEdit = (it: ScheduledMessageItem, currentText: string) => {
    setFuEditing(it.key);
    setFuEditBoxText(currentText);
  };

  const saveInlineEdit = (it: ScheduledMessageItem) => {
    const v = fuEditBoxText.trim();
    if (!v) {
      showToast('The message can’t be empty.', 'error');
      return;
    }
    const original = fuMessageFor(it, true)?.text;
    setFuEdits((prev) => {
      const next = { ...prev };
      if (v === original) delete next[it.key];
      else next[it.key] = v;
      return next;
    });
    setFuEditing(null);
  };

  const resetInlineEdit = (key: string) => {
    setFuEdits((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setFuEditing(null);
  };

  /* ---------------- Message Bank Handlers ---------------- */
  const newBankId = () =>
    'bm-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);

  const persistBank = (recs: BankMessage[]) => {
    recs.forEach((r) => {
      sessionBank.set(r.id, r);
      saveRecord('bankmsg', r);
    });
    updateCachedLiveData((prev) => ({
      ...prev,
      bankMessages: latestById([prev.bankMessages || [], recs]),
    }));
    if (recs.length === 1) submitToAppsScript('bankMessage', recs[0]);
    else submitToAppsScript('bankMessages', { items: recs });
    refreshLiveData(false).catch(() => {});
  };

  const openBankEditor = (id: string) => {
    setBankEditing(id);
    setImportState(null);
    if (id === 'new') {
      setBkType('appreciation');
      setBkBody('');
    } else {
      const cur = bankMessages.find((m) => m.id === id);
      setBkType(cur?.type || 'appreciation');
      setBkBody(cur?.body || '');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInsertPlaceholder = (placeholder: string) => {
    const ta = bkTextRef.current;
    if (!ta) {
      setBkBody((prev) => prev + placeholder);
      return;
    }
    const s = ta.selectionStart ?? bkBody.length;
    const e = ta.selectionEnd ?? s;
    const updated = bkBody.slice(0, s) + placeholder + bkBody.slice(e);
    setBkBody(updated);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + placeholder.length, s + placeholder.length);
    });
  };

  const handleSaveBankMessage = () => {
    const body = bkBody.trim();
    if (!body) {
      showToast('Type the message first.', 'error');
      return;
    }
    const cur = bankEditing === 'new' ? null : bankMessages.find((m) => m.id === bankEditing);
    const dup = bankMessages.find(
      (m) =>
        m.type === bkType &&
        normBody(m.body) === normBody(body) &&
        (!cur || m.id !== cur.id)
    );
    if (dup) {
      showToast('That message is already in the bank.', 'error');
      return;
    }
    persistBank([
      {
        id: cur ? cur.id : newBankId(),
        type: bkType,
        body,
        active: cur ? cur.active || 'Yes' : 'Yes',
        addedBy: cur ? cur.addedBy || formatLoggedBy() : formatLoggedBy(),
        savedAt: Date.now(),
      },
    ]);
    setBankEditing(null);
    showToast('Message saved ✓', 'success');
  };

  const handleToggleBankActive = (m: BankMessage) => {
    persistBank([
      {
        ...m,
        active: isBankActive(m) ? 'No' : 'Yes',
        savedAt: Date.now(),
      },
    ]);
  };

  /* ---------------- Import Handlers ---------------- */
  const openImport = () => {
    setImportState({
      text: '',
      items: [],
      mode: null,
      defaultType: 'appreciation',
      source: 'text',
      skipped: 0,
    });
    setBankEditing(null);
  };

  const runImportRead = (
    textVal: string,
    defaultType: string,
    source: ImportState['source'],
    forcedMode?: 'blank' | 'line'
  ) => {
    if (!textVal.trim()) {
      showToast('Nothing to read yet — upload a file or type some messages.', 'error');
      return;
    }
    const mode = forcedMode || (source === 'csv' ? 'blank' : detectMode(textVal));
    const seen = new Set<string>();
    const parsed = parseBulkMessages(textVal, defaultType, mode);
    const skipped = parsed.filter((x) => x.type === 'acknowledgment').length;
    const items: ImportItem[] = parsed
      .filter((x) => x.type !== 'acknowledgment')
      .map((x) => {
        const dup =
          bankMessages.some(
            (b) => b.type === x.type && normBody(b.body) === normBody(x.body)
          ) || seen.has(x.type + '|' + normBody(x.body));
        seen.add(x.type + '|' + normBody(x.body));
        return { ...x, dup, include: !dup };
      });
    setImportState({
      text: textVal,
      defaultType,
      source,
      mode,
      skipped,
      items,
    });
  };

  const handlePickImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files && e.target.files[0];
    if (!f || !importState) return;
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    try {
      let text = '';
      let source: ImportState['source'] = 'text';
      if (ext === 'docx') {
        text = await readDocxText(f);
        source = 'docx';
      } else if (ext === 'csv') {
        text = csvToBlocks(await f.text());
        source = 'csv';
      } else if (ext === 'txt' || ext === 'md') {
        text = await f.text();
        source = 'text';
      } else {
        showToast(
          'Please choose a .docx, .txt or .csv file. (Old .doc files: save as .docx first.)',
          'error'
        );
        return;
      }
      runImportRead(text, importState.defaultType, source);
    } catch (err) {
      showToast(String(err instanceof Error ? err.message : err), 'error');
    }
  };

  const handleSaveImport = () => {
    if (!importState) return;
    const picks = importState.items.filter((i) => i.include);
    if (!picks.length) return;
    const who = formatLoggedBy();
    const t = Date.now();
    persistBank(
      picks.map((p, i) => ({
        id: newBankId(),
        type: p.type,
        body: p.body,
        active: 'Yes',
        addedBy: who,
        savedAt: t + i,
      }))
    );
    setImportState(null);
    showToast(`${picks.length} message${picks.length === 1 ? '' : 's'} added ✓`, 'success');
  };

  /* ---------------- Schedule Save ---------------- */
  const handleSaveSchedule = () => {
    if (!user.isAdmin) return;
    const cleanedList = [];
    for (const m of scheduleDraft) {
      const time = cleanTime(m.time);
      const eveAt = cleanTime(m.eveAt);
      const dayAt = cleanTime(m.dayAt);
      if (!time || !eveAt || !dayAt) {
        showToast(`Fill in every time for ${m.key}.`, 'error');
        return;
      }
      cleanedList.push({
        key: m.key,
        weekday: Number(m.weekday),
        time,
        eveAt,
        dayAt,
        remind: m.remind,
      });
    }
    saveMeetings(cleanedList, user.name);
    showToast('Schedule saved ✓', 'success');
    refreshLiveData(true).catch(() => {});
  };

  const renderMessageBox = (
    it: ScheduledMessageItem,
    msg: NonNullable<ReturnType<typeof fuMessageFor>>,
    editable: boolean
  ) => {
    if (fuEditing === it.key) {
      return (
        <div>
          <textarea
            rows={6}
            value={fuEditBoxText}
            onChange={(e) => setFuEditBoxText(e.target.value)}
            autoFocus
          />
          <div className="flex gap-2 flex-wrap mt-2">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => saveInlineEdit(it)}
            >
              Save
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setFuEditing(null)}
            >
              Cancel
            </button>
            {msg.edited && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => resetInlineEdit(it.key)}
              >
                Back to original
              </button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div>
        <div
          className="fu-msg"
          onClick={editable ? () => startInlineEdit(it, msg.text) : undefined}
          style={editable ? { cursor: 'text' } : undefined}
        >
          {msg.text}
        </div>
        {editable ? (
          <div className="text-[0.72rem] text-[#5C7092] mt-1">
            Tap the message to edit it{msg.edited ? ' · edited' : ''}
          </div>
        ) : (
          msg.edited && <div className="text-[0.72rem] text-[#5C7092] mt-1">Edited</div>
        )}
      </div>
    );
  };

  const renderScheduledCard = (it: ScheduledMessageItem) => {
    const msg = fuMessageFor(it);
    const overdue = it.status === 'overdue';
    const upcoming = it.status === 'upcoming';
    const opened = fuOpened.has(it.key);
    const missing = msg ? unresolvedTokens(msg.text) : [];
    const editingThis = fuEditing === it.key;

    return (
      <div key={it.key} className="card !p-3.5 !mb-0 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="font-bold text-[#0B1E3D] break-words">
                {it.person.fullName || 'Unnamed'}
              </div>
              <div className="text-[0.76rem] text-[#5C7092] break-words">
                {it.person.branch || ''}
                {it.person.ten ? ` · ${it.person.ten}` : ''}
              </div>
            </div>
            <span
              className="pill"
              style={
                overdue ? { background: '#FDECEE', color: 'var(--danger)' } : undefined
              }
            >
              {overdue ? 'Overdue · ' : ''}
              {bankTypeLabel(it.type)}
            </span>
          </div>

          <div className="text-[0.76rem] text-[#5C7092] my-2">{fuWhen(it)}</div>

          {missing.length > 0 && (
            <div className="banner-warn !mt-0 !mb-2">
              <strong>Can&apos;t send yet.</strong> This message still contains{' '}
              {missing.join(', ')}. Set the meeting time under Follow-up Messages → Schedule, or
              pick another message.
            </div>
          )}

          {msg ? (
            renderMessageBox(it, msg, !upcoming && !opened)
          ) : (
            <div className="banner-warn !m-0">
              No active <strong>{bankTypeLabel(it.type)}</strong> message in the Message Bank yet.
            </div>
          )}
        </div>

        {!upcoming && !editingThis && (
          <div>
            {opened ? (
              <>
                <div className="text-[0.82rem] font-semibold text-[#0B1E3D] mt-3 mb-2">
                  Did you send it?
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => markSent(it.key)}
                  >
                    Yes, mark as sent
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      setFuOpened((prev) => {
                        const next = new Set(prev);
                        next.delete(it.key);
                        return next;
                      })
                    }
                  >
                    Not yet
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex gap-2 flex-wrap mt-3">
                  {msg && !missing.length && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleFuSendSingle(it.key)}
                    >
                      Send on WhatsApp
                    </button>
                  )}
                  {msg && msg.count > 1 && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setFuShift((prev) => ({ ...prev, [it.key]: (prev[it.key] || 0) + 1 }));
                        setFuEdits((prev) => {
                          const next = { ...prev };
                          delete next[it.key];
                          return next;
                        });
                      }}
                    >
                      Another message
                    </button>
                  )}
                </div>
                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={() => markSent(it.key)}
                    className="bg-transparent border-0 p-0 text-[0.76rem] text-[#5C7092] underline cursor-pointer"
                  >
                    Already sent it another way
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderQueueMode = () => {
    if (!fuQueue) return null;
    const total = fuQueue.keys.length;
    const currentKey = fuQueue.keys[fuQueue.idx];
    const it = currentKey ? fuItems.find((i) => i.key === currentKey) : undefined;

    if (!it) {
      return (
        <div className="main-narrow">
          <div className="card !p-4.5 text-center">
            <div className="text-[1.05rem] font-bold text-[#0B1E3D] mb-1.5">All done</div>
            <div className="text-[0.85rem] text-[#5C7092] mb-3.5">
              {fuQueue.sent} marked as sent
              {fuQueue.skipped ? ` · ${fuQueue.skipped} skipped (still in the list)` : ''}.
            </div>
            <button type="button" className="btn btn-primary" onClick={handleQueueClose}>
              Back to the list
            </button>
          </div>
        </div>
      );
    }

    const msg = fuMessageFor(it);
    const last = fuQueue.idx === total - 1;
    const editing = fuEditing === it.key;

    return (
      <div className="main-narrow">
        <div className="text-[0.78rem] text-[#5C7092] mb-1.5">
          {fuGroupLabel(it)} · {fuQueue.idx + 1} of {total}
        </div>
        <div className="h-1.5 rounded bg-[#DCE6F5] mb-3.5 overflow-hidden">
          <div
            className="h-full bg-[#1E5AA8] rounded transition-all"
            style={{ width: `${Math.round((fuQueue.idx / total) * 100)}%` }}
          />
        </div>

        <div className="card !p-3.5">
          <div className="font-bold text-[#0B1E3D]">{it.person.fullName || 'Unnamed'}</div>
          <div className="text-[0.76rem] text-[#5C7092] mb-2">
            {it.person.branch || ''}
            {it.person.ten ? ` · ${it.person.ten}` : ''}
          </div>

          {msg && renderMessageBox(it, msg, !fuQueue.opened)}

          {!editing && fuQueue.opened && (
            <p className="text-[0.76rem] text-[#5C7092] mt-2.5 mb-0">
              WhatsApp has opened for {firstNameOf(it.person)}. Send the message there, come back
              here, then tap below.
            </p>
          )}

          {!editing && (
            <>
              <div className="flex gap-2 flex-wrap mt-3">
                {fuQueue.opened ? (
                  <button
                    type="button"
                    className="btn btn-primary flex-1"
                    onClick={() => handleQueueNext(true)}
                  >
                    {last ? 'Sent ✓ — finish' : 'Sent ✓ — next person'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary flex-1"
                    onClick={handleQueueOpenCurrent}
                  >
                    Open WhatsApp
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-outline sm:w-auto flex-1"
                  onClick={() => handleQueueNext(false)}
                >
                  Skip
                </button>
              </div>
              <div className="mt-2.5 text-[0.76rem] flex gap-3">
                {fuQueue.opened && (
                  <button
                    type="button"
                    onClick={handleQueueOpenCurrent}
                    className="bg-transparent border-0 p-0 text-[#1E5AA8] underline cursor-pointer"
                  >
                    Open WhatsApp again
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleQueueClose}
                  className="bg-transparent border-0 p-0 text-[#1E5AA8] underline cursor-pointer"
                >
                  Stop here
                </button>
              </div>
            </>
          )}
        </div>

        <label className="flex items-start gap-2 mt-3 text-[0.78rem] text-[#5C7092] cursor-pointer">
          <input
            type="checkbox"
            checked={fuQueue.auto}
            onChange={(e) =>
              setFuQueue((prev) => (prev ? { ...prev, auto: e.target.checked } : null))
            }
            className="mt-0.5 w-4 h-4 accent-[#1E5AA8]"
          />
          <span>
            After I tap “Sent”, open the next chat straight away (skips reviewing the next message)
          </span>
        </label>
      </div>
    );
  };

  const tabs: [FuTab, string, number | null][] = [
    ['due', 'Due now', dueList.length],
    ['upcoming', 'Upcoming', upcomingList.length],
    ['sent', 'Sent', scopedSent.length],
    ['bank', 'Message Bank', bankMessages.length],
    ['schedule', 'Schedule', null],
  ];

  const allReadyCount = dueList.filter(fuReady).length;
  const noBank = BANK_TYPES.some((t) => bankByType(bankMessages, t.key).length === 0);

  const filteredBank = useMemo(
    () =>
      bankMessages
        .filter((m) => bankFilter === 'all' || m.type === bankFilter)
        .sort(
          (a, b) =>
            BANK_TYPES.findIndex((t) => t.key === a.type) -
              BANK_TYPES.findIndex((t) => t.key === b.type) ||
            (a.savedAt || 0) - (b.savedAt || 0)
        ),
    [bankMessages, bankFilter]
  );

  const bankPreviewText = useMemo(() => {
    if (!bkBody.trim()) return 'Your message will appear here.';
    const sample = {
      fullName: 'Grace Okoro',
      branch: user.isAdmin ? 'RC WARRI' : user.branch,
      ten: 'Grace TEN',
    };
    return fillTemplate(bkBody, sample, user.name, {
      meetingDate: nextMeetingDate(new Date()),
    });
  }, [bkBody, user.isAdmin, user.branch, user.name]);

  return (
    <div>
      <h2 className="section-title">Follow-up Messages</h2>
      <p className="section-sub">
        {user.isAdmin ? 'All Royal Chapters' : scopeLabel()} · messages from your Message Bank, on
        schedule
      </p>

      <div className="flex flex-wrap gap-2 mb-3.5">
        {tabs.map(([k, l, n]) => (
          <button
            key={k}
            type="button"
            className={`radio-opt chip-sm${tab === k ? ' selected' : ''}`}
            onClick={() => handleSetTab(k)}
          >
            {l}
            {n == null ? '' : ` (${n})`}
          </button>
        ))}
      </div>

      {loading && !liveData ? (
        <p className="text-[#5C7092] text-[0.85rem]">Loading…</p>
      ) : tab === 'bank' ? (
        <div>
          {canManageBank && !bankEditing && !importState && (
            <div className="flex gap-2 mb-3 flex-wrap">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => openBankEditor('new')}
              >
                + Add message
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={openImport}
              >
                Import / paste
              </button>
            </div>
          )}

          {!canManageBank && (
            <p className="text-[0.78rem] text-[#5C7092] mb-3 mt-0">
              Only the Cabinet and FFM leaders can add or edit messages. You can still use them when
              sending.
            </p>
          )}

          {bankEditing && (
            <div className="card main-narrow !mx-0">
              <h3 className="m-0 mb-3 text-[1rem] text-[#0B1E3D]">
                {bankEditing === 'new' ? 'Add a message' : 'Edit message'}
              </h3>
              <div className="field">
                <label htmlFor="bk_type">Type</label>
                <select
                  id="bk_type"
                  value={bkType}
                  onChange={(e) => setBkType(e.target.value)}
                >
                  {BANK_TYPES.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="bk_body">Message</label>
                <textarea
                  ref={bkTextRef}
                  id="bk_body"
                  rows={5}
                  placeholder="Hi {name}, we're so glad you joined us at {chapter}…"
                  value={bkBody}
                  onChange={(e) => setBkBody(e.target.value)}
                />
              </div>
              <div className="text-[0.72rem] text-[#5C7092] -mt-1.5 mb-2">
                Tap to insert — filled in automatically for each person:
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {BANK_PLACEHOLDERS.map(([p]) => (
                  <button
                    key={p}
                    type="button"
                    className="radio-opt !min-h-[34px] !py-1 !px-2.5 !text-[0.72rem]"
                    onClick={() => handleInsertPlaceholder(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="text-[0.7rem] text-[#5C7092] uppercase tracking-[0.06em] font-bold mb-1">
                Preview
              </div>
              <div className="fu-msg mb-3">{bankPreviewText}</div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleSaveBankMessage}
                >
                  Save message
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setBankEditing(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {importState && (
            <div className="card main-narrow !mx-0">
              <h3 className="m-0 mb-1.5 text-[1rem] text-[#0B1E3D]">Import messages</h3>
              <p className="m-0 mb-3.5 text-[0.78rem] text-[#5C7092] leading-relaxed">
                Upload a Word (.docx), text (.txt) or CSV file from your device, or paste/type
                below. Separate messages with a blank line (or put one per line). A heading such as{' '}
                <em>Acknowledgment</em> or <em>## Appreciation</em> sets the type for the messages
                after it.
              </p>

              <div className="field">
                <label htmlFor="im_file">Upload from device</label>
                <input
                  type="file"
                  id="im_file"
                  accept=".docx,.txt,.md,.csv,text/plain,text/csv"
                  onChange={handlePickImportFile}
                  className="text-[0.85rem] w-full"
                />
              </div>

              <div className="field">
                <label htmlFor="im_text">Or paste / type messages</label>
                <textarea
                  id="im_text"
                  rows={7}
                  placeholder={`Appreciation\nThank you for worshipping with us, {name}…\n\nEncouragement\nHi {name}, remember — God is with you…`}
                  value={importState.text}
                  onChange={(e) =>
                    setImportState((prev) =>
                      prev ? { ...prev, text: e.target.value } : null
                    )
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="im_type">Type for messages without a heading</label>
                <select
                  id="im_type"
                  value={importState.defaultType}
                  onChange={(e) =>
                    setImportState((prev) =>
                      prev ? { ...prev, defaultType: e.target.value } : null
                    )
                  }
                >
                  {BANK_TYPES.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    runImportRead(importState.text, importState.defaultType, importState.source)
                  }
                >
                  Read messages
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setImportState(null)}
                >
                  Cancel
                </button>
              </div>

              <div className="mt-3">
                <button
                  type="button"
                  onClick={() =>
                    runImportRead(STARTER_MESSAGES, importState.defaultType, 'text')
                  }
                  className="bg-transparent border-0 p-0 text-[0.8rem] font-semibold text-[#1E5AA8] underline cursor-pointer"
                >
                  Load the 10 starter messages →
                </button>
              </div>

              {importState.mode && (
                <div className="mt-4">
                  {importState.skipped > 0 && (
                    <div className="text-[0.76rem] text-[#5C7092] mb-2.5">
                      Skipped {importState.skipped} acknowledgment message
                      {importState.skipped === 1 ? '' : 's'} — acknowledgment is done in person, so no
                      message is used.
                    </div>
                  )}
                  {importState.items.length === 0 ? (
                    <p className="text-[0.82rem] text-[#5C7092]">
                      No messages found in that text.
                    </p>
                  ) : (
                    <>
                      <div className="font-bold text-[#0B1E3D] mb-2">
                        Found {importState.items.length} message
                        {importState.items.length === 1 ? '' : 's'}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        <button
                          type="button"
                          className={`radio-opt chip-sm${
                            importState.mode === 'blank' ? ' selected' : ''
                          }`}
                          onClick={() =>
                            runImportRead(
                              importState.text,
                              importState.defaultType,
                              importState.source,
                              'blank'
                            )
                          }
                        >
                          Blank line = new message
                        </button>
                        <button
                          type="button"
                          className={`radio-opt chip-sm${
                            importState.mode === 'line' ? ' selected' : ''
                          }`}
                          onClick={() =>
                            runImportRead(
                              importState.text,
                              importState.defaultType,
                              importState.source,
                              'line'
                            )
                          }
                        >
                          Each line = new message
                        </button>
                      </div>

                      {importState.items.map((it, idx) => (
                        <div
                          key={idx}
                          className="border-[1.5px] border-[#DCE6F5] rounded-xl p-2.5 mb-2"
                          style={{ opacity: it.include ? 1 : 0.55 }}
                        >
                          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            <input
                              type="checkbox"
                              checked={it.include}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setImportState((prev) => {
                                  if (!prev) return null;
                                  const nextItems = prev.items.map((x, j) =>
                                    j === idx ? { ...x, include: checked } : x
                                  );
                                  return { ...prev, items: nextItems };
                                });
                              }}
                              className="w-[18px] h-[18px] accent-[#1E5AA8]"
                            />
                            <select
                              value={it.type}
                              onChange={(e) => {
                                const newType = e.target.value;
                                setImportState((prev) => {
                                  if (!prev) return null;
                                  const nextItems = prev.items.map((x, j) => {
                                    if (j !== idx) return x;
                                    const dup = bankMessages.some(
                                      (b) =>
                                        b.type === newType &&
                                        normBody(b.body) === normBody(x.body)
                                    );
                                    return {
                                      ...x,
                                      type: newType,
                                      dup,
                                      include: dup ? false : x.include,
                                    };
                                  });
                                  return { ...prev, items: nextItems };
                                });
                              }}
                              className="!w-auto !min-h-[36px] !py-1.5 !pr-8 !pl-2.5 !text-[0.82rem] flex-1 min-w-[160px]"
                            >
                              {BANK_TYPES.map((t) => (
                                <option key={t.key} value={t.key}>
                                  {t.label}
                                </option>
                              ))}
                            </select>
                            {it.dup && (
                              <span
                                className="pill"
                                style={{ background: '#FFF4E6', color: '#8A5A11' }}
                              >
                                Already in bank
                              </span>
                            )}
                          </div>
                          <div className="fu-msg">{it.body}</div>
                        </div>
                      ))}

                      {(() => {
                        const n = importState.items.filter((i) => i.include).length;
                        return (
                          <button
                            type="button"
                            className="btn btn-primary mt-1"
                            disabled={n === 0}
                            onClick={handleSaveImport}
                          >
                            Add {n} message{n === 1 ? '' : 's'} to the bank
                          </button>
                        );
                      })()}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 mt-1.5 mb-3">
            <button
              type="button"
              className={`radio-opt chip-sm${bankFilter === 'all' ? ' selected' : ''}`}
              onClick={() => setBankFilter('all')}
            >
              All ({bankMessages.length})
            </button>
            {BANK_TYPES.map((t) => (
              <button
                key={t.key}
                type="button"
                className={`radio-opt chip-sm${bankFilter === t.key ? ' selected' : ''}`}
                onClick={() => setBankFilter(t.key)}
              >
                {t.label.replace('Meeting Reminder – ', 'Reminder · ')} (
                {bankMessages.filter((m) => m.type === t.key).length})
              </button>
            ))}
          </div>

          {filteredBank.length === 0 ? (
            <div className="empty-state">
              <div>
                No messages here yet.
                {canManageBank ? ' Add one or import a file.' : ''}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredBank.map((m) => {
                const active = isBankActive(m);
                return (
                  <div
                    key={m.id}
                    className="card !p-3.5 !mb-0 flex flex-col justify-between"
                    style={{ opacity: active ? 1 : 0.6 }}
                  >
                    <div>
                      <div className="flex justify-between gap-2 items-center mb-2">
                        <span className="pill">{bankTypeLabel(m.type)}</span>
                        {!active && (
                          <span
                            className="pill"
                            style={{ background: '#FFF4E6', color: '#8A5A11' }}
                          >
                            Inactive
                          </span>
                        )}
                      </div>
                      <div className="fu-msg">{m.body}</div>
                    </div>
                    {canManageBank && (
                      <div className="flex gap-2 mt-2.5">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openBankEditor(m.id)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleToggleBankActive(m)}
                        >
                          {active ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : tab === 'schedule' ? (
        <div className="main-narrow !mx-0">
          <p className="mt-0 mb-3 text-[0.78rem] text-[#5C7092] leading-relaxed">
            Set when each meeting starts. <strong>[time]</strong> and{' '}
            <strong>[meeting day]</strong> in your messages use these, and the reminder times
            decide when each reminder becomes due. Messages don’t carry a venue.
          </p>
          {!user.isAdmin && (
            <div className="banner-warn">Only the Cabinet can change these times.</div>
          )}
          {scheduleDraft.map((m, idx) => (
            <div key={m.key} className="card !p-3.5 !mb-3">
              <div className="font-bold text-[#0B1E3D]">
                {m.key}{' '}
                <span className="font-medium text-[#5C7092] text-[0.8rem]">
                  · {m.name || ''}
                </span>
              </div>
              <div className="row-2 mt-2.5">
                <div className="field !mb-0">
                  <label>Day</label>
                  <select
                    disabled={!user.isAdmin}
                    value={m.weekday}
                    onChange={(e) => {
                      const weekday = Number(e.target.value);
                      setScheduleDraft((prev) =>
                        prev.map((x, j) => (j === idx ? { ...x, weekday } : x))
                      );
                    }}
                  >
                    {WEEKDAYS.map((d, dIdx) => (
                      <option key={d} value={dIdx}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field !mb-0">
                  <label>Starts at</label>
                  <input
                    type="time"
                    disabled={!user.isAdmin}
                    value={m.time}
                    onChange={(e) => {
                      const time = e.target.value;
                      setScheduleDraft((prev) =>
                        prev.map((x, j) => (j === idx ? { ...x, time } : x))
                      );
                    }}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 mt-3 mb-2.5 text-[0.84rem]">
                <input
                  type="checkbox"
                  disabled={!user.isAdmin}
                  checked={m.remind}
                  onChange={(e) => {
                    const remind = e.target.checked;
                    setScheduleDraft((prev) =>
                      prev.map((x, j) => (j === idx ? { ...x, remind } : x))
                    );
                  }}
                  className="w-4 h-4 accent-[#1E5AA8]"
                />
                <span>
                  Send follow-up reminders for this meeting
                  {m.key === 'TEN' ? ' (only to converts who belong to a TEN)' : ''}
                </span>
              </label>

              <div className="row-2">
                <div className="field !mb-0">
                  <label>Day-before reminder at</label>
                  <input
                    type="time"
                    disabled={!user.isAdmin}
                    value={m.eveAt}
                    onChange={(e) => {
                      const eveAt = e.target.value;
                      setScheduleDraft((prev) =>
                        prev.map((x, j) => (j === idx ? { ...x, eveAt } : x))
                      );
                    }}
                  />
                </div>
                <div className="field !mb-0">
                  <label>Day-of reminder at</label>
                  <input
                    type="time"
                    disabled={!user.isAdmin}
                    value={m.dayAt}
                    onChange={(e) => {
                      const dayAt = e.target.value;
                      setScheduleDraft((prev) =>
                        prev.map((x, j) => (j === idx ? { ...x, dayAt } : x))
                      );
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
          {user.isAdmin && (
            <button type="button" className="btn btn-primary" onClick={handleSaveSchedule}>
              Save schedule
            </button>
          )}
        </div>
      ) : tab === 'sent' ? (
        scopedSent.length === 0 ? (
          <div className="empty-state">
            <div>Nothing marked as sent yet.</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {scopedSent.map((s, idx) => (
              <div key={`${s.phone}-${s.type}-${s.occurrence}-${idx}`} className="history-item !mb-0">
                <div className="min-w-0 flex-1">
                  <div className="who">{s.fullName || 'Unnamed'}</div>
                  <div className="meta">
                    {bankTypeLabel(s.type)} · {s.sentBy || ''}
                    {s.savedAt ? ` · ${fmtDayTime(s.savedAt)}` : ''}
                  </div>
                </div>
                <span
                  className="pill"
                  style={{ background: '#E6F6EC', color: 'var(--success)' }}
                >
                  Sent
                </span>
              </div>
            ))}
          </div>
        )
      ) : fuQueue && tab === 'due' ? (
        renderQueueMode()
      ) : (
        <div>
          {noBank && bankMessages.length < 1 && (
            <div className="banner-warn">
              <strong>Your Message Bank is empty.</strong> Add messages in the{' '}
              <button
                type="button"
                onClick={() => handleSetTab('bank')}
                className="bg-transparent border-0 p-0 text-[#1E5AA8] font-semibold underline cursor-pointer"
              >
                Message Bank
              </button>{' '}
              tab so they can be sent from here.
            </div>
          )}

          {tab === 'due' ? (
            dueList.length === 0 ? (
              <div className="empty-state">
                <div>No messages are due right now.</div>
              </div>
            ) : (
              <div>
                {allReadyCount > 1 && (
                  <button
                    type="button"
                    className="btn btn-primary mb-3.5"
                    onClick={() => handleStartQueue('all')}
                  >
                    Send all due messages ({allReadyCount})
                  </button>
                )}
                {fuGroups.map((g) => {
                  const ready = g.items.filter(fuReady).length;
                  return (
                    <div key={g.key} className="mb-4">
                      <div className="flex justify-between items-center gap-2.5 mt-4 mb-2">
                        <div className="font-bold text-[#0B1E3D] text-[0.9rem]">
                          {g.label}{' '}
                          <span className="text-[#5C7092] font-medium">({g.items.length})</span>
                        </div>
                        {ready > 1 && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleStartQueue(g.key)}
                          >
                            Send all {ready}
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {g.items.map(renderScheduledCard)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : upcomingList.length === 0 ? (
            <div className="empty-state">
              <div>Nothing scheduled ahead.</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {upcomingList.map(renderScheduledCard)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
