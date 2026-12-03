import { useState } from "react";

/** Runs an async step. Return a string from it to show as an error. */
export function useAuthAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<string | void>) => {
    setError(null);
    setBusy(true);
    try {
      const message = await fn();
      if (message) setError(message);
    } catch (e: any) {
      setError(
        e?.longMessage ?? e?.message ?? "Something went wrong. Try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, run };
}
