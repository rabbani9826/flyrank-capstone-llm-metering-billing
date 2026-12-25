export function validateUsageRequest(usageType, quantity) {
    if (!["api_call", "tokens"].includes(usageType) ||
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
    ) {
        return {
            valid: false,
            message: "Invalid usageType or quantity"
        };
    }

    return {
        valid: true
    };
}

export function validateIdempotencyKey(key) {
    return (
        typeof key === "string" &&
        key.trim().length > 0 &&
        key.length <= 255
    );
}