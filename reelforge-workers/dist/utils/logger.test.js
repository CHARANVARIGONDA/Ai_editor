"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const logger_1 = require("./logger");
(0, vitest_1.describe)('logger', () => {
    (0, vitest_1.it)('logs with ISO timestamp, job id, step, and message', () => {
        const spy = vitest_1.vi.spyOn(console, 'log').mockImplementation(() => undefined);
        logger_1.logger.log('job-abc123', 'transcribe', 'Starting audio extraction');
        (0, vitest_1.expect)(spy).toHaveBeenCalledTimes(1);
        (0, vitest_1.expect)(spy.mock.calls[0]?.[0]).toMatch(/^\[\d{4}-\d{2}-\d{2}T.*Z\] \[job-abc123\] \[transcribe\] Starting audio extraction$/);
        spy.mockRestore();
    });
});
