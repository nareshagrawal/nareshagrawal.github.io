import { useEffect, useState } from "react";
import { UPTIME_URL } from "../lib/uptime.js";

/** Loads the probe history published by .github/workflows/uptime.yml. */
export function useUptime() {
  const [state, setState] = useState({ status: "loading", data: null });

  useEffect(() => {
    const controller = new AbortController();
    fetch(UPTIME_URL, { signal: controller.signal, headers: { Accept: "application/json" } })
      .then((res) => {
        if (!res.ok) throw new Error(`uptime ${res.status}`);
        return res.json();
      })
      .then((data) => setState({ status: "ready", data }))
      .catch((err) => {
        if (err.name !== "AbortError") setState({ status: "error", data: null });
      });
    return () => controller.abort();
  }, []);

  return state;
}
