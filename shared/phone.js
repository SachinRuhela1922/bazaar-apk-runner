// How many digits a mobile number has after the country code, so a short or long one is refused.
// Keyed by dialling code: [fewest, most]. Countries not listed only get a loose check.
const LENGTHS = {
  1: [10, 10], 7: [10, 10], 20: [10, 10], 27: [9, 9], 33: [9, 9], 34: [9, 9], 39: [9, 10], 44: [10, 10], 49: [10, 11],
  55: [11, 11], 60: [9, 10], 61: [9, 9], 62: [9, 12], 63: [10, 10], 64: [8, 10], 65: [8, 8], 81: [10, 10], 84: [9, 9],
  86: [11, 11], 90: [10, 10], 91: [10, 10], 92: [10, 10], 94: [9, 9], 233: [9, 9], 234: [10, 10], 251: [9, 9],
  254: [9, 9], 255: [9, 9], 256: [9, 9], 852: [8, 8], 880: [10, 10], 965: [8, 8], 966: [9, 9], 968: [8, 8],
  971: [9, 9], 973: [8, 8], 974: [8, 8], 977: [10, 10],
};

const limits = (dial) => {
  if (dial.length === 4 && dial[0] === '1') return [7, 7]; // Caribbean codes such as +1876
  return LENGTHS[dial] || [6, 15 - dial.length];
};

/** What was typed, as digits without the leading 0 or a repeated country code ("+91 98765 43210" -> "9876543210"). */
export function nationalNumber(dial, typed) {
  const text = String(typed).trim();
  let digits = text.replace(/\D/g, '');
  const [, most] = limits(dial);
  if (digits.startsWith(dial) && (text.startsWith('+') || digits.length > most)) digits = digits.slice(dial.length);
  return digits.replace(/^0+/, '');
}

/** '' when the number is right, else what to tell the person. */
export function phoneError(dial, digits) {
  const [fewest, most] = limits(dial);
  const need = fewest === most ? `${fewest}` : `${fewest} to ${most}`;
  if (digits.length < fewest || digits.length > most) return `A +${dial} mobile number has ${need} digits. You entered ${digits.length}.`;
  if (dial === '91' && !/^[6-9]/.test(digits)) return 'An Indian mobile number starts with 6, 7, 8 or 9.';
  if (/^(\d)\1+$/.test(digits)) return 'Enter your real mobile number.';
  return '';
}
