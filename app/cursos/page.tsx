import { Suspense } from "react";

import { CoursesSkeletonGrid } from "@/components/learnix/courses-skeleton-grid";

import { CursosClientPage } from "./cursos-client-page";

export default function CursosPage() {
  return (
    <Suspense fallback={<CoursesSkeletonGrid />}>
      <CursosClientPage />
    </Suspense>
  );
}
