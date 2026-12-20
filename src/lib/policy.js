// The decision policy, ported from src/lbv/policy.py.
//
// Ordered rules, first match wins. Later rules never run once an earlier one
// has fired, which is the whole point: a critical finding can only move the
// band down, and nothing promotes REFER back to VERIFIED.

export const THRESHOLD_FLOOR = 0.55;
export const REFER_BAND = 0.4;
export const DEFAULT_THRESHOLD = 0.72;

export const BANDS = {
  VERIFIED: 'VERIFIED',
  INSPECT: 'INSPECT',
  REFER: 'REFER',
  RETAKE: 'RETAKE',
};

export const BAND_GLOSS = {
  VERIFIED: 'consistent, may clear',
  INSPECT: 'reading questioned',
  REFER: 'escalate',
  RETAKE: 'recapture',
};

const QUALITY_HINT = ['hold still', 'improve lighting'];

export const RULES = [
  { id: '01', name: 'Capture unusable', outcome: 'RETAKE' },
  { id: '02', name: 'Camera integrity alarm', outcome: 'REFER' },
  { id: '03', name: 'Document contradicted', outcome: 'REFER' },
  { id: '04', name: 'Reading unreliable', outcome: 'INSPECT' },
  { id: '05', name: 'Document image anomaly', outcome: 'INSPECT' },
  { id: '06', name: 'Identity comparison', outcome: 'mixed' },
];

/**
 * @param {object} ev
 * @param {boolean} ev.qualityPassed
 * @param {boolean} ev.feedAlarm
 * @param {boolean} ev.checksumPassed
 * @param {boolean} ev.ocrDisagrees
 * @param {boolean} ev.anomaly
 * @param {number}  ev.match
 * @param {number}  ev.threshold
 */
export function decide(ev) {
  // Rule 01 — an unreadable capture is not evidence, so it is not a decision.
  if (!ev.qualityPassed) {
    return {
      band: BANDS.RETAKE,
      action: 'RETAKE',
      ruleId: '01',
      operatorText: `Retake capture — ${QUALITY_HINT.join('; ')}`,
      code: 'QUALITY_BLURRY',
    };
  }

  // Rule 02 — feed integrity outranks identity. A frozen camera can produce
  // any score you like, so the score is worthless until the feed is trusted.
  if (ev.feedAlarm) {
    return {
      band: BANDS.REFER,
      action: 'ESCALATE_FEED',
      ruleId: '02',
      operatorText:
        'Camera feed integrity alarm — supervisor required before any clearance',
      code: 'FEED_FROZEN',
    };
  }

  // Rule 03 — a contradicted document.
  if (!ev.checksumPassed) {
    return {
      band: BANDS.REFER,
      action: 'ESCALATE_DOCUMENT',
      ruleId: '03',
      operatorText: 'Document integrity check failed — refer to secondary inspection',
      code: 'CHK_COMPOSITE',
    };
  }

  // Rule 04 — the reading itself is unreliable. If two OCR passes disagree,
  // the fault may be ours, not the traveller's. Do not accuse.
  if (ev.ocrDisagrees) {
    return {
      band: BANDS.INSPECT,
      action: 'INSPECT_DOCUMENT',
      ruleId: '04',
      operatorText: 'MRZ reading unreliable — verify the document by eye',
      code: 'OCR_DISAGREEMENT',
    };
  }

  // Rule 05 — substitution or screen-replay indicators: weaker evidence, so a
  // weaker band.
  if (ev.anomaly) {
    return {
      band: BANDS.INSPECT,
      action: 'INSPECT_DOCUMENT',
      ruleId: '05',
      operatorText: 'Document image anomaly — inspect the physical document',
      code: 'FORENSIC_ANOMALY',
    };
  }

  // Rule 06 — identity, against the lane's own calibrated threshold.
  if (ev.match < REFER_BAND) {
    return {
      band: BANDS.REFER,
      action: 'ESCALATE_IDENTITY',
      ruleId: '06',
      operatorText: 'Face does not match the document — refer to secondary inspection',
      code: 'FACE_MISMATCH',
    };
  }

  if (ev.match < ev.threshold) {
    return {
      band: BANDS.INSPECT,
      action: 'INSPECT',
      ruleId: '06',
      operatorText: 'Match is weak — officer must confirm visually',
      code: 'FACE_BELOW_THRESHOLD',
    };
  }

  return {
    band: BANDS.VERIFIED,
    action: 'CLEAR',
    ruleId: '06',
    operatorText: 'Consistent — may clear',
    code: 'FACE_MATCH_OK',
  };
}

export const FIXTURE = {
  qualityPassed: true,
  feedAlarm: false,
  checksumPassed: true,
  ocrDisagrees: false,
  anomaly: false,
  match: 0.98,
  threshold: 0.946,
};
