import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

import Hero from './components/Hero.jsx';
import Receipt from './components/Receipt.jsx';
import DecisionEngine from './components/DecisionEngine.jsx';
import Chain from './components/Chain.jsx';
import CheckDigitExplorer from './components/CheckDigitExplorer.jsx';

const NAV = [
  { id: 'gap', label: 'The gap' },
  { id: 'rules', label: 'Rules' },
  { id: 'engine', label: 'Engine' },
  { id: 'chain', label: 'Chain' },
  { id: 'check-digits', label: 'Check digits' },
  { id: 'refusals', label: 'Refusals' },
  { id: 'readiness', label: 'Readiness' },
  { id: 'start', label: 'Start' },
];

const BAND_STYLE = {
  VERIFIED: 'var(--band-verified)',
  INSPECT: 'var(--band-inspect)',
  REFER: 'var(--band-refer)',
  RETAKE: 'var(--band-retake)',
};

const EVIDENCE = [
  { value: '120', label: 'tests, all passing' },
  { value: '0', label: 'outbound calls in the source' },
  { value: '4', label: 'decision bands' },
  { value: '6', label: 'ordered rules' },
];

const PAIRS = [
  {
    assumed: 'A chip reader',
    claim: 'No passive authentication.',
    reason:
      'Image forensics instead, and a knowingly weaker guarantee. The trade-off is written down rather than hidden behind a percentage.',
  },
  {
    assumed: 'A leased line',
    claim: 'No network at all.',
    reason:
      'Nothing in the source can open a socket, and a test fails the build the moment someone adds one. A proxy cannot be attacked because there is nothing to proxy.',
  },
  {
    assumed: 'A central register',
    claim: 'A local append-only ledger.',
    reason:
      'Hash-chained, verifiable with one command and no server. Any edit, insertion, deletion or reordering inside the file breaks the chain.',
  },
];

const RULES = [
  {
    id: '01',
    verb: 'unusable →',
    name: 'Capture',
    band: 'RETAKE',
    note:
      'An unreadable image is not evidence. The system returns an instruction, not a decision, and the officer is told what to fix.',
  },
  {
    id: '02',
    verb: 'alarm →',
    name: 'Camera integrity',
    band: 'REFER',
    note:
      'A perfect match from a frozen camera is worthless. Feed integrity outranks identity, so it is checked first.',
  },
  {
    id: '03',
    verb: 'contradicted →',
    name: 'Document',
    band: 'REFER',
    note: 'Any failed ICAO check digit. Note what check digits do not cover: names.',
  },
  {
    id: '04',
    verb: 'unreliable →',
    name: 'Reading',
    band: 'INSPECT',
    note:
      'If two OCR passes disagree, the fault may be in the reading rather than the document. Do not accuse a traveller of what your own software did.',
  },
  {
    id: '05',
    verb: 'anomaly →',
    name: 'Document image',
    band: 'INSPECT',
    note:
      'Substitution and screen-replay indicators are weaker evidence, so they earn a weaker band.',
  },
  {
    id: '06',
    verb: 'comparison →',
    name: 'Identity',
    band: 'VARIES',
    note:
      'Above the lane threshold it may clear; below it, an officer must look; below the refer band, it escalates.',
  },
];

const STAGES = [
  'Capture quality',
  'Feed integrity',
  'Document parse',
  'OCR agreement',
  'Image forensics',
  'Identity comparison',
  'Decision',
  'Ledger',
];

const BUILT = [
  'MRZ TD1, TD2 and TD3 with every ICAO check digit',
  'OCR front end with dual-pass agreement reporting',
  'Capture quality gate that refuses to decide',
  'Camera feed guard: freeze, loop, occlusion, defocus',
  'Per-lane threshold calibration with a hard floor',
  'Four-band decision policy with reason codes',
  'Hash-chained append-only ledger and asset manifest',
  'Data-provenance policy enforced in code, not prose',
  'Document forensics: substitution, ghost, screen replay',
  '120 tests, all passing, runnable on any machine',
  'AST audit that fails the build on any network import',
];

