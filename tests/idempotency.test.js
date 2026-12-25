import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { createRequestHash } from "../src/services/idempotencyService.js";

describe("Idempotency Service", () => {
    it("should generate the same hash for identical request data", () => {
        const request = {
            usageType: "api_call",
            quantity: 1
        };

        const firstHash = createRequestHash(request);
        const secondHash = createRequestHash(request);

        assert.equal(firstHash, secondHash);
    });

    it("should generate different hashes for different request data", () => {
        const requestOne = {
            usageType: "api_call",
            quantity: 1
        };

        const requestTwo = {
            usageType: "api_call",
            quantity: 5
        };

        const firstHash = createRequestHash(requestOne);
        const secondHash = createRequestHash(requestTwo);

        assert.notEqual(firstHash, secondHash);
    });

    it("should generate a SHA-256 hexadecimal hash", () => {
        const hash = createRequestHash({
            usageType: "tokens",
            quantity: 100
        });

        assert.match(hash, /^[a-f0-9]{64}$/);
    });
});