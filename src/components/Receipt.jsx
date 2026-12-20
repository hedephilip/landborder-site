import React from 'react';

const STEPS = [
  {
    n: '1',
    caption: 'Calibrate lane thresholds from labelled pairs',
    rows: [
      ['pairs', '120 genuine / 120 impostor'],
      ['threshold', '0.9461'],
      ['measured FAR', '5.0000%'],
      ['measured FRR', '14.1667%'],
    ],
  },
  {
    n: '2',
    caption: 'Valid document, consistent capture',
    verdict: { band: 'VERIFIED', action: 'CLEAR' },
  },
  {
    n: '3',
    caption: 'Different person, valid document',
    verdict: { band: 'INSPECT', action: 'INSPECT' },
  },
  {
    n: '4',
    caption: 'Tampered document (1 character changed)',
    verdict: { band: 'REFER', action: 'ESCALATE_DOCUMENT' },
  },
  {
    n: '5',
    caption: 'Camera frozen or looping',
    verdict: { band: 'REFER', action: 'ESCALATE_FEED' },
  },
];

export default function Receipt() {
  return (
    <figure style={{ margin: 0 }}>
      <div className="receipt">
        <div className="receipt__head">
          <span className="slug">Demo output · synthetic fixtures</span>
          <span className="data-small" style={{ color: 'var(--ink-secondary)' }}>
            policy.decide()
          </span>
        </div>
        <div className="receipt__steps">
          {STEPS.map((step) => (
            <div className="receipt__step" key={step.n}>
              <span className="receipt__num">{step.n}</span>
              <div className="receipt__body">
                <p className="receipt__caption">{step.caption}</p>
                {step.rows ? (
                  <div className="receipt__rows">
                    {step.rows.map(([label, value]) => (
                      <div className="receipt__rowline" key={label}>
                        <span className="receipt__label">{label}</span>
                        <span className="receipt__value">{value}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
                {step.verdict ? (
                  <div className="receipt__verdict">
                    <span className="receipt__arrow" aria-hidden="true">
                      →
                    </span>
                    <span
                      className="band-label"
                      style={{ color: `var(--band-${step.verdict.band.toLowerCase()})` }}
                    >
                      {step.verdict.band}
                    </span>
                    <span className="receipt__action">{step.verdict.action}</span>
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="receipt__note">
        Synthetic fixtures, not an accuracy claim. The number that matters is the one your lane
        measures.
      </figcaption>
    </figure>
  );
}
