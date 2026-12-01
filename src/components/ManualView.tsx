import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FFM_MANUAL } from '../data/manualData';

const MN_FONTS = [0.95, 1.05, 1.18, 1.32];
const LS_PAGE = 'rc_manual_page_v2';
const LS_FONT = 'rc_manual_fs';

type ManualMode = 'cover' | 'toc' | 'page';

function readSavedPage(): number {
  try {
    const n = Number(localStorage.getItem(LS_PAGE) ?? '-1');
    return n >= 0 && n < FFM_MANUAL.pages.length ? n : -1;
  } catch {
    return -1;
  }
}

function readSavedFontIdx(): number {
  try {
    const i = Number(localStorage.getItem(LS_FONT) ?? '1');
    return i >= 0 && i < MN_FONTS.length ? i : 1;
  } catch {
    return 1;
  }
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const re = new RegExp(`(${escapeRegExp(query)})`, 'gi');
  const parts = text.split(re);
  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? <mark key={idx}>{part}</mark> : <span key={idx}>{part}</span>
      )}
    </>
  );
}

export function ManualView() {
  const [mode, setMode] = useState<ManualMode>('cover');
  const [pageIdx, setPageIdx] = useState<number>(() => Math.max(0, readSavedPage()));
  const [savedPage, setSavedPage] = useState<number>(() => readSavedPage());
  const [fontIdx, setFontIdx] = useState<number>(() => readSavedFontIdx());
  const [query, setQuery] = useState('');
  const [highlightQuery, setHighlightQuery] = useState('');
  const [animDir, setAnimDir] = useState<'fwd' | 'back'>('fwd');
  const [animTick, setAnimTick] = useState(0);

  const pageRef = useRef<HTMLDivElement | null>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  const totalPages = FFM_MANUAL.pages.length;

  const plainTexts = useMemo(() => {
    const parser = new DOMParser();
    return FFM_MANUAL.pages.map((p) => {
      const doc = parser.parseFromString(p.h, 'text/html');
      return (doc.body.textContent || '').replace(/\s+/g, ' ');
    });
  }, []);

  const goPage = useCallback(
    (idx: number, q = '', dir: 'fwd' | 'back' = 'fwd') => {
      const clamped = Math.max(0, Math.min(totalPages - 1, idx));
      setMode('page');
      setPageIdx(clamped);
      setHighlightQuery(q);
      setAnimDir(dir);
      setAnimTick((t) => t + 1);
      setSavedPage(clamped);
      try {
        localStorage.setItem(LS_PAGE, String(clamped));
      } catch {
        /* ignore */
      }
      window.scrollTo({ top: 0, behavior: q ? 'smooth' : 'auto' });
    },
    [totalPages]
  );

  const goNext = useCallback(() => {
    if (pageIdx < totalPages - 1) {
      goPage(pageIdx + 1, '', 'fwd');
    }
  }, [pageIdx, totalPages, goPage]);

  const goPrev = useCallback(() => {
    if (pageIdx === 0) {
      setMode('cover');
      setHighlightQuery('');
      window.scrollTo({ top: 0 });
      return;
    }
    goPage(pageIdx - 1, '', 'back');
  }, [pageIdx, goPage]);

  const cycleFont = () => {
    const next = (fontIdx + 1) % MN_FONTS.length;
    setFontIdx(next);
    try {
      localStorage.setItem(LS_FONT, String(next));
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    if (mode !== 'page') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mode, goNext, goPrev]);

  const currentPage = FFM_MANUAL.pages[pageIdx] || FFM_MANUAL.pages[0];
  const currentChapter = FFM_MANUAL.chapters[currentPage.c];
  const isOpener = pageIdx === currentChapter.p;

  const pageHtml = useMemo(() => {
    const opener = isOpener
      ? `<div class="mn-opener">${
          currentChapter.n ? `<div class="mn-opener-n">${currentChapter.n}</div>` : ''
        }<h1>${currentChapter.t}</h1></div>`
      : `<div class="mn-run">${
          currentChapter.n ? `${currentChapter.n} · ` : ''
        }${currentChapter.t}</div>`;
    return opener + currentPage.h;
  }, [isOpener, currentChapter, currentPage.h]);

  useEffect(() => {
    if (mode !== 'page' || !highlightQuery || !pageRef.current) return;
    const root = pageRef.current;
    const lq = highlightQuery.toLowerCase();
    const re = new RegExp(`(${escapeRegExp(highlightQuery)})`, 'gi');
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) {
      nodes.push(walker.currentNode as Text);
    }
    nodes.forEach((node) => {
      const val = node.nodeValue || '';
      if (val.toLowerCase().indexOf(lq) < 0) return;
      const frag = document.createDocumentFragment();
      const parts = val.split(re);
      parts.forEach((part, idx) => {
        if (!part) return;
        if (idx % 2 === 1) {
          const mark = document.createElement('mark');
          mark.textContent = part;
          frag.appendChild(mark);
        } else {
          frag.appendChild(document.createTextNode(part));
        }
      });
      node.parentNode?.replaceChild(frag, node);
    });
    const firstMark = root.querySelector('mark');
    if (firstMark) {
      const t = window.setTimeout(() => {
        firstMark.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 120);
      return () => window.clearTimeout(t);
    }
  }, [mode, pageIdx, highlightQuery, pageHtml]);

  const searchHits = useMemo(() => {
    const q = query.trim();
    if (q.length < 2) return null;
    const lq = q.toLowerCase();
    const hits: { i: number; at: number; t: string }[] = [];
    plainTexts.forEach((t, i) => {
      const at = t.toLowerCase().indexOf(lq);
      if (at > -1) hits.push({ i, at, t });
    });
    return { q, hits };
  }, [query, plainTexts]);

  return (
    <div
      className="mn-wrap main-narrow"
      style={{ '--mnfs': `${MN_FONTS[fontIdx]}rem` } as React.CSSProperties}
    >
      {mode === 'cover' && (
        <div className="mn-cover">
          <div className="c0">{FFM_MANUAL.cover[0] || ''}</div>
          <div className="c1">
            {FFM_MANUAL.cover[1] || ''} {FFM_MANUAL.cover[2] || ''}
          </div>
          <div className="c2">{FFM_MANUAL.cover[3] || 'OPERATIONS MANUAL'}</div>
          <div className="c3">{FFM_MANUAL.cover[4] || ''}</div>
          <div className="c4">{FFM_MANUAL.cover[5] || ''}</div>

          {savedPage > 0 && (
            <button
              type="button"
              className="btn btn-light"
              onClick={() => goPage(savedPage)}
            >
              Continue reading · page {savedPage + 1} of {totalPages}
            </button>
          )}
          <button
            type="button"
            className={`btn ${savedPage > 0 ? 'btn-line' : 'btn-light'}`}
            onClick={() => goPage(0)}
          >
            {savedPage > 0 ? 'Start from the beginning' : 'Start reading'}
          </button>
          <button
            type="button"
            className="btn btn-line"
            onClick={() => {
              setMode('toc');
              window.scrollTo({ top: 0 });
            }}
          >
            Contents &amp; search
          </button>
        </div>
      )}

      {mode === 'toc' && (
        <div>
          <div className="mn-top">
            <button
              type="button"
              className="mn-iconbtn"
              onClick={() => setMode(savedPage >= 0 || pageIdx > 0 ? 'page' : 'cover')}
            >
              ← Back
            </button>
            <div className="mn-title">Contents</div>
          </div>

          <div className="field mb-2">
            <input
              type="text"
              placeholder="Search the manual…"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {searchHits ? (
            searchHits.hits.length === 0 ? (
              <p className="text-[#5C7092] text-[0.85rem]">
                Nothing found for “{searchHits.q}”.
              </p>
            ) : (
              <div>
                <p className="text-[0.74rem] text-[#5C7092] my-1">
                  {searchHits.hits.length} page{searchHits.hits.length === 1 ? '' : 's'}
                </p>
                {searchHits.hits.slice(0, 40).map((h) => {
                  const ch = FFM_MANUAL.chapters[FFM_MANUAL.pages[h.i].c];
                  const from = Math.max(0, h.at - 50);
                  const snip = h.t.slice(from, h.at + searchHits.q.length + 90);
                  return (
                    <div
                      key={h.i}
                      onClick={() => goPage(h.i, searchHits.q)}
                      className="mn-hit"
                    >
                      <div className="t">
                        {ch.n ? `${ch.n} · ` : ''}
                        {ch.t}{' '}
                        <span className="text-[#5C7092] font-medium">· page {h.i + 1}</span>
                      </div>
                      <div className="s">
                        {from > 0 ? '…' : ''}
                        <HighlightedText text={snip} query={searchHits.q} />…
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <div>
              {FFM_MANUAL.chapters.map((c, i) => (
                <div key={`${c.n}-${c.p}`}>
                  <button
                    type="button"
                    className={`mn-toc-row mn-toc-ch${i === currentPage.c ? ' cur' : ''}`}
                    onClick={() => goPage(c.p)}
                  >
                    {c.n && <small>{c.n}</small>}
                    {c.t}
                  </button>
                  {FFM_MANUAL.toc
                    .filter((t) => t.c === i)
                    .map((t, subIdx) => (
                      <button
                        key={`${t.t}-${subIdx}`}
                        type="button"
                        className="mn-toc-row mn-toc-sub"
                        onClick={() => goPage(t.p)}
                      >
                        {t.t}
                      </button>
                    ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {mode === 'page' && (
        <div>
          <div className="mn-top">
            <button
              type="button"
              className="mn-iconbtn"
              onClick={() => {
                setMode('toc');
                window.scrollTo({ top: 0 });
              }}
              aria-label="Contents"
            >
              ☰ Contents
            </button>
            <div className="mn-title">FFM Operations Manual</div>
            <button
              type="button"
              className="mn-iconbtn"
              onClick={cycleFont}
              aria-label="Text size"
            >
              Aa
            </button>
          </div>

          <div className="mn-progress">
            <div style={{ width: `${Math.round(((pageIdx + 1) / totalPages) * 100)}%` }} />
          </div>

          <div
            key={`${pageIdx}-${animTick}`}
            ref={pageRef}
            className="mn-page mn-anim"
            style={
              { '--mndir': animDir === 'back' ? '-12px' : '12px' } as React.CSSProperties
            }
            onTouchStart={(e) => {
              const target = e.target as HTMLElement | null;
              if (target?.closest('.mn-tbl')) {
                touchRef.current = null;
                return;
              }
              const t = e.changedTouches[0];
              touchRef.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
              if (!touchRef.current) return;
              const t = e.changedTouches[0];
              const dx = t.clientX - touchRef.current.x;
              const dy = t.clientY - touchRef.current.y;
              touchRef.current = null;
              if (Math.abs(dx) > 70 && Math.abs(dy) < 55) {
                if (dx < 0) goNext();
                else goPrev();
              }
            }}
            dangerouslySetInnerHTML={{ __html: pageHtml }}
          />

          <div className="mn-foot">
            <button type="button" className="btn btn-outline" onClick={goPrev}>
              ‹ {pageIdx === 0 ? 'Cover' : 'Previous'}
            </button>
            <div className="mn-count">
              {pageIdx + 1} / {totalPages}
            </div>
            {pageIdx === totalPages - 1 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setMode('toc');
                  window.scrollTo({ top: 0 });
                }}
              >
                Contents
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={goNext}>
                Next ›
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
