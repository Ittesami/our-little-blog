import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminPage = pathname.startsWith("/admin") && pathname !== "/admin/login";
  const isCommentRoute = /^\/api\/posts\/[^/]+\/comments/.test(pathname);
  // The visitor sends notes with a public POST; reading, marking seen and deleting are admin-only.
  const isPublicLetterSend = pathname === "/api/letters" && request.method === "POST";
  const isHeartRoute = /^\/api\/posts\/[^/]+\/hearts$/.test(pathname);
  const isProtectedApi =
    (pathname.startsWith("/api/posts") ||
      pathname.startsWith("/api/messages") ||
      pathname.startsWith("/api/cloudinary")) &&
    request.method !== "GET" &&
    !isCommentRoute &&
    !isHeartRoute;
  // Public: sending a note and checking whether your own notes were seen.
  const isPublicLetterStatus = pathname === "/api/letters/status" && request.method === "GET";
  const isProtectedLetterApi =
    pathname.startsWith("/api/letters") && !isPublicLetterSend && !isPublicLetterStatus;
  // Public: opening a sealed letter. Writing and deleting them is admin-only.
  const isProtectedOpenWhenApi =
    pathname.startsWith("/api/open-when") && !/^\/api\/open-when\/[^/]+\/open$/.test(pathname);
  // The bucket list is shared: anyone with the link can add and tick. Deleting is admin-only
  // (photos are also admin-only, checked inside the route).
  const isProtectedBucketApi = pathname.startsWith("/api/bucket") && request.method === "DELETE";

  if (
    !isAdminPage &&
    !isProtectedApi &&
    !isProtectedLetterApi &&
    !isProtectedOpenWhenApi &&
    !isProtectedBucketApi
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const valid = await verifySessionToken(token);

  if (!valid) {
    if (isAdminPage) {
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/posts/:path*",
    "/api/messages/:path*",
    "/api/cloudinary/:path*",
    "/api/letters/:path*",
    "/api/open-when/:path*",
    "/api/bucket/:path*",
  ],
};
