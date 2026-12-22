// Abium network: addresses, keys and transfers in one small file. Version 1.0.1
// Dependencies: npm i @noble/hashes@1 @noble/curves@1 @scure/bip39@1
import { blake3 } from '@noble/hashes/blake3';
import { ed25519 } from '@noble/curves/ed25519';
import { mnemonicToEntropy } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english';

export const VERSION = '1.0.1';
export const RPC_URL = 'https://abiumhub.ru/rpc';
export const CHAIN_ID = 7177;
export const UNIT = 10n ** 18n; // 1 ABM

const ALPHABET = '023456789acdefghjklmnpqrstuvwxyz';
const hash = (domain, data) => blake3(data, { context: `abium/v1/${domain}` });
const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

// ---- JSON-RPC ----
export async function rpc(method, params = [], url = RPC_URL) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const { result, error } = await res.json();
  if (error) throw new Error(error.message);
  return result;
}

// ---- Addresses ----
function base32(bytes) {
  let out = '', acc = 0, bits = 0;
  for (const b of bytes) {
    acc = ((acc << 8) | b) & 0xffff; bits += 8;
    while (bits >= 5) { bits -= 5; out += ALPHABET[(acc >> bits) & 31]; }
  }
  return bits ? out + ALPHABET[(acc << (5 - bits)) & 31] : out;
}
const checksum = (id) => base32(hash('address-check', id).slice(0, 4)).slice(0, 6);

export function addressOf(publicKey) {
  const id = hash('address', publicKey).slice(0, 20);
  return `abm1${base32(id)}${checksum(id)}`;
}

export function parseAddress(address) {
  if (!/^abm1[02-9ac-hj-np-z]{38}$/.test(address)) throw new Error('Not an Abium address');
  const id = new Uint8Array(20);
  let acc = 0, bits = 0, n = 0;
  for (const c of address.slice(4, 36)) {
    acc = ((acc << 5) | ALPHABET.indexOf(c)) & 0xffff; bits += 5;
    if (bits >= 8) { bits -= 8; id[n++] = (acc >> bits) & 0xff; }
  }
  if (checksum(id) !== address.slice(36)) throw new Error('Address checksum mismatch');
  return id;
}

// ---- Keys ----
export const newSecret = () => ed25519.utils.randomPrivateKey();
export const publicKeyOf = (secret) => ed25519.getPublicKey(secret);
export const secretFromPhrase = (phrase) => hash('wallet-seed', mnemonicToEntropy(phrase, wordlist));

// ---- Transfers ----
function uint(value, size) { // big-endian
  const out = new Uint8Array(size);
  let v = BigInt(value);
  for (let i = size - 1; i >= 0; i--) { out[i] = Number(v & 0xffn); v >>= 8n; }
  if (v !== 0n) throw new Error('Number does not fit');
  return out;
}
function varint(value) {
  const out = [];
  do { out.push((value & 0x7f) | (value > 0x7f ? 0x80 : 0)); value >>>= 7; } while (value);
  return Uint8Array.from(out);
}
const concat = (...parts) => Uint8Array.from(parts.flatMap((p) => [...p]));

// amount and fee are BigInt in the smallest units
export function signTransfer(secret, { nonce, to, amount, fee, memo = '', chainId = CHAIN_ID, timestampMs = Date.now() }) {
  const note = new TextEncoder().encode(memo);
  if (note.length > 256) throw new Error('Memo is longer than 256 bytes');
  const body = concat(
    [1], uint(chainId, 4), uint(nonce, 8), publicKeyOf(secret), parseAddress(to),
    uint(amount, 16), uint(fee, 16), varint(note.length), note, uint(timestampMs, 8),
  );
  const raw = concat(body, ed25519.sign(hash('tx-sign', body), secret));
  return { id: hex(hash('tx', raw)), raw: hex(raw) };
}

export async function send(secret, to, amount, { memo = '', url = RPC_URL } = {}) {
  const from = addressOf(publicKeyOf(secret));
  const [account, status] = await Promise.all([rpc('abm_getAccount', [from], url), rpc('abm_status', [], url)]);
  const tx = signTransfer(secret, {
    nonce: account.pendingNonce, to, amount, fee: BigInt(status.minFee), memo, chainId: status.chainId,
  });
  return rpc('abm_sendTx', [tx.raw], url); // returns the transaction id
}
