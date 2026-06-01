import { describe, expect, it, vi } from 'vitest';
import { logger } from './logger';

describe('logger', () => {
  it('logs with ISO timestamp, job id, step, and message', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => undefined);

    logger.log('job-abc123', 'transcribe', 'Starting audio extraction');

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[0]).toMatch(/^\[\d{4}-\d{2}-\d{2}T.*Z\] \[job-abc123\] \[transcribe\] Starting audio extraction$/);
    spy.mockRestore();
  });
});
