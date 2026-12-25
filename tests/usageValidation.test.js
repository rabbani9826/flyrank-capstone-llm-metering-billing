import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
    validateUsageRequest,
    validateIdempotencyKey
} from "../src/utils/usageValidation.js";

describe("Usage Request Validation", () => {

    it("should accept valid API call usage", () => {
        assert.equal(
            validateUsageRequest("api_call", 1).valid,
            true
        );
    });

    it("should accept valid token usage", () => {
        assert.equal(
            validateUsageRequest("tokens", 100).valid,
            true
        );
    });

    it("should reject invalid usage type", () => {
        assert.equal(
            validateUsageRequest("invalid", 1).valid,
            false
        );
    });

    it("should reject zero quantity", () => {
        assert.equal(
            validateUsageRequest("api_call", 0).valid,
            false
        );
    });

    it("should reject negative quantity", () => {
        assert.equal(
            validateUsageRequest("tokens", -10).valid,
            false
        );
    });

    it("should reject decimal quantity", () => {
        assert.equal(
            validateUsageRequest("tokens", 10.5).valid,
            false
        );
    });

    it("should accept a valid idempotency key", () => {
        assert.equal(
            validateIdempotencyKey("request-123"),
            true
        );
    });

    it("should reject an empty idempotency key", () => {
        assert.equal(
            validateIdempotencyKey(""),
            false
        );
    });

    it("should reject a missing idempotency key", () => {
        assert.equal(
            validateIdempotencyKey(undefined),
            false
        );
    });

});