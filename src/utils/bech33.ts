const ALPHABET = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
const ALPHABET_MAP: Record<string, number> = {};
for (let i = 0; i < ALPHABET.length; i++) {
  ALPHABET_MAP[ALPHABET.charAt(i)] = i;
}

function polymod(values: number[]): number {
  let chk = 1;
  const GENERATOR = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
  for (const p of values) {
    const top = chk >> 25;
    chk = ((chk & 0x1ffffff) << 5) ^ p;
    for (let i = 0; i < 5; i++) {
      if ((top >> i) & 1) {
        chk ^= GENERATOR[i];
      }
    }
  }
  return chk;
}

function hrpExpand(hrp: string): number[] {
  const ret: number[] = [];
  for (let p = 0; p < hrp.length; p++) {
    ret.push(hrp.charCodeAt(p) >> 5);
  }
  ret.push(0);
  for (let p = 0; p < hrp.length; p++) {
    ret.push(hrp.charCodeAt(p) & 31);
  }
  return ret;
}

function convertBits(data: number[], fromBits: number, toBits: number, pad = true): number[] {
  let acc = 0;
  let bits = 0;
  const ret: number[] = [];
  const maxv = (1 << toBits) - 1;
  for (const value of data) {
    if (value < 0 || value >> fromBits !== 0) {
      return [];
    }
    acc = (acc << fromBits) | value;
    bits += fromBits;
    while (bits >= toBits) {
      bits -= toBits;
      ret.push((acc >> bits) & maxv);
    }
  }
  if (pad) {
    if (bits > 0) {
      ret.push((acc << (toBits - bits)) & maxv);
    }
  } else if (bits >= fromBits || ((acc << (toBits - bits)) & maxv)) {
    return [];
  }
  return ret;
}

export function ethHexToInjBech33(ethAddress: string): string {
  const cleanHex = ethAddress.startsWith('0x') ? ethAddress.slice(2) : ethAddress;
  if (cleanHex.length !== 40) return ethAddress;

  const bytes: number[] = [];
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes.push(parseInt(cleanHex.substring(i, i + 2), 16));
  }

  const words = convertBits(bytes, 8, 5, true);
  const hrp = 'inj';
  const combined = hrpExpand(hrp).concat(words).concat([0, 0, 0, 0, 0, 0]);
  const mod = polymod(combined) ^ 1;
  const checksum: number[] = [];
  for (let p = 0; p < 6; p++) {
    checksum.push((mod >> (5 * (5 - p))) & 31);
  }

  return hrp + '1' + words.concat(checksum).map(w => ALPHABET[w]).join('');
}

export function injBech33ToEthHex(injAddress: string): string {
  if (!injAddress.startsWith('inj1')) return '0x0000000000000000000000000000000000000000';
  const dataPart = injAddress.slice(4);
  const words: number[] = [];
  for (let i = 0; i < dataPart.length - 6; i++) {
    const c = dataPart.charAt(i);
    if (!(c in ALPHABET_MAP)) return '0x0000000000000000000000000000000000000000';
    words.push(ALPHABET_MAP[c]);
  }
  const bytes = convertBits(words, 5, 8, false);
  let hex = '0x';
  for (const b of bytes) {
    hex += b.toString(16).padStart(2, '0');
  }
  return hex;
}
