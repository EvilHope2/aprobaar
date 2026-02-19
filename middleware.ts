import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedRoutes = {
  student: ["/mis-cursos", "/aprender"],
  teacher: ["/panel-docente"],
  admin: ["/admin"],
};

function isRoute(pathname: string, prefixes: string[]) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const role = request.cookies.get("learnix_role")?.value;
  const user = request.cookies.get("learnix_user")?.value;

  const needsStudent = isRoute(pathname, protectedRoutes.student);
  const needsTeacher = isRoute(pathname, protectedRoutes.teacher);
  const needsAdmin = isRoute(pathname, protectedRoutes.admin);

  if (!needsStudent && !needsTeacher && !needsAdmin) {
    return NextResponse.next();
  }

  if (!user || !role) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (needsAdmin && role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (needsTeacher && role !== "teacher" && role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (needsStudent && role !== "student" && role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/mis-cursos/:path*", "/aprender/:path*", "/panel-docente/:path*", "/admin/:path*"],
};

