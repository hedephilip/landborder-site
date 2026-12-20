import React, { useMemo, useRef, useState } from 'react';
import {
  TD3_CHECK_DIGITS,
  TD3_COMPOSITE_AT,
  TD3_SPECIMEN,
  evaluateLine,
  isValidChar,
} from '../lib/mrz.js';

const FEATURED = new Set([
  ...TD3_CHECK_DIGITS.map((d) => d.digitAt),
  TD3_COMPOSITE_AT,
]);

export default function CheckDigitExplorer() {
  const [chars, setChars] = useState(() => TD3_SPECIMEN.split(''));
  const inputs = useRef([]);

  const line = chars.join('');
  const evaluation = useMemo(() => evaluateLine(line), [line]);

  const focusAt = (index) => {
    const target = inputs.current[Math.max(0, Math.min(chars.length - 1, index))];
    if (target) target.focus();
  };

  const writeChars = (start, text) => {
    const next = [...chars];
    let cursor = start;
    for (const raw of text.toUpperCase()) {
      if (cursor >= next.length) break;
      if (!isValidChar(raw)) continue;
      next[cursor] = raw;
      cursor += 1;
    }
    setChars(next);
    focusAt(cursor);
  };

  const handleChange = (index, value) => {
    const raw = value.slice(-1).toUpperCase();
    if (raw === '') {
      const next = [...chars];
      next[index] = '<';
      setChars(next);
      return;
    }
    if (!isValidChar(raw)) return;
    const next = [...chars];
    next[index] = raw;
    setChars(next);
    focusAt(index + 1);
  };

  const handleKeyDown = (index, event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusAt(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusAt(index + 1);
    } else if (event.key === 'Backspace' && chars[index] === '<') {
      event.preventDefault();
      focusAt(index - 1);
    }
  };

  const handlePaste = (event) => {
    const text = event.clipboardData.getData('text');
    if (!text) return;
    event.preventDefault();
    writeChars(0, text.replace(/\s/g, ''));
  };

  const tokens = [
    ...evaluation.digits.map((d) => ({
      id: d.id,
      label: d.label,
      position: d.digitAt + 1,
      stated: d.stated,
      computed: d.computed,
      ok: d.ok,
    })),
    {
      id: '05',
      label: 'Composite',
      position: TD3_COMPOSITE_AT + 1,
      stated: evaluation.composite.stated,
      computed: evaluation.composite.computed,
      ok: evaluation.composite.ok,
    },
  ];

  const status = evaluation.valid
    ? 'Document valid'
    : `Document invalid, ${evaluation.failed} check digit${
        evaluation.failed === 1 ? '' : 's'
      } fail`;

  return (
    <div className="specimen">
      <p className="specimen__plain">{TD3_SPECIMEN}</p>

      <div className="cdgrid" role="group" aria-label="Line 2 characters, editable">
        {chars.map((char, index) => {
          const featured = FEATURED.has(index);
          const failsHere =
            featured &&
            ((index === TD3_COMPOSITE_AT && !evaluation.composite.ok) ||
              evaluation.digits.some((d) => d.digitAt === index && !d.ok));
          return (
            <input
              key={index}
              ref={(node) => {
                inputs.current[index] = node;
              }}
              className={`cdcell${featured ? ' cdcell--check' : ''}${
                failsHere ? ' cdcell--fail' : ''
              }`}
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={1}
              value={char}
              aria-label={`Character ${index + 1} of line 2${
                featured ? `, check digit position` : ''
              }`}
              onChange={(event) => handleChange(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={handlePaste}
              onFocus={(event) => event.target.select()}
            />
          );
        })}
      </div>

      <div className="tokens">
        {tokens.map((token) => (
          <div className="token" key={token.id}>
            <span className="token__id">{token.id}</span>
            <span className="token__label">{token.label}</span>
            <span className="token__meta">
              position {token.position} · stated {token.stated} · computed{' '}
              {token.computed === null ? '—' : token.computed}
            </span>
            <span
              className={`token__state token__state--${token.ok ? 'pass' : 'fail'}`}
            >
              {token.ok ? 'Pass' : 'Fail'}
            </span>
          </div>
        ))}
      </div>

      <p className="specimen__status" aria-live="polite">
        {status}
      </p>

      <p className="specimen__note">
        The composite digit covers character positions 1–10, 14–20 and 22–43. It deliberately
        excludes nationality and sex. Getting that span wrong rejects every valid passport — a
        defect this repository shipped once, and now guards with a test anchored on the published
        ICAO specimen.
      </p>
    </div>
  );
}
