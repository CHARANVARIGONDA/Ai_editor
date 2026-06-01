self.onmessage = (event) => {
  const { id, type, payload } = event.data || {};
  if (!id) return;

  if (type === "analyze-long-video") {
    const duration = Math.max(30, Number(payload?.duration || 3600));
    const chapters = Array.from({ length: Math.min(12, Math.max(3, Math.ceil(duration / 300))) }, (_, index) => ({
      id: `chapter-${index + 1}`,
      start: Math.round((duration / Math.ceil(duration / 300)) * index),
      title: `Chapter ${index + 1}`,
      confidence: Number((0.72 + (index % 4) * 0.05).toFixed(2)),
    }));
    const highlights = Array.from({ length: 10 }, (_, index) => ({
      id: `highlight-${index + 1}`,
      start: Math.round((duration / 11) * (index + 1)),
      end: Math.round((duration / 11) * (index + 1) + 28),
      score: Number((0.82 + (index % 5) * 0.03).toFixed(2)),
      reason: ["hook", "emotional peak", "silence break", "high energy", "clear quote"][index % 5],
    }));
    self.postMessage({ id, ok: true, result: { chapters, highlights } });
    return;
  }

  if (type === "waveform") {
    const samples = Array.from({ length: 240 }, (_, index) => Number((0.12 + Math.abs(Math.sin(index * 0.19)) * 0.82).toFixed(3)));
    self.postMessage({ id, ok: true, result: samples });
  }
};
