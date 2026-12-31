"use client";

import { useEffect } from "react";

export function LegacyStorageCleanup() {
  useEffect(() => {
    try {
      window.localStorage.removeItem("new-year-2027-wishes");
      window.localStorage.removeItem("new-year-music");
    } catch {
      // Browsers may disable access to local storage.
    }
  }, []);

  return null;
}