const GAPS = [
  {
    priority: 'P0',
    gap: 'Presentation-attack detection',
    consequence:
      'A printed photograph of the right person currently passes the live capture. This is the largest technical hole.',
  },
  {
    priority: 'P0',
    gap: 'An evaluated face embedding',
    consequence:
      'The bundled descriptor is a dependency-free reference implementation. It makes no accuracy claim and must be replaced before operational use.',
  },
  {
    priority: 'P0',
    gap: 'Ledger deletion anchor',
    consequence:
      'A hash chain catches edits, insertions and in-file deletions. It does not catch the absence of the whole file.',
  },
  {
    priority: 'P0',
    gap: 'DPIA, lawful basis, retention schedule, access matrix',
    consequence:
      'Necessary before a single real traveller is processed. Consent is not the right basis at a border; statutory authority plus necessity is.',
  },
  {
    priority: 'P1',
    gap: 'A second recogniser engine',
    consequence:
      'Agreement between two passes catches variance, not a systematic error both passes share.',
  },
  {
    priority: 'P1',
    gap: 'Live bias telemetry',
    consequence:
      'False accept and false reject rates must be reported per demographic group, not in aggregate.',
  },
  {
    priority: 'P1',
    gap: 'RTSP ingest, cross-platform CI, code signing',
    consequence:
      'Deployment engineering rather than research: reconnect handling, per-camera profiles, and a build you can install without a compiler.',
  },
];

const DEPLOY = [
  {
    term: 'Platform',
    desc: 'Pure Python with no platform-specific code, developed and tested on Windows. Python 3.10 or later. No GPU is required for the reference path.',
  },
  {
    term: 'Network',
    desc: 'There is no network capability at all — not a disabled feature, an absent one.',
  },
  {
    term: 'Calibration',
    desc: 'Thresholds are derived per lane from your own labelled pairs, and cannot be set below the safety floor.',
  },
  {
    term: 'Ledger',
    desc: 'Append-only JSONL with a SHA-256 chain. Anyone can recompute it offline and compare.',
  },
  {
    term: 'Data',
    desc: 'Images and biometric templates are refused in proof-of-concept mode and forbidden from persistence in shadow mode.',
  },
];

function useActiveSection() {
  const [active, setActive] = useState('');

  useEffect(() => {
    const nodes = NAV.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (nodes.length === 0 || typeof IntersectionObserver === 'undefined') return undefined;

    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestId = '';
        let bestRatio = 0;
        visible.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });
        setActive(bestId);
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0, 0.01, 0.15, 0.4] },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return active;
}

