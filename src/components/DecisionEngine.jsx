import React, { useEffect, useRef, useState } from 'react';
import { BAND_GLOSS, FIXTURE, RULES, decide } from '../lib/policy.js';

function Segmented({ legend, name, value, options, onChange, hint }) {
  return (
    <div className="control">
      <p className="control__name" id={`${name}-label`}>
        {legend}
      </p>
      <div className="segmented" role="group" aria-labelledby={`${name}-label`}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className="segmented__option"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="control__hint">{hint}</p>
    </div>
  );
}

function Slider({ legend, name, value, min, max, step, onChange, hint, format, marker }) {
  const id = `${name}-input`;
  const span = max - min;
  const markerPosition = marker === undefined ? null : (marker - min) / span;
  return (
    <div className="control">
      <div className="control__legend">
        <label className="control__name" htmlFor={id}>
          {legend}
        </label>
        <span className="control__value">{format(value)}</span>
      </div>
      <div className="range__rail">
        <input
          id={id}
          className="range"
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={`${legend} ${format(value)}`}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        {markerPosition !== null ? (
          <span
            className="range__marker"
            aria-hidden="true"
            style={{ left: `calc(10px + (100% - 20px) * ${markerPosition})` }}
          />
        ) : null}
      </div>
      <p className="control__hint">{hint}</p>
    </div>
  );
}

export default function DecisionEngine() {
  const [ev, setEv] = useState(FIXTURE);
  const [announced, setAnnounced] = useState('');
  const result = decide(ev);
  const previous = useRef(`${result.band}|${result.action}`);

  useEffect(() => {
    const key = `${result.band}|${result.action}`;
    if (previous.current === key) return undefined;
    previous.current = key;
    const timer = setTimeout(() => {
      setAnnounced(`${result.band}. ${result.action}. ${result.operatorText}`);
    }, 400);
    return () => clearTimeout(timer);
  }, [result.band, result.action, result.operatorText]);

  const bandClass = result.band.toLowerCase();
  const identityFired = result.ruleId === '06';
  const comparison = `${ev.match >= ev.threshold ? '≥' : '<'}`;

  const set = (patch) => setEv((current) => ({ ...current, ...patch }));

  return (
    <div className="engine">
      <div className="engine__panel">
        <Segmented
          legend="Capture quality"
          name="quality"
          value={ev.qualityPassed ? 'pass' : 'fail'}
          options={[
            { value: 'pass', label: 'Pass' },
            { value: 'fail', label: 'Fail' },
          ]}
          onChange={(v) => set({ qualityPassed: v === 'pass' })}
          hint="An unreadable capture returns an instruction instead of a decision."
        />

        <Segmented
          legend="Camera integrity"
          name="feed"
          value={ev.feedAlarm ? 'alarm' : 'pass'}
          options={[
            { value: 'pass', label: 'Pass' },
            { value: 'alarm', label: 'Alarm' },
          ]}
          onChange={(v) => set({ feedAlarm: v === 'alarm' })}
          hint="Freeze, loop replay, occlusion or timestamp regression."
        />

        <Segmented
          legend="Document checksum"
          name="checksum"
          value={ev.checksumPassed ? 'pass' : 'fail'}
          options={[
            { value: 'pass', label: 'Pass' },
            { value: 'fail', label: 'Fail' },
          ]}
          onChange={(v) => set({ checksumPassed: v === 'pass' })}
          hint="Field and composite check digits recomputed over the MRZ."
        />

        <Segmented
          legend="OCR agreement"
          name="ocr"
          value={ev.ocrDisagrees ? 'disagree' : 'agree'}
          options={[
            { value: 'agree', label: 'Agree' },
            { value: 'disagree', label: 'Disagree' },
          ]}
          onChange={(v) => set({ ocrDisagrees: v === 'disagree' })}
          hint="Two passes over the same photograph returning different text."
        />

        <Segmented
          legend="Document image anomaly"
          name="anomaly"
          value={ev.anomaly ? 'present' : 'none'}
          options={[
            { value: 'none', label: 'None' },
            { value: 'present', label: 'Present' },
          ]}
          onChange={(v) => set({ anomaly: v === 'present' })}
          hint="Portrait substitution, ghost image or screen replay."
        />

        <Slider
          legend="Face match score"
          name="match"
          value={ev.match}
          min={0}
          max={1}
          step={0.001}
          onChange={(v) => set({ match: v })}
          format={(v) => v.toFixed(3)}
          marker={ev.threshold}
          hint="Similarity between the live capture and the documentary portrait."
        />

        <Slider
          legend="Lane threshold"
          name="threshold"
          value={ev.threshold}
          min={0.55}
          max={0.95}
          step={0.001}
          onChange={(v) => set({ threshold: v })}
          format={(v) => v.toFixed(3)}
          hint="Derived per lane from labelled pairs. The floor of 0.55 cannot be overridden."
        />

        <div className="engine__reset">
          <button type="button" className="btn btn--secondary" onClick={() => setEv(FIXTURE)}>
            Reset to fixture
          </button>
        </div>
      </div>

      <div className="output">
        <p className="slug">Decision</p>

        <div className={`band-field band-field--${bandClass}`}>
          <span className="band-field__word">{result.band}</span>
          <span className="band-field__gloss">{BAND_GLOSS[result.band]}</span>
        </div>

        <div className="opgrid">
          <div className="opgrid__cell">
            <span className="opgrid__label">Action</span>
            <span className="opgrid__value">{result.action}</span>
          </div>
          <div className="opgrid__cell">
            <span className="opgrid__label">Rule</span>
            <span className="opgrid__value">{result.ruleId}</span>
          </div>
        </div>

        <p className="operator">{result.operatorText}</p>

        <p className={`compare${identityFired ? ' compare--active' : ''}`}>
          score {ev.match.toFixed(3)} {comparison} threshold {ev.threshold.toFixed(3)}
        </p>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announced}
        </p>

        <div className="rule-order">
          <div className="rule-order__head">
            <span className="slug">Evaluation order</span>
            <span className="slug">Returns</span>
          </div>
          {RULES.map((rule) => {
            const isActive = rule.id === result.ruleId;
            return (
              <div
                key={rule.id}
                className={`rule-row${isActive ? ' rule-row--active' : ''}`}
                aria-current={isActive ? 'true' : undefined}
              >
                <span className="rule-row__num">{rule.id}</span>
                <span className="rule-row__name">
                  {rule.name}
                  {isActive ? <span className="rule-row__flag">Active</span> : null}
                </span>
                <span className="rule-row__band">
                  {rule.outcome === 'mixed' ? (
                    <span className="slug">varies</span>
                  ) : (
                    <span
                      className={`stamp stamp--${rule.outcome.toLowerCase()} band-label`}
                    >
                      {rule.outcome}
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
