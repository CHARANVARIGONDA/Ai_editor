"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const retry_1 = require("./retry");
(0, vitest_1.describe)('retry', () => {
    (0, vitest_1.it)('retries failures and returns the eventual value', async () => {
        const fn = vitest_1.vi.fn()
            .mockRejectedValueOnce(new Error('first'))
            .mockRejectedValueOnce(new Error('second'))
            .mockResolvedValue('ok');
        await (0, vitest_1.expect)((0, retry_1.retry)(fn, 3, 1)).resolves.toBe('ok');
        (0, vitest_1.expect)(fn).toHaveBeenCalledTimes(3);
    });
    (0, vitest_1.it)('throws the last error after all attempts fail', async () => {
        const finalError = new Error('final');
        const fn = vitest_1.vi.fn()
            .mockRejectedValueOnce(new Error('first'))
            .mockRejectedValueOnce(finalError);
        await (0, vitest_1.expect)((0, retry_1.retry)(fn, 2, 1)).rejects.toThrow('final');
        (0, vitest_1.expect)(fn).toHaveBeenCalledTimes(2);
    });
});
