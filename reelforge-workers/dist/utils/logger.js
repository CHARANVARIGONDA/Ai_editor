"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const format = (jobId, step, message) => `[${new Date().toISOString()}] [${jobId}] [${step}] ${message}`;
exports.logger = {
    log(jobId, step, message) {
        console.log(format(jobId, step, message));
    },
    error(jobId, step, err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(format(jobId, step, message));
    },
};
exports.default = exports.logger;
