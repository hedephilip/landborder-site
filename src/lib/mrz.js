// ICAO Doc 9303 machine-readable zone arithmetic.
//
// Ported from src/lbv/mrz.py in the Land Border Verify repository so the page
// computes check digits rather than printing them. Every value below is
// recomputed on each render; nothing here is a stored constant.

const FILLER = '<';
const WEIGHTS = [7, 3, 1];

/** Character value per Doc 9303: 0-9 -> 0-9, A-Z -> 10-35, filler -> 0. */
export function charValue(ch) {
  if (ch >= '0' && ch <= '9') return ch.charCodeAt(0) - 48;
  if (ch >= 'A' && ch <= 'Z') return ch.charCodeAt(0) - 55;
  if (ch === FILLER) return 0;
  throw new Error(`character ${JSON.stringify(ch)} is outside the MRZ alphabet`);
}

/** Weighted 7-3-1 sum, modulo 10, as a single character. */
export function checkDigit(text) {
  let total = 0;
  for (let i = 0; i < text.length; i += 1) {
    total += charValue(text[i]) * WEIGHTS[i % 3];
  }
  return String(total % 10);
}

export function isValidChar(ch) {
  return /^[0-9A-Z<]$/.test(ch);
}

/** The published Doc 9303 Part 4 specimen, line 2 of a TD3 passport. */
export const TD3_SPECIMEN = 'L898902C36UTO7408122F1204159ZE184226B<<<<<10';

/**
 * The five check digits on TD3 line 2. Indices are zero-based, end-exclusive,
 * and match the spans the Python parser reads.
 */
export const TD3_CHECK_DIGITS = [
  { id: '01', label: 'Document number', start: 0, end: 9, digitAt: 9 },
  { id: '02', label: 'Date of birth', start: 13, end: 19, digitAt: 19 },
  { id: '03', label: 'Date of expiry', start: 21, end: 27, digitAt: 27 },
  { id: '04', label: 'Personal number', start: 28, end: 42, digitAt: 42 },
];

export const TD3_COMPOSITE_AT = 43;

/**
 * Doc 9303 Part 4: the composite covers character positions 1-10, 14-20 and
 * 22-43. Nationality (11-13) and sex (21) are deliberately excluded. Getting
 * that span wrong rejects every valid passport.
 */
export function compositeSource(line) {
  return line.slice(0, 10) + line.slice(13, 20) + line.slice(21, 43);
}

/** Evaluate all five check digits against the characters currently present. */
export function evaluateLine(line) {
  const padded = (line + FILLER.repeat(44)).slice(0, 44);

  const digits = TD3_CHECK_DIGITS.map((spec) => {
    const source = padded.slice(spec.start, spec.end);
    const stated = padded[spec.digitAt];
    let computed = null;
    let ok = false;
    try {
      computed = checkDigit(source);
      ok = computed === stated;
    } catch {
      computed = null;
      ok = false;
    }
    return { ...spec, source, stated, computed, ok };
  });

  let composite = { stated: padded[TD3_COMPOSITE_AT], computed: null, ok: false };
  try {
    composite = {
      stated: padded[TD3_COMPOSITE_AT],
      computed: checkDigit(compositeSource(padded)),
      ok: checkDigit(compositeSource(padded)) === padded[TD3_COMPOSITE_AT],
    };
  } catch {
    composite = { stated: padded[TD3_COMPOSITE_AT], computed: null, ok: false };
  }

  const all = [...digits, composite];
  const failed = all.filter((d) => !d.ok).length;

  return { digits, composite, failed, valid: failed === 0 };
}
