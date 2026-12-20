import React from 'react';

const SEGMENTS = [
  { href: '#gap', label: 'The problem' },
  { href: '#chain', label: 'The chain' },
  { href: '#engine', label: 'The engine' },
  { href: '#refusals', label: 'Refusals' },
  { href: '#readiness', label: 'Readiness' },
];

const BANDS = [
  { key: 'verified', name: 'VERIFIED', gloss: 'consistent, may clear' },
  { key: 'inspect', name: 'INSPECT', gloss: 'reading questioned' },
  { key: 'refer', name: 'REFER', gloss: 'escalate to a human' },
  { key: 'retake', name: 'RETAKE', gloss: 'recapture, not decide' },
];

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero__atmos" aria-hidden="true">
        <span className="hero__lamp" />
        <span className="hero__beam" />
        <span className="hero__cold" />
        <span className="hero__grain" />
        <span className="hero__vignette" />
        <span className="hero__surface" />
        <span className="hero__doc">
          <span className="hero__doc-rule hero__doc-rule--1" />
          <span className="hero__doc-rule hero__doc-rule--2" />
          <span className="hero__doc-rule hero__doc-rule--3" />
          <span className="hero__doc-photo" />
          <span className="hero__doc-mrz">
            L898902C36UTO7408122F1204159ZE184226B&lt;&lt;&lt;&lt;&lt;10
          </span>
        </span>
      </div>

      <div className="shell hero__shell">
        <div className="hero__top">
          <a className="hero__mark" href="#top">
            <span className="hero__mark-dot" aria-hidden="true" />
            Land Border Verify
          </a>
          <p className="hero__topmeta">
            <span>v0.1.0 · offline core</span>
            <a className="link-inline link-inline--plain" href="#readiness">
              What is not built
            </a>
          </p>
        </div>

        <div className="hero__body">
          <p className="hero__kicker">
            <span className="hero__kicker-line" aria-hidden="true" />
            Document · holder · record
          </p>

          <h1 id="hero-heading" className="hero__title">
            Prove the crossing.
            <span className="hero__title-last">Nothing more.</span>
          </h1>

          <p className="hero__lede">
            A land border post has two desks, a camera and unreliable power. It does not have
            fibre, a chip reader or a central register. This verifies the document, the holder and
            the crossing itself — <strong>and refuses to guess at intent.</strong>
          </p>

          <nav className="hero__bar" aria-label="Primary">
            {SEGMENTS.map((segment) => (
              <a className="hero__seg" key={segment.href} href={segment.href}>
                {segment.label}
              </a>
            ))}
          </nav>

          <ul className="hero__bands">
            {BANDS.map((band) => (
              <li className={`hero__band hero__band--${band.key}`} key={band.key}>
                <span className="hero__band-name">{band.name}</span>
                <span className="hero__band-gloss">{band.gloss}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="hero__ticker" aria-hidden="true">
          L898902C36UTO7408122F1204159ZE184226B&lt;&lt;&lt;&lt;&lt;10 ··· P&lt;UTOERIKSSON&lt;&lt;ANNA&lt;MARIA&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt; ··· L898902C36UTO7408122F1204159ZE184226B&lt;&lt;&lt;&lt;&lt;10 ···
          ICAO 9303 · 44 CHAR · 5 CHECK DIGITS · 0 NETWORK CALLS ···
        </p>
      </div>
    </section>
  );
}