function SectionFrame({ id, index, slug, title, deck, children, className = '' }) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} className={`section ${className}`} aria-labelledby={headingId}>
      <div className="shell">
        <div className="frame">
          <div className="frame__grid">
            <p className="rail">
              <span className="rail__index">{index}</span>
              <span className="rail__tick" aria-hidden="true" />
              <span className="rail__slug">{slug}</span>
            </p>
            <div>
              <h2 id={headingId} className="display-section">
                {title}
              </h2>
              {deck ? <p className="deck">{deck}</p> : null}
              {children}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Masthead({ active }) {
  return (
    <header className="masthead">
      <div className="shell masthead__inner">
        <a className="wordmark" href="#top">
          Land Border Verify
          <span className="wordmark__divider" aria-hidden="true" />
          <span className="wordmark__version">v0.1.0</span>
        </a>
        <nav className="nav" aria-label="Sections">
          <ul className="nav__list">
            {NAV.map((item) => (
              <li className="nav__item" key={item.id}>
                <a
                  className="nav__link"
                  href={`#${item.id}`}
                  aria-current={active === item.id ? 'true' : undefined}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

function Evidence() {
  return (
    <section id="proof" className="section section--tight" aria-labelledby="proof-heading">
      <div className="shell">
        <div className="frame">
          <div className="frame__grid">
            <p className="rail">
              <span className="rail__index">§ 02</span>
              <span className="rail__tick" aria-hidden="true" />
              <span className="rail__slug">The output</span>
            </p>
            <div>
              <h2 id="proof-heading" className="display-section">
                Before the argument, the printout.
              </h2>
              <p className="deck">
                Five lines from the demo, unchanged. Two are clearances, two are escalations, and
                one is the system declining to decide.
              </p>
              <div style={{ marginTop: 'var(--space-8)', maxWidth: '52rem' }}>
                <Receipt />
              </div>
              <ul className="evidence">
                {EVIDENCE.map((item) => (
                  <li className="evidence__cell" key={item.label}>
                    <span className="evidence__value">{item.value}</span>
                    <span className="evidence__label">{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Refusals() {
  const items = [
    {
      claim: 'Predict intent from a face.',
      reason:
        'Physiognomy was discredited a century ago. Models trained on arrest records learn policing patterns, not criminality. And the arithmetic is unforgiving: at a 1-in-100,000 base rate, a 99.9%-specific test yields about 100 false alarms for every true hit.',
    },
    {
      claim: 'Identify a person from a crowd.',
      reason:
        'It compares one live face to one document. It does not search a database. EU AI Act Annex III puts border-control identification in the high-risk class and carves out the verification of travel documents; Article 5 separately bans real-time remote identification in public spaces for law enforcement, subject to narrow exceptions.',
    },
    {
      claim: 'Follow someone\u2019s social media.',
      reason:
        'A traveller\u2019s posts are not evidence of an offence. Article 5(1)(d) bans criminal-offence risk prediction from profiling or personality traits; 5(1)(e) bans building face databases by scraping the open web. A social-media risk score is the first of those.',
    },
    {
      claim: 'Infer race, emotion or health from a face.',
      reason:
        'Biometric categorisation and emotion recognition are prohibited or high-risk uses. A camera is not a character reference.',
    },
  ];

  return (
    <section id="refusals" className="refusals" aria-labelledby="refusals-heading">
      <div className="shell">
        <div className="mrz-strip mrz-strip--inverse" aria-hidden="true">
          &lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt; WHAT THIS SYSTEM WILL NOT DO
          &lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
        </div>
        <h2 id="refusals-heading" className="display-section">
          Four things this system will never do.
        </h2>
        <p className="refusals__intro">
          Every one of them is a feature somebody will ask for. Each is excluded on evidence, on
          arithmetic, or on law — and the exclusion is in the design rather than in a policy
          document.
        </p>
        <ul className="refusals__grid">
          {items.map((item, i) => (
            <li className="refusals__item" key={item.claim}>
              <p className="refusals__mark">
                <span className="refusals__square" aria-hidden="true" />
                <span className="refusals__index">{String(i + 1).padStart(2, '0')}</span>
              </p>
              <h3 className="refusals__claim">{item.claim}</h3>
              <p className="refusals__reason">{item.reason}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function App() {
  const active = useActiveSection();

  return (
    <div id="top">
      <a className="skip" href="#main">
        Skip to content
      </a>

      <Hero />

      <Masthead active={active} />

      <main id="main">
        <Evidence />

        <SectionFrame
          id="gap"
          index="§ 03"
          slug="The gap"
          title="The systems exist. They are in the wrong places."
          className="section--tight"
        >
          <div className="prose" style={{ marginTop: 'var(--space-6)' }}>
            <p className="body-small" style={{ fontSize: '18px', color: 'var(--ink-secondary)' }}>
              Airport systems assume a document reader, a leased line and a national register. A
              crossing running on a diesel generator has none of them. So a great many border
              crossings are still verified by eye, and the record of what happened is still a paper
              book.
            </p>
          </div>

          <div className="pairs">
            <div className="pairs__head">
              <span className="pairs__col">Assumed</span>
              <span className="pairs__col">Here</span>
            </div>
            {PAIRS.map((pair) => (
              <div className="pairs__row" key={pair.assumed}>
                <p className="pairs__assumed">
                  <span>{pair.assumed}</span>
                </p>
                <div>
                  <p className="pairs__claim">{pair.claim}</p>
                  <p className="pairs__reason">{pair.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionFrame>

        <SectionFrame
          id="rules"
          index="§ 04"
          slug="Ordered rules"
          title="Six rules, in order. The first one that matches decides."
          className="section--wide"
        >
          <ol className="rules">
            {RULES.map((rule) => (
              <li className="rules__row" key={rule.id}>
                <span className="rules__index">{rule.id}</span>
                <div>
                  <p className="rules__claim">
                    {rule.name} <span className="rules__verb">{rule.verb}</span>{' '}
                    <span
                      className="band-label"
                      style={{ color: BAND_STYLE[rule.band] ?? 'var(--ink-muted)' }}
                    >
                      {rule.band}
                    </span>
                  </p>
                  <p className="rules__note">{rule.note}</p>
                </div>
                <div className="rules__band">
                  {BAND_STYLE[rule.band] ? (
                    <span className={`stamp stamp--${rule.band.toLowerCase()} band-label`}>
                      {rule.band === 'VARIES' ? 'varies' : rule.band}
                    </span>
                  ) : (
                    <span className="slug">varies</span>
                  )}
                </div>
              </li>
            ))}
          </ol>

          <div className="pullquote">
            <div className="pullquote__bar" aria-hidden="true" />
            <p className="pullquote__text">
              A critical finding can only move the band down. Nothing promotes REFER to VERIFIED
              except a fresh, clean capture.
            </p>
          </div>
        </SectionFrame>

        <SectionFrame
          id="engine"
          index="§ 05"
          slug="Decision engine"
          title="The rules, executable."
          className="section--tight"
        >
          <p className="deck">
            This is <span className="mono">policy.decide()</span> from the repository,
            re-implemented in the browser. Change the evidence and watch the band fall. You cannot
            make it rise by adding findings.
          </p>
          <DecisionEngine />
        </SectionFrame>

        <SectionFrame
          id="chain"
          index="§ 06"
          slug="The chain"
          title="Eight stages, one order."
          className="section--tight"
        >
          <Chain stages={STAGES} />
        </SectionFrame>

        <SectionFrame
          id="check-digits"
          index="§ 07"
          slug="Check digits"
          title="A document that proves itself arithmetic."
          className="section--wide"
        >
          <p className="deck">
            Line 2 of a passport is 44 characters carrying five check digits. Each is a weighted sum
            over a defined span of the line. Type over any character and watch the document stop
            being a document.
          </p>
          <CheckDigitExplorer />
        </SectionFrame>

        <Refusals />

        <SectionFrame
          id="readiness"
          index="§ 08"
          slug="Readiness"
          title="What is built, and what is not."
          className="section--tight"
        >
          <p className="deck">
            A vendor who will not publish their gaps is asking you to find them after go-live.
          </p>

          <ul className="built">
            {BUILT.map((item) => (
              <li className="built__item" key={item}>
                <span className="built__square" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="gaps">
            <div className="gaps__head">
              <span className="gaps__col">Priority</span>
              <span className="gaps__col">Gap</span>
              <span className="gaps__col">Consequence if ignored</span>
            </div>
            {GAPS.map((item) => (
              <div className="gaps__row" key={item.gap}>
                <span className={`gaps__priority gaps__priority--${item.priority.toLowerCase()}`}>
                  {item.priority}
                </span>
                <p className="gaps__gap">{item.gap}</p>
                <p className="gaps__consequence">{item.consequence}</p>
              </div>
            ))}
          </div>
        </SectionFrame>

        <SectionFrame
          id="deployment"
          index="§ 09"
          slug="Deployment"
          title="What it needs."
          className="section--tight"
        >
          <dl className="deflist">
            {DEPLOY.map((item) => (
              <div className="deflist__row" key={item.term}>
                <dt className="deflist__term">{item.term}</dt>
                <dd className="deflist__desc">{item.desc}</dd>
              </div>
            ))}
          </dl>
        </SectionFrame>

        <section id="start" className="section section--wide" aria-labelledby="start-heading">
          <div className="shell">
            <div className="start">
              <h2 id="start-heading" className="display-section">
                Start in shadow mode.
              </h2>
              <div className="start__body prose">
                <p>
                  Run one lane against replayed documents for a month. Nothing is stored but scores.
                  You leave with a score distribution, a calibrated threshold, and a measured
                  false-alarm rate for your own cameras — without a single real traveller in the
                  system.
                </p>
                <p className="body-small">
                  Then decide whether the lane earns the second month. That sequence is the point:
                  measure the machine on your cameras before it is allowed to speak about a person.
                </p>
              </div>
              <p className="start__contact">
                <span>Land Border Verify · Sabah, Malaysia</span>
                <a
                  className="link-inline link-inline--plain"
                  href="https://github.com/hedephilip"
                  rel="noopener noreferrer"
                >
                  github.com/hedephilip
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="shell">
          <div className="mrz-strip mrz-strip--footer" aria-hidden="true">
            P&lt;UTOERIKSSON&lt;&lt;ANNA&lt;MARIA&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt; ·
            L898902C36UTO7408122F1204159ZE184226B&lt;&lt;&lt;&lt;&lt;10
          </div>
          <div className="footer__grid">
            <p className="footer__col">MIT licensed, with an additional non-certification notice.</p>
            <p className="footer__col">
              Not certified for operational border use as shipped. It is a tested core, not an
              approved product.
            </p>
            <p className="footer__col">
              Written against <em>ICAO Doc&nbsp;9303</em>. Written with reference to ISO/IEC
              30107-3, ISO/IEC 19795-1 and NIST FRVT
              <span className="footer__sep">·</span>evaluated against none of them yet.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
