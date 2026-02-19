"use client";

import { useEffect } from "react";

import { useLearnixStore } from "@/lib/demo/store";

export function useInitializeStore() {
  const initialize = useLearnixStore((state) => state.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);
}
