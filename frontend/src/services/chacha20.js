/**
 * ChaCha20 implementation (RFC 8439) with a static key for demonstration within the existing constraints.
 * Provides functions to encrypt and decrypt text messages.
 */

// A static 256-bit (32-byte) key for demonstration purposes.
// In a real application, this should be derived via a key exchange protocol.
const STATIC_KEY = new Uint8Array([
  104, 152, 23, 112, 199, 56, 13, 89, 211, 44, 201, 76, 123, 9, 240, 66,
  17, 85, 234, 11, 187, 65, 34, 189, 78, 190, 2, 43, 99, 120, 156, 200
]);

function rotl(a, b) {
  return ((a << b) | (a >>> (32 - b))) >>> 0;
}

function quarterRound(state, a, b, c, d) {
  state[a] = (state[a] + state[b]) >>> 0;
  state[d] ^= state[a];
  state[d] = rotl(state[d], 16);

  state[c] = (state[c] + state[d]) >>> 0;
  state[b] ^= state[c];
  state[b] = rotl(state[b], 12);

  state[a] = (state[a] + state[b]) >>> 0;
  state[d] ^= state[a];
  state[d] = rotl(state[d], 8);

  state[c] = (state[c] + state[d]) >>> 0;
  state[b] ^= state[c];
  state[b] = rotl(state[b], 7);
}

function chacha20Block(key, nonce, counter) {
  const state = new Uint32Array(16);

  // Constants "expand 32-byte k"
  state[0] = 0x61707865;
  state[1] = 0x3320646e;
  state[2] = 0x79622d32;
  state[3] = 0x6b206574;

  // Key
  const keyView = new DataView(key.buffer, key.byteOffset, key.byteLength);
  for (let i = 0; i < 8; i++) {
    state[4 + i] = keyView.getUint32(i * 4, true); // little-endian
  }

  // Counter
  state[12] = counter;

  // Nonce
  const nonceView = new DataView(nonce.buffer, nonce.byteOffset, nonce.byteLength);
  state[13] = nonceView.getUint32(0, true);
  state[14] = nonceView.getUint32(4, true);
  state[15] = nonceView.getUint32(8, true);

  const workingState = new Uint32Array(state);

  // 20 rounds (10 double rounds)
  for (let i = 0; i < 10; i++) {
    // Column rounds
    quarterRound(workingState, 0, 4, 8, 12);
    quarterRound(workingState, 1, 5, 9, 13);
    quarterRound(workingState, 2, 6, 10, 14);
    quarterRound(workingState, 3, 7, 11, 15);
    // Diagonal rounds
    quarterRound(workingState, 0, 5, 10, 15);
    quarterRound(workingState, 1, 6, 11, 12);
    quarterRound(workingState, 2, 7, 8, 13);
    quarterRound(workingState, 3, 4, 9, 14);
  }

  for (let i = 0; i < 16; i++) {
    workingState[i] = (workingState[i] + state[i]) >>> 0;
  }

  // Serialize to bytes (little-endian)
  const blockBytes = new Uint8Array(64);
  const blockView = new DataView(blockBytes.buffer);
  for (let i = 0; i < 16; i++) {
    blockView.setUint32(i * 4, workingState[i], true);
  }

  return blockBytes;
}

function chacha20Process(key, nonce, messageBytes) {
  const output = new Uint8Array(messageBytes.length);
  let counter = 0;
  
  for (let i = 0; i < messageBytes.length; i += 64) {
    const keyStream = chacha20Block(key, nonce, counter);
    const chunkLength = Math.min(64, messageBytes.length - i);
    
    for (let j = 0; j < chunkLength; j++) {
      output[i + j] = messageBytes[i + j] ^ keyStream[j];
    }
    counter++;
  }
  
  return output;
}

// Custom Base64 utilities
function toBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(base64Str) {
  const binary = atob(base64Str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encrypts a text message using ChaCha20.
 * Prepend a 12-byte random nonce to the ciphertext.
 * Returns Base64 encoded string.
 */
export function encryptMessage(text) {
  // Generate 12-byte nonce
  const nonce = new Uint8Array(12);
  crypto.getRandomValues(nonce);

  const textEncoder = new TextEncoder();
  const messageBytes = textEncoder.encode(text);

  const ciphertext = chacha20Process(STATIC_KEY, nonce, messageBytes);

  // Combine [nonce + ciphertext]
  const payload = new Uint8Array(nonce.length + ciphertext.length);
  payload.set(nonce, 0);
  payload.set(ciphertext, nonce.length);

  // Prefix to distinguish encrypted messages
  return "ENC:v1:" + toBase64(payload);
}

/**
 * Decrypts a text message using ChaCha20.
 * Expects a Base64 encoded string with prepended 12-byte nonce.
 * If the string does not match the encrypted format, returns the string as-is.
 */
export function decryptMessage(encodedMessage) {
  try {
    if (!encodedMessage.startsWith("ENC:v1:")) {
      return encodedMessage;
    }
    
    const base64Payload = encodedMessage.slice(7);
    const payload = fromBase64(base64Payload);
    
    if (payload.length < 12) {
      return encodedMessage; // Invalid payload
    }

    const nonce = payload.slice(0, 12);
    const ciphertext = payload.slice(12);

    const decryptedBytes = chacha20Process(STATIC_KEY, nonce, ciphertext);
    
    const textDecoder = new TextDecoder();
    return textDecoder.decode(decryptedBytes);
  } catch (err) {
    console.error("Failed to decrypt message:", err);
    return encodedMessage; // Fallback to original
  }
}
