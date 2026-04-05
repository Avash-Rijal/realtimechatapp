import crypto from 'crypto';

// The key needs to be 32 bytes for chacha20-poly1305.
// We'll use a derived key from JWT_SECRET or a dedicated ENCRYPTION_KEY if available.
// For simplicity, we create a 32-byte hash of the JWT_SECRET to use as the encryption key.
const getEncryptionKey = () => {
    const secret = process.env.ENCRYPTION_KEY || process.env.JWT_SECRET || 'fallback_secret_for_development';
    return crypto.createHash('sha256').update(secret).digest();
};

export const encryptText = (text) => {
    if (!text) return text;
    try {
        const key = getEncryptionKey();
        const nonce = crypto.randomBytes(12); // 12-byte nonce for chacha20-poly1305
        const cipher = crypto.createCipheriv('chacha20-poly1305', key, nonce, { authTagLength: 16 });
        
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        const authTag = cipher.getAuthTag().toString('hex');
        
        // Return a combined string with nonce, auth tag, and ciphertext
        return `${nonce.toString('hex')}:${authTag}:${encrypted}`;
    } catch (error) {
        console.error('Encryption error:', error);
        return text; // Return original if encryption fails to prevent total loss, though in prod we might want to throw
    }
};

export const decryptText = (encryptedData) => {
    if (!encryptedData || !encryptedData.includes(':')) return encryptedData;
    
    try {
        const parts = encryptedData.split(':');
        if (parts.length !== 3) return encryptedData; // Not encrypted with this function
        
        const [nonceHex, authTagHex, ciphertextHex] = parts;
        const key = getEncryptionKey();
        const nonce = Buffer.from(nonceHex, 'hex');
        const authTag = Buffer.from(authTagHex, 'hex');
        
        const decipher = crypto.createDecipheriv('chacha20-poly1305', key, nonce, { authTagLength: 16 });
        decipher.setAuthTag(authTag);
        
        let decrypted = decipher.update(ciphertextHex, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        
        return decrypted;
    } catch (error) {
        console.error('Decryption error:', error);
        return '--- Encrypted Message (Decryption Failed) ---';
    }
};
