import crypto from "crypto";

// Generate a secure API key
export function generateApiKey() {
    const randomKey = crypto.randomBytes(32).toString("hex");

    return `fr_test_${randomKey}`;
}

// Hash API key before storing it in PostgreSQL
export function hashApiKey(apiKey) {
    return crypto
        .createHash("sha256")
        .update(apiKey)
        .digest("hex");
}