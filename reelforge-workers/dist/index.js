"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
require("./workers/videoWorker");
require("./workers/aiWorker");
require("./workers/exportWorker");
console.log('[ReelForge Workers] Started. Listening for jobs...');
console.log(`[ReelForge Workers] Redis: ${process.env.REDIS_URL}`);
console.log(`[ReelForge Workers] DB: ${process.env.DATABASE_URL?.split('@')[1]}`);
process.on('SIGTERM', () => {
    console.log('[ReelForge Workers] SIGTERM received. Shutting down gracefully...');
    process.exit(0);
});
process.on('SIGINT', () => {
    console.log('[ReelForge Workers] SIGINT received. Shutting down gracefully...');
    process.exit(0);
});
