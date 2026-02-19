"use client";

import { Toaster } from "sonner";

import { useInitializeStore } from "@/components/learnix/use-initialize-store";

export function AppProviders({ children }: { children: React.ReactNode }) {
  useInitializeStore();

  return (
    <>
      {children}
      <Toaster richColors position="top-right" />
    </>
  );
}


