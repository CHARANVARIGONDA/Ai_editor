"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.retry = retry;
async function retry(fn, attempts, delayMs) {
    let lastError;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
        try {
            return await fn();
        }
        catch (err) {
            lastError = err;
            if (attempt < attempts) {
                console.warn(`Retry attempt ${attempt + 1}/${attempts} after failure: ${err instanceof Error ? err.message : String(err)}`);
                await new Promise((resolve) => setTimeout(resolve, delayMs));
            }
        }
    }
    throw lastError;
}
