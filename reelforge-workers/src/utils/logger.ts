const format = (jobId: string, step: string, message: string): string =>
  `[${new Date().toISOString()}] [${jobId}] [${step}] ${message}`;

export const logger = {
  log(jobId: string, step: string, message: string): void {
    console.log(format(jobId, step, message));
  },

  error(jobId: string, step: string, err: unknown): void {
    const message = err instanceof Error ? err.message : String(err);
    console.error(format(jobId, step, message));
  },
};

export default logger;
