import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

import Hero from './components/Hero.jsx';
import Receipt from './components/Receipt.jsx';
import DecisionEngine from './components/DecisionEngine.jsx';
import Chain from './components/Chain.jsx';
import CheckDigitExplorer from './components/CheckDigitExplorer.jsx';

const NAV = [
  { id: 'what-we-do', label: 'What we do' },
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

function WhatWeDo() {
  const pillars = [
    {
      head: 'We build',
      body:
        'An offline verification core for land border posts. It reads the travel document, compares the holder to the portrait, checks the camera before trusting either, and records the decision in a ledger that cannot be quietly rewritten.',
    },
    {
      head: 'It serves',
      body:
        'Border and immigration agencies at crossings with no chip reader and no leased line; integrators fitting verification into an existing lane; research partners measuring a lane before any traveller is subject to it.',
    },
    {
      head: 'You get',
      body:
        'A band, a reason code, an operator instruction and a ledger entry. Four outcomes rather than a pass or fail, because ambiguous evidence deserves a third answer.',
    },
  ];

  return (
    <SectionFrame
      id="what-we-do"
      index="§ 03"
      slug="What we do"
      title="One job, stated plainly."
      deck="Document verification, holder verification, and an honest record of both. Nothing adjacent to it."
      className="section--tight"
    >
      <div className="pillars">
        {pillars.map((pillar) => (
          <div className="pillars__col" key={pillar.head}>
            <p className="pillars__head">{pillar.head}</p>
            <p className="pillars__body">{pillar.body}</p>
          </div>
        ))}
      </div>
      <p className="pillars__more">
        <a className="link-inline" href="#project-description">
          Read the full project description
        </a>
      </p>
    </SectionFrame>
  );
}

const DESCRIPTION = [
  {
    term: 'The problem',
    paras: [
      'Airport verification assumes a document reader, a leased line to a national register, and reliable power. A great many land crossings have two desks, a camera and a generator. Verification there happens by eye, and the record of what happened is a paper book that can be lost, edited, or never written at all.',
      'Two consequences follow. Genuine documents are checked inconsistently, because there is nothing to check them against. And when a clearance is later questioned, there is no tamper-evident account of who was verified, on which camera, with what result — so an investigation starts from memory.',
    ],
  },
  {
    term: 'What we build',
    paras: [
      'A verification core that assumes nothing is available except a camera and a computer. It parses TD1, TD2 and TD3 machine-readable zones and recomputes every ICAO Doc 9303 check digit including the composite. It compares the live capture to the documentary portrait against a threshold calibrated for that lane. It checks camera integrity before identity, because a frozen camera can return any score you like. It refuses to decide when the capture is unusable and returns an instruction instead. Every decision is appended to a SHA-256 hash chain anyone can recompute offline.',
      'There is no network capability in the source at all. That is enforced by a test which fails the build, not by a configuration flag. No model download, no cloud, and no personal data in the demo path.',
    ],
  },
  {
    term: 'Who it serves',
    paras: [
      'Border and immigration agencies at crossings the continental programmes do not reach. Integrators who need a verification component they can audit rather than a vendor black box. Research and NGO partners who want to measure a lane before a traveller is subject to it.',
      'It is not built for airport e-gates, for watchlist matching, or for identifying people in a crowd. Those are different systems resting on different evidence, and the differences are load-bearing.',
    ],
  },
  {
    term: 'Why it is better',
    paras: [
      'Not because the algorithms are novel — equivalent systems are deployed at scale in Europe and the United States. Better for this environment, on four counts.',
      'It runs where the others cannot: no network, no chip reader, and the weaker guarantee stated plainly instead of hidden behind a percentage. It refuses to decide, with four bands rather than two, because accept-or-reject forces a judgement that the evidence does not support. It cannot be configured into a silent pass, because thresholds are per lane and floored in code. And every claim is testable: 120 tests, check-digit anchors taken from the published ICAO specimen, and a gap register that names what is missing.',
    ],
  },
  {
    term: 'Key benefits',
    paras: [
      'Consistent document checking where there is no infrastructure to check against. A record that survives scrutiny, verifiable by recomputation rather than by trusting the vendor. Escalation instead of guessing when evidence is unusable or the camera is compromised. No exfiltration surface, because a proxy cannot be attacked when there is nothing to proxy. Local calibration, so the false-alarm rate is measured on your cameras and not borrowed from a datasheet. Commodity hardware, no GPU.',
    ],
  },
];

function ProjectDescription() {
  return (
    <SectionFrame
      id="project-description"
      index="§ 11"
      slug="Description"
      title="The project, in full."
      deck="Written to be read straight through, or lifted into a form that asks the same questions."
      className="section--tight"
    >
      <dl className="deflist">
        {DESCRIPTION.map((block) => (
          <div className="deflist__row" key={block.term}>
            <dt className="deflist__term">{block.term}</dt>
            <dd className="deflist__desc">
              {block.paras.map((para, i) => (
                <p key={i} style={i > 0 ? { marginTop: 'var(--space-3)' } : undefined}>
                  {para}
                </p>
              ))}
            </dd>
          </div>
        ))}
      </dl>

      <div className="callout">
        <p className="callout__head">Still needs confirmation</p>
        <p className="callout__body">
          Not yet built, and named as such rather than implied: presentation-attack detection, so a
          printed photograph of the right person currently passes the live capture; an evaluated
          face embedding; an anchor against whole-file deletion of the ledger; and a completed DPIA
          with a statutory lawful basis. Deployment engineering — RTSP ingest, a second recogniser,
          cross-platform CI and code signing — is also outstanding.
        </p>
        <p className="callout__body">
          Every claim in this description is limited to what the repository demonstrates today. No
          accuracy figure is asserted anywhere on this page: the demo runs on synthetic fixtures,
          and the calibration numbers it prints are not an operational measurement.
        </p>
      </div>
    </SectionFrame>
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

        <WhatWeDo />

        <SectionFrame
          id="gap"
          index="§ 04"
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
          index="§ 05"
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
          index="§ 06"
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
          index="§ 07"
          slug="The chain"
          title="Eight stages, one order."
          className="section--tight"
        >
          <Chain stages={STAGES} />
        </SectionFrame>

        <SectionFrame
          id="check-digits"
          index="§ 08"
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
          index="§ 09"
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
          index="§ 10"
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

        <ProjectDescription />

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
