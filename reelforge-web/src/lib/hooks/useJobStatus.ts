import { useState, useEffect } from "react";

export function useJobStatus(jobId: string | null) {
  const [status, setStatus] = useState("pending");
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState("");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId) return;

    const eventSource = new EventSource(`/api/jobs/${jobId}/stream`);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setStatus(data.status);
      setProgress(data.progress);
      setStep(data.step);
      if (data.resultUrl) setResultUrl(data.resultUrl);
      if (data.error) setError(data.error);

      if (data.status === "completed" || data.status === "failed") {
        eventSource.close();
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
      // Optionally implement auto-reconnect logic here
      setTimeout(() => {
        // Reconnect could happen by resetting jobId or a ref
      }, 5000);
    };

    return () => {
      eventSource.close();
    };
  }, [jobId]);

  return { status, progress, step, resultUrl, error };
}
