"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
vitest_1.vi.mock('node:child_process', () => ({
    execFile: vitest_1.vi.fn((_file, _args, _options, callback) => {
        callback(null, {
            stdout: JSON.stringify({
                streams: [
                    { codec_type: 'video', width: 1920, height: 1080, avg_frame_rate: '30000/1001' },
                    { codec_type: 'audio', sample_rate: '48000' },
                ],
                format: { duration: '12.5', size: '1000', format_name: 'mov,mp4,m4a,3gp,3g2,mj2' },
            }),
            stderr: '',
        });
    }),
}));
(0, vitest_1.describe)('probeVideo', () => {
    (0, vitest_1.it)('maps ffprobe JSON into VideoMetadata', async () => {
        const { probeVideo } = await import('./probe.js');
        const metadata = await probeVideo('/tmp/video.mp4');
        (0, vitest_1.expect)(metadata).toEqual({
            duration: 12.5,
            width: 1920,
            height: 1080,
            fps: 30000 / 1001,
            hasAudio: true,
            audioSampleRate: 48000,
            size: 1000,
            format: 'mov,mp4,m4a,3gp,3g2,mj2',
        });
    });
});
