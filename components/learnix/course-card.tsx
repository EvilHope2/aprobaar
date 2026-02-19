import Link from "next/link";
import { Clock3, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { Course } from "@/lib/types";
import { formatArs, percentageOff, withDiscount } from "@/lib/utils";

export function CourseCard({ course }: { course: Course }) {
  const finalPrice = withDiscount(course.price, course.discountPercent);
  const off = percentageOff(course.discountPercent);

  return (
    <Card className="overflow-hidden border-border/70 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="h-32 bg-gradient-to-br from-zinc-800 to-zinc-500" />
      <CardHeader className="space-y-2">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{course.category}</Badge>
          {off ? <Badge>{off}</Badge> : null}
          {course.trending ? <Badge variant="outline">Trending</Badge> : null}
        </div>
        <CardTitle className="line-clamp-2 text-base">{course.title}</CardTitle>
        <p className="line-clamp-2 text-sm text-muted-foreground">{course.subtitle}</p>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Star className="size-4 fill-yellow-400 text-yellow-400" />
          <span>{course.rating.toFixed(1)}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock3 className="size-4" />
          <span>{course.durationMinutes} min</span>
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between">
        <div className="space-x-2">
          {course.discountPercent > 0 ? (
            <span className="text-xs text-muted-foreground line-through">{formatArs(course.price)}</span>
          ) : null}
          <span className="font-semibold">{formatArs(finalPrice)}</span>
        </div>
        <Button size="sm" asChild>
          <Link href={`/curso/${course.id}`}>Ver curso</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}


