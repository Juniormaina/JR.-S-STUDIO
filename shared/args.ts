import { isAddress, getAddress, isHex } from 'viem';

/**
 * Turns text typed by a person (or a command-line argument) into the value a contract call expects.
 * Supports numbers, addresses, booleans, strings, hex bytes and arrays of those.
 * Arrays can be written as JSON (["a","b"]) or comma separated (a,b).
 */
export function coerceArg(type: string, raw: string): unknown {
  const value = raw.trim();

  if (type.endsWith(']')) {
    const inner = type.slice(0, type.lastIndexOf('['));
    let parts: string[];
    if (value.startsWith('[')) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(value);
      } catch {
        throw new Error(`Could not read "${value}" as a list. Use ["a","b"] or a,b`);
      }
      if (!Array.isArray(parsed)) throw new Error(`Expected a list for ${type}`);
      parts = parsed.map((p) => String(p));
    } else {
      parts = value === '' ? [] : value.split(',').map((p) => p.trim());
    }
    return parts.map((p) => coerceArg(inner, p));
  }

  if (type === 'string') return raw; // keep spaces exactly as typed

  if (type === 'address') {
    if (!isAddress(value)) throw new Error(`"${value}" is not a valid address (it should start with 0x and have 42 characters)`);
    return getAddress(value);
  }

  if (type === 'bool') {
    if (/^(true|1|yes)$/i.test(value)) return true;
    if (/^(false|0|no)$/i.test(value)) return false;
    throw new Error(`"${value}" is not true or false`);
  }

  if (/^u?int\d*$/.test(type)) {
    if (!/^-?\d+$/.test(value)) throw new Error(`"${value}" is not a whole number`);
    if (type.startsWith('u') && value.startsWith('-')) throw new Error(`${type} cannot be negative`);
    return BigInt(value);
  }

  if (/^bytes\d*$/.test(type)) {
    if (!isHex(value)) throw new Error(`"${value}" is not hex (it should start with 0x)`);
    return value;
  }

  throw new Error(`Inputs of type ${type} are not supported in this form yet`);
}

/** 1 AVAX = 1e18 wei. Converts a decimal string like "0.5" to wei without floating point errors. */
export function avaxToWei(amount: string): bigint {
  const v = amount.trim();
  if (!/^\d*\.?\d*$/.test(v) || v === '' || v === '.') throw new Error(`"${amount}" is not a valid amount`);
  const [whole, frac = ''] = v.split('.');
  if (frac.length > 18) throw new Error('Too many decimal places (AVAX has 18)');
  return BigInt(whole || '0') * 10n ** 18n + BigInt((frac + '0'.repeat(18)).slice(0, 18));
}
